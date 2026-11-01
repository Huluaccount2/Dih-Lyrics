import express from "express"
import { exportMegaCache } from "../MegaCacheExport"
import { MegaCacheSource } from "../Sources/MegaCacheSource"
import { trustedPanelRequest, trustedBridgeOrigin, validSettingsMessage } from "./LocalPanelSecurity"
import { createServer } from "node:http"
import { randomUUID } from "node:crypto"
import { WebSocketServer, WebSocket } from "ws"
import { join } from "node:path"
import { spawn } from "node:child_process"
import { Settings } from "../Settings"
import { RuntimePolicy } from "../RuntimePolicy"
import { SpotifyService } from "../SpotifyService"
import { EmojiCache } from "../EmojiCache"
import { PlaybackState } from "../PlaybackState"
import { LyricsFetcher, LyricsResearchCandidate } from "../LyricsFetcher"
import { YouTubePlaybackBridge } from "../YouTubePlaybackBridge"
import { YouTubeTranscriptSource } from "../Sources/YouTubeTranscriptSource"
import { GithubExporter } from "../GithubExporter"
import { SpotifyPlaybackBridge } from "../SpotifyPlaybackBridge"
import { Debug } from "../Debug"
import { EquicordInstaller } from "../EquicordInstaller"
import { LyricsJsonConverter } from "../LyricsJsonConverter"
import { SongLyrics } from "../Sources/BaseSource"
import { ChannelLyricsBot } from "../ChannelLyricsBot"
import { HostedChannelBot } from "../HostedChannelBot"

const EMOJI_REFRESH_INTERVAL_MS = 60 * 60 * 1000
const EMOJI_REFRESH_CHECK_INTERVAL_MS = 60 * 1000
const SPOTIFY_QUEUE_REGEN_DELAY_MS = 900

interface SpotifyQueueRegenerationRequest {
    trackId: string
    contextUri: string
    positionMs: number
    shuffleMode: "off" | "shuffle" | "smart" | "unknown"
    requestedAt: number
}

let spotifyQueueRegenerationTimer: NodeJS.Timeout | null = null
let spotifyQueueRegenerationRunning = false
let pendingSpotifyQueueRegeneration: SpotifyQueueRegenerationRequest | null = null

async function spotifyControl(method: string, endpoint: string, body?: Record<string, unknown>): Promise<{ ok: boolean; error?: string }> {
    if (!SpotifyService.token) return { ok: false, error: "No Spotify token available." }

    const headers: Record<string, string> = { "Authorization": "Bearer " + SpotifyService.token }
    if (body) headers["Content-Type"] = "application/json"

    const request = await fetch(`https://api.spotify.com/v1/me/player/${endpoint}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined
    })

    // Spotify's player-control endpoints return 204 with no body on success, and 404 when
    // there's no active playback device to control - both worth surfacing distinctly.
    if (request.status === 204) return { ok: true }
    if (request.status === 404) return { ok: false, error: "No active Spotify playback device found." }
    if (request.status === 403) return { ok: false, error: "Spotify rejected the control request - Premium is required for playback control, and if you're using the App auth method the token needs the user-modify-playback-state scope (re-authorize to pick it up)." }

    return { ok: false, error: `Spotify returned HTTP ${request.status}.` }
}

function scheduleSpotifyQueueRegeneration(request: SpotifyQueueRegenerationRequest): void {
    pendingSpotifyQueueRegeneration = request
    if (spotifyQueueRegenerationTimer) clearTimeout(spotifyQueueRegenerationTimer)

    spotifyQueueRegenerationTimer = setTimeout(() => {
        spotifyQueueRegenerationTimer = null
        void regenerateSpotifyQueue()
    }, SPOTIFY_QUEUE_REGEN_DELAY_MS)
    spotifyQueueRegenerationTimer.unref()
}

async function regenerateSpotifyQueue(): Promise<void> {
    if (spotifyQueueRegenerationRunning) return

    const regeneration = pendingSpotifyQueueRegeneration
    pendingSpotifyQueueRegeneration = null
    if (!regeneration || Date.now() - regeneration.requestedAt > 10000) return

    spotifyQueueRegenerationRunning = true
    try {
        if (regeneration.contextUri) {
            const elapsedMs = Math.max(0, Date.now() - regeneration.requestedAt)
            const positionMs = Math.min(24 * 60 * 60 * 1000, regeneration.positionMs + elapsedMs)
            const restarted = await spotifyControl("PUT", "play", {
                context_uri: regeneration.contextUri,
                offset: { uri: `spotify:track:${regeneration.trackId}` },
                position_ms: positionMs
            })

            if (restarted.ok) {
                Debug.write(`[Spotify queue] Started a fresh ${regeneration.contextUri.split(":")[1]} queue at the manually selected track.`)
                return
            }

            Debug.write(`[Spotify queue] Full context restart failed; using the shuffle fallback: ${restarted.error || "unknown error"}`)
        }

        const freshTrack = await spotifyControl("PUT", "play", {
            uris: [`spotify:track:${regeneration.trackId}`],
            position_ms: Math.min(24 * 60 * 60 * 1000, regeneration.positionMs + Math.max(0, Date.now() - regeneration.requestedAt))
        })
        if (freshTrack.ok) {
            Debug.write(`[Spotify queue] Started a fresh playback queue from the manually selected track.`)
            return
        }

        Debug.write(`[Spotify queue] Fresh track context failed: ${freshTrack.error || "unknown error"}`)
        if (regeneration.shuffleMode !== "shuffle" && regeneration.shuffleMode !== "smart") return

        const disabled = await spotifyControl("PUT", "shuffle?state=false")
        if (!disabled.ok) {
            Debug.write(`[Spotify queue] Could not disable shuffle before regenerating: ${disabled.error || "unknown error"}`)
            return
        }

        await new Promise((resolve) => setTimeout(resolve, 450))
        let enabled = await spotifyControl("PUT", "shuffle?state=true")
        if (!enabled.ok) {
            await new Promise((resolve) => setTimeout(resolve, 750))
            enabled = await spotifyControl("PUT", "shuffle?state=true")
        }
        if (!enabled.ok) {
            Debug.write(`[Spotify queue] Could not restore shuffle after regenerating: ${enabled.error || "unknown error"}`)
            return
        }

        Debug.write(`[Spotify queue] Regenerated shuffled queue after manual track selection.`)
    } finally {
        spotifyQueueRegenerationRunning = false
        if (pendingSpotifyQueueRegeneration) scheduleSpotifyQueueRegeneration(pendingSpotifyQueueRegeneration)
    }
}

function quoteCmd(value: string): string {
    return `"${value.replace(/"/g, '""')}"`
}

function isTrustedLocalRequest(req: express.Request): boolean {
    return trustedPanelRequest(req)
}

function restartLyricStatus(): void {
    // Let the launcher restart this process after the HTTP response is flushed.
    setTimeout(() => process.exit(75), 250)
}

function openSettingsPanel(): void {
    if (process.env.DIHLYRICS_OPEN_PANEL_THIS_RUN === "0") {
        Debug.write("[Panel] Browser launch skipped for an automatic restart in the same terminal.")
        return
    }

    const firstTimeSetup = !Settings.onboarding.tutorialComplete

    if (!firstTimeSetup && !Settings.app.openPanelOnLaunch) {
        Debug.write("[Panel] Automatic browser launch is disabled in General settings.")
        return
    }

    const url = "http://127.0.0.1:8999"
    let command = "xdg-open"
    let args = [url]
    let label = command

    if (process.platform === "win32") {
        command = process.env.ComSpec || join(process.env.WINDIR || "C:\\Windows", "System32", "cmd.exe")
        args = ["/d", "/s", "/c", `start "" "${url}"`]
        label = "Windows URL handler"
    } else if (process.platform === "darwin") {
        command = "open"
        label = "macOS open"
    }

    let fallbackAttempted = false
    const launch = (executable: string, launchArgs: string[], label: string, fallback = false): void => {
        Debug.write(`[Panel] Opening settings panel at ${url} with ${label}.`)

        const tryWindowsFallback = (): void => {
            if (!fallback || process.platform !== "win32" || fallbackAttempted) return

            fallbackAttempted = true
            launch("rundll32.exe", ["url.dll,FileProtocolHandler", url], "Windows protocol fallback")
        }

        const child = spawn(executable, launchArgs, {
            detached: true,
            windowsHide: true,
            stdio: "ignore"
        })
        child.once("spawn", () => {
            Debug.write(`[Panel] ${label} accepted the settings panel launch request.`)
        })
        child.once("error", (error) => {
            Debug.write(`[Panel] ${label} could not open the settings panel: ${error.message}`)
            tryWindowsFallback()
        })
        child.once("exit", (code) => {
            if (code && code !== 0) {
                Debug.write(`[Panel] ${label} exited with code ${code}.`)
                tryWindowsFallback()
            }
        })
        child.unref()
    }

    try {
        launch(command, args, label, true)
    } catch (error) {
        Debug.write(`[Panel] Could not start the automatic panel opener: ${(error as Error)?.message || error}`)

        if (process.platform === "win32") {
            launch("rundll32.exe", ["url.dll,FileProtocolHandler", url], "Windows URL handler")
        }
    }
}

function songOffsetKey(songName: string, artist: string): string {
    return `${songName || ""}::${artist || ""}`.trim().toLowerCase()
}

function getCurrentSongOffset(playbackState: PlaybackState): number {
    if (!Settings.songOffsets.enabled || !Array.isArray(Settings.songOffsets.entries)) return 0

    const key = songOffsetKey(playbackState.songName, playbackState.songAuthor)
    const entry = Settings.songOffsets.entries.find((candidate) => candidate.key === key)

    return entry ? Number(entry.offsetMs) || 0 : 0
}

function getFallbackEffectiveOffset(playbackState: PlaybackState): number {
    const manualOffset = (playbackState.contentType || "").toLowerCase() === "youtube"
        ? Number(Settings.youtube?.sendTimeOffset) || 0
        : Number(Settings.timings.sendTimeOffset) || 0

    return manualOffset + getCurrentSongOffset(playbackState)
}

function getCurrentLineIndex(playbackState: PlaybackState, effectiveOffset?: () => number): number {
    const lines = playbackState.lyrics?.lines || []
    if (!lines.length) return -1

    const offset = effectiveOffset ? effectiveOffset() : getFallbackEffectiveOffset(playbackState)
    const position = Math.max(0, playbackState.songProgress + offset)
    let currentLineIndex = -1

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i]

        if (!line || typeof line.time !== "number") continue
        if (line.time > position) break

        currentLineIndex = i
    }

    return currentLineIndex
}

function parseYouTubeVideoId(url: string): string {
    try {
        const parsed = new URL(url)

        if (parsed.hostname === "youtu.be") return parsed.pathname.slice(1)
        if (parsed.pathname.startsWith("/shorts/")) return parsed.pathname.split("/")[2] || ""
        if (parsed.pathname.startsWith("/embed/")) return parsed.pathname.split("/")[2] || ""

        return parsed.searchParams.get("v") || ""
    } catch {
        return ""
    }
}

function isYouTubeShortUrl(url: string): boolean {
    try {
        return new URL(url).pathname.startsWith("/shorts/")
    } catch {
        return false
    }
}

export function startServer(playbackState?: PlaybackState, runtimeStatus?: () => Record<string, number | string | boolean>, effectiveOffset?: () => number, lyricsFetcher?: LyricsFetcher, rateLimitStatus?: () => Record<string, number | string | boolean>, profileColorStatus?: () => Record<string, number | string | boolean | null>, profileColorApply?: () => Promise<{ ok: boolean; status: string }>, communityUserId?: () => string, channelBotStatus?: () => string, applyRefreshedLyrics?: (songName: string, songAuthor: string, lyrics: SongLyrics) => boolean, hostedCommunitySnapshot?: () => Promise<Record<string, unknown> | null>, fontStyleStatus?: () => string): void {
    const app = express()
    app.use((req, res, next) => {
        const origin = req.get("origin") || ""
        const local = trustedPanelRequest(req)
        const bridge = trustedPanelRequest({ ...req, headers: { ...req.headers, origin: undefined }, socket: req.socket } as express.Request)
            && trustedBridgeOrigin(origin, req.path)
        if (!local && !bridge) {
            res.status(403).json({ ok: false, error: "Local panel access only." })
            return
        }
        res.setHeader("Content-Security-Policy", "frame-ancestors 'self'")
        if (bridge) {
            res.setHeader("Access-Control-Allow-Origin", origin)
            res.setHeader("Vary", "Origin")
            res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Dihlyrics-Extension")
            res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS")
        }
        if (req.method === "OPTIONS") { res.sendStatus(204); return }
        next()
    })
    require("../LyricsifyBrowser").mountLyricsifyBrowser(app, express, {
        trusted: isTrustedLocalRequest,
        track: () => ({ name: playbackState?.songName, artist: playbackState?.songAuthor }),
        apply: (name: string, artist: string, lyrics: SongLyrics) => {
            if (!lyricsFetcher) throw new Error("Lyric cache is not available yet.")
            lyricsFetcher.applyResearchedLyrics(name, artist, lyrics, "Lyricsify (browser beta)")
            if (applyRefreshedLyrics) applyRefreshedLyrics(name, artist, lyrics)
            else playbackState?.applyLyricsForSong(name, artist, lyrics)
        }
    })
    const httpServer = createServer(app)
    const wss = new WebSocketServer({
        server: httpServer,
        path: "/ws",
        maxPayload: 1024 * 1024,
        verifyClient: ({ req }: { req: import("node:http").IncomingMessage }) => trustedPanelRequest(req)
    })
    require("../CommunityChat").mountCommunityChat(app, express, { trusted: isTrustedLocalRequest, cacheLibrary: () => lyricsFetcher?.exportCacheLibrary() });
    const lyricsResearchSessions = new Map<string, {
        songName: string
        songAuthor: string
        createdAt: number
        candidates: LyricsResearchCandidate[]
    }>()
    const lyricsResearchSessionTtlMs = 10 * 60 * 1000
    const cleanupLyricsResearchSessions = (): void => {
        const cutoff = Date.now() - lyricsResearchSessionTtlMs

        for (const [researchId, session] of lyricsResearchSessions) {
            if (session.createdAt < cutoff) lyricsResearchSessions.delete(researchId)
        }
    }
    let emojiRefreshPromise: ReturnType<typeof EmojiCache.refresh> | null = null
    const refreshEmojiCache = (token: string): ReturnType<typeof EmojiCache.refresh> => {
        if (emojiRefreshPromise) return emojiRefreshPromise

        emojiRefreshPromise = EmojiCache.refresh(token).finally(() => {
            emojiRefreshPromise = null
        })

        return emojiRefreshPromise
    }
    const refreshEmojiCacheIfStale = async (): Promise<void> => {
        const token = Settings.credentials.token?.trim()

        if (!token) return

        const fetchedAt = Number(EmojiCache.load()?.fetchedAt) || 0
        const now = Date.now()
        const cacheIsFresh = fetchedAt > 0 && fetchedAt <= now && now - fetchedAt < EMOJI_REFRESH_INTERVAL_MS

        if (cacheIsFresh) return

        try {
            const data = await refreshEmojiCache(token)
            Debug.write(`[Emoji Cache] Scheduled refresh loaded ${data.guilds.length} servers.`)
        } catch (error) {
            Debug.write(`[Emoji Cache] Scheduled refresh failed: ${(error as Error)?.message || error}`)
        }
    }
    const emojiRefreshTimer = setInterval(refreshEmojiCacheIfStale, EMOJI_REFRESH_CHECK_INTERVAL_MS)

    emojiRefreshTimer.unref()
    void refreshEmojiCacheIfStale()

    app.use("/", express.static(join(__dirname, "../../static")))

    app.get("/", (req, res) => {
        res.sendFile(join(__dirname, "../../static/index.html"))
    })

    app.get("/api/emojis", (req, res) => {
        const data = EmojiCache.load()

        res.json(data || { guilds: [], emojisByGuild: {}, fetchedAt: 0 })
    })

    app.get("/api/community/self", (req, res) => {
        if (!isTrustedLocalRequest(req)) {
            res.status(403).json({ userId: "" })
            return
        }

        res.json({
            userId: RuntimePolicy.isOwnerDevice() ? communityUserId?.() || "" : ""
        })
    })

    app.get("/api/equicord/font-state", (_req, res) => {
        res.json({
            fontStyle: fontStyleStatus?.() || "none",
            cycling: !!Settings.view.advanced.fontCycle?.enabled
        })
    })

    app.get("/api/channel-bot/status", (req, res) => {
        if (!isTrustedLocalRequest(req)) {
            res.status(403).json({ ok: false, status: "Local panel access only." })
            return
        }

        res.json({ ok: true, status: channelBotStatus?.() || "Disabled" })
    })

    app.post("/api/channel-bot/check", express.json(), async (req, res) => {
        if (!isTrustedLocalRequest(req)) {
            res.status(403).json({ ok: false, status: "Local panel access only." })
            return
        }

        res.json(await ChannelLyricsBot.inspectConfiguration())
    })

    app.post("/api/channel-bot/invite", express.json(), async (req, res) => {
        if (!isTrustedLocalRequest(req)) {
            res.status(403).json({ ok: false, status: "Local panel access only." })
            return
        }

        res.json(await ChannelLyricsBot.createInvite())
    })

    app.post("/api/channel-bot/test", express.json(), async (req, res) => {
        if (!isTrustedLocalRequest(req)) {
            res.status(403).json({ ok: false, status: "Local panel access only." })
            return
        }

        res.json(await ChannelLyricsBot.sendTestMessage())
    })

    app.post("/api/channel-bot/hosted/enroll", express.json(), async (req, res) => {
        if (!isTrustedLocalRequest(req)) {
            res.status(403).json({ ok: false, status: "Local panel access only." })
            return
        }
        res.json(await HostedChannelBot.enroll(await hostedCommunitySnapshot?.() || null))
    })

    app.get("/api/channel-bot/hosted/status", async (req, res) => {
        if (!isTrustedLocalRequest(req)) {
            res.status(403).json({ ok: false, status: "Local panel access only." })
            return
        }
        res.json(await HostedChannelBot.status())
    })

    app.post("/api/channel-bot/hosted/stop", express.json(), async (req, res) => {
        if (!isTrustedLocalRequest(req)) {
            res.status(403).json({ ok: false, status: "Local panel access only." })
            return
        }
        res.json(await HostedChannelBot.stop())
    })

    app.delete("/api/channel-bot/hosted", express.json(), async (req, res) => {
        if (!isTrustedLocalRequest(req)) {
            res.status(403).json({ ok: false, status: "Local panel access only." })
            return
        }
        res.json(await HostedChannelBot.remove())
    })

    app.post("/api/emojis/refresh", express.json(), async (req, res) => {
        if (!Settings.credentials.token) {
            res.status(400).json({ error: "No token configured." })
            return
        }

        try {
            const data = await refreshEmojiCache(Settings.credentials.token)
            res.json(data)
        } catch (e) {
            res.status(500).json({ error: (e as Error)?.message || "Failed to refresh emojis." })
        }
    })

    app.post("/api/spotify/check-cookie", express.json(), async (req, res) => {
        if (!Settings.credentials.spotifyCookie?.trim()) {
            res.status(400).json({ ok: false, error: "No cookie configured." })
            return
        }

        try {
            const ok = await SpotifyService.refreshViaCookie()

            if (!ok) {
                res.json({
                    ok: false,
                    error: SpotifyService.lastCookieError || "Spotify cookie authentication failed."
                })
                return
            }

            res.json({ ok: true, expiresAt: SpotifyService.tokenExpiresAt })
        } catch (e) {
            res.status(500).json({ ok: false, error: (e as Error)?.message || "Request to Spotify failed." })
        }
    })

    app.post("/api/playback/:action", express.json(), async (req, res) => {
        const action = req.params.action
        const map: Record<string, [string, string]> = {
            play: ["PUT", "play"],
            pause: ["PUT", "pause"],
            next: ["POST", "next"],
            previous: ["POST", "previous"]
        }

        const entry = map[action]

        if (!entry) {
            res.status(400).json({ ok: false, error: "Unknown action." })
            return
        }

        if (isYouTubeExtensionContent(playbackState?.contentType || "")) {
            const command = YouTubePlaybackBridge.queueControl(action)

            res.json({ ok: true, source: "youtube", command })
            return
        }

        const result = await spotifyControl(entry[0], entry[1])

        res.status(result.ok ? 200 : 400).json(result)
    })

    app.get("/api/youtube/status", (req, res) => {
        res.json({
            ok: true,
            source: Settings.playback.source,
            latest: YouTubePlaybackBridge.getLatest()
        })
    })

    app.get("/api/youtube/control", (req, res) => {
        const afterId = Number(req.query.afterId) || 0

        res.json({
            ok: true,
            command: YouTubePlaybackBridge.getControl(afterId)
        })
    })

    app.post("/api/youtube/transcript", express.json({ limit: "2mb" }), async (req, res) => {
        const videoUrl = String(req.body?.videoUrl || req.body?.url || "").trim()
        const videoId = String(req.body?.videoId || parseYouTubeVideoId(videoUrl)).trim()
        const captionTracks = Array.isArray(req.body?.captionTracks) ? req.body.captionTracks : []
        const isShort = !!req.body?.isShort || isYouTubeShortUrl(videoUrl)

        if (!videoId) {
            res.status(400).json({ ok: false, error: "Missing YouTube videoId or videoUrl." })
            return
        }

        if (isShort && Settings.youtube?.enableShortsTranscripts === false) {
            res.status(404).json({ ok: false, error: "Shorts transcript fallback is disabled in the YouTube settings." })
            return
        }

        try {
            const source = new YouTubeTranscriptSource()
            const transcript = await source.getTranscript(videoId, videoUrl, captionTracks, { isShort })

            res.json({
                ok: true,
                title: transcript.title,
                captions: transcript.captions,
                source: transcript.source
            })
        } catch (e) {
            res.status(404).json({
                ok: false,
                error: (e as Error)?.message || "No transcript found."
            })
        }
    })

    app.post("/api/youtube/playback", express.json({ limit: "2mb" }), (req, res) => {
        const snapshot = YouTubePlaybackBridge.update(req.body || {})

        if (!snapshot) {
            res.status(400).json({ ok: false, error: "Missing YouTube url, videoId, or title." })
            return
        }

        res.json({ ok: true, receivedAt: snapshot.receivedAt })
    })

    app.post("/api/restart", express.json(), (req, res) => {
        res.json({ ok: true, message: "Restarting dihlyrics." })

        restartLyricStatus()
    })

    app.get("/api/playback-bridge/config", (req, res) => {
        if (req.get("X-Dihlyrics-Extension") !== "playback-bridge") {
            res.status(403).json({ ok: false })
            return
        }
        res.json({
            ok: true,
            enabled: Settings.channelBot.hostedEnabled === true,
            serverUrl: "https://api.moddest.uk",
            hostedId: Settings.channelBot.hostedId,
            bridgeToken: Settings.channelBot.hostedBridgeToken
        })
    })

    app.get("/api/equicord/status", (req, res) => {
        if (!isTrustedLocalRequest(req)) {
            res.sendStatus(403)
            return
        }

        res.json(EquicordInstaller.getStatus(join(__dirname, "../..")))
    })

    app.post("/api/equicord/install", express.json(), (req, res) => {
        if (!isTrustedLocalRequest(req)) {
            res.sendStatus(403)
            return
        }

        if (!EquicordInstaller.start(join(__dirname, "../.."))) {
            res.status(409).json({ ok: false, error: "An Equicord build is already running." })
            return
        }

        res.status(202).json({ ok: true, message: "Equicord build started." })
    })

    app.post("/api/spotify/playback", express.json({ limit: "100kb" }), (req, res) => {
        const snapshot = SpotifyPlaybackBridge.update(req.body || {})

        res.json({
            ok: true,
            playbackRate: snapshot.playbackRate,
            playerCount: snapshot.players.length,
            receivedAt: snapshot.receivedAt
        })
    })

    app.post("/api/spotify/queue/regenerate", express.json({ limit: "5kb" }), (req, res) => {
        if (req.get("X-Dihlyrics-Extension") !== "playback-bridge") {
            res.status(403).json({ ok: false, error: "Extension request header is missing." })
            return
        }

        const trackId = String(req.body?.trackId || "").trim()
        const shuffleMode = String(req.body?.shuffleMode || "")
        const contextUri = String(req.body?.contextUri || "").trim()
        const requestedPositionMs = Number(req.body?.positionMs)
        if (!/^[A-Za-z0-9]{10,64}$/.test(trackId)
            || !["off", "shuffle", "smart", "unknown"].includes(shuffleMode)
            || (contextUri && !/^spotify:(?:playlist|album):[A-Za-z0-9]+$/.test(contextUri))
            || !Number.isFinite(requestedPositionMs)) {
            res.status(400).json({ ok: false, error: "Invalid Spotify queue regeneration request." })
            return
        }

        scheduleSpotifyQueueRegeneration({
            trackId,
            contextUri,
            positionMs: Math.max(0, Math.min(24 * 60 * 60 * 1000, Math.round(requestedPositionMs))),
            shuffleMode: shuffleMode as "off" | "shuffle" | "smart" | "unknown",
            requestedAt: Date.now()
        })
        Debug.write(`[Spotify queue] Received a manual track selection (${contextUri || `no context, ${shuffleMode}`}).`)
        res.status(202).json({ ok: true, scheduled: true, mode: contextUri ? "context" : "track" })
    })

    app.post("/api/profile-color/apply", express.json(), async (req, res) => {
        if (!isTrustedLocalRequest(req)) {
            res.sendStatus(403)
            return
        }

        if (!profileColorApply) {
            res.status(503).json({ ok: false, error: "Profile color updates are unavailable." })
            return
        }

        const result = await profileColorApply()

        res.status(result.ok ? 200 : 400).json(result.ok
            ? result
            : { ...result, error: result.status })
    })

    app.get("/api/export/github/status", (req, res) => {
        res.json({ available: RuntimePolicy.isOwnerDevice() })
    })

    app.get("/api/export/github", (req, res) => {
        if (!RuntimePolicy.isOwnerDevice()) {
            res.sendStatus(404)
            return
        }

        GithubExporter.stream(join(__dirname, "../.."), res)
    })

    app.get("/api/cache/mega-export", async (req, res) => {
        try {
            if (!lyricsFetcher) throw new Error("Cache is not ready")
            res.attachment("dihlyrics-cache-library.json.br").type("application/octet-stream").send(await exportMegaCache(lyricsFetcher.exportCacheLibrary()))
        } catch { res.status(500).json({ok:false,error:"Compressed cache export failed."}) }
    })
    app.post("/api/cache/mega-import", express.raw({type:"application/octet-stream",limit:"32mb"}), (req,res) => {
        try { const songs = MegaCacheSource.importArchive(req.body); res.json({ok:true,songs}) }
        catch { res.status(400).json({ok:false,error:"Choose a valid compressed cache library under 32 MB."}) }
    })
    app.get("/api/cache/export", (req, res) => {
        if (!lyricsFetcher) {
            res.status(503).json({ ok: false, error: "The lyric cache is not available yet." })
            return
        }
        try {
            const library = lyricsFetcher.exportCacheLibrary()
            res.attachment("dihlyrics-cache-library.json").type("json").send(JSON.stringify(library, null, 2))
        } catch {
            res.status(500).json({ ok: false, error: "Could not export the lyric cache. Check that the cache folder is readable." })
        }
    })

    app.post("/api/cache/undo", express.json(), (req, res) => {
        if (!lyricsFetcher) {
            res.status(500).json({ ok: false, error: "Cache undo is not available." })
            return
        }

        const songName = String(req.body?.songName || playbackState?.songName || "").trim()
        const songAuthor = String(req.body?.songAuthor || playbackState?.songAuthor || "").trim()

        if (!songName) {
            res.status(400).json({ ok: false, error: "No current song is available." })
            return
        }

        if (!lyricsFetcher.hasCacheUndo(songName, songAuthor)) {
            res.status(404).json({ ok: false, error: "No cache backup found for this song." })
            return
        }

        const restored = lyricsFetcher.undoLastCacheOverwrite(songName, songAuthor)

        if (!restored) {
            res.status(500).json({ ok: false, error: "Cache backup could not be restored." })
            return
        }

        applyRefreshedLyrics?.(songName, songAuthor, restored)
            || playbackState?.applyLyricsForSong(songName, songAuthor, restored)

        res.json({
            ok: true,
            message: `Restored previous cache for ${songName}.`,
            appName: restored.appName || "unknown",
            lines: restored.lines?.length || 0
        })
    })

    app.post("/api/cache/research", express.json(), async (req, res) => {
        if (!isTrustedLocalRequest(req)) {
            res.sendStatus(403)
            return
        }

        if (!lyricsFetcher) {
            res.status(500).json({ ok: false, error: "Manual cache re-search is not available." })
            return
        }

        const songName = String(req.body?.songName || playbackState?.songName || "").trim()
        const songAuthor = String(req.body?.songAuthor || playbackState?.songAuthor || "").trim()

        if (!songName) {
            res.status(400).json({ ok: false, error: "No current song is available." })
            return
        }

        try {
            const research = await lyricsFetcher.researchLyricsFromAllSources(songName, songAuthor)

            if (!research.candidates.length) {
                res.status(404).json({
                    ok: false,
                    error: "No usable lyrics were found. The existing cache was kept.",
                    attempts: research.attempts
                })
                return
            }

            cleanupLyricsResearchSessions()
            const researchId = randomUUID()

            lyricsResearchSessions.set(researchId, {
                songName,
                songAuthor,
                createdAt: Date.now(),
                candidates: research.candidates
            })

            res.json({
                ok: true,
                researchId,
                songName,
                songAuthor,
                candidates: research.candidates.map((candidate, index) => ({
                    index,
                    sourceName: candidate.sourceName,
                    lines: candidate.lyrics.lines || []
                })),
                attempts: research.attempts
            })
        } catch {
            res.status(500).json({ ok: false, error: "The lyric sources could not be searched right now." })
        }
    })

    app.post("/api/cache/research/apply", express.json(), (req, res) => {
        if (!isTrustedLocalRequest(req)) {
            res.sendStatus(403)
            return
        }

        if (!lyricsFetcher) {
            res.status(500).json({ ok: false, error: "Manual cache selection is not available." })
            return
        }

        cleanupLyricsResearchSessions()

        const researchId = String(req.body?.researchId || "").trim()
        const candidateIndex = Number(req.body?.candidateIndex)
        const session = lyricsResearchSessions.get(researchId)

        if (!session) {
            res.status(404).json({ ok: false, error: "These search results expired. Search the sources again." })
            return
        }

        if (!Number.isInteger(candidateIndex) || candidateIndex < 0 || candidateIndex >= session.candidates.length) {
            res.status(400).json({ ok: false, error: "That lyric result is not available." })
            return
        }

        const selected = session.candidates[candidateIndex]

        try {
            lyricsFetcher.applyResearchedLyrics(session.songName, session.songAuthor, selected.lyrics, selected.sourceName)

            const appliedToActiveState = applyRefreshedLyrics?.(session.songName, session.songAuthor, selected.lyrics)
                || playbackState?.applyLyricsForSong(session.songName, session.songAuthor, selected.lyrics)
                || false

            lyricsResearchSessions.delete(researchId)
            res.json({
                ok: true,
                message: `Saved ${selected.sourceName} lyrics for ${session.songName}${appliedToActiveState ? " and updated the live lyrics" : ""}.`,
                appName: selected.sourceName,
                lines: selected.lyrics.lines?.length || 0
            })
        } catch {
            res.status(500).json({ ok: false, error: "The selected lyrics could not be saved." })
        }
    })

    app.post("/api/lyrics-json/convert", express.json({ limit: "5mb" }), (req, res) => {
        if (!isTrustedLocalRequest(req)) {
            res.sendStatus(403)
            return
        }

        try {
            const result = LyricsJsonConverter.convert(req.body || {})
            res.json({ ok: true, ...result, json: JSON.stringify(result.data, null, 2) })
        } catch (error) {
            res.status(400).json({ ok: false, error: (error as Error)?.message || "Lyrics conversion failed." })
        }
    })

    app.post("/api/lyrics-json/save", express.json({ limit: "5mb" }), (req, res) => {
        if (!isTrustedLocalRequest(req)) {
            res.sendStatus(403)
            return
        }

        try {
            const result = LyricsJsonConverter.save(process.cwd(), req.body || {})
            res.json({
                ok: true,
                ...result,
                json: JSON.stringify(result.data, null, 2),
                message: `Saved ${result.lineCount} lines to ${result.relativeCachePath}.`
            })
        } catch (error) {
            res.status(400).json({ ok: false, error: (error as Error)?.message || "Lyrics cache save failed." })
        }
    })

    app.get("/callback", (req, res) => {
        if (Settings.credentials.useExternalAuthServer) {
            if (!req.query.refresh_token) return res.sendStatus(401)

            const refreshToken = req.query.refresh_token
            Settings.credentials.refreshToken = refreshToken as string
            Settings.save()
        } else {
            if (!req.query.code) return res.sendStatus(401)

            const code = req.query.code
            Settings.credentials.code = code as string
            SpotifyService.exchange().then(() => Settings.save())
        }

        res.send("OK. You can close this page now.")
    })

    wss.on("connection", (ws) => {
        ws.on("message", (data) => {
            let settings: any
            try {
                settings = JSON.parse(data.toString())
            } catch {
                ws.close(1007, "Invalid settings JSON")
                return
            }
            if (!validSettingsMessage(settings, {
                credentials: Settings.credentials, view: Settings.view, timings: Settings.timings,
                update: Settings.update, sources: Settings.sources, playback: Settings.playback,
                youtube: Settings.youtube, channelBot: Settings.channelBot, gateway: Settings.gateway,
                statusFlash: Settings.statusFlash, statusEmojis: Settings.statusEmojis,
                profileColor: Settings.profileColor, statusOutput: Settings.statusOutput,
                pauseStatus: Settings.pauseStatus, noLyricsBehavior: Settings.noLyricsBehavior,
                terminal: Settings.terminal, songOffsets: Settings.songOffsets, privacy: Settings.privacy,
                songRules: Settings.songRules, panelTheme: Settings.panelTheme, profiles: Settings.profiles,
                onboarding: Settings.onboarding, app: Settings.app, communityProfiles: Settings.communityProfiles
            })) {
                ws.close(1008, "Invalid settings structure")
                return
            }
            // Not typed but it's necessary

            Settings.credentials = settings.credentials
            Settings.sanitizeCredentials()
            Settings.view = settings.view
            Settings.timings = settings.timings
            Settings.update = {
                enableAutoupdate: RuntimePolicy.automaticUpdates(!!settings.update?.enableAutoupdate),
                userConfigured: !!settings.update?.userConfigured
            }
            if (settings.sources) Settings.sources = settings.sources
            if (settings.playback) Settings.playback = settings.playback
            if (settings.youtube) Settings.youtube = { ...Settings.youtube, ...settings.youtube }
            if (settings.channelBot) {
                Settings.channelBot = {
                    ...Settings.channelBot,
                    ...settings.channelBot,
                    enabled: !!settings.channelBot.enabled,
                    showOnline: settings.channelBot.showOnline !== false,
                    showListeningActivity: settings.channelBot.showListeningActivity !== false,
                    changeAvatar: settings.channelBot.changeAvatar !== false,
                    useFonts: settings.channelBot.useFonts !== false,
                    botToken: ChannelLyricsBot.normalizeBotToken(settings.channelBot.botToken),
                    channelId: String(settings.channelBot.channelId || "").trim(),
                    targetUserId: String(settings.channelBot.targetUserId || "").trim(),
                    lyricOffsetMs: Math.max(-30000, Math.min(30000, Math.round(Number(settings.channelBot.lyricOffsetMs) || 0)))
                }
            }
            if (settings.gateway) Settings.gateway = { ...Settings.gateway, ...settings.gateway }
            if (settings.statusFlash) Settings.statusFlash = { ...Settings.statusFlash, ...settings.statusFlash }
            if (settings.statusEmojis) Settings.statusEmojis = { ...Settings.statusEmojis, ...settings.statusEmojis }
            if (settings.profileColor) {
                Settings.profileColor = {
                    ...Settings.profileColor,
                    enabled: !!settings.profileColor.enabled,
                    songsPerShift: Math.max(1, Math.min(10000, Math.round(Number(settings.profileColor.songsPerShift) || 50))),
                    qualifyingListenSeconds: Math.max(1, Math.min(3600, Math.round(Number(settings.profileColor.qualifyingListenSeconds) || 50))),
                    accentHueShift: Math.max(-360, Math.min(360, Number(settings.profileColor.accentHueShift) || 30))
                }
            }
            if (settings.statusOutput) Settings.statusOutput = { ...Settings.statusOutput, ...settings.statusOutput }
            if (settings.pauseStatus) Settings.pauseStatus = { ...Settings.pauseStatus, ...settings.pauseStatus }
            if (settings.noLyricsBehavior) Settings.noLyricsBehavior = { ...Settings.noLyricsBehavior, ...settings.noLyricsBehavior }
            if (settings.terminal) Settings.terminal = { ...Settings.terminal, ...settings.terminal }
            if (settings.songOffsets) Settings.songOffsets = { ...Settings.songOffsets, ...settings.songOffsets }
            if (settings.privacy) Settings.privacy = { ...Settings.privacy, ...settings.privacy }
            if (settings.songRules) Settings.songRules = { ...Settings.songRules, ...settings.songRules }
            if (settings.panelTheme) Settings.panelTheme = { ...Settings.panelTheme, ...settings.panelTheme }
            if (settings.profiles) Settings.profiles = { ...Settings.profiles, ...settings.profiles }
            if (settings.onboarding) Settings.onboarding = { ...Settings.onboarding, ...settings.onboarding }
            if (settings.app) Settings.app = { ...Settings.app, ...settings.app }
            if (settings.communityProfiles) Settings.communityProfiles = { ...Settings.communityProfiles, ...settings.communityProfiles }

            Settings.save()
            ws.send(JSON.stringify({ type: "settingsSaved", saveId: settings.clientSaveId }))
        })

        const settings = JSON.stringify({
            type: "settings",
            data: {
                credentials: Settings.credentials,
                view: Settings.view,
                timings: Settings.timings,
                update: Settings.update,
                sources: Settings.sources,
                playback: Settings.playback,
                youtube: Settings.youtube,
                channelBot: Settings.channelBot,
                gateway: Settings.gateway,
                statusFlash: Settings.statusFlash,
                statusEmojis: Settings.statusEmojis,
                profileColor: Settings.profileColor,
                statusOutput: Settings.statusOutput,
                pauseStatus: Settings.pauseStatus,
                noLyricsBehavior: Settings.noLyricsBehavior,
                terminal: Settings.terminal,
                songOffsets: Settings.songOffsets,
                privacy: Settings.privacy,
                songRules: Settings.songRules,
                panelTheme: Settings.panelTheme,
                profiles: Settings.profiles,
                onboarding: Settings.onboarding,
                app: Settings.app,
                communityProfiles: Settings.communityProfiles,
                runtime: {
                    automaticUpdatesBlocked: RuntimePolicy.blocksAutomaticUpdates()
                }
            }
        })

        ws.send(settings)
    })

    // Pushes live song/lyrics info to any connected panel clients so the Now Playing
    // sidebar can render without polling. Cheap enough to just always run - it's a no-op
    // when nobody's connected, and the payload's small.
    if (playbackState) {
        setInterval(() => {
            if (!wss.clients.size) return

            const currentLineIndex = getCurrentLineIndex(playbackState, effectiveOffset)
            const currentSongOffsetKey = songOffsetKey(playbackState.songName, playbackState.songAuthor)

            const payload = JSON.stringify({
                type: "nowPlaying",
                data: {
                    songName: playbackState.songName,
                    songAuthor: playbackState.songAuthor,
                    albumName: playbackState.albumName,
                    albumArtUrl: playbackState.albumArtUrl,
                    explicit: playbackState.explicit,
                    contentType: playbackState.contentType,
                    songDuration: playbackState.songDuration,
                    songProgress: playbackState.songProgress,
                    isPlaying: playbackState.isPlaying,
                    playbackSource: isYouTubeExtensionContent(playbackState.contentType)
                        ? ((playbackState.contentType || "").toLowerCase() === "youtubemusic" ? "youtubeMusic" : "youtube")
                        : Settings.playback.source,
                    canControl: isYouTubeExtensionContent(playbackState.contentType)
                        || Settings.playback.source === "spotify"
                        || Settings.playback.source === "spotifyDiscord"
                        || Settings.playback.source === "youtube",
                    songOffsetKey: currentSongOffsetKey,
                    lines: playbackState.lyrics?.lines || [],
                    currentLineIndex,
                    gateway: runtimeStatus ? runtimeStatus() : null,
                    rateLimit: rateLimitStatus ? rateLimitStatus() : null,
                    profileColor: profileColorStatus ? profileColorStatus() : null
                }
            })

            wss.clients.forEach((client) => {
                if (client.readyState === WebSocket.OPEN) client.send(payload)
            })
        }, 500)
    }

    httpServer.listen(8999, "127.0.0.1", () => {
        const panelLaunchTimer = setTimeout(openSettingsPanel, 400)
        panelLaunchTimer.unref()
    })
}

function isYouTubeExtensionContent(contentType: string): boolean {
    return ["youtube", "youtubemusic"].includes(String(contentType || "").toLowerCase())
}

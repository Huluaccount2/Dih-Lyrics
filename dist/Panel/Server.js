"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startServer = startServer;
const express_1 = __importDefault(require("express"));
const MegaCacheExport_1 = require("../MegaCacheExport");
const MegaCacheSource_1 = require("../Sources/MegaCacheSource");
const LocalPanelSecurity_1 = require("./LocalPanelSecurity");
const node_http_1 = require("node:http");
const node_crypto_1 = require("node:crypto");
const ws_1 = require("ws");
const node_path_1 = require("node:path");
const node_child_process_1 = require("node:child_process");
const Settings_1 = require("../Settings");
const RuntimePolicy_1 = require("../RuntimePolicy");
const SpotifyService_1 = require("../SpotifyService");
const EmojiCache_1 = require("../EmojiCache");
const YouTubePlaybackBridge_1 = require("../YouTubePlaybackBridge");
const YouTubeTranscriptSource_1 = require("../Sources/YouTubeTranscriptSource");
const GithubExporter_1 = require("../GithubExporter");
const SpotifyPlaybackBridge_1 = require("../SpotifyPlaybackBridge");
const Debug_1 = require("../Debug");
const EquicordInstaller_1 = require("../EquicordInstaller");
const LyricsJsonConverter_1 = require("../LyricsJsonConverter");
const ChannelLyricsBot_1 = require("../ChannelLyricsBot");
const HostedChannelBot_1 = require("../HostedChannelBot");
const EMOJI_REFRESH_INTERVAL_MS = 60 * 60 * 1000;
const EMOJI_REFRESH_CHECK_INTERVAL_MS = 60 * 1000;
const SPOTIFY_QUEUE_REGEN_DELAY_MS = 900;
let spotifyQueueRegenerationTimer = null;
let spotifyQueueRegenerationRunning = false;
let pendingSpotifyQueueRegeneration = null;
function spotifyControl(method, endpoint, body) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!SpotifyService_1.SpotifyService.token)
            return { ok: false, error: "No Spotify token available." };
        const headers = { "Authorization": "Bearer " + SpotifyService_1.SpotifyService.token };
        if (body)
            headers["Content-Type"] = "application/json";
        const request = yield fetch(`https://api.spotify.com/v1/me/player/${endpoint}`, {
            method,
            headers,
            body: body ? JSON.stringify(body) : undefined
        });
        // Spotify's player-control endpoints return 204 with no body on success, and 404 when
        // there's no active playback device to control - both worth surfacing distinctly.
        if (request.status === 204)
            return { ok: true };
        if (request.status === 404)
            return { ok: false, error: "No active Spotify playback device found." };
        if (request.status === 403)
            return { ok: false, error: "Spotify rejected the control request - Premium is required for playback control, and if you're using the App auth method the token needs the user-modify-playback-state scope (re-authorize to pick it up)." };
        return { ok: false, error: `Spotify returned HTTP ${request.status}.` };
    });
}
function scheduleSpotifyQueueRegeneration(request) {
    pendingSpotifyQueueRegeneration = request;
    if (spotifyQueueRegenerationTimer)
        clearTimeout(spotifyQueueRegenerationTimer);
    spotifyQueueRegenerationTimer = setTimeout(() => {
        spotifyQueueRegenerationTimer = null;
        void regenerateSpotifyQueue();
    }, SPOTIFY_QUEUE_REGEN_DELAY_MS);
    spotifyQueueRegenerationTimer.unref();
}
function regenerateSpotifyQueue() {
    return __awaiter(this, void 0, void 0, function* () {
        if (spotifyQueueRegenerationRunning)
            return;
        const regeneration = pendingSpotifyQueueRegeneration;
        pendingSpotifyQueueRegeneration = null;
        if (!regeneration || Date.now() - regeneration.requestedAt > 10000)
            return;
        spotifyQueueRegenerationRunning = true;
        try {
            if (regeneration.contextUri) {
                const elapsedMs = Math.max(0, Date.now() - regeneration.requestedAt);
                const positionMs = Math.min(24 * 60 * 60 * 1000, regeneration.positionMs + elapsedMs);
                const restarted = yield spotifyControl("PUT", "play", {
                    context_uri: regeneration.contextUri,
                    offset: { uri: `spotify:track:${regeneration.trackId}` },
                    position_ms: positionMs
                });
                if (restarted.ok) {
                    Debug_1.Debug.write(`[Spotify queue] Started a fresh ${regeneration.contextUri.split(":")[1]} queue at the manually selected track.`);
                    return;
                }
                Debug_1.Debug.write(`[Spotify queue] Full context restart failed; using the shuffle fallback: ${restarted.error || "unknown error"}`);
            }
            const freshTrack = yield spotifyControl("PUT", "play", {
                uris: [`spotify:track:${regeneration.trackId}`],
                position_ms: Math.min(24 * 60 * 60 * 1000, regeneration.positionMs + Math.max(0, Date.now() - regeneration.requestedAt))
            });
            if (freshTrack.ok) {
                Debug_1.Debug.write(`[Spotify queue] Started a fresh playback queue from the manually selected track.`);
                return;
            }
            Debug_1.Debug.write(`[Spotify queue] Fresh track context failed: ${freshTrack.error || "unknown error"}`);
            if (regeneration.shuffleMode !== "shuffle" && regeneration.shuffleMode !== "smart")
                return;
            const disabled = yield spotifyControl("PUT", "shuffle?state=false");
            if (!disabled.ok) {
                Debug_1.Debug.write(`[Spotify queue] Could not disable shuffle before regenerating: ${disabled.error || "unknown error"}`);
                return;
            }
            yield new Promise((resolve) => setTimeout(resolve, 450));
            let enabled = yield spotifyControl("PUT", "shuffle?state=true");
            if (!enabled.ok) {
                yield new Promise((resolve) => setTimeout(resolve, 750));
                enabled = yield spotifyControl("PUT", "shuffle?state=true");
            }
            if (!enabled.ok) {
                Debug_1.Debug.write(`[Spotify queue] Could not restore shuffle after regenerating: ${enabled.error || "unknown error"}`);
                return;
            }
            Debug_1.Debug.write(`[Spotify queue] Regenerated shuffled queue after manual track selection.`);
        }
        finally {
            spotifyQueueRegenerationRunning = false;
            if (pendingSpotifyQueueRegeneration)
                scheduleSpotifyQueueRegeneration(pendingSpotifyQueueRegeneration);
        }
    });
}
function quoteCmd(value) {
    return `"${value.replace(/"/g, '""')}"`;
}
function isTrustedLocalRequest(req) {
    return (0, LocalPanelSecurity_1.trustedPanelRequest)(req);
}
function restartLyricStatus() {
    // Let the launcher restart this process after the HTTP response is flushed.
    setTimeout(() => process.exit(75), 250);
}
function openSettingsPanel() {
    if (process.env.DIHLYRICS_OPEN_PANEL_THIS_RUN === "0") {
        Debug_1.Debug.write("[Panel] Browser launch skipped for an automatic restart in the same terminal.");
        return;
    }
    const firstTimeSetup = !Settings_1.Settings.onboarding.tutorialComplete;
    if (!firstTimeSetup && !Settings_1.Settings.app.openPanelOnLaunch) {
        Debug_1.Debug.write("[Panel] Automatic browser launch is disabled in General settings.");
        return;
    }
    const url = "http://127.0.0.1:8999";
    let command = "xdg-open";
    let args = [url];
    let label = command;
    if (process.platform === "win32") {
        command = process.env.ComSpec || (0, node_path_1.join)(process.env.WINDIR || "C:\\Windows", "System32", "cmd.exe");
        args = ["/d", "/s", "/c", `start "" "${url}"`];
        label = "Windows URL handler";
    }
    else if (process.platform === "darwin") {
        command = "open";
        label = "macOS open";
    }
    let fallbackAttempted = false;
    const launch = (executable, launchArgs, label, fallback = false) => {
        Debug_1.Debug.write(`[Panel] Opening settings panel at ${url} with ${label}.`);
        const tryWindowsFallback = () => {
            if (!fallback || process.platform !== "win32" || fallbackAttempted)
                return;
            fallbackAttempted = true;
            launch("rundll32.exe", ["url.dll,FileProtocolHandler", url], "Windows protocol fallback");
        };
        const child = (0, node_child_process_1.spawn)(executable, launchArgs, {
            detached: true,
            windowsHide: true,
            stdio: "ignore"
        });
        child.once("spawn", () => {
            Debug_1.Debug.write(`[Panel] ${label} accepted the settings panel launch request.`);
        });
        child.once("error", (error) => {
            Debug_1.Debug.write(`[Panel] ${label} could not open the settings panel: ${error.message}`);
            tryWindowsFallback();
        });
        child.once("exit", (code) => {
            if (code && code !== 0) {
                Debug_1.Debug.write(`[Panel] ${label} exited with code ${code}.`);
                tryWindowsFallback();
            }
        });
        child.unref();
    };
    try {
        launch(command, args, label, true);
    }
    catch (error) {
        Debug_1.Debug.write(`[Panel] Could not start the automatic panel opener: ${(error === null || error === void 0 ? void 0 : error.message) || error}`);
        if (process.platform === "win32") {
            launch("rundll32.exe", ["url.dll,FileProtocolHandler", url], "Windows URL handler");
        }
    }
}
function songOffsetKey(songName, artist) {
    return `${songName || ""}::${artist || ""}`.trim().toLowerCase();
}
function getCurrentSongOffset(playbackState) {
    if (!Settings_1.Settings.songOffsets.enabled || !Array.isArray(Settings_1.Settings.songOffsets.entries))
        return 0;
    const key = songOffsetKey(playbackState.songName, playbackState.songAuthor);
    const entry = Settings_1.Settings.songOffsets.entries.find((candidate) => candidate.key === key);
    return entry ? Number(entry.offsetMs) || 0 : 0;
}
function getFallbackEffectiveOffset(playbackState) {
    var _a;
    const manualOffset = (playbackState.contentType || "").toLowerCase() === "youtube"
        ? Number((_a = Settings_1.Settings.youtube) === null || _a === void 0 ? void 0 : _a.sendTimeOffset) || 0
        : Number(Settings_1.Settings.timings.sendTimeOffset) || 0;
    return manualOffset + getCurrentSongOffset(playbackState);
}
function getCurrentLineIndex(playbackState, effectiveOffset) {
    var _a;
    const lines = ((_a = playbackState.lyrics) === null || _a === void 0 ? void 0 : _a.lines) || [];
    if (!lines.length)
        return -1;
    const offset = effectiveOffset ? effectiveOffset() : getFallbackEffectiveOffset(playbackState);
    const position = Math.max(0, playbackState.songProgress + offset);
    let currentLineIndex = -1;
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (!line || typeof line.time !== "number")
            continue;
        if (line.time > position)
            break;
        currentLineIndex = i;
    }
    return currentLineIndex;
}
function parseYouTubeVideoId(url) {
    try {
        const parsed = new URL(url);
        if (parsed.hostname === "youtu.be")
            return parsed.pathname.slice(1);
        if (parsed.pathname.startsWith("/shorts/"))
            return parsed.pathname.split("/")[2] || "";
        if (parsed.pathname.startsWith("/embed/"))
            return parsed.pathname.split("/")[2] || "";
        return parsed.searchParams.get("v") || "";
    }
    catch (_a) {
        return "";
    }
}
function isYouTubeShortUrl(url) {
    try {
        return new URL(url).pathname.startsWith("/shorts/");
    }
    catch (_a) {
        return false;
    }
}
function startServer(playbackState, runtimeStatus, effectiveOffset, lyricsFetcher, rateLimitStatus, profileColorStatus, profileColorApply, communityUserId, channelBotStatus, applyRefreshedLyrics, hostedCommunitySnapshot, fontStyleStatus) {
    const app = (0, express_1.default)();
    app.use((req, res, next) => {
        const origin = req.get("origin") || "";
        const local = (0, LocalPanelSecurity_1.trustedPanelRequest)(req);
        const bridge = (0, LocalPanelSecurity_1.trustedPanelRequest)(Object.assign(Object.assign({}, req), { headers: Object.assign(Object.assign({}, req.headers), { origin: undefined }), socket: req.socket }))
            && (0, LocalPanelSecurity_1.trustedBridgeOrigin)(origin, req.path);
        if (!local && !bridge) {
            res.status(403).json({ ok: false, error: "Local panel access only." });
            return;
        }
        res.setHeader("Content-Security-Policy", "frame-ancestors 'self'");
        if (bridge) {
            res.setHeader("Access-Control-Allow-Origin", origin);
            res.setHeader("Vary", "Origin");
            res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Dihlyrics-Extension");
            res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
        }
        if (req.method === "OPTIONS") {
            res.sendStatus(204);
            return;
        }
        next();
    });
    require("../LyricsifyBrowser").mountLyricsifyBrowser(app, express_1.default, {
        trusted: isTrustedLocalRequest,
        track: () => ({ name: playbackState === null || playbackState === void 0 ? void 0 : playbackState.songName, artist: playbackState === null || playbackState === void 0 ? void 0 : playbackState.songAuthor }),
        apply: (name, artist, lyrics) => {
            if (!lyricsFetcher)
                throw new Error("Lyric cache is not available yet.");
            lyricsFetcher.applyResearchedLyrics(name, artist, lyrics, "Lyricsify (browser beta)");
            if (applyRefreshedLyrics)
                applyRefreshedLyrics(name, artist, lyrics);
            else
                playbackState === null || playbackState === void 0 ? void 0 : playbackState.applyLyricsForSong(name, artist, lyrics);
        }
    });
    const httpServer = (0, node_http_1.createServer)(app);
    const wss = new ws_1.WebSocketServer({
        server: httpServer,
        path: "/ws",
        maxPayload: 1024 * 1024,
        verifyClient: ({ req }) => (0, LocalPanelSecurity_1.trustedPanelRequest)(req)
    });
    require("../CommunityChat").mountCommunityChat(app, express_1.default, { trusted: isTrustedLocalRequest, cacheLibrary: () => lyricsFetcher === null || lyricsFetcher === void 0 ? void 0 : lyricsFetcher.exportCacheLibrary() });
    const lyricsResearchSessions = new Map();
    const lyricsResearchSessionTtlMs = 10 * 60 * 1000;
    const cleanupLyricsResearchSessions = () => {
        const cutoff = Date.now() - lyricsResearchSessionTtlMs;
        for (const [researchId, session] of lyricsResearchSessions) {
            if (session.createdAt < cutoff)
                lyricsResearchSessions.delete(researchId);
        }
    };
    let emojiRefreshPromise = null;
    const refreshEmojiCache = (token) => {
        if (emojiRefreshPromise)
            return emojiRefreshPromise;
        emojiRefreshPromise = EmojiCache_1.EmojiCache.refresh(token).finally(() => {
            emojiRefreshPromise = null;
        });
        return emojiRefreshPromise;
    };
    const refreshEmojiCacheIfStale = () => __awaiter(this, void 0, void 0, function* () {
        var _a, _b;
        const token = (_a = Settings_1.Settings.credentials.token) === null || _a === void 0 ? void 0 : _a.trim();
        if (!token)
            return;
        const fetchedAt = Number((_b = EmojiCache_1.EmojiCache.load()) === null || _b === void 0 ? void 0 : _b.fetchedAt) || 0;
        const now = Date.now();
        const cacheIsFresh = fetchedAt > 0 && fetchedAt <= now && now - fetchedAt < EMOJI_REFRESH_INTERVAL_MS;
        if (cacheIsFresh)
            return;
        try {
            const data = yield refreshEmojiCache(token);
            Debug_1.Debug.write(`[Emoji Cache] Scheduled refresh loaded ${data.guilds.length} servers.`);
        }
        catch (error) {
            Debug_1.Debug.write(`[Emoji Cache] Scheduled refresh failed: ${(error === null || error === void 0 ? void 0 : error.message) || error}`);
        }
    });
    const emojiRefreshTimer = setInterval(refreshEmojiCacheIfStale, EMOJI_REFRESH_CHECK_INTERVAL_MS);
    emojiRefreshTimer.unref();
    void refreshEmojiCacheIfStale();
    app.use("/", express_1.default.static((0, node_path_1.join)(__dirname, "../../static")));
    app.get("/", (req, res) => {
        res.sendFile((0, node_path_1.join)(__dirname, "../../static/index.html"));
    });
    app.get("/api/emojis", (req, res) => {
        const data = EmojiCache_1.EmojiCache.load();
        res.json(data || { guilds: [], emojisByGuild: {}, fetchedAt: 0 });
    });
    app.get("/api/community/self", (req, res) => {
        if (!isTrustedLocalRequest(req)) {
            res.status(403).json({ userId: "" });
            return;
        }
        res.json({
            userId: RuntimePolicy_1.RuntimePolicy.isOwnerDevice() ? (communityUserId === null || communityUserId === void 0 ? void 0 : communityUserId()) || "" : ""
        });
    });
    app.get("/api/equicord/font-state", (_req, res) => {
        var _a;
        res.json({
            fontStyle: (fontStyleStatus === null || fontStyleStatus === void 0 ? void 0 : fontStyleStatus()) || "none",
            cycling: !!((_a = Settings_1.Settings.view.advanced.fontCycle) === null || _a === void 0 ? void 0 : _a.enabled)
        });
    });
    app.get("/api/channel-bot/status", (req, res) => {
        if (!isTrustedLocalRequest(req)) {
            res.status(403).json({ ok: false, status: "Local panel access only." });
            return;
        }
        res.json({ ok: true, status: (channelBotStatus === null || channelBotStatus === void 0 ? void 0 : channelBotStatus()) || "Disabled" });
    });
    app.post("/api/channel-bot/check", express_1.default.json(), (req, res) => __awaiter(this, void 0, void 0, function* () {
        if (!isTrustedLocalRequest(req)) {
            res.status(403).json({ ok: false, status: "Local panel access only." });
            return;
        }
        res.json(yield ChannelLyricsBot_1.ChannelLyricsBot.inspectConfiguration());
    }));
    app.post("/api/channel-bot/invite", express_1.default.json(), (req, res) => __awaiter(this, void 0, void 0, function* () {
        if (!isTrustedLocalRequest(req)) {
            res.status(403).json({ ok: false, status: "Local panel access only." });
            return;
        }
        res.json(yield ChannelLyricsBot_1.ChannelLyricsBot.createInvite());
    }));
    app.post("/api/channel-bot/test", express_1.default.json(), (req, res) => __awaiter(this, void 0, void 0, function* () {
        if (!isTrustedLocalRequest(req)) {
            res.status(403).json({ ok: false, status: "Local panel access only." });
            return;
        }
        res.json(yield ChannelLyricsBot_1.ChannelLyricsBot.sendTestMessage());
    }));
    app.post("/api/channel-bot/hosted/enroll", express_1.default.json(), (req, res) => __awaiter(this, void 0, void 0, function* () {
        if (!isTrustedLocalRequest(req)) {
            res.status(403).json({ ok: false, status: "Local panel access only." });
            return;
        }
        res.json(yield HostedChannelBot_1.HostedChannelBot.enroll((yield hostedCommunitySnapshot === null || hostedCommunitySnapshot === void 0 ? void 0 : hostedCommunitySnapshot()) || null));
    }));
    app.get("/api/channel-bot/hosted/status", (req, res) => __awaiter(this, void 0, void 0, function* () {
        if (!isTrustedLocalRequest(req)) {
            res.status(403).json({ ok: false, status: "Local panel access only." });
            return;
        }
        res.json(yield HostedChannelBot_1.HostedChannelBot.status());
    }));
    app.post("/api/channel-bot/hosted/stop", express_1.default.json(), (req, res) => __awaiter(this, void 0, void 0, function* () {
        if (!isTrustedLocalRequest(req)) {
            res.status(403).json({ ok: false, status: "Local panel access only." });
            return;
        }
        res.json(yield HostedChannelBot_1.HostedChannelBot.stop());
    }));
    app.delete("/api/channel-bot/hosted", express_1.default.json(), (req, res) => __awaiter(this, void 0, void 0, function* () {
        if (!isTrustedLocalRequest(req)) {
            res.status(403).json({ ok: false, status: "Local panel access only." });
            return;
        }
        res.json(yield HostedChannelBot_1.HostedChannelBot.remove());
    }));
    app.post("/api/emojis/refresh", express_1.default.json(), (req, res) => __awaiter(this, void 0, void 0, function* () {
        if (!Settings_1.Settings.credentials.token) {
            res.status(400).json({ error: "No token configured." });
            return;
        }
        try {
            const data = yield refreshEmojiCache(Settings_1.Settings.credentials.token);
            res.json(data);
        }
        catch (e) {
            res.status(500).json({ error: (e === null || e === void 0 ? void 0 : e.message) || "Failed to refresh emojis." });
        }
    }));
    app.post("/api/spotify/check-cookie", express_1.default.json(), (req, res) => __awaiter(this, void 0, void 0, function* () {
        var _a;
        if (!((_a = Settings_1.Settings.credentials.spotifyCookie) === null || _a === void 0 ? void 0 : _a.trim())) {
            res.status(400).json({ ok: false, error: "No cookie configured." });
            return;
        }
        try {
            const ok = yield SpotifyService_1.SpotifyService.refreshViaCookie();
            if (!ok) {
                res.json({
                    ok: false,
                    error: SpotifyService_1.SpotifyService.lastCookieError || "Spotify cookie authentication failed."
                });
                return;
            }
            res.json({ ok: true, expiresAt: SpotifyService_1.SpotifyService.tokenExpiresAt });
        }
        catch (e) {
            res.status(500).json({ ok: false, error: (e === null || e === void 0 ? void 0 : e.message) || "Request to Spotify failed." });
        }
    }));
    app.post("/api/playback/:action", express_1.default.json(), (req, res) => __awaiter(this, void 0, void 0, function* () {
        const action = req.params.action;
        const map = {
            play: ["PUT", "play"],
            pause: ["PUT", "pause"],
            next: ["POST", "next"],
            previous: ["POST", "previous"]
        };
        const entry = map[action];
        if (!entry) {
            res.status(400).json({ ok: false, error: "Unknown action." });
            return;
        }
        if (isYouTubeExtensionContent((playbackState === null || playbackState === void 0 ? void 0 : playbackState.contentType) || "")) {
            const command = YouTubePlaybackBridge_1.YouTubePlaybackBridge.queueControl(action);
            res.json({ ok: true, source: "youtube", command });
            return;
        }
        const result = yield spotifyControl(entry[0], entry[1]);
        res.status(result.ok ? 200 : 400).json(result);
    }));
    app.get("/api/youtube/status", (req, res) => {
        res.json({
            ok: true,
            source: Settings_1.Settings.playback.source,
            latest: YouTubePlaybackBridge_1.YouTubePlaybackBridge.getLatest()
        });
    });
    app.get("/api/youtube/control", (req, res) => {
        const afterId = Number(req.query.afterId) || 0;
        res.json({
            ok: true,
            command: YouTubePlaybackBridge_1.YouTubePlaybackBridge.getControl(afterId)
        });
    });
    app.post("/api/youtube/transcript", express_1.default.json({ limit: "2mb" }), (req, res) => __awaiter(this, void 0, void 0, function* () {
        var _a, _b, _c, _d, _e, _f;
        const videoUrl = String(((_a = req.body) === null || _a === void 0 ? void 0 : _a.videoUrl) || ((_b = req.body) === null || _b === void 0 ? void 0 : _b.url) || "").trim();
        const videoId = String(((_c = req.body) === null || _c === void 0 ? void 0 : _c.videoId) || parseYouTubeVideoId(videoUrl)).trim();
        const captionTracks = Array.isArray((_d = req.body) === null || _d === void 0 ? void 0 : _d.captionTracks) ? req.body.captionTracks : [];
        const isShort = !!((_e = req.body) === null || _e === void 0 ? void 0 : _e.isShort) || isYouTubeShortUrl(videoUrl);
        if (!videoId) {
            res.status(400).json({ ok: false, error: "Missing YouTube videoId or videoUrl." });
            return;
        }
        if (isShort && ((_f = Settings_1.Settings.youtube) === null || _f === void 0 ? void 0 : _f.enableShortsTranscripts) === false) {
            res.status(404).json({ ok: false, error: "Shorts transcript fallback is disabled in the YouTube settings." });
            return;
        }
        try {
            const source = new YouTubeTranscriptSource_1.YouTubeTranscriptSource();
            const transcript = yield source.getTranscript(videoId, videoUrl, captionTracks, { isShort });
            res.json({
                ok: true,
                title: transcript.title,
                captions: transcript.captions,
                source: transcript.source
            });
        }
        catch (e) {
            res.status(404).json({
                ok: false,
                error: (e === null || e === void 0 ? void 0 : e.message) || "No transcript found."
            });
        }
    }));
    app.post("/api/youtube/playback", express_1.default.json({ limit: "2mb" }), (req, res) => {
        const snapshot = YouTubePlaybackBridge_1.YouTubePlaybackBridge.update(req.body || {});
        if (!snapshot) {
            res.status(400).json({ ok: false, error: "Missing YouTube url, videoId, or title." });
            return;
        }
        res.json({ ok: true, receivedAt: snapshot.receivedAt });
    });
    app.post("/api/restart", express_1.default.json(), (req, res) => {
        res.json({ ok: true, message: "Restarting dihlyrics." });
        restartLyricStatus();
    });
    app.get("/api/playback-bridge/config", (req, res) => {
        if (req.get("X-Dihlyrics-Extension") !== "playback-bridge") {
            res.status(403).json({ ok: false });
            return;
        }
        res.json({
            ok: true,
            enabled: Settings_1.Settings.channelBot.hostedEnabled === true,
            serverUrl: "https://api.moddest.uk",
            hostedId: Settings_1.Settings.channelBot.hostedId,
            bridgeToken: Settings_1.Settings.channelBot.hostedBridgeToken
        });
    });
    app.get("/api/equicord/status", (req, res) => {
        if (!isTrustedLocalRequest(req)) {
            res.sendStatus(403);
            return;
        }
        res.json(EquicordInstaller_1.EquicordInstaller.getStatus((0, node_path_1.join)(__dirname, "../..")));
    });
    app.post("/api/equicord/install", express_1.default.json(), (req, res) => {
        if (!isTrustedLocalRequest(req)) {
            res.sendStatus(403);
            return;
        }
        if (!EquicordInstaller_1.EquicordInstaller.start((0, node_path_1.join)(__dirname, "../.."))) {
            res.status(409).json({ ok: false, error: "An Equicord build is already running." });
            return;
        }
        res.status(202).json({ ok: true, message: "Equicord build started." });
    });
    app.post("/api/spotify/playback", express_1.default.json({ limit: "100kb" }), (req, res) => {
        const snapshot = SpotifyPlaybackBridge_1.SpotifyPlaybackBridge.update(req.body || {});
        res.json({
            ok: true,
            playbackRate: snapshot.playbackRate,
            playerCount: snapshot.players.length,
            receivedAt: snapshot.receivedAt
        });
    });
    app.post("/api/spotify/queue/regenerate", express_1.default.json({ limit: "5kb" }), (req, res) => {
        var _a, _b, _c, _d;
        if (req.get("X-Dihlyrics-Extension") !== "playback-bridge") {
            res.status(403).json({ ok: false, error: "Extension request header is missing." });
            return;
        }
        const trackId = String(((_a = req.body) === null || _a === void 0 ? void 0 : _a.trackId) || "").trim();
        const shuffleMode = String(((_b = req.body) === null || _b === void 0 ? void 0 : _b.shuffleMode) || "");
        const contextUri = String(((_c = req.body) === null || _c === void 0 ? void 0 : _c.contextUri) || "").trim();
        const requestedPositionMs = Number((_d = req.body) === null || _d === void 0 ? void 0 : _d.positionMs);
        if (!/^[A-Za-z0-9]{10,64}$/.test(trackId)
            || !["off", "shuffle", "smart", "unknown"].includes(shuffleMode)
            || (contextUri && !/^spotify:(?:playlist|album):[A-Za-z0-9]+$/.test(contextUri))
            || !Number.isFinite(requestedPositionMs)) {
            res.status(400).json({ ok: false, error: "Invalid Spotify queue regeneration request." });
            return;
        }
        scheduleSpotifyQueueRegeneration({
            trackId,
            contextUri,
            positionMs: Math.max(0, Math.min(24 * 60 * 60 * 1000, Math.round(requestedPositionMs))),
            shuffleMode: shuffleMode,
            requestedAt: Date.now()
        });
        Debug_1.Debug.write(`[Spotify queue] Received a manual track selection (${contextUri || `no context, ${shuffleMode}`}).`);
        res.status(202).json({ ok: true, scheduled: true, mode: contextUri ? "context" : "track" });
    });
    app.post("/api/profile-color/apply", express_1.default.json(), (req, res) => __awaiter(this, void 0, void 0, function* () {
        if (!isTrustedLocalRequest(req)) {
            res.sendStatus(403);
            return;
        }
        if (!profileColorApply) {
            res.status(503).json({ ok: false, error: "Profile color updates are unavailable." });
            return;
        }
        const result = yield profileColorApply();
        res.status(result.ok ? 200 : 400).json(result.ok
            ? result
            : Object.assign(Object.assign({}, result), { error: result.status }));
    }));
    app.get("/api/export/github/status", (req, res) => {
        res.json({ available: RuntimePolicy_1.RuntimePolicy.isOwnerDevice() });
    });
    app.get("/api/export/github", (req, res) => {
        if (!RuntimePolicy_1.RuntimePolicy.isOwnerDevice()) {
            res.sendStatus(404);
            return;
        }
        GithubExporter_1.GithubExporter.stream((0, node_path_1.join)(__dirname, "../.."), res);
    });
    app.get("/api/cache/mega-export", (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            if (!lyricsFetcher)
                throw new Error("Cache is not ready");
            res.attachment("dihlyrics-cache-library.json.br").type("application/octet-stream").send(yield (0, MegaCacheExport_1.exportMegaCache)(lyricsFetcher.exportCacheLibrary()));
        }
        catch (_a) {
            res.status(500).json({ ok: false, error: "Compressed cache export failed." });
        }
    }));
    app.post("/api/cache/mega-import", express_1.default.raw({ type: "application/octet-stream", limit: "32mb" }), (req, res) => {
        try {
            const songs = MegaCacheSource_1.MegaCacheSource.importArchive(req.body);
            res.json({ ok: true, songs });
        }
        catch (_a) {
            res.status(400).json({ ok: false, error: "Choose a valid compressed cache library under 32 MB." });
        }
    });
    app.get("/api/cache/export", (req, res) => {
        if (!lyricsFetcher) {
            res.status(503).json({ ok: false, error: "The lyric cache is not available yet." });
            return;
        }
        try {
            const library = lyricsFetcher.exportCacheLibrary();
            res.attachment("dihlyrics-cache-library.json").type("json").send(JSON.stringify(library, null, 2));
        }
        catch (_a) {
            res.status(500).json({ ok: false, error: "Could not export the lyric cache. Check that the cache folder is readable." });
        }
    });
    app.post("/api/cache/undo", express_1.default.json(), (req, res) => {
        var _a, _b, _c;
        if (!lyricsFetcher) {
            res.status(500).json({ ok: false, error: "Cache undo is not available." });
            return;
        }
        const songName = String(((_a = req.body) === null || _a === void 0 ? void 0 : _a.songName) || (playbackState === null || playbackState === void 0 ? void 0 : playbackState.songName) || "").trim();
        const songAuthor = String(((_b = req.body) === null || _b === void 0 ? void 0 : _b.songAuthor) || (playbackState === null || playbackState === void 0 ? void 0 : playbackState.songAuthor) || "").trim();
        if (!songName) {
            res.status(400).json({ ok: false, error: "No current song is available." });
            return;
        }
        if (!lyricsFetcher.hasCacheUndo(songName, songAuthor)) {
            res.status(404).json({ ok: false, error: "No cache backup found for this song." });
            return;
        }
        const restored = lyricsFetcher.undoLastCacheOverwrite(songName, songAuthor);
        if (!restored) {
            res.status(500).json({ ok: false, error: "Cache backup could not be restored." });
            return;
        }
        (applyRefreshedLyrics === null || applyRefreshedLyrics === void 0 ? void 0 : applyRefreshedLyrics(songName, songAuthor, restored))
            || (playbackState === null || playbackState === void 0 ? void 0 : playbackState.applyLyricsForSong(songName, songAuthor, restored));
        res.json({
            ok: true,
            message: `Restored previous cache for ${songName}.`,
            appName: restored.appName || "unknown",
            lines: ((_c = restored.lines) === null || _c === void 0 ? void 0 : _c.length) || 0
        });
    });
    app.post("/api/cache/research", express_1.default.json(), (req, res) => __awaiter(this, void 0, void 0, function* () {
        var _a, _b;
        if (!isTrustedLocalRequest(req)) {
            res.sendStatus(403);
            return;
        }
        if (!lyricsFetcher) {
            res.status(500).json({ ok: false, error: "Manual cache re-search is not available." });
            return;
        }
        const songName = String(((_a = req.body) === null || _a === void 0 ? void 0 : _a.songName) || (playbackState === null || playbackState === void 0 ? void 0 : playbackState.songName) || "").trim();
        const songAuthor = String(((_b = req.body) === null || _b === void 0 ? void 0 : _b.songAuthor) || (playbackState === null || playbackState === void 0 ? void 0 : playbackState.songAuthor) || "").trim();
        if (!songName) {
            res.status(400).json({ ok: false, error: "No current song is available." });
            return;
        }
        try {
            const research = yield lyricsFetcher.researchLyricsFromAllSources(songName, songAuthor);
            if (!research.candidates.length) {
                res.status(404).json({
                    ok: false,
                    error: "No usable lyrics were found. The existing cache was kept.",
                    attempts: research.attempts
                });
                return;
            }
            cleanupLyricsResearchSessions();
            const researchId = (0, node_crypto_1.randomUUID)();
            lyricsResearchSessions.set(researchId, {
                songName,
                songAuthor,
                createdAt: Date.now(),
                candidates: research.candidates
            });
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
            });
        }
        catch (_c) {
            res.status(500).json({ ok: false, error: "The lyric sources could not be searched right now." });
        }
    }));
    app.post("/api/cache/research/apply", express_1.default.json(), (req, res) => {
        var _a, _b, _c;
        if (!isTrustedLocalRequest(req)) {
            res.sendStatus(403);
            return;
        }
        if (!lyricsFetcher) {
            res.status(500).json({ ok: false, error: "Manual cache selection is not available." });
            return;
        }
        cleanupLyricsResearchSessions();
        const researchId = String(((_a = req.body) === null || _a === void 0 ? void 0 : _a.researchId) || "").trim();
        const candidateIndex = Number((_b = req.body) === null || _b === void 0 ? void 0 : _b.candidateIndex);
        const session = lyricsResearchSessions.get(researchId);
        if (!session) {
            res.status(404).json({ ok: false, error: "These search results expired. Search the sources again." });
            return;
        }
        if (!Number.isInteger(candidateIndex) || candidateIndex < 0 || candidateIndex >= session.candidates.length) {
            res.status(400).json({ ok: false, error: "That lyric result is not available." });
            return;
        }
        const selected = session.candidates[candidateIndex];
        try {
            lyricsFetcher.applyResearchedLyrics(session.songName, session.songAuthor, selected.lyrics, selected.sourceName);
            const appliedToActiveState = (applyRefreshedLyrics === null || applyRefreshedLyrics === void 0 ? void 0 : applyRefreshedLyrics(session.songName, session.songAuthor, selected.lyrics))
                || (playbackState === null || playbackState === void 0 ? void 0 : playbackState.applyLyricsForSong(session.songName, session.songAuthor, selected.lyrics))
                || false;
            lyricsResearchSessions.delete(researchId);
            res.json({
                ok: true,
                message: `Saved ${selected.sourceName} lyrics for ${session.songName}${appliedToActiveState ? " and updated the live lyrics" : ""}.`,
                appName: selected.sourceName,
                lines: ((_c = selected.lyrics.lines) === null || _c === void 0 ? void 0 : _c.length) || 0
            });
        }
        catch (_d) {
            res.status(500).json({ ok: false, error: "The selected lyrics could not be saved." });
        }
    });
    app.post("/api/lyrics-json/convert", express_1.default.json({ limit: "5mb" }), (req, res) => {
        if (!isTrustedLocalRequest(req)) {
            res.sendStatus(403);
            return;
        }
        try {
            const result = LyricsJsonConverter_1.LyricsJsonConverter.convert(req.body || {});
            res.json(Object.assign(Object.assign({ ok: true }, result), { json: JSON.stringify(result.data, null, 2) }));
        }
        catch (error) {
            res.status(400).json({ ok: false, error: (error === null || error === void 0 ? void 0 : error.message) || "Lyrics conversion failed." });
        }
    });
    app.post("/api/lyrics-json/save", express_1.default.json({ limit: "5mb" }), (req, res) => {
        if (!isTrustedLocalRequest(req)) {
            res.sendStatus(403);
            return;
        }
        try {
            const result = LyricsJsonConverter_1.LyricsJsonConverter.save(process.cwd(), req.body || {});
            res.json(Object.assign(Object.assign({ ok: true }, result), { json: JSON.stringify(result.data, null, 2), message: `Saved ${result.lineCount} lines to ${result.relativeCachePath}.` }));
        }
        catch (error) {
            res.status(400).json({ ok: false, error: (error === null || error === void 0 ? void 0 : error.message) || "Lyrics cache save failed." });
        }
    });
    app.get("/callback", (req, res) => {
        if (Settings_1.Settings.credentials.useExternalAuthServer) {
            if (!req.query.refresh_token)
                return res.sendStatus(401);
            const refreshToken = req.query.refresh_token;
            Settings_1.Settings.credentials.refreshToken = refreshToken;
            Settings_1.Settings.save();
        }
        else {
            if (!req.query.code)
                return res.sendStatus(401);
            const code = req.query.code;
            Settings_1.Settings.credentials.code = code;
            SpotifyService_1.SpotifyService.exchange().then(() => Settings_1.Settings.save());
        }
        res.send("OK. You can close this page now.");
    });
    wss.on("connection", (ws) => {
        ws.on("message", (data) => {
            var _a, _b;
            let settings;
            try {
                settings = JSON.parse(data.toString());
            }
            catch (_c) {
                ws.close(1007, "Invalid settings JSON");
                return;
            }
            if (!(0, LocalPanelSecurity_1.validSettingsMessage)(settings, {
                credentials: Settings_1.Settings.credentials, view: Settings_1.Settings.view, timings: Settings_1.Settings.timings,
                update: Settings_1.Settings.update, sources: Settings_1.Settings.sources, playback: Settings_1.Settings.playback,
                youtube: Settings_1.Settings.youtube, channelBot: Settings_1.Settings.channelBot, gateway: Settings_1.Settings.gateway,
                statusFlash: Settings_1.Settings.statusFlash, statusEmojis: Settings_1.Settings.statusEmojis,
                profileColor: Settings_1.Settings.profileColor, statusOutput: Settings_1.Settings.statusOutput,
                pauseStatus: Settings_1.Settings.pauseStatus, noLyricsBehavior: Settings_1.Settings.noLyricsBehavior,
                terminal: Settings_1.Settings.terminal, songOffsets: Settings_1.Settings.songOffsets, privacy: Settings_1.Settings.privacy,
                songRules: Settings_1.Settings.songRules, panelTheme: Settings_1.Settings.panelTheme, profiles: Settings_1.Settings.profiles,
                onboarding: Settings_1.Settings.onboarding, app: Settings_1.Settings.app, communityProfiles: Settings_1.Settings.communityProfiles
            })) {
                ws.close(1008, "Invalid settings structure");
                return;
            }
            // Not typed but it's necessary
            Settings_1.Settings.credentials = settings.credentials;
            Settings_1.Settings.sanitizeCredentials();
            Settings_1.Settings.view = settings.view;
            Settings_1.Settings.timings = settings.timings;
            Settings_1.Settings.update = {
                enableAutoupdate: RuntimePolicy_1.RuntimePolicy.automaticUpdates(!!((_a = settings.update) === null || _a === void 0 ? void 0 : _a.enableAutoupdate)),
                userConfigured: !!((_b = settings.update) === null || _b === void 0 ? void 0 : _b.userConfigured)
            };
            if (settings.sources)
                Settings_1.Settings.sources = settings.sources;
            if (settings.playback)
                Settings_1.Settings.playback = settings.playback;
            if (settings.youtube)
                Settings_1.Settings.youtube = Object.assign(Object.assign({}, Settings_1.Settings.youtube), settings.youtube);
            if (settings.channelBot) {
                Settings_1.Settings.channelBot = Object.assign(Object.assign(Object.assign({}, Settings_1.Settings.channelBot), settings.channelBot), { enabled: !!settings.channelBot.enabled, showOnline: settings.channelBot.showOnline !== false, showListeningActivity: settings.channelBot.showListeningActivity !== false, changeAvatar: settings.channelBot.changeAvatar !== false, useFonts: settings.channelBot.useFonts !== false, botToken: ChannelLyricsBot_1.ChannelLyricsBot.normalizeBotToken(settings.channelBot.botToken), channelId: String(settings.channelBot.channelId || "").trim(), targetUserId: String(settings.channelBot.targetUserId || "").trim(), lyricOffsetMs: Math.max(-30000, Math.min(30000, Math.round(Number(settings.channelBot.lyricOffsetMs) || 0))) });
            }
            if (settings.gateway)
                Settings_1.Settings.gateway = Object.assign(Object.assign({}, Settings_1.Settings.gateway), settings.gateway);
            if (settings.statusFlash)
                Settings_1.Settings.statusFlash = Object.assign(Object.assign({}, Settings_1.Settings.statusFlash), settings.statusFlash);
            if (settings.statusEmojis)
                Settings_1.Settings.statusEmojis = Object.assign(Object.assign({}, Settings_1.Settings.statusEmojis), settings.statusEmojis);
            if (settings.profileColor) {
                Settings_1.Settings.profileColor = Object.assign(Object.assign({}, Settings_1.Settings.profileColor), { enabled: !!settings.profileColor.enabled, songsPerShift: Math.max(1, Math.min(10000, Math.round(Number(settings.profileColor.songsPerShift) || 50))), qualifyingListenSeconds: Math.max(1, Math.min(3600, Math.round(Number(settings.profileColor.qualifyingListenSeconds) || 50))), accentHueShift: Math.max(-360, Math.min(360, Number(settings.profileColor.accentHueShift) || 30)) });
            }
            if (settings.statusOutput)
                Settings_1.Settings.statusOutput = Object.assign(Object.assign({}, Settings_1.Settings.statusOutput), settings.statusOutput);
            if (settings.pauseStatus)
                Settings_1.Settings.pauseStatus = Object.assign(Object.assign({}, Settings_1.Settings.pauseStatus), settings.pauseStatus);
            if (settings.noLyricsBehavior)
                Settings_1.Settings.noLyricsBehavior = Object.assign(Object.assign({}, Settings_1.Settings.noLyricsBehavior), settings.noLyricsBehavior);
            if (settings.terminal)
                Settings_1.Settings.terminal = Object.assign(Object.assign({}, Settings_1.Settings.terminal), settings.terminal);
            if (settings.songOffsets)
                Settings_1.Settings.songOffsets = Object.assign(Object.assign({}, Settings_1.Settings.songOffsets), settings.songOffsets);
            if (settings.privacy)
                Settings_1.Settings.privacy = Object.assign(Object.assign({}, Settings_1.Settings.privacy), settings.privacy);
            if (settings.songRules)
                Settings_1.Settings.songRules = Object.assign(Object.assign({}, Settings_1.Settings.songRules), settings.songRules);
            if (settings.panelTheme)
                Settings_1.Settings.panelTheme = Object.assign(Object.assign({}, Settings_1.Settings.panelTheme), settings.panelTheme);
            if (settings.profiles)
                Settings_1.Settings.profiles = Object.assign(Object.assign({}, Settings_1.Settings.profiles), settings.profiles);
            if (settings.onboarding)
                Settings_1.Settings.onboarding = Object.assign(Object.assign({}, Settings_1.Settings.onboarding), settings.onboarding);
            if (settings.app)
                Settings_1.Settings.app = Object.assign(Object.assign({}, Settings_1.Settings.app), settings.app);
            if (settings.communityProfiles)
                Settings_1.Settings.communityProfiles = Object.assign(Object.assign({}, Settings_1.Settings.communityProfiles), settings.communityProfiles);
            Settings_1.Settings.save();
            ws.send(JSON.stringify({ type: "settingsSaved", saveId: settings.clientSaveId }));
        });
        const settings = JSON.stringify({
            type: "settings",
            data: {
                credentials: Settings_1.Settings.credentials,
                view: Settings_1.Settings.view,
                timings: Settings_1.Settings.timings,
                update: Settings_1.Settings.update,
                sources: Settings_1.Settings.sources,
                playback: Settings_1.Settings.playback,
                youtube: Settings_1.Settings.youtube,
                channelBot: Settings_1.Settings.channelBot,
                gateway: Settings_1.Settings.gateway,
                statusFlash: Settings_1.Settings.statusFlash,
                statusEmojis: Settings_1.Settings.statusEmojis,
                profileColor: Settings_1.Settings.profileColor,
                statusOutput: Settings_1.Settings.statusOutput,
                pauseStatus: Settings_1.Settings.pauseStatus,
                noLyricsBehavior: Settings_1.Settings.noLyricsBehavior,
                terminal: Settings_1.Settings.terminal,
                songOffsets: Settings_1.Settings.songOffsets,
                privacy: Settings_1.Settings.privacy,
                songRules: Settings_1.Settings.songRules,
                panelTheme: Settings_1.Settings.panelTheme,
                profiles: Settings_1.Settings.profiles,
                onboarding: Settings_1.Settings.onboarding,
                app: Settings_1.Settings.app,
                communityProfiles: Settings_1.Settings.communityProfiles,
                runtime: {
                    automaticUpdatesBlocked: RuntimePolicy_1.RuntimePolicy.blocksAutomaticUpdates()
                }
            }
        });
        ws.send(settings);
    });
    // Pushes live song/lyrics info to any connected panel clients so the Now Playing
    // sidebar can render without polling. Cheap enough to just always run - it's a no-op
    // when nobody's connected, and the payload's small.
    if (playbackState) {
        setInterval(() => {
            var _a;
            if (!wss.clients.size)
                return;
            const currentLineIndex = getCurrentLineIndex(playbackState, effectiveOffset);
            const currentSongOffsetKey = songOffsetKey(playbackState.songName, playbackState.songAuthor);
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
                        : Settings_1.Settings.playback.source,
                    canControl: isYouTubeExtensionContent(playbackState.contentType)
                        || Settings_1.Settings.playback.source === "spotify"
                        || Settings_1.Settings.playback.source === "spotifyDiscord"
                        || Settings_1.Settings.playback.source === "youtube",
                    songOffsetKey: currentSongOffsetKey,
                    lines: ((_a = playbackState.lyrics) === null || _a === void 0 ? void 0 : _a.lines) || [],
                    currentLineIndex,
                    gateway: runtimeStatus ? runtimeStatus() : null,
                    rateLimit: rateLimitStatus ? rateLimitStatus() : null,
                    profileColor: profileColorStatus ? profileColorStatus() : null
                }
            });
            wss.clients.forEach((client) => {
                if (client.readyState === ws_1.WebSocket.OPEN)
                    client.send(payload);
            });
        }, 500);
    }
    httpServer.listen(8999, "127.0.0.1", () => {
        const panelLaunchTimer = setTimeout(openSettingsPanel, 400);
        panelLaunchTimer.unref();
    });
}
function isYouTubeExtensionContent(contentType) {
    return ["youtube", "youtubemusic"].includes(String(contentType || "").toLowerCase());
}

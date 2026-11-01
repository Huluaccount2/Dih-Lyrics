import { readFileSync, writeFileSync } from "node:fs"
import { Debug } from "./Debug"
import { EmojiRotationSettings } from "./EmojiCache"
import { RuntimePolicy } from "./RuntimePolicy"
import { FONT_STYLES } from "./TextStyle"

interface SmartMergeSettings {
    enabled: boolean
    maxCombinedWords: number
    soloWordThreshold: number
}

interface RateLimitSettings {
    enabled: boolean
    autoBackoff: boolean
    backoffDurationMs: number
    minSendInterval: number
    mergeLines: boolean
    mergeLineCount: number
    smartMerge: SmartMergeSettings
}

export const DEFAULT_SOURCE_ORDER = ["MegaCache", "LrcLib", "Spotify", "QQMusic", "NetEase", "Musixmatch", "Genius", "Kugou", "LyricsifyBrowser"]

interface SourcesSettings {
    enableMegaCache: boolean
    enableSpotify: boolean
    enableLrcLib: boolean
    enableQQMusic: boolean
    enableNetEase: boolean
    enableGenius: boolean
    enableKugou: boolean
    enableMusixmatch: boolean
    enableLyricsifyBrowser: boolean
    order: string[]
    cacheReload: {
        enabled: boolean
        listensBeforeReload: number
        exemptions: string
        listenCounts: Record<string, number>
    }
}

export class Settings {
    private static readonly supportedPlaybackSources = ["spotify", "spotifyDiscord", "discordPresence", "youtube"]

    public static credentials = {
        token: "",
        cookies: "",
        clientID: "",
        clientSecret: "",
        useExternalAuthServer: "",
        code: "",
        refreshToken: "",
        uuid: "",
        customRedirectUri: "",
        // Auto-generated/managed by MusixmatchSource - not user-editable.
        musixmatchToken: "",
        // Alternative to the clientID/clientSecret app flow above: "app" (default, existing
        // OAuth flow) or "cookie" (use spotifyCookie below instead - no app registration).
        spotifyAuthMethod: "app",
        // The sp_dc cookie value from a logged-in open.spotify.com session. Only used when
        // spotifyAuthMethod is "cookie".
        spotifyCookie: ""
    }

    public static sources: SourcesSettings = {
        enableMegaCache: true,
        enableSpotify: true,
        enableLrcLib: true,
        enableQQMusic: true,
        enableNetEase: true,
        enableGenius: false,
        enableKugou: false,
        enableMusixmatch: false,
        enableLyricsifyBrowser: false,
        order: [...DEFAULT_SOURCE_ORDER],
        cacheReload: {
            enabled: false,
            listensBeforeReload: 5,
            exemptions: "",
            listenCounts: {}
        }
    }

    public static playback = {
        // "spotify": poll the Spotify Web API directly (needs the app credentials above).
        // "discordPresence": read your "Listening to Spotify" activity off your own Discord
        // presence instead - no Spotify app/OAuth needed, but requires being in a Discord
        // server for presence events to reach this connection, and is a little less precise
        // (see GatewayPresenceUpdater.ts for the tradeoffs).
        // "spotifyDiscord": retrieve Spotify Web API access through the Spotify account
        // already linked to Discord. This uses Discord's private connection-token endpoint.
        // "youtube": read playback snapshots from the bundled browser extension.
        source: "spotify"
    }

    public static youtube = {
        autoDetection: false,
        transcriptApiKey: "",
        transcriptLanguage: "en",
        sendTimeOffset: 0,
        enableShortsTranscripts: true
    }

    public static channelBot = {
        enabled: false,
        showOnline: true,
        showListeningActivity: true,
        changeAvatar: true,
        useFonts: true,
        botToken: "",
        channelId: "",
        targetUserId: "",
        lyricOffsetMs: 0,
        spotifyClientId: "",
        spotifyClientSecret: "",
        spotifyRefreshToken: "",
        hostedEnabled: false,
        hostedId: "",
        hostedManagementToken: "",
        hostedBridgeToken: ""
    }

    public static gateway = {
        enabled: false,
        presenceStatus: "online",
        minIntervalMs: 5000
    }

    public static statusFlash = {
        enabled: false,
        states: ["online", "idle", "dnd"],
        intervalMs: 2000,
        restoreStatus: ""
    }

    public static statusEmojis = {
        enabled: false,
        playing: "\uD83C\uDFB6",
        paused: "\u23F8",
        noLyrics: "\uD83D\uDD0D",
        fallback: "\uD83C\uDFB6"
    }

    public static profileColor = {
        enabled: false,
        songsPerShift: 50,
        qualifyingListenSeconds: 50,
        accentHueShift: 30,
        qualifyingSongs: 0,
        lastPrimaryColor: null as number | null,
        lastAccentColor: null as number | null,
        lastAppliedAt: null as number | null
    }

    public static statusOutput = {
        mode: "status",
        youtubeVideoMode: "follow",
        suppressRepeatingLines: true,
        richPresenceApplicationId: "",
        richPresenceDisplayMode: "pair",
        richPresenceMerge: false,
        richPresenceMergeLineCount: 2,
        richPresenceAlbumArt: true,
        statusSongCount: 5,
        richPresenceSongCount: 3,
        alternateStartsWith: "status"
    }

    public static pauseStatus = {
        enabled: false
    }

    public static noLyricsBehavior = {
        mode: "none",
        customStatus: "Listening to {song_name} - {song_author}",
        clearWhenSongChanges: false
    }

    public static terminal = {
        preset: "dashboard",
        refreshMs: 1000,
        showAlbumArt: true,
        albumArtWidth: 28,
        showSong: true,
        showLyrics: true,
        showSources: true,
        showWebSocket: true,
        showRateLimit: true,
        showDebug: false,
        sectionOrder: ["albumArt", "song", "lyrics", "sources", "webSocket", "rateLimit", "debug"],
        backgroundColor: "#121314",
        textColor: "#e8ebf0",
        accentColor: "#50c882"
    }

    public static songOffsets = {
        enabled: false,
        entries: [] as { key: string; songName: string; artist: string; offsetMs: number }[]
    }

    public static privacy = {
        enabled: false,
        privateStatusText: "Listening privately",
        privateEmoji: "\uD83D\uDD12",
        hideExplicit: false,
        hidePodcasts: true,
        blockedArtists: "",
        blockedWords: "",
        mode: "private"
    }

    public static songRules = {
        enabled: false,
        entries: [] as {
            key: string
            songName: string
            artist: string
            action: "normal" | "private" | "skip"
            customTemplate: string
            customEmoji: string
            note: string
        }[]
    }

    public static panelTheme = {
        theme: "standard",
        layout: "modular",
        font: "default",
        albumAdaptive: false,
        albumAdaptiveStrength: 70,
        settingsTransparency: 35,
        chromeTransparency: 25,
        weather: {
            location: "",
            displayName: "",
            latitude: null as number | null,
            longitude: null as number | null,
            timezone: "",
            temperatureUnit: "celsius"
        }
    }

    public static profiles = {
        active: "",
        items: [] as { id: string; name: string; data: Record<string, unknown> }[]
    }

    public static onboarding = {
        tutorialComplete: false
    }

    public static app = {
        openPanelOnLaunch: true
    }

    public static communityProfiles = {
        enabled: true,
        showAvatar: true,
        showStatus: true,
        showCurrentSong: true,
        showProfileEffects: true,
        mirrorOutputSettings: true
    }

    public static view = {
        timestamp: true,
        label: true,
        advanced: {
            enabled: false,
            customEmoji: "🎶",
            customStatus: "[{timestamp}] [{lyrics}]",
            fontStyle: "none",
            fontCycle: {
                enabled: false,
                mode: "song" as "song" | "line" | "lines",
                everyLines: 3,
                randomize: false,
                order: [...FONT_STYLES],
                enabledStyles: ["none", "bold", "italic", "script", "monospace"]
            },
            emojiRotation: {
                enabled: false,
                mode: "custom",
                customEmojis: [],
                guildId: "",
                nitroFilter: "both",
                order: "sequential"
            } as EmojiRotationSettings
        }
    }

    public static timings = {
        sendTimeOffset: 500,
        enableAutooffset: true,
        autooffset: 3,
        playbackPollInterval: 1000,
        rateLimit: {
            enabled: true,
            autoBackoff: true,
            // Floor for how long a backoff pause lasts. Discord's own retry_after is
            // always respected too (whichever is longer wins) - this just lets you force
            // a more conservative minimum pause if you'd rather back off harder than
            // Discord strictly requires.
            backoffDurationMs: 30000,
            minSendInterval: 2500,
            mergeLines: false,
            mergeLineCount: 2,
            smartMerge: {
                enabled: false,
                maxCombinedWords: 20,
                soloWordThreshold: 10
            }
        } as RateLimitSettings
    }

    public static update = {
        enableAutoupdate: RuntimePolicy.automaticUpdates(true),
        userConfigured: false
    }

    public static normalizeDiscordToken(value: unknown): string {
        let token = String(value || "").trim()
        const quotePairs = [
            ["\"", "\""],
            ["'", "'"],
            ["\u201c", "\u201d"],
            ["\u2018", "\u2019"]
        ]

        for (const [opening, closing] of quotePairs) {
            if (token.startsWith(opening) && token.endsWith(closing) && token.length >= 2) {
                token = token.slice(opening.length, token.length - closing.length).trim()
                break
            }
        }

        return token
    }

    public static sanitizeCredentials(): void {
        this.credentials.token = this.normalizeDiscordToken(this.credentials.token)
    }

    public static save(): void {
        this.sanitizeCredentials()
        this.channelBot.botToken = this.normalizeDiscordToken(this.channelBot.botToken).replace(/^Bot\s+/i, "").trim()
        writeFileSync("./settings.json", JSON.stringify({
            credentials: this.credentials,
            view: this.view,
            timings: this.timings,
            update: {
                enableAutoupdate: RuntimePolicy.automaticUpdates(this.update.enableAutoupdate),
                userConfigured: this.update.userConfigured
            },
            sources: this.sources,
            playback: this.playback,
            youtube: this.youtube,
            channelBot: this.channelBot,
            gateway: this.gateway,
            statusFlash: this.statusFlash,
            statusEmojis: this.statusEmojis,
            profileColor: this.profileColor,
            statusOutput: this.statusOutput,
            pauseStatus: this.pauseStatus,
            noLyricsBehavior: this.noLyricsBehavior,
            terminal: this.terminal,
            songOffsets: this.songOffsets,
            privacy: this.privacy,
            songRules: this.songRules,
            panelTheme: this.panelTheme,
            profiles: this.profiles,
            onboarding: this.onboarding,
            app: this.app,
            communityProfiles: this.communityProfiles
        }))
    }

    public static load(): void {
        let settings

        try {
            settings = JSON.parse(readFileSync("./settings.json").toString())
        } catch(e) {
            Debug.write("An error occurred while trying to read settings from file. Using defaults. Error: " + (e as Error).stack)
        }

        if (settings) {
            this.credentials = { ...this.credentials, ...(settings.credentials || {}) }
            this.sanitizeCredentials()
            this.view = {
                ...this.view,
                ...(settings.view || {}),
                advanced: {
                    ...this.view.advanced,
                    ...((settings.view && settings.view.advanced) || {}),
                    fontCycle: {
                        ...this.view.advanced.fontCycle,
                        ...((settings.view && settings.view.advanced && settings.view.advanced.fontCycle) || {})
                    },
                    emojiRotation: {
                        ...this.view.advanced.emojiRotation,
                        ...((settings.view && settings.view.advanced && settings.view.advanced.emojiRotation) || {})
                    }
                }
            }
            this.timings = {
                ...this.timings,
                ...(settings.timings || {}),
                rateLimit: {
                    ...this.timings.rateLimit,
                    ...((settings.timings && settings.timings.rateLimit) || {}),
                    smartMerge: {
                        ...this.timings.rateLimit.smartMerge,
                        ...((settings.timings && settings.timings.rateLimit && settings.timings.rateLimit.smartMerge) || {})
                    }
                }
            }
            const loadedFontCycle = this.view.advanced.fontCycle
            loadedFontCycle.order = Array.isArray(loadedFontCycle.order)
                ? loadedFontCycle.order.filter((style) => FONT_STYLES.includes(String(style)))
                : [...FONT_STYLES]
            for (const style of FONT_STYLES) {
                if (!loadedFontCycle.order.includes(style)) loadedFontCycle.order.push(style)
            }
            loadedFontCycle.enabledStyles = Array.isArray(loadedFontCycle.enabledStyles)
                ? loadedFontCycle.enabledStyles.filter((style) => FONT_STYLES.includes(String(style)))
                : ["none", "bold", "italic", "script", "monospace"]
            loadedFontCycle.mode = ["song", "line", "lines"].includes(String(loadedFontCycle.mode))
                ? loadedFontCycle.mode
                : "song"
            loadedFontCycle.everyLines = Math.max(2, Math.min(999, Math.round(Number(loadedFontCycle.everyLines) || 3)))
            loadedFontCycle.randomize = !!loadedFontCycle.randomize
            delete (this.timings.rateLimit as RateLimitSettings & { adaptive?: unknown }).adaptive
            // Auto-update used to be globally forced off, so old settings containing
            // false do not represent a real user choice. Enable it during migration,
            // then preserve explicit choices made with the restored panel control.
            const requestedAutoupdate = settings.update?.userConfigured
                ? !!settings.update.enableAutoupdate
                : true
            this.update = {
                enableAutoupdate: RuntimePolicy.automaticUpdates(requestedAutoupdate),
                userConfigured: !!settings.update?.userConfigured
            }
            this.sources = {
                ...this.sources,
                ...(settings.sources || {}),
                order: (settings.sources && Array.isArray(settings.sources.order) && settings.sources.order.length)
                    ? settings.sources.order
                    : this.sources.order,
                cacheReload: {
                    ...this.sources.cacheReload,
                    ...((settings.sources && settings.sources.cacheReload) || {}),
                    listenCounts: (settings.sources?.cacheReload?.listenCounts && typeof settings.sources.cacheReload.listenCounts === "object")
                        ? settings.sources.cacheReload.listenCounts
                        : this.sources.cacheReload.listenCounts
                }
            }

            // If a new source gets added in an update, make sure it shows up in the saved
            // order instead of silently never running.
            for (const name of DEFAULT_SOURCE_ORDER) {
                if (!this.sources.order.includes(name)) this.sources.order.push(name)
            }

            const loadedPlayback = { ...this.playback, ...(settings.playback || {}) }
            this.playback = {
                source: this.supportedPlaybackSources.includes(String(loadedPlayback.source))
                    ? String(loadedPlayback.source)
                    : "spotify"
            }
            this.youtube = { ...this.youtube, ...(settings.youtube || {}) }
            this.channelBot = { ...this.channelBot, ...(settings.channelBot || {}) }
            this.channelBot.enabled = !!this.channelBot.enabled
            this.channelBot.showOnline = this.channelBot.showOnline !== false
            this.channelBot.showListeningActivity = this.channelBot.showListeningActivity !== false
            this.channelBot.changeAvatar = this.channelBot.changeAvatar !== false
            this.channelBot.useFonts = this.channelBot.useFonts !== false
            this.channelBot.hostedEnabled = !!this.channelBot.hostedEnabled
            this.channelBot.hostedId = String(this.channelBot.hostedId || "").trim()
            this.channelBot.hostedManagementToken = String(this.channelBot.hostedManagementToken || "").trim()
            this.channelBot.botToken = this.normalizeDiscordToken(this.channelBot.botToken).replace(/^Bot\s+/i, "").trim()
            this.channelBot.channelId = String(this.channelBot.channelId || "").trim()
            this.channelBot.targetUserId = String(this.channelBot.targetUserId || "").trim()
            this.channelBot.lyricOffsetMs = Math.max(-30000, Math.min(30000, Math.round(Number(this.channelBot.lyricOffsetMs) || 0)))
            this.gateway = { ...this.gateway, ...(settings.gateway || {}) }
            this.statusFlash = { ...this.statusFlash, ...(settings.statusFlash || {}) }
            this.statusFlash.states = Array.isArray(settings.statusFlash?.states) && settings.statusFlash.states.length
                ? settings.statusFlash.states
                : this.statusFlash.states
            this.statusEmojis = { ...this.statusEmojis, ...(settings.statusEmojis || {}) }
            this.statusEmojis.playing = this.fixMojibakeEmoji(this.statusEmojis.playing, "\uD83C\uDFB6")
            this.statusEmojis.paused = this.fixMojibakeEmoji(this.statusEmojis.paused, "\u23F8")
            this.statusEmojis.noLyrics = this.fixMojibakeEmoji(this.statusEmojis.noLyrics, "\uD83D\uDD0D")
            this.statusEmojis.fallback = this.fixMojibakeEmoji(this.statusEmojis.fallback, "\uD83C\uDFB6")
            this.profileColor = { ...this.profileColor, ...(settings.profileColor || {}) }
            this.profileColor.songsPerShift = Math.max(1, Math.min(10000, Math.round(Number(this.profileColor.songsPerShift) || 50)))
            this.profileColor.qualifyingListenSeconds = Math.max(1, Math.min(3600, Math.round(Number(this.profileColor.qualifyingListenSeconds) || 50)))
            this.profileColor.accentHueShift = Math.max(-360, Math.min(360, Number(this.profileColor.accentHueShift) || 30))
            this.profileColor.qualifyingSongs = Math.max(0, Math.min(this.profileColor.songsPerShift, Math.round(Number(this.profileColor.qualifyingSongs) || 0)))
            this.statusOutput = { ...this.statusOutput, ...(settings.statusOutput || {}) }
            this.pauseStatus = { ...this.pauseStatus, ...(settings.pauseStatus || {}) }
            this.noLyricsBehavior = { ...this.noLyricsBehavior, ...(settings.noLyricsBehavior || {}) }
            this.terminal = { ...this.terminal, ...(settings.terminal || {}) }
            this.songOffsets = {
                ...this.songOffsets,
                ...(settings.songOffsets || {}),
                entries: Array.isArray(settings.songOffsets?.entries) ? settings.songOffsets.entries : this.songOffsets.entries
            }
            this.privacy = { ...this.privacy, ...(settings.privacy || {}) }
            this.privacy.privateEmoji = this.fixMojibakeEmoji(this.privacy.privateEmoji, "\uD83D\uDD12")
            this.songRules = {
                ...this.songRules,
                ...(settings.songRules || {}),
                entries: Array.isArray(settings.songRules?.entries) ? settings.songRules.entries : this.songRules.entries
            }
            this.panelTheme = {
                ...this.panelTheme,
                ...(settings.panelTheme || {}),
                weather: {
                    ...this.panelTheme.weather,
                    ...(settings.panelTheme?.weather || {})
                }
            }
            this.profiles = {
                ...this.profiles,
                ...(settings.profiles || {}),
                items: Array.isArray(settings.profiles?.items) ? settings.profiles.items : this.profiles.items
            }
            this.app = { ...this.app, ...(settings.app || {}) }
            this.communityProfiles = { ...this.communityProfiles, ...(settings.communityProfiles || {}) }
            // Older installations used browser-local storage for this flag. Treat an
            // existing settings file as already onboarded so an update does not replay
            // the tutorial. Fresh installations have no settings file and keep false.
            this.onboarding = settings.onboarding
                ? { ...this.onboarding, ...settings.onboarding }
                : { tutorialComplete: true }
        }
    }

    private static fixMojibakeEmoji(value: string, fallback: string): string {
        const text = String(value || "")

        if (!text || text.includes("Ã") || text.includes("ðŸ")) return fallback

        return text
    }
}


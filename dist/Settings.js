"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Settings = exports.DEFAULT_SOURCE_ORDER = void 0;
const node_fs_1 = require("node:fs");
const Debug_1 = require("./Debug");
const RuntimePolicy_1 = require("./RuntimePolicy");
const TextStyle_1 = require("./TextStyle");
exports.DEFAULT_SOURCE_ORDER = ["MegaCache", "LrcLib", "Spotify", "QQMusic", "NetEase", "Musixmatch", "Genius", "Kugou", "LyricsifyBrowser"];
class Settings {
    static normalizeDiscordToken(value) {
        let token = String(value || "").trim();
        const quotePairs = [
            ["\"", "\""],
            ["'", "'"],
            ["\u201c", "\u201d"],
            ["\u2018", "\u2019"]
        ];
        for (const [opening, closing] of quotePairs) {
            if (token.startsWith(opening) && token.endsWith(closing) && token.length >= 2) {
                token = token.slice(opening.length, token.length - closing.length).trim();
                break;
            }
        }
        return token;
    }
    static sanitizeCredentials() {
        this.credentials.token = this.normalizeDiscordToken(this.credentials.token);
    }
    static save() {
        this.sanitizeCredentials();
        this.channelBot.botToken = this.normalizeDiscordToken(this.channelBot.botToken).replace(/^Bot\s+/i, "").trim();
        (0, node_fs_1.writeFileSync)("./settings.json", JSON.stringify({
            credentials: this.credentials,
            view: this.view,
            timings: this.timings,
            update: {
                enableAutoupdate: RuntimePolicy_1.RuntimePolicy.automaticUpdates(this.update.enableAutoupdate),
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
        }));
    }
    static load() {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j;
        let settings;
        try {
            settings = JSON.parse((0, node_fs_1.readFileSync)("./settings.json").toString());
        }
        catch (e) {
            Debug_1.Debug.write("An error occurred while trying to read settings from file. Using defaults. Error: " + e.stack);
        }
        if (settings) {
            this.credentials = Object.assign(Object.assign({}, this.credentials), (settings.credentials || {}));
            this.sanitizeCredentials();
            this.view = Object.assign(Object.assign(Object.assign({}, this.view), (settings.view || {})), { advanced: Object.assign(Object.assign(Object.assign({}, this.view.advanced), ((settings.view && settings.view.advanced) || {})), { fontCycle: Object.assign(Object.assign({}, this.view.advanced.fontCycle), ((settings.view && settings.view.advanced && settings.view.advanced.fontCycle) || {})), emojiRotation: Object.assign(Object.assign({}, this.view.advanced.emojiRotation), ((settings.view && settings.view.advanced && settings.view.advanced.emojiRotation) || {})) }) });
            this.timings = Object.assign(Object.assign(Object.assign({}, this.timings), (settings.timings || {})), { rateLimit: Object.assign(Object.assign(Object.assign({}, this.timings.rateLimit), ((settings.timings && settings.timings.rateLimit) || {})), { smartMerge: Object.assign(Object.assign({}, this.timings.rateLimit.smartMerge), ((settings.timings && settings.timings.rateLimit && settings.timings.rateLimit.smartMerge) || {})) }) });
            const loadedFontCycle = this.view.advanced.fontCycle;
            loadedFontCycle.order = Array.isArray(loadedFontCycle.order)
                ? loadedFontCycle.order.filter((style) => TextStyle_1.FONT_STYLES.includes(String(style)))
                : [...TextStyle_1.FONT_STYLES];
            for (const style of TextStyle_1.FONT_STYLES) {
                if (!loadedFontCycle.order.includes(style))
                    loadedFontCycle.order.push(style);
            }
            loadedFontCycle.enabledStyles = Array.isArray(loadedFontCycle.enabledStyles)
                ? loadedFontCycle.enabledStyles.filter((style) => TextStyle_1.FONT_STYLES.includes(String(style)))
                : ["none", "bold", "italic", "script", "monospace"];
            loadedFontCycle.mode = ["song", "line", "lines"].includes(String(loadedFontCycle.mode))
                ? loadedFontCycle.mode
                : "song";
            loadedFontCycle.everyLines = Math.max(2, Math.min(999, Math.round(Number(loadedFontCycle.everyLines) || 3)));
            loadedFontCycle.randomize = !!loadedFontCycle.randomize;
            delete this.timings.rateLimit.adaptive;
            // Auto-update used to be globally forced off, so old settings containing
            // false do not represent a real user choice. Enable it during migration,
            // then preserve explicit choices made with the restored panel control.
            const requestedAutoupdate = ((_a = settings.update) === null || _a === void 0 ? void 0 : _a.userConfigured)
                ? !!settings.update.enableAutoupdate
                : true;
            this.update = {
                enableAutoupdate: RuntimePolicy_1.RuntimePolicy.automaticUpdates(requestedAutoupdate),
                userConfigured: !!((_b = settings.update) === null || _b === void 0 ? void 0 : _b.userConfigured)
            };
            this.sources = Object.assign(Object.assign(Object.assign({}, this.sources), (settings.sources || {})), { order: (settings.sources && Array.isArray(settings.sources.order) && settings.sources.order.length)
                    ? settings.sources.order
                    : this.sources.order, cacheReload: Object.assign(Object.assign(Object.assign({}, this.sources.cacheReload), ((settings.sources && settings.sources.cacheReload) || {})), { listenCounts: (((_d = (_c = settings.sources) === null || _c === void 0 ? void 0 : _c.cacheReload) === null || _d === void 0 ? void 0 : _d.listenCounts) && typeof settings.sources.cacheReload.listenCounts === "object")
                        ? settings.sources.cacheReload.listenCounts
                        : this.sources.cacheReload.listenCounts }) });
            // If a new source gets added in an update, make sure it shows up in the saved
            // order instead of silently never running.
            for (const name of exports.DEFAULT_SOURCE_ORDER) {
                if (!this.sources.order.includes(name))
                    this.sources.order.push(name);
            }
            const loadedPlayback = Object.assign(Object.assign({}, this.playback), (settings.playback || {}));
            this.playback = {
                source: this.supportedPlaybackSources.includes(String(loadedPlayback.source))
                    ? String(loadedPlayback.source)
                    : "spotify"
            };
            this.youtube = Object.assign(Object.assign({}, this.youtube), (settings.youtube || {}));
            this.channelBot = Object.assign(Object.assign({}, this.channelBot), (settings.channelBot || {}));
            this.channelBot.enabled = !!this.channelBot.enabled;
            this.channelBot.showOnline = this.channelBot.showOnline !== false;
            this.channelBot.showListeningActivity = this.channelBot.showListeningActivity !== false;
            this.channelBot.changeAvatar = this.channelBot.changeAvatar !== false;
            this.channelBot.useFonts = this.channelBot.useFonts !== false;
            this.channelBot.hostedEnabled = !!this.channelBot.hostedEnabled;
            this.channelBot.hostedId = String(this.channelBot.hostedId || "").trim();
            this.channelBot.hostedManagementToken = String(this.channelBot.hostedManagementToken || "").trim();
            this.channelBot.botToken = this.normalizeDiscordToken(this.channelBot.botToken).replace(/^Bot\s+/i, "").trim();
            this.channelBot.channelId = String(this.channelBot.channelId || "").trim();
            this.channelBot.targetUserId = String(this.channelBot.targetUserId || "").trim();
            this.channelBot.lyricOffsetMs = Math.max(-30000, Math.min(30000, Math.round(Number(this.channelBot.lyricOffsetMs) || 0)));
            this.gateway = Object.assign(Object.assign({}, this.gateway), (settings.gateway || {}));
            this.statusFlash = Object.assign(Object.assign({}, this.statusFlash), (settings.statusFlash || {}));
            this.statusFlash.states = Array.isArray((_e = settings.statusFlash) === null || _e === void 0 ? void 0 : _e.states) && settings.statusFlash.states.length
                ? settings.statusFlash.states
                : this.statusFlash.states;
            this.statusEmojis = Object.assign(Object.assign({}, this.statusEmojis), (settings.statusEmojis || {}));
            this.statusEmojis.playing = this.fixMojibakeEmoji(this.statusEmojis.playing, "\uD83C\uDFB6");
            this.statusEmojis.paused = this.fixMojibakeEmoji(this.statusEmojis.paused, "\u23F8");
            this.statusEmojis.noLyrics = this.fixMojibakeEmoji(this.statusEmojis.noLyrics, "\uD83D\uDD0D");
            this.statusEmojis.fallback = this.fixMojibakeEmoji(this.statusEmojis.fallback, "\uD83C\uDFB6");
            this.profileColor = Object.assign(Object.assign({}, this.profileColor), (settings.profileColor || {}));
            this.profileColor.songsPerShift = Math.max(1, Math.min(10000, Math.round(Number(this.profileColor.songsPerShift) || 50)));
            this.profileColor.qualifyingListenSeconds = Math.max(1, Math.min(3600, Math.round(Number(this.profileColor.qualifyingListenSeconds) || 50)));
            this.profileColor.accentHueShift = Math.max(-360, Math.min(360, Number(this.profileColor.accentHueShift) || 30));
            this.profileColor.qualifyingSongs = Math.max(0, Math.min(this.profileColor.songsPerShift, Math.round(Number(this.profileColor.qualifyingSongs) || 0)));
            this.statusOutput = Object.assign(Object.assign({}, this.statusOutput), (settings.statusOutput || {}));
            this.pauseStatus = Object.assign(Object.assign({}, this.pauseStatus), (settings.pauseStatus || {}));
            this.noLyricsBehavior = Object.assign(Object.assign({}, this.noLyricsBehavior), (settings.noLyricsBehavior || {}));
            this.terminal = Object.assign(Object.assign({}, this.terminal), (settings.terminal || {}));
            this.songOffsets = Object.assign(Object.assign(Object.assign({}, this.songOffsets), (settings.songOffsets || {})), { entries: Array.isArray((_f = settings.songOffsets) === null || _f === void 0 ? void 0 : _f.entries) ? settings.songOffsets.entries : this.songOffsets.entries });
            this.privacy = Object.assign(Object.assign({}, this.privacy), (settings.privacy || {}));
            this.privacy.privateEmoji = this.fixMojibakeEmoji(this.privacy.privateEmoji, "\uD83D\uDD12");
            this.songRules = Object.assign(Object.assign(Object.assign({}, this.songRules), (settings.songRules || {})), { entries: Array.isArray((_g = settings.songRules) === null || _g === void 0 ? void 0 : _g.entries) ? settings.songRules.entries : this.songRules.entries });
            this.panelTheme = Object.assign(Object.assign(Object.assign({}, this.panelTheme), (settings.panelTheme || {})), { weather: Object.assign(Object.assign({}, this.panelTheme.weather), (((_h = settings.panelTheme) === null || _h === void 0 ? void 0 : _h.weather) || {})) });
            this.profiles = Object.assign(Object.assign(Object.assign({}, this.profiles), (settings.profiles || {})), { items: Array.isArray((_j = settings.profiles) === null || _j === void 0 ? void 0 : _j.items) ? settings.profiles.items : this.profiles.items });
            this.app = Object.assign(Object.assign({}, this.app), (settings.app || {}));
            this.communityProfiles = Object.assign(Object.assign({}, this.communityProfiles), (settings.communityProfiles || {}));
            // Older installations used browser-local storage for this flag. Treat an
            // existing settings file as already onboarded so an update does not replay
            // the tutorial. Fresh installations have no settings file and keep false.
            this.onboarding = settings.onboarding
                ? Object.assign(Object.assign({}, this.onboarding), settings.onboarding) : { tutorialComplete: true };
        }
    }
    static fixMojibakeEmoji(value, fallback) {
        const text = String(value || "");
        if (!text || text.includes("Ã") || text.includes("ðŸ"))
            return fallback;
        return text;
    }
}
exports.Settings = Settings;
Settings.supportedPlaybackSources = ["spotify", "spotifyDiscord", "discordPresence", "youtube"];
Settings.credentials = {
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
};
Settings.sources = {
    enableMegaCache: true,
    enableSpotify: true,
    enableLrcLib: true,
    enableQQMusic: true,
    enableNetEase: true,
    enableGenius: false,
    enableKugou: false,
    enableMusixmatch: false,
    enableLyricsifyBrowser: false,
    order: [...exports.DEFAULT_SOURCE_ORDER],
    cacheReload: {
        enabled: false,
        listensBeforeReload: 5,
        exemptions: "",
        listenCounts: {}
    }
};
Settings.playback = {
    // "spotify": poll the Spotify Web API directly (needs the app credentials above).
    // "discordPresence": read your "Listening to Spotify" activity off your own Discord
    // presence instead - no Spotify app/OAuth needed, but requires being in a Discord
    // server for presence events to reach this connection, and is a little less precise
    // (see GatewayPresenceUpdater.ts for the tradeoffs).
    // "spotifyDiscord": retrieve Spotify Web API access through the Spotify account
    // already linked to Discord. This uses Discord's private connection-token endpoint.
    // "youtube": read playback snapshots from the bundled browser extension.
    source: "spotify"
};
Settings.youtube = {
    autoDetection: false,
    transcriptApiKey: "",
    transcriptLanguage: "en",
    sendTimeOffset: 0,
    enableShortsTranscripts: true
};
Settings.channelBot = {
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
};
Settings.gateway = {
    enabled: false,
    presenceStatus: "online",
    minIntervalMs: 5000
};
Settings.statusFlash = {
    enabled: false,
    states: ["online", "idle", "dnd"],
    intervalMs: 2000,
    restoreStatus: ""
};
Settings.statusEmojis = {
    enabled: false,
    playing: "\uD83C\uDFB6",
    paused: "\u23F8",
    noLyrics: "\uD83D\uDD0D",
    fallback: "\uD83C\uDFB6"
};
Settings.profileColor = {
    enabled: false,
    songsPerShift: 50,
    qualifyingListenSeconds: 50,
    accentHueShift: 30,
    qualifyingSongs: 0,
    lastPrimaryColor: null,
    lastAccentColor: null,
    lastAppliedAt: null
};
Settings.statusOutput = {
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
};
Settings.pauseStatus = {
    enabled: false
};
Settings.noLyricsBehavior = {
    mode: "none",
    customStatus: "Listening to {song_name} - {song_author}",
    clearWhenSongChanges: false
};
Settings.terminal = {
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
};
Settings.songOffsets = {
    enabled: false,
    entries: []
};
Settings.privacy = {
    enabled: false,
    privateStatusText: "Listening privately",
    privateEmoji: "\uD83D\uDD12",
    hideExplicit: false,
    hidePodcasts: true,
    blockedArtists: "",
    blockedWords: "",
    mode: "private"
};
Settings.songRules = {
    enabled: false,
    entries: []
};
Settings.panelTheme = {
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
        latitude: null,
        longitude: null,
        timezone: "",
        temperatureUnit: "celsius"
    }
};
Settings.profiles = {
    active: "",
    items: []
};
Settings.onboarding = {
    tutorialComplete: false
};
Settings.app = {
    openPanelOnLaunch: true
};
Settings.communityProfiles = {
    enabled: true,
    showAvatar: true,
    showStatus: true,
    showCurrentSong: true,
    showProfileEffects: true,
    mirrorOutputSettings: true
};
Settings.view = {
    timestamp: true,
    label: true,
    advanced: {
        enabled: false,
        customEmoji: "🎶",
        customStatus: "[{timestamp}] [{lyrics}]",
        fontStyle: "none",
        fontCycle: {
            enabled: false,
            mode: "song",
            everyLines: 3,
            randomize: false,
            order: [...TextStyle_1.FONT_STYLES],
            enabledStyles: ["none", "bold", "italic", "script", "monospace"]
        },
        emojiRotation: {
            enabled: false,
            mode: "custom",
            customEmojis: [],
            guildId: "",
            nitroFilter: "both",
            order: "sequential"
        }
    }
};
Settings.timings = {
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
    }
};
Settings.update = {
    enableAutoupdate: RuntimePolicy_1.RuntimePolicy.automaticUpdates(true),
    userConfigured: false
};

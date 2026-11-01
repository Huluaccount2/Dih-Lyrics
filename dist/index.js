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
Object.defineProperty(exports, "__esModule", { value: true });
const LyricsFetcher_1 = require("./LyricsFetcher");
const MegaCacheSource_1 = require("./Sources/MegaCacheSource");
const SpotifySource_1 = require("./Sources/SpotifySource");
const NetEaseMusicSource_1 = require("./Sources/NetEaseMusicSource");
const LrcLibSource_1 = require("./Sources/LrcLibSource");
const QQMusicSource_1 = require("./Sources/QQMusicSource");
const GeniusSource_1 = require("./Sources/GeniusSource");
const KugouSource_1 = require("./Sources/KugouSource");
const MusixmatchSource_1 = require("./Sources/MusixmatchSource");
const PlaybackStateUpdater_1 = require("./PlaybackStateUpdater");
const GatewayPresenceUpdater_1 = require("./GatewayPresenceUpdater");
const YouTubePlaybackStateUpdater_1 = require("./YouTubePlaybackStateUpdater");
const AutomaticYouTubePlaybackStateUpdater_1 = require("./AutomaticYouTubePlaybackStateUpdater");
const PlaybackState_1 = require("./PlaybackState");
const StatusChanger_1 = require("./StatusChanger");
const Debug_1 = require("./Debug");
const Server_1 = require("./Panel/Server");
const Settings_1 = require("./Settings");
const SpotifyService_1 = require("./SpotifyService");
const uuid_1 = require("uuid");
const ExternalAuthServerAPI_1 = require("./ExternalAuthServerAPI");
const GatewayStatusClient_1 = require("./GatewayStatusClient");
const TerminalRenderer_1 = require("./TerminalRenderer");
const ActiveUserCounter_1 = require("./ActiveUserCounter");
const Updater_1 = require("./Updater");
const RichPresenceClient_1 = require("./RichPresenceClient");
const ProfileColorManager_1 = require("./ProfileColorManager");
const ChannelLyricsBot_1 = require("./ChannelLyricsBot");
Settings_1.Settings.load();
void start();
function start() {
    return __awaiter(this, void 0, void 0, function* () {
        if (Settings_1.Settings.update.enableAutoupdate) {
            try {
                yield Updater_1.Updater.tryUpdate();
            }
            catch (error) {
                Debug_1.Debug.write(`AUTO-UPDATE CHECK FAILED: ${(error === null || error === void 0 ? void 0 : error.stack) || error}`);
            }
        }
        init();
    });
}
function init() {
    if (!Settings_1.Settings.credentials.uuid) {
        Settings_1.Settings.credentials.uuid = (0, uuid_1.v4)();
        Settings_1.Settings.save();
    }
    ExternalAuthServerAPI_1.ExternalAuthServerAPI.register();
    const activeUserCounter = new ActiveUserCounter_1.ActiveUserCounter();
    activeUserCounter.start();
    if (Settings_1.Settings.playback.source === "spotify" || Settings_1.Settings.playback.source === "spotifyDiscord") {
        void SpotifyService_1.SpotifyService.refresh();
    }
    const lyricsFetcher = new LyricsFetcher_1.LyricsFetcher();
    // Sources are built in the order (and only for the ones) the user picked in the
    // Sources tab of the panel. Anything not enabled there is skipped entirely so it
    // never gets touched during playback.
    const sourceRegistry = {
        MegaCache: { enabled: Settings_1.Settings.sources.enableMegaCache, make: () => new MegaCacheSource_1.MegaCacheSource() },
        LrcLib: { enabled: Settings_1.Settings.sources.enableLrcLib, make: () => new LrcLibSource_1.LrcLibSource() },
        Spotify: { enabled: Settings_1.Settings.sources.enableSpotify, make: () => new SpotifySource_1.SpotifySource() },
        QQMusic: { enabled: Settings_1.Settings.sources.enableQQMusic, make: () => new QQMusicSource_1.QQMusicSource() },
        NetEase: { enabled: Settings_1.Settings.sources.enableNetEase, make: () => new NetEaseMusicSource_1.NetEaseMusicSource() },
        Musixmatch: { enabled: Settings_1.Settings.sources.enableMusixmatch, make: () => new MusixmatchSource_1.MusixmatchSource() },
        Genius: { enabled: Settings_1.Settings.sources.enableGenius, make: () => new GeniusSource_1.GeniusSource() },
        Kugou: { enabled: Settings_1.Settings.sources.enableKugou, make: () => new KugouSource_1.KugouSource() },
        LyricsifyBrowser: { enabled: Settings_1.Settings.sources.enableLyricsifyBrowser, make: () => new (require("./LyricsifyBrowser").LyricsifyBrowserSource)() }
    };
    for (const name of Settings_1.Settings.sources.order) {
        const entry = sourceRegistry[name];
        if (!entry || !entry.enabled)
            continue;
        lyricsFetcher.addSource(entry.make());
    }
    if (!lyricsFetcher.sources.length) {
        Debug_1.Debug.write("No lyrics sources are enabled - falling back to LrcLib so something works.");
        lyricsFetcher.addSource(new LrcLibSource_1.LrcLibSource());
    }
    const playbackState = new PlaybackState_1.PlaybackState();
    let temporaryFallbackUntil = 0;
    let temporaryFallbackOriginalSource = "";
    const requestTemporaryPresenceFallback = (retryAfterSeconds) => {
        if (Settings_1.Settings.playback.source === "discordPresence" || Settings_1.Settings.playback.source === "youtube")
            return;
        temporaryFallbackOriginalSource = Settings_1.Settings.playback.source;
        temporaryFallbackUntil = Date.now() + Math.max(1, retryAfterSeconds) * 1000;
    };
    const effectivePlaybackSource = () => {
        const fallbackIsCurrent = temporaryFallbackUntil > Date.now()
            && Settings_1.Settings.playback.source === temporaryFallbackOriginalSource;
        return fallbackIsCurrent ? "discordPresence" : Settings_1.Settings.playback.source;
    };
    const createSourceUpdater = (source, state) => {
        if (source === "discordPresence") {
            return new GatewayPresenceUpdater_1.DiscordPresenceUpdater(state, lyricsFetcher, Settings_1.Settings.credentials.token);
        }
        if (source === "youtube") {
            return new YouTubePlaybackStateUpdater_1.YouTubePlaybackStateUpdater(state, lyricsFetcher);
        }
        return new PlaybackStateUpdater_1.PlaybackStateUpdater(state, lyricsFetcher, requestTemporaryPresenceFallback);
    };
    const createPlaybackUpdater = () => {
        const source = effectivePlaybackSource();
        if (!Settings_1.Settings.youtube.autoDetection || source === "youtube") {
            return createSourceUpdater(source, playbackState);
        }
        const musicState = new PlaybackState_1.PlaybackState();
        const youtubeState = new PlaybackState_1.PlaybackState();
        return new AutomaticYouTubePlaybackStateUpdater_1.AutomaticYouTubePlaybackStateUpdater(playbackState, musicState, createSourceUpdater(source, musicState), youtubeState, createSourceUpdater("youtube", youtubeState));
    };
    const clearPlaybackState = () => {
        playbackState.songName = "";
        playbackState.songAuthor = "";
        playbackState.albumName = "";
        playbackState.albumArtUrl = "";
        playbackState.explicit = false;
        playbackState.contentType = "";
        playbackState.oldSongId = playbackState.songId;
        playbackState.songId = "";
        playbackState.songDuration = 0;
        playbackState.songProgress = 0;
        playbackState.playbackRate = 1;
        playbackState.lastProgressUpdateAt = Date.now();
        playbackState.lyrics = null;
        playbackState.currentLine = null;
        playbackState.hasLyrics = false;
        playbackState.isPlaying = false;
        playbackState.needsLineReset = true;
    };
    let activePlaybackSource = effectivePlaybackSource();
    let activeYouTubeAutoDetection = !!Settings_1.Settings.youtube.autoDetection;
    let playbackStateUpdater = createPlaybackUpdater();
    const gatewayStatusClient = new GatewayStatusClient_1.GatewayStatusClient();
    if (Settings_1.Settings.gateway.enabled)
        gatewayStatusClient.connect();
    const richPresenceClient = new RichPresenceClient_1.RichPresenceClient();
    const statusChanger = new StatusChanger_1.StatusChanger(playbackState, gatewayStatusClient, richPresenceClient);
    const channelLyricsBot = new ChannelLyricsBot_1.ChannelLyricsBot();
    activeUserCounter.setCommunityProfileProvider(() => {
        const privacyActive = !!statusChanger.getDebugState().privacy;
        return {
            statusText: statusChanger.lastCommunityText,
            statusEmoji: statusChanger.lastCommunityEmoji,
            outputType: statusChanger.lastCommunityOutputType,
            songName: privacyActive ? "" : playbackState.songName,
            songArtist: privacyActive ? "" : playbackState.songAuthor,
            albumArtUrl: privacyActive ? "" : playbackState.albumArtUrl,
            isPlaying: !privacyActive && playbackState.isPlaying
        };
    });
    statusChanger.setCommunityOutputListener(() => activeUserCounter.refreshCommunityProfile());
    const profileColorManager = new ProfileColorManager_1.ProfileColorManager();
    const terminalRenderer = new TerminalRenderer_1.TerminalRenderer();
    const pollPlayback = () => __awaiter(this, void 0, void 0, function* () {
        var _a;
        try {
            if (temporaryFallbackUntil > 0
                && (Date.now() >= temporaryFallbackUntil || Settings_1.Settings.playback.source !== temporaryFallbackOriginalSource)) {
                const fallbackExpired = Date.now() >= temporaryFallbackUntil;
                temporaryFallbackUntil = 0;
                temporaryFallbackOriginalSource = "";
                if (fallbackExpired)
                    Debug_1.Debug.write(`[Playback] Spotify backoff ended; returning to ${Settings_1.Settings.playback.source}.`);
            }
            const desiredPlaybackSource = effectivePlaybackSource();
            if (desiredPlaybackSource !== activePlaybackSource
                || !!Settings_1.Settings.youtube.autoDetection !== activeYouTubeAutoDetection) {
                (_a = playbackStateUpdater.stop) === null || _a === void 0 ? void 0 : _a.call(playbackStateUpdater);
                clearPlaybackState();
                SpotifyService_1.SpotifyService.invalidateToken();
                activePlaybackSource = desiredPlaybackSource;
                activeYouTubeAutoDetection = !!Settings_1.Settings.youtube.autoDetection;
                playbackStateUpdater = createPlaybackUpdater();
                const effectivePollInterval = Math.max(250, Settings_1.Settings.timings.playbackPollInterval || 1000);
                Debug_1.Debug.write(`[Playback] Switched playback source to ${activePlaybackSource}${activeYouTubeAutoDetection && activePlaybackSource !== "youtube" ? " with YouTube auto-detection" : ""} (${effectivePollInterval}ms detection interval).`);
            }
            yield playbackStateUpdater.update();
            lyricsFetcher.observeCacheListen(playbackState.songName, playbackState.songAuthor, playbackState.isPlaying);
            profileColorManager.observe(playbackState);
        }
        catch (e) {
            Debug_1.Debug.write(`PLAYBACK POLL CRASH: ${(e === null || e === void 0 ? void 0 : e.stack) || e}`);
        }
        const configuredInterval = Number(Settings_1.Settings.timings.playbackPollInterval) || 1000;
        setTimeout(() => void pollPlayback(), Math.max(250, configuredInterval));
    });
    void pollPlayback();
    let now = Date.now();
    setInterval(() => {
        statusChanger.changeStatus();
        const frameNow = Date.now();
        if (playbackState.isPlaying) {
            const elapsed = frameNow - now;
            playbackState.songProgress += elapsed * Math.max(0.25, playbackState.playbackRate || 1);
        }
        channelLyricsBot.observe(playbackState, statusChanger.getEffectiveOffset());
        if (playbackState.ended)
            statusChanger.songChanged();
        terminalRenderer.render({
            playbackState,
            lyricsFetcher,
            statusChanger,
            gatewayStatusClient
        });
        now = frameNow;
    }, 1000 / 60);
    (0, Server_1.startServer)(playbackState, () => gatewayStatusClient.getDebugState(), () => statusChanger.getEffectiveOffset(), lyricsFetcher, () => statusChanger.getDebugState(), () => profileColorManager.getStatus(), () => profileColorManager.applyCurrentSong(playbackState), () => activeUserCounter.getCommunityUserId(), () => channelLyricsBot.getStatus(), (songName, songAuthor, lyrics) => {
        var _a;
        const appliedByUpdater = ((_a = playbackStateUpdater.applyRefreshedLyrics) === null || _a === void 0 ? void 0 : _a.call(playbackStateUpdater, songName, songAuthor, lyrics)) || false;
        return appliedByUpdater || playbackState.applyLyricsForSong(songName, songAuthor, lyrics);
    }, () => activeUserCounter.createHostedCommunitySnapshot(), () => statusChanger.getCurrentFontStyle());
}
process.on("uncaughtException", (e) => {
    Debug_1.Debug.write(e.stack + "\n" + e.cause);
    if (!e.message.includes("fetch failed")) {
        process.exit(1);
    }
});

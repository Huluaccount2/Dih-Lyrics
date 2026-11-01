import { LyricsFetcher } from "./LyricsFetcher"
import { MegaCacheSource } from "./Sources/MegaCacheSource"
import { BaseSource, SongLyrics } from "./Sources/BaseSource"
import { SpotifySource} from "./Sources/SpotifySource"
import { NetEaseMusicSource } from "./Sources/NetEaseMusicSource"
import { LrcLibSource } from "./Sources/LrcLibSource"
import { QQMusicSource } from "./Sources/QQMusicSource"
import { GeniusSource } from "./Sources/GeniusSource"
import { KugouSource } from "./Sources/KugouSource"
import { MusixmatchSource } from "./Sources/MusixmatchSource"
import { PlaybackStateUpdater } from "./PlaybackStateUpdater"
import { DiscordPresenceUpdater } from "./GatewayPresenceUpdater"
import { YouTubePlaybackStateUpdater } from "./YouTubePlaybackStateUpdater"
import { AutomaticYouTubePlaybackStateUpdater } from "./AutomaticYouTubePlaybackStateUpdater"
import { PlaybackState } from "./PlaybackState"
import { StatusChanger } from "./StatusChanger"
import { Debug } from "./Debug"
import { startServer } from "./Panel/Server"
import { Settings } from "./Settings"
import { SpotifyService } from "./SpotifyService"
import { v4 as uuidv4 } from "uuid"
import { ExternalAuthServerAPI } from "./ExternalAuthServerAPI"
import { GatewayStatusClient } from "./GatewayStatusClient"
import { TerminalRenderer } from "./TerminalRenderer"
import { ActiveUserCounter } from "./ActiveUserCounter"
import { Updater } from "./Updater"
import { RichPresenceClient } from "./RichPresenceClient"
import { ProfileColorManager } from "./ProfileColorManager"
import { ChannelLyricsBot } from "./ChannelLyricsBot"

Settings.load()
void start()

async function start(): Promise<void> {
    if (Settings.update.enableAutoupdate) {
        try {
            await Updater.tryUpdate()
        } catch (error) {
            Debug.write(`AUTO-UPDATE CHECK FAILED: ${(error as Error)?.stack || error}`)
        }
    }

    init()
}

function init(): void {
    if (!Settings.credentials.uuid) {
        Settings.credentials.uuid = uuidv4()

        Settings.save()
    }
    ExternalAuthServerAPI.register()
    const activeUserCounter = new ActiveUserCounter()
    activeUserCounter.start()

    if (Settings.playback.source === "spotify" || Settings.playback.source === "spotifyDiscord") {
        void SpotifyService.refresh()
    }

    const lyricsFetcher = new LyricsFetcher()

    // Sources are built in the order (and only for the ones) the user picked in the
    // Sources tab of the panel. Anything not enabled there is skipped entirely so it
    // never gets touched during playback.
    const sourceRegistry: Record<string, { enabled: boolean; make: () => BaseSource }> = {
        MegaCache: { enabled: Settings.sources.enableMegaCache, make: () => new MegaCacheSource() },
        LrcLib:     { enabled: Settings.sources.enableLrcLib,     make: () => new LrcLibSource() },
        Spotify:    { enabled: Settings.sources.enableSpotify,    make: () => new SpotifySource() },
        QQMusic:    { enabled: Settings.sources.enableQQMusic,    make: () => new QQMusicSource() },
        NetEase:    { enabled: Settings.sources.enableNetEase,    make: () => new NetEaseMusicSource() },
        Musixmatch: { enabled: Settings.sources.enableMusixmatch, make: () => new MusixmatchSource() },
        Genius:     { enabled: Settings.sources.enableGenius,     make: () => new GeniusSource() },
        Kugou:      { enabled: Settings.sources.enableKugou,      make: () => new KugouSource() },
        LyricsifyBrowser: { enabled: Settings.sources.enableLyricsifyBrowser, make: () => new (require("./LyricsifyBrowser").LyricsifyBrowserSource)() }
    }

    for (const name of Settings.sources.order) {
        const entry = sourceRegistry[name]

        if (!entry || !entry.enabled) continue

        lyricsFetcher.addSource(entry.make())
    }

    if (!lyricsFetcher.sources.length) {
        Debug.write("No lyrics sources are enabled - falling back to LrcLib so something works.")
        lyricsFetcher.addSource(new LrcLibSource())
    }

    const playbackState = new PlaybackState()

    type PlaybackUpdater = {
        update(): Promise<void>
        stop?(): void
        applyRefreshedLyrics?(songName: string, songAuthor: string, lyrics: SongLyrics): boolean
    }
    let temporaryFallbackUntil = 0
    let temporaryFallbackOriginalSource = ""

    const requestTemporaryPresenceFallback = (retryAfterSeconds: number): void => {
        if (Settings.playback.source === "discordPresence" || Settings.playback.source === "youtube") return

        temporaryFallbackOriginalSource = Settings.playback.source
        temporaryFallbackUntil = Date.now() + Math.max(1, retryAfterSeconds) * 1000
    }
    const effectivePlaybackSource = (): string => {
        const fallbackIsCurrent = temporaryFallbackUntil > Date.now()
            && Settings.playback.source === temporaryFallbackOriginalSource

        return fallbackIsCurrent ? "discordPresence" : Settings.playback.source
    }
    const createSourceUpdater = (source: string, state: PlaybackState): PlaybackUpdater => {
        if (source === "discordPresence") {
            return new DiscordPresenceUpdater(state, lyricsFetcher, Settings.credentials.token)
        }

        if (source === "youtube") {
            return new YouTubePlaybackStateUpdater(state, lyricsFetcher)
        }

        return new PlaybackStateUpdater(state, lyricsFetcher, requestTemporaryPresenceFallback)
    }
    const createPlaybackUpdater = (): PlaybackUpdater => {
        const source = effectivePlaybackSource()

        if (!Settings.youtube.autoDetection || source === "youtube") {
            return createSourceUpdater(source, playbackState)
        }

        const musicState = new PlaybackState()
        const youtubeState = new PlaybackState()

        return new AutomaticYouTubePlaybackStateUpdater(
            playbackState,
            musicState,
            createSourceUpdater(source, musicState),
            youtubeState,
            createSourceUpdater("youtube", youtubeState)
        )
    }
    const clearPlaybackState = (): void => {
        playbackState.songName = ""
        playbackState.songAuthor = ""
        playbackState.albumName = ""
        playbackState.albumArtUrl = ""
        playbackState.explicit = false
        playbackState.contentType = ""
        playbackState.oldSongId = playbackState.songId
        playbackState.songId = ""
        playbackState.songDuration = 0
        playbackState.songProgress = 0
        playbackState.playbackRate = 1
        playbackState.lastProgressUpdateAt = Date.now()
        playbackState.lyrics = null
        playbackState.currentLine = null
        playbackState.hasLyrics = false
        playbackState.isPlaying = false
        playbackState.needsLineReset = true
    }

    let activePlaybackSource = effectivePlaybackSource()
    let activeYouTubeAutoDetection = !!Settings.youtube.autoDetection
    let playbackStateUpdater = createPlaybackUpdater()

    const gatewayStatusClient = new GatewayStatusClient()
    if (Settings.gateway.enabled) gatewayStatusClient.connect()

    const richPresenceClient = new RichPresenceClient()
    const statusChanger = new StatusChanger(playbackState, gatewayStatusClient, richPresenceClient)
    const channelLyricsBot = new ChannelLyricsBot()
    activeUserCounter.setCommunityProfileProvider(() => {
        const privacyActive = !!statusChanger.getDebugState().privacy

        return {
            statusText: statusChanger.lastCommunityText,
            statusEmoji: statusChanger.lastCommunityEmoji,
            outputType: statusChanger.lastCommunityOutputType,
            songName: privacyActive ? "" : playbackState.songName,
            songArtist: privacyActive ? "" : playbackState.songAuthor,
            albumArtUrl: privacyActive ? "" : playbackState.albumArtUrl,
            isPlaying: !privacyActive && playbackState.isPlaying
        }
    })
    statusChanger.setCommunityOutputListener(() => activeUserCounter.refreshCommunityProfile())
    const profileColorManager = new ProfileColorManager()
    const terminalRenderer = new TerminalRenderer()

    const pollPlayback = async (): Promise<void> => {
        try {
            if (temporaryFallbackUntil > 0
                && (Date.now() >= temporaryFallbackUntil || Settings.playback.source !== temporaryFallbackOriginalSource)) {
                const fallbackExpired = Date.now() >= temporaryFallbackUntil
                temporaryFallbackUntil = 0
                temporaryFallbackOriginalSource = ""
                if (fallbackExpired) Debug.write(`[Playback] Spotify backoff ended; returning to ${Settings.playback.source}.`)
            }

            const desiredPlaybackSource = effectivePlaybackSource()
            if (desiredPlaybackSource !== activePlaybackSource
                || !!Settings.youtube.autoDetection !== activeYouTubeAutoDetection) {
                playbackStateUpdater.stop?.()
                clearPlaybackState()
                SpotifyService.invalidateToken()
                activePlaybackSource = desiredPlaybackSource
                activeYouTubeAutoDetection = !!Settings.youtube.autoDetection
                playbackStateUpdater = createPlaybackUpdater()
                const effectivePollInterval = Math.max(250, Settings.timings.playbackPollInterval || 1000)
                Debug.write(`[Playback] Switched playback source to ${activePlaybackSource}${activeYouTubeAutoDetection && activePlaybackSource !== "youtube" ? " with YouTube auto-detection" : ""} (${effectivePollInterval}ms detection interval).`)
            }

            await playbackStateUpdater.update()
            lyricsFetcher.observeCacheListen(
                playbackState.songName,
                playbackState.songAuthor,
                playbackState.isPlaying
            )
            profileColorManager.observe(playbackState)
        } catch (e) {
            Debug.write(`PLAYBACK POLL CRASH: ${(e as Error)?.stack || e}`)
        }

        const configuredInterval = Number(Settings.timings.playbackPollInterval) || 1000

        setTimeout(() => void pollPlayback(), Math.max(250, configuredInterval))
    }

    void pollPlayback()

    let now = Date.now()
    setInterval(() => {
        statusChanger.changeStatus()

        const frameNow = Date.now()

        if (playbackState.isPlaying) {
            const elapsed = frameNow - now
            playbackState.songProgress += elapsed * Math.max(0.25, playbackState.playbackRate || 1)
        }

        channelLyricsBot.observe(playbackState, statusChanger.getEffectiveOffset())

        if (playbackState.ended) statusChanger.songChanged()

        terminalRenderer.render({
            playbackState,
            lyricsFetcher,
            statusChanger,
            gatewayStatusClient
        })

        now = frameNow
    }, 1000 / 60)

    startServer(
        playbackState,
        () => gatewayStatusClient.getDebugState(),
        () => statusChanger.getEffectiveOffset(),
        lyricsFetcher,
        () => statusChanger.getDebugState(),
        () => profileColorManager.getStatus(),
        () => profileColorManager.applyCurrentSong(playbackState),
        () => activeUserCounter.getCommunityUserId(),
        () => channelLyricsBot.getStatus(),
        (songName, songAuthor, lyrics) => {
            const appliedByUpdater = playbackStateUpdater.applyRefreshedLyrics?.(songName, songAuthor, lyrics) || false

            return appliedByUpdater || playbackState.applyLyricsForSong(songName, songAuthor, lyrics)
        },
        () => activeUserCounter.createHostedCommunitySnapshot(),
        () => statusChanger.getCurrentFontStyle()
    )
}

process.on("uncaughtException", (e) => {
    Debug.write(e.stack + "\n" + e.cause)

    if (!e.message.includes("fetch failed")) {
        process.exit(1)
    }
})

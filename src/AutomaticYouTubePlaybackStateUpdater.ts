import { Debug } from "./Debug"
import { PlaybackState } from "./PlaybackState"
import { YouTubePlaybackBridge } from "./YouTubePlaybackBridge"
import { SongLyrics } from "./Sources/BaseSource"

interface PlaybackUpdater {
    update(): Promise<void>
    stop?(): void
    applyRefreshedLyrics?(songName: string, songAuthor: string, lyrics: SongLyrics): boolean
}

export class AutomaticYouTubePlaybackStateUpdater {
    private static readonly youtubeRestoreDelayMs = 10000

    private lastYouTubePlayingAt = 0
    private displayingYouTube = false

    constructor(
        private readonly playbackState: PlaybackState,
        private readonly musicState: PlaybackState,
        private readonly musicUpdater: PlaybackUpdater,
        private readonly youtubeState: PlaybackState,
        private readonly youtubeUpdater: PlaybackUpdater
    ) {}

    public async update(): Promise<void> {
        await this.musicUpdater.update()

        const now = Date.now()
        const snapshot = YouTubePlaybackBridge.getLatest()
        const youtubeIsPlaying = !!snapshot
            && now - snapshot.receivedAt <= 3000
            && snapshot.isPlaying

        if (youtubeIsPlaying) this.lastYouTubePlayingAt = now

        const youtubeIsInRestoreWindow = this.lastYouTubePlayingAt > 0
            && now - this.lastYouTubePlayingAt < AutomaticYouTubePlaybackStateUpdater.youtubeRestoreDelayMs
        const shouldDisplayYouTube = !this.musicState.isPlaying
            && (youtubeIsPlaying || youtubeIsInRestoreWindow)

        if (shouldDisplayYouTube) {
            await this.youtubeUpdater.update()
            this.copyState(this.youtubeState)
        } else {
            this.copyState(this.musicState)
        }

        if (shouldDisplayYouTube !== this.displayingYouTube) {
            Debug.write(shouldDisplayYouTube
                ? "[Playback] Auto-detection switched temporarily to YouTube."
                : "[Playback] Auto-detection restored the selected music source.")
            this.displayingYouTube = shouldDisplayYouTube
        }
    }

    public stop(): void {
        this.musicUpdater.stop?.()
        this.youtubeUpdater.stop?.()
    }

    public applyRefreshedLyrics(songName: string, songAuthor: string, lyrics: SongLyrics): boolean {
        const musicApplied = this.musicUpdater.applyRefreshedLyrics?.(songName, songAuthor, lyrics)
            ?? this.musicState.applyLyricsForSong(songName, songAuthor, lyrics)
        const youtubeApplied = this.youtubeUpdater.applyRefreshedLyrics?.(songName, songAuthor, lyrics)
            ?? this.youtubeState.applyLyricsForSong(songName, songAuthor, lyrics)
        const visibleApplied = this.playbackState.applyLyricsForSong(songName, songAuthor, lyrics)

        return musicApplied || youtubeApplied || visibleApplied
    }

    private copyState(source: PlaybackState): void {
        const identityChanged = this.playbackState.songId !== source.songId
            || this.playbackState.contentType !== source.contentType
        const lyricsChanged = this.playbackState.lyrics !== source.lyrics
        const needsReset = identityChanged || lyricsChanged || source.needsLineReset

        if (identityChanged) this.playbackState.oldSongId = this.playbackState.songId

        this.playbackState.songName = source.songName
        this.playbackState.songAuthor = source.songAuthor
        this.playbackState.albumName = source.albumName
        this.playbackState.albumArtUrl = source.albumArtUrl
        this.playbackState.explicit = source.explicit
        this.playbackState.contentType = source.contentType
        this.playbackState.songId = source.songId
        this.playbackState.songDuration = source.songDuration
        this.playbackState.songProgress = source.songProgress
        this.playbackState.playbackRate = source.playbackRate
        this.playbackState.lastProgressUpdateAt = source.lastProgressUpdateAt
        this.playbackState.lyrics = source.lyrics
        this.playbackState.hasLyrics = source.hasLyrics
        this.playbackState.isPlaying = source.isPlaying

        if (needsReset) {
            this.playbackState.currentLine = null
            this.playbackState.needsLineReset = true
            source.needsLineReset = false
        }
    }
}

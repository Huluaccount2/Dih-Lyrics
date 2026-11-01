import { PlaybackState } from "./PlaybackState"
import { LyricsFetcher } from "./LyricsFetcher"
import { YouTubePlaybackBridge } from "./YouTubePlaybackBridge"
import { Settings } from "./Settings"
import { SongLyrics } from "./Sources/BaseSource"

export class YouTubePlaybackStateUpdater {
    public playbackState: PlaybackState
    public lyricsFetcher: LyricsFetcher

    constructor(playbackState: PlaybackState, lyricsFetcher: LyricsFetcher) {
        this.playbackState = playbackState
        this.lyricsFetcher = lyricsFetcher
    }

    public applyRefreshedLyrics(songName: string, songAuthor: string, lyrics: SongLyrics): boolean {
        return this.playbackState.applyLyricsForSong(songName, songAuthor, lyrics)
    }

    public async update(): Promise<void> {
        const snapshot = YouTubePlaybackBridge.getLatest()
        const state = this.playbackState

        if (!snapshot || Date.now() - snapshot.receivedAt > 5000) {
            state.isPlaying = false

            return
        }

        const isYouTubeMusic = snapshot.sourceType === "youtubeMusic"
        const changed = state.songId !== snapshot.videoId
            || state.contentType !== (isYouTubeMusic ? "youtubeMusic" : "youtube")
        const musicMetadataChanged = isYouTubeMusic
            && !changed
            && (state.songName !== snapshot.title
                || state.songAuthor !== (snapshot.channelName || "YouTube Music"))
        const shouldReloadTrack = changed || musicMetadataChanged
        const previousProgress = state.songProgress

        if (shouldReloadTrack) {
            state.songName = snapshot.title
            state.songAuthor = snapshot.channelName || (isYouTubeMusic ? "YouTube Music" : "YouTube")
            state.albumName = isYouTubeMusic
                ? (snapshot.albumName || "YouTube Music")
                : "YouTube"
            state.albumArtUrl = snapshot.albumArtUrl
                || `https://i.ytimg.com/vi/${snapshot.videoId}/hqdefault.jpg`
            state.explicit = false
            state.contentType = isYouTubeMusic ? "youtubeMusic" : "youtube"
            if (changed) state.oldSongId = state.songId
            state.songId = snapshot.videoId
            state.songDuration = snapshot.durationMs
            state.currentLine = null
            state.needsLineReset = true

            if (isYouTubeMusic) {
                state.lyrics = await this.lyricsFetcher.fetchLyrics(state.songName, state.songAuthor)
            } else {
                const canFetchTranscript = !snapshot.isShort || Settings.youtube?.enableShortsTranscripts !== false

                state.lyrics = snapshot.transcriptLines.length
                    ? this.lyricsFetcher.useProvidedYouTubeTranscript(snapshot.videoId, snapshot.transcriptLines, snapshot.title, snapshot.channelName)
                    : (canFetchTranscript ? await this.lyricsFetcher.fetchYouTubeTranscript(snapshot.videoId, snapshot.url, snapshot.title, snapshot.channelName) : null)

                if (!state.lyrics) {
                    state.lyrics = await this.lyricsFetcher.fetchLyrics(state.songName, state.songAuthor)
                }
            }

            state.hasLyrics = !!state.lyrics
        } else {
            if (snapshot.title && snapshot.title !== state.songName) {
                state.songName = snapshot.title
                state.needsLineReset = true
            }

            if (snapshot.channelName && snapshot.channelName !== state.songAuthor) {
                state.songAuthor = snapshot.channelName
            }

            if (isYouTubeMusic) {
                if (snapshot.albumName) state.albumName = snapshot.albumName
                if (snapshot.albumArtUrl) state.albumArtUrl = snapshot.albumArtUrl
            }
        }

        if (!isYouTubeMusic && !changed && snapshot.transcriptLines.length) {
            const currentLineCount = state.lyrics?.lines?.length || 0

            if (!state.lyrics || snapshot.transcriptLines.length > currentLineCount) {
                state.lyrics = this.lyricsFetcher.useProvidedYouTubeTranscript(snapshot.videoId, snapshot.transcriptLines, snapshot.title, snapshot.channelName)
                state.hasLyrics = !!state.lyrics
                state.needsLineReset = true
            }
        }

        const estimatedProgress = snapshot.isPlaying
            ? snapshot.currentTimeMs + ((Date.now() - snapshot.receivedAt) * snapshot.playbackRate)
            : snapshot.currentTimeMs

        const newProgress = Math.min(snapshot.durationMs || estimatedProgress, Math.max(0, estimatedProgress))

        if (!changed && newProgress < previousProgress - 1500) {
            state.currentLine = null
            state.needsLineReset = true
        }

        state.songProgress = newProgress
        state.songDuration = snapshot.durationMs
        state.playbackRate = snapshot.playbackRate
        state.lastProgressUpdateAt = snapshot.receivedAt
        state.isPlaying = snapshot.isPlaying
    }
}

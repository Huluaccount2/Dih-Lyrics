import { LyricsLine, SongLyrics } from "./Sources/BaseSource"

export class PlaybackState {
    public songName: string
    public songAuthor: string
    public albumName: string
    public albumArtUrl: string
    public explicit: boolean
    public contentType: string

    public songId: string
    public oldSongId: string

    public songDuration: number
    public songProgress: number
    public playbackRate: number
    public lastProgressUpdateAt: number

    public lyrics: SongLyrics | null
    public currentLine: LyricsLine | null
    public hasLyrics: boolean

    public isPlaying: boolean

    public needsLineReset: boolean

    constructor() {
        this.songName = ""
        this.songAuthor = ""
        this.albumName = ""
        this.albumArtUrl = ""
        this.explicit = false
        this.contentType = ""

        this.songId = ""
        this.oldSongId = ""

        this.songDuration = 0
        this.songProgress = 0
        this.playbackRate = 1
        this.lastProgressUpdateAt = Date.now()

        this.lyrics = null
        this.currentLine = null
        this.hasLyrics = false

        this.isPlaying = false

        this.needsLineReset = false
    }

    public applyLyricsForSong(songName: string, songAuthor: string, lyrics: SongLyrics): boolean {
        const currentKey = `${this.songName || ""}::${this.songAuthor || ""}`.trim().toLowerCase()
        const requestedKey = `${songName || ""}::${songAuthor || ""}`.trim().toLowerCase()

        if (!this.songName || currentKey !== requestedKey) return false

        this.lyrics = lyrics
        this.hasLyrics = Array.isArray(lyrics.lines) && lyrics.lines.length > 0
        this.currentLine = null
        this.needsLineReset = true

        return true
    }

    get ended(): boolean {
        return this.songDuration < this.songProgress
    }
}

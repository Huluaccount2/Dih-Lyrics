export interface LyricsLine {
    time: number
    text: string
}

export interface SongLyrics {
    lines: LyricsLine[]
}

export interface CachedSongLyrics extends SongLyrics {
    appName: string
    manual?: boolean
}

export abstract class BaseSource {
    public abstract getLyrics(name: string, artist: string): Promise<SongLyrics>

    public abstract getAppName(): string
}

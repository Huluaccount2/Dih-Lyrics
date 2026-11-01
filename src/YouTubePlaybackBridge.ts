export interface YouTubePlaybackSnapshot {
    url: string
    videoId: string
    isShort: boolean
    sourceType: "youtube" | "youtubeMusic"
    title: string
    channelName: string
    albumName: string
    albumArtUrl: string
    currentTimeMs: number
    durationMs: number
    isPlaying: boolean
    playbackRate: number
    transcriptLines: { time: number; text: string }[]
    transcriptStatus: string
    captionTrackCount: number
    receivedAt: number
}

export interface YouTubePlaybackCommand {
    id: number
    action: string
    createdAt: number
}

export class YouTubePlaybackBridge {
    private static latest: YouTubePlaybackSnapshot | null = null
    private static latestCommand: YouTubePlaybackCommand | null = null
    private static commandId = 0

    public static update(data: Partial<YouTubePlaybackSnapshot>): YouTubePlaybackSnapshot | null {
        const url = String(data.url || "").trim()
        const videoId = String(data.videoId || "").trim()
        const title = String(data.title || "").trim()
        const channelName = String(data.channelName || "").trim()
        const sourceType = data.sourceType === "youtubeMusic" ? "youtubeMusic" : "youtube"

        if (!url || !videoId || !title) return null

        const snapshot: YouTubePlaybackSnapshot = {
            url,
            videoId,
            isShort: !!data.isShort,
            sourceType,
            title,
            channelName,
            albumName: String(data.albumName || "").trim(),
            albumArtUrl: String(data.albumArtUrl || "").trim(),
            currentTimeMs: Math.max(0, Number(data.currentTimeMs) || 0),
            durationMs: Math.max(0, Number(data.durationMs) || 0),
            isPlaying: !!data.isPlaying,
            playbackRate: Math.max(0.25, Number(data.playbackRate) || 1),
            transcriptLines: this.normalizeTranscriptLines(data.transcriptLines),
            transcriptStatus: String(data.transcriptStatus || ""),
            captionTrackCount: Math.max(0, Number(data.captionTrackCount) || 0),
            receivedAt: Date.now()
        }

        if (snapshot.sourceType === "youtube"
            && !snapshot.transcriptLines.length
            && this.latest?.videoId === videoId
            && this.latest.sourceType === "youtube") {
            snapshot.transcriptLines = this.latest.transcriptLines
        }

        this.latest = snapshot

        return snapshot
    }

    public static getLatest(): YouTubePlaybackSnapshot | null {
        return this.latest
    }

    public static queueControl(action: string): YouTubePlaybackCommand {
        this.latestCommand = {
            id: ++this.commandId,
            action,
            createdAt: Date.now()
        }

        return this.latestCommand
    }

    public static getControl(afterId = 0): YouTubePlaybackCommand | null {
        if (!this.latestCommand || this.latestCommand.id <= afterId) return null
        if (Date.now() - this.latestCommand.createdAt > 10000) return null

        return this.latestCommand
    }

    private static normalizeTranscriptLines(lines: unknown): { time: number; text: string }[] {
        if (!Array.isArray(lines)) return []

        return lines
            .map((line) => ({
                time: Math.max(0, Number(line?.time) || 0),
                text: String(line?.text || "").replace(/\s+/g, " ").trim()
            }))
            .filter((line) => line.text)
            .sort((a, b) => a.time - b.time)
    }
}

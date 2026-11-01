export interface SpotifyBrowserPlayer {
    playerId: number
    activitySequence: number
    lastAdvancedAt: number
    currentTimeMs: number
    durationMs: number
    isPlaying: boolean
}

export interface SpotifyBrowserSnapshot {
    trackId: string
    playbackRate: number
    players: SpotifyBrowserPlayer[]
    receivedAt: number
}

export class SpotifyPlaybackBridge {
    private static latest: SpotifyBrowserSnapshot | null = null

    public static update(data: Partial<SpotifyBrowserSnapshot>): SpotifyBrowserSnapshot {
        const players = Array.isArray(data.players)
            ? data.players
                .map((player) => ({
                    playerId: Math.max(0, Number(player?.playerId) || 0),
                    activitySequence: Math.max(0, Number(player?.activitySequence) || 0),
                    lastAdvancedAt: Math.max(0, Number(player?.lastAdvancedAt) || 0),
                    currentTimeMs: Math.max(0, Number(player?.currentTimeMs) || 0),
                    durationMs: Math.max(0, Number(player?.durationMs) || 0),
                    isPlaying: !!player?.isPlaying
                }))
                .filter((player) => player.durationMs > 0)
                .slice(0, 20)
            : []

        this.latest = {
            trackId: String(data.trackId || "").trim(),
            playbackRate: Math.min(16, Math.max(0.07, Number(data.playbackRate) || 1)),
            players,
            receivedAt: Date.now()
        }

        return this.latest
    }

    public static getPlaybackRate(): number {
        const snapshot = this.latest

        if (!snapshot || Date.now() - snapshot.receivedAt > 3000) return 1

        return snapshot.playbackRate
    }

    public static getTrackId(): string {
        const snapshot = this.latest

        if (!snapshot || Date.now() - snapshot.receivedAt > 5000) return ""

        return snapshot.trackId
    }

    public static getMatchingPlayer(trackId: string, trackDurationMs: number, expectedPlaying?: boolean): {
        player: SpotifyBrowserPlayer
        playbackRate: number
        receivedAt: number
    } | null {
        const snapshot = this.latest

        if (!snapshot || Date.now() - snapshot.receivedAt > 3000) return null

        const normalizedTrackId = String(trackId || "").trim()
        const exactTrack = !!normalizedTrackId && snapshot.trackId === normalizedTrackId

        // During an automatic queue transition Spotify's DOM, local player, and Web API
        // can update on different ticks. Never attach the previous track's clock to the
        // new API item while that handoff is still in progress.
        if (snapshot.trackId && normalizedTrackId && !exactTrack) return null

        const duration = Math.max(0, Number(trackDurationMs) || 0)
        const tolerance = Math.max(2500, duration * 0.02)
        const matches = exactTrack
            ? snapshot.players
            : snapshot.players.filter((player) => Math.abs(player.durationMs - duration) <= tolerance)
        const player = typeof expectedPlaying === "boolean"
            ? matches.find((candidate) => candidate.isPlaying === expectedPlaying)
            : matches.find((candidate) => candidate.isPlaying) || matches[0]

        if (!player) return null

        return {
            player,
            playbackRate: snapshot.playbackRate,
            receivedAt: snapshot.receivedAt
        }
    }
}

import { BaseSource, SongLyrics } from "./BaseSource"
import { Settings } from "../Settings"
import { SpotifyService } from "../SpotifyService"

interface PlayerResponse {
    item?: {
        id: string
        name?: string
        artists?: { name?: string }[]
    }
}

interface SearchResponse {
    tracks?: {
        items?: {
            id: string
            name?: string
            artists?: { name?: string }[]
        }[]
    }
}

interface LyricsResponse {
    lyrics: {
        showUpsell: boolean
        syncType: string
        lines: {
            startTimeMs: string
            words: string
        }[]
    }
}

export class SpotifySource extends BaseSource {
    private async ensureToken(): Promise<void> {
        if (SpotifyService.token && SpotifyService.tokenExpiresAt > Date.now() + 30000) return

        await SpotifyService.refresh()

        if (!SpotifyService.token && Settings.normalizeDiscordToken(Settings.credentials.token)) {
            await SpotifyService.refreshViaDiscordConnection()
        }

        if (!SpotifyService.token) throw new Error("Spotify authentication is unavailable")
    }

    public async request(url: string): Promise<Response> {
        await this.ensureToken()

        return fetch(url, {
            "headers": {
                "accept": "application/json",
                "accept-language": "ru",
                "app-platform": "WebPlayer",
                "authorization": "Bearer " + SpotifyService.token,
                "spotify-app-version": "1.2.40.176.g6d58cb73",
                "Cookie": Settings.credentials.cookies
            },
            "referrer": "https://open.spotify.com/",
            "referrerPolicy": "strict-origin-when-cross-origin",
            "body": null,
            "method": "GET",
        })
    }

    private normalize(value: string): string {
        return String(value || "")
            .toLowerCase()
            .replace(/\([^)]*(official|audio|video|lyrics?|visualizer)[^)]*\)/gi, " ")
            .replace(/\[[^\]]*(official|audio|video|lyrics?|visualizer)[^\]]*\]/gi, " ")
            .replace(/[^a-z0-9]+/g, " ")
            .trim()
    }

    private matchesRequestedTrack(item: NonNullable<PlayerResponse["item"]>, name: string, artist: string): boolean {
        const requestedName = this.normalize(name)
        const requestedArtist = this.normalize(artist)
        const itemName = this.normalize(item.name || "")
        const itemArtists = this.normalize((item.artists || []).map((entry) => entry.name || "").join(" "))

        if (!requestedName || !itemName) return false

        const titleMatches = itemName === requestedName
            || itemName.includes(requestedName)
            || requestedName.includes(itemName)
        const artistMatches = !requestedArtist
            || (!!itemArtists
                && (itemArtists.includes(requestedArtist) || requestedArtist.includes(itemArtists)))

        return titleMatches && artistMatches
    }

    public async getSongId(name: string, artist: string): Promise<string> {
        const playerRequest = await this.request("https://api.spotify.com/v1/me/player")

        if (playerRequest.ok && playerRequest.status !== 204) {
            const player = await playerRequest.json() as PlayerResponse

            if (player.item?.id && this.matchesRequestedTrack(player.item, name, artist)) {
                return player.item.id
            }
        }

        const query = [name, artist].filter(Boolean).join(" ")
        const searchRequest = await this.request(
            `https://api.spotify.com/v1/search?type=track&limit=5&q=${encodeURIComponent(query)}`
        )

        if (!searchRequest.ok) throw new Error(`Spotify search failed: ${searchRequest.status}`)

        const search = await searchRequest.json() as SearchResponse
        const tracks = search.tracks?.items || []
        const match = tracks.find((track) => this.matchesRequestedTrack(track, name, artist)) || tracks[0]

        if (!match?.id) throw new Error("Spotify could not match this song")

        return match.id
    }

    public async getLyrics(name: string, artist: string): Promise<SongLyrics> {
        const songId = await this.getSongId(name, artist)

        const request = await this.request(
            `https://spclient.wg.spotify.com/color-lyrics/v2/track/${songId}?format=json&vocalRemoval=false&market=from_token`
        )
        const json = await request.json() as LyricsResponse

        if (json.lyrics.showUpsell || json.lyrics.syncType === "UNSYNCED") throw "Lyrics not found"

        return this.parseLyrics(json.lyrics.lines)
    }

    public parseLyrics(lines: LyricsResponse["lyrics"]["lines"]): SongLyrics {
        const result: SongLyrics = {
            lines: []
        }

        for (const line of lines) {
            result.lines.push({
                time: +line.startTimeMs,
                text: line.words
            })
        }

        return result
    }

    public getAppName(): string {
        return "Spotify"
    }
}

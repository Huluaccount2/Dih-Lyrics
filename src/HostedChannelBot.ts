import { Settings } from "./Settings"
import { Debug } from "./Debug"
import { UnifiedLyricsCache } from "./UnifiedLyricsCache"

interface HostedBotResponse {
    ok: boolean
    status: string
    hostedId?: string
    managementToken?: string
    bridgeToken?: string
    enabled?: boolean
    song?: { name?: string; artist?: string; isPlaying?: boolean } | null
}

export class HostedChannelBot {
    private static readonly defaultServerUrl = "https://api.moddest.uk"

    public static async enroll(community: Record<string, unknown> | null = null): Promise<HostedBotResponse> {
        const endpoint = this.endpoint("/api/dihlyrics/hosted-bot/enroll")
        if (!endpoint.ok) return endpoint.response

        const channelBot = Settings.channelBot
        const credentials = Settings.credentials
        const spotifyClientId = String(channelBot.spotifyClientId || credentials.clientID || "").trim()
        const spotifyClientSecret = String(channelBot.spotifyClientSecret || credentials.clientSecret || "").trim()
        const spotifyRefreshToken = String(channelBot.spotifyRefreshToken || credentials.refreshToken || "").trim()

        if (!channelBot.botToken || !channelBot.channelId) {
            return { ok: false, status: "Enter and save the Discord bot token and channel ID first." }
        }
        if (!spotifyClientId || !spotifyClientSecret || !spotifyRefreshToken) {
            return { ok: false, status: "Hosted mode requires a Spotify client ID, client secret, and refresh token." }
        }

        const result = await this.request(endpoint.url, "POST", {
            hostedId: channelBot.hostedId,
            config: {
                botToken: channelBot.botToken,
                channelId: channelBot.channelId,
                spotifyClientId,
                spotifyClientSecret,
                spotifyRefreshToken,
                lyricOffsetMs: channelBot.lyricOffsetMs,
                showOnline: channelBot.showOnline,
                showListeningActivity: channelBot.showListeningActivity,
                changeAvatar: channelBot.changeAvatar,
                useFonts: channelBot.useFonts,
                fontStyle: Settings.view.advanced.fontStyle,
                fontCycle: Settings.view.advanced.fontCycle,
                community,
                presets: this.collectSafePresets()
            }
        })

        if (result.ok && result.hostedId) {
            channelBot.hostedId = result.hostedId
            if (result.managementToken) channelBot.hostedManagementToken = result.managementToken
            if (result.bridgeToken) channelBot.hostedBridgeToken = result.bridgeToken
            channelBot.hostedEnabled = true
            Settings.save()
            const synced = await this.syncLyricsCache()
            if (synced) result.status += ` Synced ${synced} cached songs.`
        }

        return result
    }

    private static collectSafePresets(): Record<string, unknown> {
        return {
            view: Settings.view,
            timings: Settings.timings,
            statusOutput: Settings.statusOutput,
            noLyricsBehavior: Settings.noLyricsBehavior,
            sources: Settings.sources,
            songOffsets: Settings.songOffsets,
            profiles: Settings.profiles
        }
    }

    private static collectLyricsCache() {
        const cache = new UnifiedLyricsCache()
        try {
            return cache.export(50_000)
        } catch {
            return []
        } finally {
            cache.close()
        }
    }

    private static async syncLyricsCache(): Promise<number> {
        const entries = this.collectLyricsCache()
        const endpoint = this.endpoint("/api/dihlyrics/hosted-bot/cache")
        if (!endpoint.ok) return 0
        let synced = 0
        for (let index = 0; index < entries.length; index += 100) {
            const result = await this.request(endpoint.url, "POST", {
                hostedId: Settings.channelBot.hostedId,
                lyricsCache: entries.slice(index, index + 100)
            })
            if (!result.ok) break
            synced += Math.min(100, entries.length - index)
        }
        return synced
    }

    public static async status(): Promise<HostedBotResponse> {
        const channelBot = Settings.channelBot
        if (!channelBot.hostedId || !channelBot.hostedManagementToken) {
            return { ok: false, status: "This installation has no hosted enrollment yet." }
        }
        const endpoint = this.endpoint(`/api/dihlyrics/hosted-bot/status?hostedId=${encodeURIComponent(channelBot.hostedId)}`)
        if (!endpoint.ok) return endpoint.response

        const result = await this.request(endpoint.url, "GET")
        if (result.ok && typeof result.enabled === "boolean") {
            channelBot.hostedEnabled = result.enabled
            Settings.save()
        }
        return result
    }

    public static async stop(): Promise<HostedBotResponse> {
        const channelBot = Settings.channelBot
        if (!channelBot.hostedId || !channelBot.hostedManagementToken) {
            return { ok: false, status: "This installation has no hosted enrollment yet." }
        }
        const endpoint = this.endpoint("/api/dihlyrics/hosted-bot/stop")
        if (!endpoint.ok) return endpoint.response
        const result = await this.request(endpoint.url, "POST", { hostedId: channelBot.hostedId })
        if (result.ok) {
            channelBot.hostedEnabled = false
            Settings.save()
        }
        return result
    }

    public static async remove(): Promise<HostedBotResponse> {
        const channelBot = Settings.channelBot
        if (!channelBot.hostedId || !channelBot.hostedManagementToken) {
            return { ok: false, status: "This installation has no hosted enrollment yet." }
        }
        const endpoint = this.endpoint("/api/dihlyrics/hosted-bot")
        if (!endpoint.ok) return endpoint.response
        const result = await this.request(endpoint.url, "DELETE", { hostedId: channelBot.hostedId })
        if (result.ok) {
            channelBot.hostedEnabled = false
            channelBot.hostedId = ""
            channelBot.hostedManagementToken = ""
            channelBot.hostedBridgeToken = ""
            Settings.save()
        }
        return result
    }

    private static endpoint(route: string): { ok: true; url: string } | { ok: false; response: HostedBotResponse } {
        const configured = String(process.env.DIHLYRICS_HOSTED_BOT_URL || this.defaultServerUrl).trim()
        try {
            const url = new URL(route, configured.endsWith("/") ? configured : `${configured}/`)
            if (url.protocol !== "https:") {
                return { ok: false, response: { ok: false, status: "Hosted mode requires an HTTPS Daki server URL." } }
            }
            return { ok: true, url: url.toString() }
        } catch {
            return { ok: false, response: { ok: false, status: "The hosted Daki server URL is invalid." } }
        }
    }

    private static async request(url: string, method: string, payload?: Record<string, unknown>): Promise<HostedBotResponse> {
        try {
            const managementToken = String(Settings.channelBot.hostedManagementToken || "").trim()
            const response = await fetch(url, {
                method,
                headers: {
                    "Accept": "application/json",
                    ...(payload ? { "Content-Type": "application/json" } : {}),
                    ...(managementToken ? { "Authorization": `Bearer ${managementToken}` } : {})
                },
                body: payload ? JSON.stringify(payload) : undefined
            })
            const result = await response.json() as HostedBotResponse
            if (!response.ok && !result.status) result.status = `Hosted service returned HTTP ${response.status}.`
            return result
        } catch (error) {
            Debug.write(`[Hosted Channel Bot] ${(error as Error)?.message || error}`)
            return { ok: false, status: "Could not securely reach the Daki hosted bot service." }
        }
    }
}

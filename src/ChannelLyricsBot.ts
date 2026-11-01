import { Debug } from "./Debug"
import { PlaybackState } from "./PlaybackState"
import { Settings } from "./Settings"
import { WebSocket } from "ws"
import { applyFontStyle, isFontStyle } from "./TextStyle"

const DISCORD_API = "https://discord.com/api/v10"
const BOT_PERMISSIONS = 1024 + 2048 + 16384
const OBSERVE_INTERVAL_MS = 100
const AVATAR_CHANGE_DELAY_MS = 5000
const MAX_AVATAR_BYTES = 8 * 1024 * 1024
const GATEWAY_URL = "wss://gateway.discord.gg/?v=10&encoding=json"

export interface ChannelBotInspection {
    ok: boolean
    status: string
    botId?: string
    botName?: string
    channelName?: string
    guildId?: string
    inviteUrl?: string
}

interface DiscordResponse<T> {
    ok: boolean
    status: number
    data: T | null
}

export class ChannelLyricsBot {
    private sessionKey = ""
    private configurationKey = ""
    private lastLineIndex = -1
    private lastObservedAt = 0
    private generation = 0
    private sendChain: Promise<void> = Promise.resolve()
    private messageAbortController: AbortController | null = null
    private status = "Disabled"
    private gateway: WebSocket | null = null
    private gatewayToken = ""
    private gatewayReady = false
    private gatewayBlockedToken = ""
    private gatewayHeartbeatTimer: NodeJS.Timeout | null = null
    private gatewayReconnectTimer: NodeJS.Timeout | null = null
    private gatewayActivityKey = ""
    private gatewayActivityLabel = ""
    private avatarSessionKey = ""
    private avatarTimer: NodeJS.Timeout | null = null
    private lastAvatarUrl = ""
    private avatarCooldownUntil = 0
    private fontCycleSongKey = ""
    private fontCycleSongIndex = 0
    private fontCycleRandomScope = ""
    private fontCycleRandomSignature = ""
    private fontCycleRandomSequence: string[] = []
    private suspendedForHosting = false

    public observe(playbackState: PlaybackState, effectiveOffsetMs = 0): void {
        const observedAt = Date.now()

        const config = Settings.channelBot

        if (config.hostedEnabled) {
            if (!this.suspendedForHosting) {
                this.suspendedForHosting = true
                this.resetSession()
                this.stopGateway()
            }
            this.status = "Hosted mode is handling Channel Bot playback"
            return
        }
        this.suspendedForHosting = false

        const token = ChannelLyricsBot.normalizeBotToken(config.botToken)
        const channelId = String(config.channelId || "").trim()
        const nextConfigurationKey = `${token}::${channelId}`

        if (nextConfigurationKey !== this.configurationKey) {
            this.configurationKey = nextConfigurationKey
            this.resetSession()
            this.stopGateway()
            this.gatewayBlockedToken = ""
            this.lastAvatarUrl = ""
        }

        if (!config.enabled) {
            if (this.sessionKey || this.messageAbortController) this.resetSession()
            this.status = "Disabled"
            this.stopGateway()
            this.cancelAvatarChange(true)
            return
        }

        const playbackSessionKey = ChannelLyricsBot.playbackSessionKey(playbackState)
        const lines = playbackState.lyrics?.lines || []
        const canDeliver = !!playbackState.songName && playbackState.isPlaying
            && lines.length > 0 && !Settings.pauseStatus.enabled

        // Invalidate old work even when the new track has no lyrics or the observer is throttled.
        if ((this.sessionKey && playbackSessionKey !== this.sessionKey)
            || (!canDeliver && (this.sessionKey || this.messageAbortController))) {
            this.resetSession()
        }

        if (observedAt - this.lastObservedAt < OBSERVE_INTERVAL_MS) return
        this.lastObservedAt = observedAt

        if (token && config.showOnline !== false) {
            this.ensureGateway(token)
            this.updateGatewayActivity(playbackState)
        } else {
            this.stopGateway()
        }

        if (!token || !channelId) {
            this.status = "Waiting for a bot token and channel ID"
            return
        }

        this.observeFontCycleSong(playbackSessionKey)
        if (config.changeAvatar !== false && playbackState.songName && playbackState.albumArtUrl && playbackState.isPlaying && playbackSessionKey !== this.avatarSessionKey) {
            this.avatarSessionKey = playbackSessionKey
            this.scheduleAvatarChange(playbackState.albumArtUrl, playbackSessionKey, token)
        } else if (config.changeAvatar === false) {
            this.cancelAvatarChange(true)
        }

        if (!canDeliver) {
            this.status = playbackState.songName ? "Waiting for timed lyrics or playback" : "Waiting for playback"
            return
        }

        const nextSessionKey = playbackSessionKey

        const position = Math.max(
            0,
            playbackState.songProgress + effectiveOffsetMs + (Number(config.lyricOffsetMs) || 0)
        )
        const currentLineIndex = ChannelLyricsBot.findCurrentLine(lines, position)

        if (nextSessionKey !== this.sessionKey) {
            this.sessionKey = nextSessionKey
            this.lastLineIndex = currentLineIndex - 1
            this.cancelPendingMessages()
            this.messageAbortController = new AbortController()
            this.queueMessage(ChannelLyricsBot.headerPayload(playbackState), this.generation, playbackState)
        } else if (currentLineIndex < this.lastLineIndex) {
            this.cancelPendingMessages()
            this.messageAbortController = new AbortController()
            this.lastLineIndex = currentLineIndex - 1
        }

        if (currentLineIndex < 0 || currentLineIndex === this.lastLineIndex) return

        this.lastLineIndex = currentLineIndex
        const rawText = String(lines[currentLineIndex]?.text || "").trim()
        const text = config.useFonts === false
            ? rawText
            : applyFontStyle(rawText, this.resolveFontStyle(currentLineIndex))
        if (!text) return

        this.queueMessage({
            content: ChannelLyricsBot.fitMessage(text),
            allowed_mentions: { parse: [] }
        }, this.generation, playbackState)
    }

    public getStatus(): string {
        if (Settings.channelBot.hostedEnabled) return "Hosted mode is handling Channel Bot playback"
        if (!Settings.channelBot.enabled) return "Disabled"
        if (Settings.channelBot.showOnline === false) return this.status

        const activity = this.gatewayReady && this.gatewayActivityLabel
            ? `, listening to ${this.gatewayActivityLabel}`
            : ""

        return `${this.status} | ${this.gatewayReady ? `Bot online${activity}` : "Bot connecting"}`
    }

    public static normalizeBotToken(value: unknown): string {
        let token = Settings.normalizeDiscordToken(value)
        token = token.replace(/^Bot\s+/i, "").trim()

        return token
    }

    public static async inspectConfiguration(): Promise<ChannelBotInspection> {
        const token = this.normalizeBotToken(Settings.channelBot.botToken)
        const channelId = String(Settings.channelBot.channelId || "").trim()

        if (!token) return { ok: false, status: "Enter the bot token first." }
        if (!channelId) return { ok: false, status: "Enter the channel ID first." }

        const [bot, channel] = await Promise.all([
            this.request<Record<string, unknown>>(token, "/users/@me"),
            this.request<Record<string, unknown>>(token, `/channels/${encodeURIComponent(channelId)}`)
        ])

        if (!bot.ok) return { ok: false, status: this.errorForStatus(bot.status, "Discord could not verify that bot token.") }
        if (!channel.ok) return { ok: false, status: this.errorForStatus(channel.status, "The bot cannot access that channel.") }

        const botId = String(bot.data?.id || "")
        const botName = String(bot.data?.global_name || bot.data?.username || "Discord bot")
        const channelName = String(channel.data?.name || channelId)
        const guildId = String(channel.data?.guild_id || "")

        return {
            ok: true,
            status: `Connected as ${botName} in #${channelName}.`,
            botId,
            botName,
            channelName,
            guildId,
            inviteUrl: botId
                ? `https://discord.com/oauth2/authorize?client_id=${encodeURIComponent(botId)}&scope=bot&permissions=${BOT_PERMISSIONS}`
                : undefined
        }
    }

    public static async createInvite(): Promise<ChannelBotInspection> {
        const token = this.normalizeBotToken(Settings.channelBot.botToken)
        if (!token) return { ok: false, status: "Enter the bot token first." }

        const bot = await this.request<Record<string, unknown>>(token, "/users/@me")
        if (!bot.ok) return { ok: false, status: this.errorForStatus(bot.status, "Discord could not verify that bot token.") }

        const botId = String(bot.data?.id || "")
        const botName = String(bot.data?.global_name || bot.data?.username || "Discord bot")
        if (!botId) return { ok: false, status: "Discord verified the token but did not return a bot application ID." }

        return {
            ok: true,
            status: `Opening the server invite for ${botName}.`,
            botId,
            botName,
            inviteUrl: `https://discord.com/oauth2/authorize?client_id=${encodeURIComponent(botId)}&scope=bot&permissions=${BOT_PERMISSIONS}`
        }
    }

    public static async sendTestMessage(): Promise<ChannelBotInspection> {
        const inspection = await this.inspectConfiguration()
        if (!inspection.ok) return inspection

        const token = this.normalizeBotToken(Settings.channelBot.botToken)
        const channelId = String(Settings.channelBot.channelId || "").trim()
        const sent = await this.request<Record<string, unknown>>(token, `/channels/${encodeURIComponent(channelId)}/messages`, "POST", {
            content: "dihlyrics channel bot is connected. Timed lyric lines will appear here when playback starts.",
            allowed_mentions: { parse: [] }
        })

        return sent.ok
            ? { ...inspection, status: `Test message sent to #${inspection.channelName || channelId}.` }
            : { ok: false, status: this.errorForStatus(sent.status, "Discord rejected the test message.") }
    }

    private resetSession(): void {
        this.sessionKey = ""
        this.lastLineIndex = -1
        this.cancelPendingMessages()
        this.cancelAvatarChange(true)
    }

    private cancelPendingMessages(): void {
        this.generation++
        this.messageAbortController?.abort()
        this.messageAbortController = null
        this.sendChain = Promise.resolve()
    }

    private observeFontCycleSong(songKey: string): void {
        const cycle = Settings.view.advanced.fontCycle
        if (!cycle?.enabled) {
            this.fontCycleSongKey = ""
            this.fontCycleSongIndex = 0
            this.fontCycleRandomScope = ""
            this.fontCycleRandomSignature = ""
            this.fontCycleRandomSequence = []
            return
        }

        if (!songKey || songKey === this.fontCycleSongKey) return
        if (this.fontCycleSongKey) this.fontCycleSongIndex++
        this.fontCycleSongKey = songKey
    }

    private resolveFontStyle(lineIndex: number): string {
        const advanced = Settings.view.advanced
        const cycle = advanced.fontCycle
        const fallback = isFontStyle(advanced.fontStyle) ? advanced.fontStyle : "none"
        if (!cycle?.enabled) return fallback

        const enabled = Array.isArray(cycle.order)
            ? cycle.order.filter((style) => cycle.enabledStyles?.includes(style) && isFontStyle(style))
            : []
        if (!enabled.length) return fallback

        let cycleIndex = this.fontCycleSongIndex
        if (cycle.mode === "line") cycleIndex = Math.max(0, lineIndex)
        if (cycle.mode === "lines") {
            const interval = Math.max(2, Math.round(Number(cycle.everyLines) || 3))
            cycleIndex = Math.floor(Math.max(0, lineIndex) / interval)
        }

        if (!cycle.randomize) return enabled[cycleIndex % enabled.length]

        const scope = cycle.mode === "song" ? "songs" : `${cycle.mode}:${this.fontCycleSongKey}`
        const signature = enabled.join("\u0000")
        if (scope !== this.fontCycleRandomScope || signature !== this.fontCycleRandomSignature) {
            this.fontCycleRandomScope = scope
            this.fontCycleRandomSignature = signature
            this.fontCycleRandomSequence = []
        }

        while (this.fontCycleRandomSequence.length <= cycleIndex) {
            const previous = this.fontCycleRandomSequence[this.fontCycleRandomSequence.length - 1]
            const candidates = enabled.length > 1 ? enabled.filter((style) => style !== previous) : enabled
            this.fontCycleRandomSequence.push(candidates[Math.floor(Math.random() * candidates.length)])
        }

        return this.fontCycleRandomSequence[cycleIndex]
    }

    private ensureGateway(token: string): void {
        if (this.gatewayBlockedToken === token) return
        if (this.gateway && this.gatewayToken === token
            && (this.gateway.readyState === WebSocket.OPEN || this.gateway.readyState === WebSocket.CONNECTING)) return

        this.stopGateway()
        this.gatewayToken = token
        const gateway = new WebSocket(GATEWAY_URL)
        this.gateway = gateway

        gateway.on("message", (raw) => {
            if (gateway !== this.gateway) return

            let message: { op?: number; t?: string; d?: Record<string, unknown> } = {}
            try {
                message = JSON.parse(raw.toString())
            } catch {
                return
            }

            if (message.op === 10) {
                const heartbeatInterval = Math.max(1000, Number(message.d?.heartbeat_interval) || 41250)
                if (this.gatewayHeartbeatTimer) clearInterval(this.gatewayHeartbeatTimer)
                this.gatewayHeartbeatTimer = setInterval(() => {
                    if (gateway.readyState === WebSocket.OPEN) gateway.send(JSON.stringify({ op: 1, d: null }))
                }, heartbeatInterval)
                this.gatewayHeartbeatTimer.unref()

                gateway.send(JSON.stringify({
                    op: 2,
                    d: {
                        token,
                        intents: 0,
                        properties: {
                            os: process.platform,
                            browser: "dihlyrics",
                            device: "dihlyrics"
                        },
                        presence: {
                            since: null,
                            activities: [],
                            status: "online",
                            afk: false
                        }
                    }
                }))
            }

            if (message.op === 0 && message.t === "READY") {
                this.gatewayReady = true
                this.gatewayActivityKey = ""
            }

            if (message.op === 7 || message.op === 9) gateway.close(4000, "Reconnect requested")
        })

        gateway.on("close", (code) => {
            if (gateway !== this.gateway) return

            this.gateway = null
            this.gatewayReady = false
            this.gatewayActivityKey = ""
            this.gatewayActivityLabel = ""
            if (this.gatewayHeartbeatTimer) clearInterval(this.gatewayHeartbeatTimer)
            this.gatewayHeartbeatTimer = null

            if (code === 4004) {
                this.gatewayBlockedToken = token
                this.status = "The bot token was rejected by Discord"
                return
            }

            if (Settings.channelBot.enabled
                && Settings.channelBot.showOnline !== false
                && ChannelLyricsBot.normalizeBotToken(Settings.channelBot.botToken) === token) {
                this.gatewayReconnectTimer = setTimeout(() => this.ensureGateway(token), 5000)
                this.gatewayReconnectTimer.unref()
            }
        })

        gateway.on("error", (error) => {
            Debug.write(`[Channel bot] Gateway connection error: ${error.message}`)
        })
    }

    private stopGateway(): void {
        if (this.gatewayReconnectTimer) clearTimeout(this.gatewayReconnectTimer)
        if (this.gatewayHeartbeatTimer) clearInterval(this.gatewayHeartbeatTimer)
        this.gatewayReconnectTimer = null
        this.gatewayHeartbeatTimer = null
        this.gatewayReady = false
        this.gatewayActivityKey = ""
        this.gatewayActivityLabel = ""

        const gateway = this.gateway
        this.gateway = null
        if (gateway && (gateway.readyState === WebSocket.OPEN || gateway.readyState === WebSocket.CONNECTING)) {
            gateway.close(1000, "Channel bot disabled")
        }
    }

    private updateGatewayActivity(playbackState: PlaybackState): void {
        const gateway = this.gateway
        if (!gateway || !this.gatewayReady || gateway.readyState !== WebSocket.OPEN) return

        const showListening = Settings.channelBot.showListeningActivity !== false
        const isListening = showListening && playbackState.isPlaying && !!playbackState.songName
        const songName = isListening ? ChannelLyricsBot.fitActivityText(playbackState.songName) : ""
        const artist = isListening ? ChannelLyricsBot.fitActivityText(playbackState.songAuthor) : ""
        const activityLabel = [songName, artist].filter(Boolean).join(" - ")
        const activityKey = isListening ? `${playbackState.songId}::${songName}::${artist}` : "idle"
        if (activityKey === this.gatewayActivityKey) return

        const activities = isListening
            ? [{
                name: songName,
                state: artist || undefined,
                type: 2
            }]
            : []

        try {
            gateway.send(JSON.stringify({
                op: 3,
                d: {
                    since: null,
                    activities,
                    status: "online",
                    afk: false
                }
            }))
            this.gatewayActivityKey = activityKey
            this.gatewayActivityLabel = isListening ? activityLabel : ""
        } catch (error) {
            Debug.write(`[Channel bot] Could not update listening activity: ${(error as Error)?.message || error}`)
        }
    }

    private scheduleAvatarChange(albumArtUrl: string, sessionKey: string, token: string): void {
        this.cancelAvatarChange(false)
        const artwork = String(albumArtUrl || "").trim()
        if (!artwork || artwork === this.lastAvatarUrl) return

        const delay = Math.max(AVATAR_CHANGE_DELAY_MS, this.avatarCooldownUntil - Date.now())
        this.avatarTimer = setTimeout(() => {
            this.avatarTimer = null
            void this.applyAvatarChange(artwork, sessionKey, token)
        }, delay)
        this.avatarTimer.unref()
    }

    private cancelAvatarChange(resetSession: boolean): void {
        if (this.avatarTimer) clearTimeout(this.avatarTimer)
        this.avatarTimer = null
        if (resetSession) this.avatarSessionKey = ""
    }

    private async applyAvatarChange(artwork: string, sessionKey: string, token: string): Promise<void> {
        if (!Settings.channelBot.enabled
            || Settings.channelBot.changeAvatar === false
            || this.avatarSessionKey !== sessionKey
            || ChannelLyricsBot.normalizeBotToken(Settings.channelBot.botToken) !== token) return

        try {
            const url = new URL(artwork)
            if (url.protocol !== "https:") throw new Error("Album artwork must use HTTPS.")

            const image = await fetch(url, { headers: { "User-Agent": "dihlyrics/67.5" } })
            if (!image.ok) throw new Error(`Artwork returned HTTP ${image.status}.`)

            const advertisedSize = Number(image.headers.get("content-length")) || 0
            if (advertisedSize > MAX_AVATAR_BYTES) throw new Error("Album artwork is too large for a bot avatar.")

            const mimeType = String(image.headers.get("content-type") || "").split(";")[0].toLowerCase()
            if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(mimeType)) {
                throw new Error("Album artwork is not a supported Discord avatar image.")
            }

            const imageBytes = Buffer.from(await image.arrayBuffer())
            if (!imageBytes.length || imageBytes.length > MAX_AVATAR_BYTES) throw new Error("Album artwork is empty or too large.")
            if (this.avatarSessionKey !== sessionKey) return

            const result = await ChannelLyricsBot.request<Record<string, unknown>>(token, "/users/@me", "PATCH", {
                avatar: `data:${mimeType};base64,${imageBytes.toString("base64")}`
            })

            if (result.ok) {
                this.lastAvatarUrl = artwork
                this.status = "Bot avatar matched to the current song"
                return
            }

            if (result.status === 429) {
                const retryAfterSeconds = Math.max(1, Number((result.data as Record<string, unknown> | null)?.retry_after) || 60)
                this.avatarCooldownUntil = Date.now() + Math.ceil(retryAfterSeconds * 1000)
                this.status = "Discord rate limited the avatar change; lyric messages are still running"
                return
            }

            this.status = ChannelLyricsBot.errorForStatus(result.status, "Discord rejected the bot avatar change.")
        } catch (error) {
            this.status = "Could not load the album artwork for the bot avatar"
            Debug.write(`[Channel bot] Avatar update failed: ${(error as Error)?.message || error}`)
        }
    }

    private queueMessage(payload: Record<string, unknown>, generation: number, playbackState: PlaybackState): void {
        const token = ChannelLyricsBot.normalizeBotToken(Settings.channelBot.botToken)
        const channelId = String(Settings.channelBot.channelId || "").trim()
        const signal = this.messageAbortController?.signal
        if (!token || !channelId || !signal) return

        const isCurrent = (): boolean => !signal.aborted
            && generation === this.generation
            && Settings.channelBot.enabled
            && !Settings.channelBot.hostedEnabled
            && !Settings.pauseStatus.enabled
            && ChannelLyricsBot.normalizeBotToken(Settings.channelBot.botToken) === token
            && String(Settings.channelBot.channelId || "").trim() === channelId
            && playbackState.isPlaying
            && !!playbackState.lyrics?.lines?.length
            && ChannelLyricsBot.playbackSessionKey(playbackState) === this.sessionKey

        this.sendChain = this.sendChain.then(async () => {
            if (!isCurrent()) return

            const result = await ChannelLyricsBot.request<Record<string, unknown>>(
                token,
                `/channels/${encodeURIComponent(channelId)}/messages`,
                "POST",
                payload,
                true,
                signal,
                isCurrent
            )

            if (!isCurrent()) return

            if (result.ok) {
                this.status = "Sending live lyrics"
                return
            }

            this.status = ChannelLyricsBot.errorForStatus(result.status, "Discord rejected a lyric message.")
            Debug.write(`[Channel bot] ${this.status}`)
        }).catch((error) => {
            if (!isCurrent()) return
            this.status = "Could not reach Discord"
            Debug.write(`[Channel bot] Message send failed: ${(error as Error)?.message || error}`)
        })
    }

    private static headerPayload(playbackState: PlaybackState): Record<string, unknown> {
        const contentType = String(playbackState.contentType || "").toLowerCase()
        const isYouTube = contentType.includes("youtube")
        const description = [
            playbackState.albumName ? `*${playbackState.albumName}*` : "",
            playbackState.songAuthor ? `**${playbackState.songAuthor}**` : ""
        ].filter(Boolean).join("\n")
        const embed: Record<string, unknown> = {
            title: this.fitEmbedText(playbackState.songName, 256),
            description: this.fitEmbedText(description, 4096),
            color: isYouTube ? 0xff0033 : 0x1db954,
            footer: { text: isYouTube ? "YouTube lyrics via dihlyrics" : "Lyrics via dihlyrics" }
        }

        if (playbackState.albumArtUrl) {
            embed.thumbnail = { url: playbackState.albumArtUrl }
        }

        return {
            embeds: [embed],
            allowed_mentions: { parse: [] }
        }
    }

    private static playbackSessionKey(playbackState: PlaybackState): string {
        return [
            playbackState.contentType,
            playbackState.songId,
            playbackState.songName,
            playbackState.songAuthor,
            playbackState.songDuration
        ].join("::")
    }

    private static findCurrentLine(lines: { time: number }[], position: number): number {
        let low = 0
        let high = lines.length - 1
        let current = -1

        while (low <= high) {
            const middle = Math.floor((low + high) / 2)
            if ((Number(lines[middle]?.time) || 0) <= position) {
                current = middle
                low = middle + 1
            } else {
                high = middle - 1
            }
        }

        return current
    }

    private static fitMessage(value: string): string {
        if (value.length <= 2000) return value

        let result = ""
        for (const character of value) {
            if (result.length + character.length > 1997) break
            result += character
        }

        return `${result}...`
    }

    private static fitEmbedText(value: string, maxLength: number): string {
        if (value.length <= maxLength) return value

        return `${value.slice(0, Math.max(0, maxLength - 3))}...`
    }

    private static fitActivityText(value: string): string {
        return [...String(value || "")].slice(0, 128).join("")
    }

    private static errorForStatus(status: number, fallback: string): string {
        if (status === 401) return "The bot token is invalid. Reset it in the Discord Developer Portal and try again."
        if (status === 403) return "The bot is missing View Channel, Send Messages, or Embed Links permission."
        if (status === 404) return "Discord could not find that channel, or the bot has not been added to its server."
        if (status === 429) return "Discord is rate limiting the bot. dihlyrics will wait before sending again."

        return `${fallback} (HTTP ${status || "network error"})`
    }

    private static async request<T>(
        token: string,
        path: string,
        method = "GET",
        payload?: Record<string, unknown>,
        retryRateLimit = false,
        signal?: AbortSignal,
        isCurrent?: () => boolean
    ): Promise<DiscordResponse<T>> {
        try {
            if (signal?.aborted || isCurrent?.() === false) return { ok: false, status: 0, data: null }
            const response = await fetch(`${DISCORD_API}${path}`, {
                method,
                signal,
                headers: {
                    "Authorization": `Bot ${token}`,
                    ...(payload ? { "Content-Type": "application/json" } : {})
                },
                body: payload ? JSON.stringify(payload) : undefined
            })
            let data: T | null = null

            try {
                data = await response.json() as T
            } catch {
                data = null
            }

            if (response.status === 429 && retryRateLimit) {
                if (signal?.aborted || isCurrent?.() === false) return { ok: false, status: 0, data: null }
                const retryAfterSeconds = Math.max(0.25, Number((data as Record<string, unknown> | null)?.retry_after) || 1)
                await new Promise<void>((resolve) => {
                    const finish = (): void => {
                        clearTimeout(timer)
                        signal?.removeEventListener("abort", finish)
                        resolve()
                    }
                    const timer = setTimeout(finish, Math.ceil(retryAfterSeconds * 1000))
                    signal?.addEventListener("abort", finish, { once: true })
                    if (signal?.aborted) finish()
                })

                return this.request<T>(token, path, method, payload, false, signal, isCurrent)
            }

            return { ok: response.ok, status: response.status, data }
        } catch {
            return { ok: false, status: 0, data: null }
        }
    }
}

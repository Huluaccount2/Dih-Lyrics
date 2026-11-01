import { Socket, createConnection } from "node:net"
import { homedir } from "node:os"
import { join } from "node:path"
import { Debug } from "./Debug"

interface RichPresenceActivity {
    name?: string
    details: string
    details_url?: string
    state?: string
    state_url?: string
    timestamps?: { start?: number; end?: number }
    assets?: { large_image: string; large_text?: string; large_url?: string }
    buttons?: { label: string; url: string }[]
    instance: boolean
}

const RICH_PRESENCE_MIN_SEND_INTERVAL_MS = 1000
const RICH_PRESENCE_TEXT_LIMIT = 128

export class RichPresenceClient {
    private socket: Socket | null = null
    private buffer = Buffer.alloc(0)
    private applicationId = ""
    private connecting = false
    private ready = false
    private lastConnectAttemptAt = 0
    private pendingActivity: RichPresenceActivity | null | undefined
    private lastPayloadKey = ""
    private lastSendAt = 0
    private pendingTimer: NodeJS.Timeout | null = null

    public setActivity(applicationId: string, activity: RichPresenceActivity): boolean {
        if (!this.prepare(applicationId)) return false

        const safeActivity = this.sanitizeActivity(activity)
        const payloadKey = JSON.stringify(safeActivity)
        if (payloadKey === this.lastPayloadKey && this.pendingActivity === undefined) return true

        this.pendingActivity = safeActivity
        this.flushPending()

        return true
    }

    public clear(applicationId?: string): void {
        const id = String(applicationId || this.applicationId || "").trim()
        if (!id || !this.prepare(id)) return

        this.pendingActivity = null
        this.flushPending()
    }

    public disconnect(): void {
        this.ready = false
        this.lastPayloadKey = ""
        this.lastSendAt = 0
        this.connecting = false
        this.buffer = Buffer.alloc(0)
        if (this.pendingTimer) clearTimeout(this.pendingTimer)
        this.pendingTimer = null
        this.socket?.destroy()
        this.socket = null
    }

    public getDebugState(): Record<string, string | boolean> {
        return {
            configured: !!this.applicationId,
            connected: !!this.socket && !this.socket.destroyed,
            ready: this.ready,
            pending: this.pendingActivity !== undefined
        }
    }

    private prepare(applicationId: string): boolean {
        const normalizedId = String(applicationId || "").trim()
        if (!/^\d{16,22}$/.test(normalizedId)) return false

        if (normalizedId !== this.applicationId) {
            this.disconnect()
            this.applicationId = normalizedId
            this.lastPayloadKey = ""
        }

        if (!this.socket && !this.connecting && Date.now() - this.lastConnectAttemptAt >= 5000) {
            this.connect()
        }

        return true
    }

    private connect(): void {
        const paths = this.getIpcPaths()
        this.connecting = true
        this.lastConnectAttemptAt = Date.now()

        const tryPath = (index: number): void => {
            if (index >= paths.length) {
                this.connecting = false
                Debug.write("[RichPresence] Discord IPC was not found. Make sure the desktop Discord client is running.")
                return
            }

            const socket = createConnection(paths[index])
            let settled = false

            socket.once("connect", () => {
                settled = true
                this.socket = socket
                this.connecting = false
                this.buffer = Buffer.alloc(0)
                socket.on("data", (chunk) => this.handleData(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)))
                socket.on("close", () => this.handleClose(socket))
                socket.on("error", (error) => Debug.write(`[RichPresence] IPC error: ${error.message}`))
                this.sendFrame(0, { v: 1, client_id: this.applicationId })
                Debug.write(`[RichPresence] Connected to Discord IPC (${paths[index]})`)
            })

            socket.once("error", () => {
                if (settled) return
                socket.destroy()
                tryPath(index + 1)
            })
        }

        tryPath(0)
    }

    private getIpcPaths(): string[] {
        if (process.platform === "win32") {
            return Array.from({ length: 10 }, (_, index) => `\\\\?\\pipe\\discord-ipc-${index}`)
        }

        const roots = [
            process.env.XDG_RUNTIME_DIR,
            process.env.TMPDIR,
            process.env.TMP,
            process.env.TEMP,
            "/tmp",
            join(homedir(), "Library", "Application Support", "discord")
        ].filter((value, index, list): value is string => !!value && list.indexOf(value) === index)

        return roots.flatMap((root) => Array.from({ length: 10 }, (_, index) => join(root, `discord-ipc-${index}`)))
    }

    private handleData(chunk: Buffer): void {
        this.buffer = Buffer.concat([this.buffer, chunk])

        while (this.buffer.length >= 8) {
            const op = this.buffer.readInt32LE(0)
            const length = this.buffer.readInt32LE(4)
            if (this.buffer.length < 8 + length) return

            const body = this.buffer.subarray(8, 8 + length).toString("utf8")
            this.buffer = this.buffer.subarray(8 + length)

            try {
                const payload = JSON.parse(body)
                if (op === 1 && payload?.evt === "READY") {
                    this.ready = true
                    Debug.write("[RichPresence] Discord RPC ready")
                    this.flushPending()
                } else if (payload?.evt === "ERROR") {
                    Debug.write(`[RichPresence] Discord rejected an activity update: ${payload?.data?.message || body}`)
                }
            } catch {
                Debug.write("[RichPresence] Received unreadable IPC data")
            }
        }
    }

    private flushPending(): void {
        if (!this.ready || this.pendingActivity === undefined) return

        const waitMs = Math.max(0, (this.lastSendAt + RICH_PRESENCE_MIN_SEND_INTERVAL_MS) - Date.now())
        if (waitMs > 0) {
            if (this.pendingTimer) clearTimeout(this.pendingTimer)
            this.pendingTimer = setTimeout(() => {
                this.pendingTimer = null
                this.flushPending()
            }, waitMs)
            return
        }

        const activity = this.pendingActivity
        this.pendingActivity = undefined
        this.sendFrame(1, {
            cmd: "SET_ACTIVITY",
            args: { pid: process.pid, activity },
            nonce: `${Date.now()}-${Math.random().toString(16).slice(2)}`
        })
        this.lastPayloadKey = JSON.stringify(activity)
        this.lastSendAt = Date.now()
        Debug.write(activity ? `[RichPresence] Updated activity: ${activity.details}` : "[RichPresence] Cleared activity")
    }

    private sanitizeActivity(activity: RichPresenceActivity): RichPresenceActivity {
        return {
            ...activity,
            name: "dihlyrics",
            details: this.truncateField(activity.details),
            state: activity.state ? this.truncateField(activity.state) : undefined,
            assets: activity.assets
                ? {
                    ...activity.assets,
                    large_text: activity.assets.large_text
                        ? this.truncateField(activity.assets.large_text)
                        : undefined
                }
                : undefined
        }
    }

    private truncateField(value: string, maxLength: number = RICH_PRESENCE_TEXT_LIMIT): string {
        const normalized = String(value || "").replace(/\s+/g, " ").trim()
        if (normalized.length <= maxLength) return normalized

        let truncated = ""
        const contentLimit = Math.max(1, maxLength - 1)

        for (const character of normalized) {
            if (truncated.length + character.length > contentLimit) break
            truncated += character
        }

        const lastSpace = truncated.lastIndexOf(" ")
        if (lastSpace > 24) truncated = truncated.slice(0, lastSpace)

        Debug.write(`[RichPresence] Trimmed an activity field from ${normalized.length} to ${truncated.length + 1} UTF-16 units.`)
        return `${truncated.trim()}…`
    }

    private sendFrame(op: number, payload: unknown): void {
        if (!this.socket || this.socket.destroyed) return

        const body = Buffer.from(JSON.stringify(payload), "utf8")
        const header = Buffer.alloc(8)
        header.writeInt32LE(op, 0)
        header.writeInt32LE(body.length, 4)
        this.socket.write(Buffer.concat([header, body]))
    }

    private handleClose(socket: Socket): void {
        if (this.socket !== socket) return

        this.socket = null
        this.ready = false
        this.lastPayloadKey = ""
        this.lastSendAt = 0
        this.connecting = false
        this.buffer = Buffer.alloc(0)
        Debug.write("[RichPresence] Discord IPC disconnected")
    }
}

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RichPresenceClient = void 0;
const node_net_1 = require("node:net");
const node_os_1 = require("node:os");
const node_path_1 = require("node:path");
const Debug_1 = require("./Debug");
const RICH_PRESENCE_MIN_SEND_INTERVAL_MS = 1000;
const RICH_PRESENCE_TEXT_LIMIT = 128;
class RichPresenceClient {
    constructor() {
        this.socket = null;
        this.buffer = Buffer.alloc(0);
        this.applicationId = "";
        this.connecting = false;
        this.ready = false;
        this.lastConnectAttemptAt = 0;
        this.lastPayloadKey = "";
        this.lastSendAt = 0;
        this.pendingTimer = null;
    }
    setActivity(applicationId, activity) {
        if (!this.prepare(applicationId))
            return false;
        const safeActivity = this.sanitizeActivity(activity);
        const payloadKey = JSON.stringify(safeActivity);
        if (payloadKey === this.lastPayloadKey && this.pendingActivity === undefined)
            return true;
        this.pendingActivity = safeActivity;
        this.flushPending();
        return true;
    }
    clear(applicationId) {
        const id = String(applicationId || this.applicationId || "").trim();
        if (!id || !this.prepare(id))
            return;
        this.pendingActivity = null;
        this.flushPending();
    }
    disconnect() {
        var _a;
        this.ready = false;
        this.lastPayloadKey = "";
        this.lastSendAt = 0;
        this.connecting = false;
        this.buffer = Buffer.alloc(0);
        if (this.pendingTimer)
            clearTimeout(this.pendingTimer);
        this.pendingTimer = null;
        (_a = this.socket) === null || _a === void 0 ? void 0 : _a.destroy();
        this.socket = null;
    }
    getDebugState() {
        return {
            configured: !!this.applicationId,
            connected: !!this.socket && !this.socket.destroyed,
            ready: this.ready,
            pending: this.pendingActivity !== undefined
        };
    }
    prepare(applicationId) {
        const normalizedId = String(applicationId || "").trim();
        if (!/^\d{16,22}$/.test(normalizedId))
            return false;
        if (normalizedId !== this.applicationId) {
            this.disconnect();
            this.applicationId = normalizedId;
            this.lastPayloadKey = "";
        }
        if (!this.socket && !this.connecting && Date.now() - this.lastConnectAttemptAt >= 5000) {
            this.connect();
        }
        return true;
    }
    connect() {
        const paths = this.getIpcPaths();
        this.connecting = true;
        this.lastConnectAttemptAt = Date.now();
        const tryPath = (index) => {
            if (index >= paths.length) {
                this.connecting = false;
                Debug_1.Debug.write("[RichPresence] Discord IPC was not found. Make sure the desktop Discord client is running.");
                return;
            }
            const socket = (0, node_net_1.createConnection)(paths[index]);
            let settled = false;
            socket.once("connect", () => {
                settled = true;
                this.socket = socket;
                this.connecting = false;
                this.buffer = Buffer.alloc(0);
                socket.on("data", (chunk) => this.handleData(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
                socket.on("close", () => this.handleClose(socket));
                socket.on("error", (error) => Debug_1.Debug.write(`[RichPresence] IPC error: ${error.message}`));
                this.sendFrame(0, { v: 1, client_id: this.applicationId });
                Debug_1.Debug.write(`[RichPresence] Connected to Discord IPC (${paths[index]})`);
            });
            socket.once("error", () => {
                if (settled)
                    return;
                socket.destroy();
                tryPath(index + 1);
            });
        };
        tryPath(0);
    }
    getIpcPaths() {
        if (process.platform === "win32") {
            return Array.from({ length: 10 }, (_, index) => `\\\\?\\pipe\\discord-ipc-${index}`);
        }
        const roots = [
            process.env.XDG_RUNTIME_DIR,
            process.env.TMPDIR,
            process.env.TMP,
            process.env.TEMP,
            "/tmp",
            (0, node_path_1.join)((0, node_os_1.homedir)(), "Library", "Application Support", "discord")
        ].filter((value, index, list) => !!value && list.indexOf(value) === index);
        return roots.flatMap((root) => Array.from({ length: 10 }, (_, index) => (0, node_path_1.join)(root, `discord-ipc-${index}`)));
    }
    handleData(chunk) {
        var _a;
        this.buffer = Buffer.concat([this.buffer, chunk]);
        while (this.buffer.length >= 8) {
            const op = this.buffer.readInt32LE(0);
            const length = this.buffer.readInt32LE(4);
            if (this.buffer.length < 8 + length)
                return;
            const body = this.buffer.subarray(8, 8 + length).toString("utf8");
            this.buffer = this.buffer.subarray(8 + length);
            try {
                const payload = JSON.parse(body);
                if (op === 1 && (payload === null || payload === void 0 ? void 0 : payload.evt) === "READY") {
                    this.ready = true;
                    Debug_1.Debug.write("[RichPresence] Discord RPC ready");
                    this.flushPending();
                }
                else if ((payload === null || payload === void 0 ? void 0 : payload.evt) === "ERROR") {
                    Debug_1.Debug.write(`[RichPresence] Discord rejected an activity update: ${((_a = payload === null || payload === void 0 ? void 0 : payload.data) === null || _a === void 0 ? void 0 : _a.message) || body}`);
                }
            }
            catch (_b) {
                Debug_1.Debug.write("[RichPresence] Received unreadable IPC data");
            }
        }
    }
    flushPending() {
        if (!this.ready || this.pendingActivity === undefined)
            return;
        const waitMs = Math.max(0, (this.lastSendAt + RICH_PRESENCE_MIN_SEND_INTERVAL_MS) - Date.now());
        if (waitMs > 0) {
            if (this.pendingTimer)
                clearTimeout(this.pendingTimer);
            this.pendingTimer = setTimeout(() => {
                this.pendingTimer = null;
                this.flushPending();
            }, waitMs);
            return;
        }
        const activity = this.pendingActivity;
        this.pendingActivity = undefined;
        this.sendFrame(1, {
            cmd: "SET_ACTIVITY",
            args: { pid: process.pid, activity },
            nonce: `${Date.now()}-${Math.random().toString(16).slice(2)}`
        });
        this.lastPayloadKey = JSON.stringify(activity);
        this.lastSendAt = Date.now();
        Debug_1.Debug.write(activity ? `[RichPresence] Updated activity: ${activity.details}` : "[RichPresence] Cleared activity");
    }
    sanitizeActivity(activity) {
        return Object.assign(Object.assign({}, activity), { name: "dihlyrics", details: this.truncateField(activity.details), state: activity.state ? this.truncateField(activity.state) : undefined, assets: activity.assets
                ? Object.assign(Object.assign({}, activity.assets), { large_text: activity.assets.large_text
                        ? this.truncateField(activity.assets.large_text)
                        : undefined }) : undefined });
    }
    truncateField(value, maxLength = RICH_PRESENCE_TEXT_LIMIT) {
        const normalized = String(value || "").replace(/\s+/g, " ").trim();
        if (normalized.length <= maxLength)
            return normalized;
        let truncated = "";
        const contentLimit = Math.max(1, maxLength - 1);
        for (const character of normalized) {
            if (truncated.length + character.length > contentLimit)
                break;
            truncated += character;
        }
        const lastSpace = truncated.lastIndexOf(" ");
        if (lastSpace > 24)
            truncated = truncated.slice(0, lastSpace);
        Debug_1.Debug.write(`[RichPresence] Trimmed an activity field from ${normalized.length} to ${truncated.length + 1} UTF-16 units.`);
        return `${truncated.trim()}…`;
    }
    sendFrame(op, payload) {
        if (!this.socket || this.socket.destroyed)
            return;
        const body = Buffer.from(JSON.stringify(payload), "utf8");
        const header = Buffer.alloc(8);
        header.writeInt32LE(op, 0);
        header.writeInt32LE(body.length, 4);
        this.socket.write(Buffer.concat([header, body]));
    }
    handleClose(socket) {
        if (this.socket !== socket)
            return;
        this.socket = null;
        this.ready = false;
        this.lastPayloadKey = "";
        this.lastSendAt = 0;
        this.connecting = false;
        this.buffer = Buffer.alloc(0);
        Debug_1.Debug.write("[RichPresence] Discord IPC disconnected");
    }
}
exports.RichPresenceClient = RichPresenceClient;

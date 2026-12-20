"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GatewayStatusClient = void 0;
const ws_1 = __importDefault(require("ws"));
const Debug_1 = require("./Debug");
const DiscordAuth_1 = require("./DiscordAuth");
const Settings_1 = require("./Settings");
const GATEWAY_URL = "wss://gateway.discord.gg/?v=10&encoding=json";
const VALID_PRESENCE_STATUSES = new Set(["online", "idle", "dnd", "invisible"]);
class GatewayStatusClient {
    constructor() {
        this.ws = null;
        this.heartbeatTimer = null;
        this.reconnectTimer = null;
        this.identifyTimer = null;
        this.openingToken = "";
        this.heartbeatAckReceived = true;
        this.seq = null;
        this.sessionId = null;
        this.resumeGatewayUrl = null;
        this.reconnectAttempt = 0;
        this.closedByUs = false;
        this.lastSendAt = 0;
        this.recentSendTimes = [];
        this.lastPayloadKey = "";
        this.currentActivity = null;
        this.pendingPresence = null;
        this.pendingTimer = null;
        this.flashTimer = null;
        this.flashActive = false;
        this.flashIndex = -1;
        this.connected = false;
        this.reconnecting = false;
    }
    connect() {
        if (this.ws || this.reconnectTimer || (0, DiscordAuth_1.discordRejected)(Settings_1.Settings.credentials.token))
            return;
        if (this.ws || this.connected || this.reconnecting)
            return;
        if (!Settings_1.Settings.credentials.token) {
            Debug_1.Debug.write("[GatewayStatus] No Discord token configured - gateway disabled");
            return;
        }
        this.closedByUs = false;
        this.open(this.resumeGatewayUrl || GATEWAY_URL);
    }
    disconnect() {
        var _a;
        if (this.reconnectTimer)
            clearTimeout(this.reconnectTimer);
        this.reconnectTimer = null;
        this.stopStatusFlash(false);
        this.closedByUs = true;
        this.connected = false;
        this.reconnecting = false;
        this.clearHeartbeat();
        this.clearPendingTimer();
        this.pendingPresence = null;
        (_a = this.ws) === null || _a === void 0 ? void 0 : _a.close();
        this.ws = null;
    }
    setCustomStatus(text, emojiName, emojiId = null) {
        var _a;
        if (!Settings_1.Settings.gateway.enabled)
            return false;
        if (!Settings_1.Settings.credentials.token)
            return false;
        const now = Date.now();
        const status = this.resolvePresenceStatus();
        const payloadKey = `${status}|${text || ""}|${emojiName || ""}|${emojiId || ""}`;
        if (payloadKey === this.lastPayloadKey && !this.pendingPresence)
            return "hold";
        if (payloadKey === ((_a = this.pendingPresence) === null || _a === void 0 ? void 0 : _a.payloadKey))
            return "hold";
        const activity = {
            id: "custom",
            type: 4,
            name: "Custom Status",
            state: text || "",
            emoji: emojiName ? { name: emojiName, id: emojiId } : null,
            created_at: now
        };
        this.pendingPresence = {
            activity,
            payloadKey,
            description: `custom status "${text}"`
        };
        if (!this.connected) {
            this.connect();
            Debug_1.Debug.write(`[GatewayStatus] Queued latest status while connecting: "${text}"`);
            return "hold";
        }
        return this.flushPendingPresence() ? true : "hold";
    }
    clearCustomStatus() {
        if (!Settings_1.Settings.gateway.enabled)
            return false;
        if (!Settings_1.Settings.credentials.token)
            return false;
        const status = this.resolvePresenceStatus();
        const payloadKey = `${status}|<clear>`;
        if (payloadKey === this.lastPayloadKey && !this.pendingPresence)
            return "hold";
        this.pendingPresence = {
            activity: null,
            payloadKey,
            description: "status clear"
        };
        if (!this.connected) {
            this.connect();
            Debug_1.Debug.write("[GatewayStatus] Queued status clear while connecting");
            return "hold";
        }
        return this.flushPendingPresence() ? true : "hold";
    }
    stopStatusFlash(restorePresence = false) {
        const wasActive = this.flashActive;
        this.flashActive = false;
        if (this.flashTimer)
            clearTimeout(this.flashTimer);
        this.flashTimer = null;
        this.flashIndex = -1;
        if (!restorePresence || !wasActive || !this.connected)
            return;
        const restoreStatus = this.normalizePresenceStatus(Settings_1.Settings.statusFlash.restoreStatus || Settings_1.Settings.gateway.presenceStatus);
        Debug_1.Debug.write(`[GatewayStatus] Restoring presence to ${restoreStatus}`);
        this.trySendPresence(restoreStatus);
    }
    getDebugState() {
        const now = Date.now();
        this.recentSendTimes = this.recentSendTimes.filter((time) => now - time <= 20000);
        return {
            enabled: Settings_1.Settings.gateway.enabled,
            connected: this.connected,
            reconnecting: this.reconnecting,
            recentSends: this.recentSendTimes.length,
            flashEnabled: Settings_1.Settings.statusFlash.enabled,
            flashActive: this.flashActive,
            pendingStatus: !!this.pendingPresence,
            nextSendInMs: this.getPresenceWaitMs(now)
        };
    }
    startStatusFlash() {
        if (!Settings_1.Settings.statusFlash.enabled || this.flashActive)
            return;
        const states = this.getFlashStates();
        if (!states.length)
            return;
        this.flashActive = true;
        this.flashIndex = states.indexOf(this.resolvePresenceStatus());
        Debug_1.Debug.write(`[GatewayStatus] Starting status flash: ${states.join(" -> ")}`);
        this.scheduleFlashTick();
    }
    scheduleFlashTick() {
        if (!this.flashActive)
            return;
        const intervalMs = Math.max(300, Number(Settings_1.Settings.statusFlash.intervalMs) || 2000);
        this.flashTimer = setTimeout(() => {
            this.flashTimer = null;
            this.flashTick();
            this.scheduleFlashTick();
        }, intervalMs);
    }
    flashTick() {
        if (!this.flashActive || !this.connected)
            return;
        if (!Settings_1.Settings.statusFlash.enabled) {
            this.stopStatusFlash(true);
            return;
        }
        const states = this.getFlashStates();
        if (!states.length)
            return;
        if (this.pendingPresence) {
            this.flushPendingPresence();
            return;
        }
        const nextIndex = (this.flashIndex + 1) % states.length;
        if (this.trySendPresence(states[nextIndex])) {
            this.flashIndex = nextIndex;
        }
    }
    getFlashStates() {
        const states = Array.isArray(Settings_1.Settings.statusFlash.states) ? Settings_1.Settings.statusFlash.states : [];
        const valid = states
            .map((status) => this.normalizePresenceStatus(status))
            .filter((status, index, list) => list.indexOf(status) === index);
        return valid.length ? valid : ["online", "idle", "dnd"];
    }
    open(url) {
        Debug_1.Debug.write(`[GatewayStatus] Connecting to ${url}`);
        this.reconnecting = true;
        this.openingToken = Settings_1.Settings.credentials.token;
        const socket = this.ws = new ws_1.default(url);
        this.ws.on("open", () => Debug_1.Debug.write("[GatewayStatus] Socket open"));
        socket.on("message", data => { if (socket === this.ws)
            this.handleMessage(data.toString()); });
        socket.on("close", (code, reason) => {
            if (socket !== this.ws)
                return;
            this.ws = null;
            if (code === 4004)
                (0, DiscordAuth_1.rejectDiscord)(this.openingToken);
            this.handleClose(code, reason.toString());
        });
        this.ws.on("error", (err) => Debug_1.Debug.write("[GatewayStatus] Socket error: " + err));
    }
    handleMessage(raw) {
        var _a;
        let payload;
        try {
            payload = JSON.parse(raw);
        }
        catch (_b) {
            return;
        }
        if (payload.s != null)
            this.seq = payload.s;
        switch (payload.op) {
            case 10:
                this.startHeartbeat(payload.d.heartbeat_interval);
                this.identifyOrResume();
                break;
            case 11:
                this.heartbeatAckReceived = true;
                break;
            case 1:
                this.sendHeartbeat();
                break;
            case 7:
                (_a = this.ws) === null || _a === void 0 ? void 0 : _a.close();
                break;
            case 9:
                this.sessionId = null;
                this.seq = null;
                if (this.identifyTimer)
                    clearTimeout(this.identifyTimer);
                this.identifyTimer = setTimeout(() => this.identifyOrResume(), 1500);
                break;
            case 0:
                this.handleDispatch(payload.t || "", payload.d);
                break;
        }
    }
    handleDispatch(type, d) {
        if (type === "READY") {
            this.sessionId = d.session_id;
            this.resumeGatewayUrl = d.resume_gateway_url || GATEWAY_URL;
            this.connected = true;
            this.reconnecting = false;
            this.reconnectAttempt = 0;
            Debug_1.Debug.write("[GatewayStatus] Ready");
            this.schedulePendingFlush(0);
        }
        else if (type === "RESUMED") {
            this.connected = true;
            this.reconnecting = false;
            this.reconnectAttempt = 0;
            Debug_1.Debug.write("[GatewayStatus] Resumed");
            this.schedulePendingFlush(0);
        }
    }
    identifyOrResume() {
        const token = Settings_1.Settings.credentials.token;
        if (!token)
            return;
        if (this.sessionId && this.seq != null) {
            this.send({
                op: 6,
                d: { token, session_id: this.sessionId, seq: this.seq }
            });
            return;
        }
        const status = this.resolvePresenceStatus();
        this.send({
            op: 2,
            d: {
                token,
                properties: {
                    os: process.platform,
                    browser: "dihlyrics",
                    device: "dihlyrics"
                },
                compress: false,
                presence: {
                    status,
                    afk: status === "idle",
                    since: status === "idle" ? Date.now() : 0,
                    activities: []
                }
            }
        });
    }
    resolvePresenceStatus() {
        return this.normalizePresenceStatus(Settings_1.Settings.gateway.presenceStatus);
    }
    normalizePresenceStatus(status) {
        if (status && VALID_PRESENCE_STATUSES.has(status))
            return status;
        return "online";
    }
    sendPresence(status) {
        this.send({
            op: 3,
            d: {
                since: status === "idle" ? Date.now() : 0,
                afk: status === "idle",
                status,
                activities: this.currentActivity ? [this.currentActivity] : []
            }
        });
    }
    trySendPresence(status) {
        if (!this.connected || this.getPresenceWaitMs() > 0)
            return false;
        this.sendPresence(status);
        this.recordPresenceSend();
        return true;
    }
    flushPendingPresence() {
        const pending = this.pendingPresence;
        if (!pending || !this.connected)
            return false;
        const waitMs = this.getPresenceWaitMs();
        if (waitMs > 0) {
            this.schedulePendingFlush(waitMs);
            Debug_1.Debug.write(`[GatewayStatus] Holding latest ${pending.description} for ${waitMs}ms`);
            return false;
        }
        this.pendingPresence = null;
        this.currentActivity = pending.activity;
        this.sendPresence(this.resolvePresenceStatus());
        this.recordPresenceSend();
        this.lastPayloadKey = pending.payloadKey;
        Debug_1.Debug.write(`[GatewayStatus] Sent queued ${pending.description} over gateway`);
        if (pending.activity)
            this.startStatusFlash();
        return true;
    }
    getPresenceWaitMs(now = Date.now()) {
        const minInterval = Math.max(0, Number(Settings_1.Settings.gateway.minIntervalMs) || 0);
        const intervalWait = this.lastSendAt
            ? Math.max(0, (this.lastSendAt + minInterval) - now)
            : 0;
        this.recentSendTimes = this.recentSendTimes.filter((time) => now - time < 20000);
        const windowWait = this.recentSendTimes.length >= 5
            ? Math.max(0, (this.recentSendTimes[0] + 20050) - now)
            : 0;
        return Math.max(intervalWait, windowWait);
    }
    recordPresenceSend() {
        const now = Date.now();
        this.lastSendAt = now;
        this.recentSendTimes = this.recentSendTimes.filter((time) => now - time < 20000);
        this.recentSendTimes.push(now);
    }
    schedulePendingFlush(delayMs) {
        if (!this.pendingPresence || !Settings_1.Settings.gateway.enabled)
            return;
        this.clearPendingTimer();
        this.pendingTimer = setTimeout(() => {
            this.pendingTimer = null;
            if (!this.pendingPresence)
                return;
            if (!this.connected) {
                this.connect();
                return;
            }
            this.flushPendingPresence();
        }, Math.max(0, delayMs));
    }
    clearPendingTimer() {
        if (this.pendingTimer)
            clearTimeout(this.pendingTimer);
        this.pendingTimer = null;
    }
    startHeartbeat(intervalMs) {
        this.clearHeartbeat();
        this.heartbeatAckReceived = true;
        const firstDelay = Math.floor(Math.random() * intervalMs);
        this.heartbeatTimer = setTimeout(() => {
            this.heartbeatTimer = setInterval(() => this.sendHeartbeat(), intervalMs);
            this.sendHeartbeat();
        }, firstDelay);
    }
    sendHeartbeat() {
        var _a;
        if (!this.heartbeatAckReceived) {
            Debug_1.Debug.write("[GatewayStatus] Missed heartbeat ACK, reconnecting");
            (_a = this.ws) === null || _a === void 0 ? void 0 : _a.close();
            return;
        }
        this.heartbeatAckReceived = false;
        this.send({ op: 1, d: this.seq });
    }
    clearHeartbeat() {
        if (this.identifyTimer)
            clearTimeout(this.identifyTimer);
        this.identifyTimer = null;
        if (this.heartbeatTimer)
            clearInterval(this.heartbeatTimer);
        this.heartbeatTimer = null;
    }
    send(payload) {
        var _a;
        if (((_a = this.ws) === null || _a === void 0 ? void 0 : _a.readyState) === ws_1.default.OPEN)
            this.ws.send(JSON.stringify(payload));
    }
    handleClose(code, reason) {
        this.clearHeartbeat();
        this.stopStatusFlash(false);
        this.clearPendingTimer();
        this.connected = false;
        this.ws = null;
        if (this.closedByUs || code === 4004 || (0, DiscordAuth_1.discordRejected)(Settings_1.Settings.credentials.token) || !Settings_1.Settings.gateway.enabled) {
            this.reconnecting = false;
            return;
        }
        Debug_1.Debug.write(`[GatewayStatus] Connection closed (${code}: ${reason || "no reason"}), reconnecting`);
        this.reconnecting = true;
        this.reconnectAttempt++;
        const delay = Math.min(30000, 1000 * Math.pow(1.5, Math.min(this.reconnectAttempt, 8)));
        this.reconnectTimer = setTimeout(() => {
            this.reconnectTimer = null;
            if (this.closedByUs || this.ws || (0, DiscordAuth_1.discordRejected)(Settings_1.Settings.credentials.token))
                return;
            if (!Settings_1.Settings.gateway.enabled || this.closedByUs) {
                this.reconnecting = false;
                return;
            }
            this.open(this.resumeGatewayUrl || GATEWAY_URL);
        }, delay);
    }
}
exports.GatewayStatusClient = GatewayStatusClient;

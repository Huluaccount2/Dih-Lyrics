"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChannelLyricsBot = void 0;
const Debug_1 = require("./Debug");
const Settings_1 = require("./Settings");
const ws_1 = require("ws");
const TextStyle_1 = require("./TextStyle");
const DISCORD_API = "https://discord.com/api/v10";
const BOT_PERMISSIONS = 1024 + 2048 + 16384;
const OBSERVE_INTERVAL_MS = 100;
const AVATAR_CHANGE_DELAY_MS = 5000;
const MAX_AVATAR_BYTES = 8 * 1024 * 1024;
const GATEWAY_URL = "wss://gateway.discord.gg/?v=10&encoding=json";
class ChannelLyricsBot {
    constructor() {
        this.sessionKey = "";
        this.configurationKey = "";
        this.lastLineIndex = -1;
        this.lastObservedAt = 0;
        this.generation = 0;
        this.sendChain = Promise.resolve();
        this.messageAbortController = null;
        this.status = "Disabled";
        this.gateway = null;
        this.gatewayToken = "";
        this.gatewayReady = false;
        this.gatewayBlockedToken = "";
        this.gatewayHeartbeatTimer = null;
        this.gatewayReconnectTimer = null;
        this.gatewayActivityKey = "";
        this.gatewayActivityLabel = "";
        this.avatarSessionKey = "";
        this.avatarTimer = null;
        this.lastAvatarUrl = "";
        this.avatarCooldownUntil = 0;
        this.fontCycleSongKey = "";
        this.fontCycleSongIndex = 0;
        this.fontCycleRandomScope = "";
        this.fontCycleRandomSignature = "";
        this.fontCycleRandomSequence = [];
        this.suspendedForHosting = false;
    }
    observe(playbackState, effectiveOffsetMs = 0) {
        var _a, _b;
        const observedAt = Date.now();
        const config = Settings_1.Settings.channelBot;
        if (config.hostedEnabled) {
            if (!this.suspendedForHosting) {
                this.suspendedForHosting = true;
                this.resetSession();
                this.stopGateway();
            }
            this.status = "Hosted mode is handling Channel Bot playback";
            return;
        }
        this.suspendedForHosting = false;
        const token = ChannelLyricsBot.normalizeBotToken(config.botToken);
        const channelId = String(config.channelId || "").trim();
        const nextConfigurationKey = `${token}::${channelId}`;
        if (nextConfigurationKey !== this.configurationKey) {
            this.configurationKey = nextConfigurationKey;
            this.resetSession();
            this.stopGateway();
            this.gatewayBlockedToken = "";
            this.lastAvatarUrl = "";
        }
        if (!config.enabled) {
            if (this.sessionKey || this.messageAbortController)
                this.resetSession();
            this.status = "Disabled";
            this.stopGateway();
            this.cancelAvatarChange(true);
            return;
        }
        const playbackSessionKey = ChannelLyricsBot.playbackSessionKey(playbackState);
        const lines = ((_a = playbackState.lyrics) === null || _a === void 0 ? void 0 : _a.lines) || [];
        const canDeliver = !!playbackState.songName && playbackState.isPlaying
            && lines.length > 0 && !Settings_1.Settings.pauseStatus.enabled;
        // Invalidate old work even when the new track has no lyrics or the observer is throttled.
        if ((this.sessionKey && playbackSessionKey !== this.sessionKey)
            || (!canDeliver && (this.sessionKey || this.messageAbortController))) {
            this.resetSession();
        }
        if (observedAt - this.lastObservedAt < OBSERVE_INTERVAL_MS)
            return;
        this.lastObservedAt = observedAt;
        if (token && config.showOnline !== false) {
            this.ensureGateway(token);
            this.updateGatewayActivity(playbackState);
        }
        else {
            this.stopGateway();
        }
        if (!token || !channelId) {
            this.status = "Waiting for a bot token and channel ID";
            return;
        }
        this.observeFontCycleSong(playbackSessionKey);
        if (config.changeAvatar !== false && playbackState.songName && playbackState.albumArtUrl && playbackState.isPlaying && playbackSessionKey !== this.avatarSessionKey) {
            this.avatarSessionKey = playbackSessionKey;
            this.scheduleAvatarChange(playbackState.albumArtUrl, playbackSessionKey, token);
        }
        else if (config.changeAvatar === false) {
            this.cancelAvatarChange(true);
        }
        if (!canDeliver) {
            this.status = playbackState.songName ? "Waiting for timed lyrics or playback" : "Waiting for playback";
            return;
        }
        const nextSessionKey = playbackSessionKey;
        const position = Math.max(0, playbackState.songProgress + effectiveOffsetMs + (Number(config.lyricOffsetMs) || 0));
        const currentLineIndex = ChannelLyricsBot.findCurrentLine(lines, position);
        if (nextSessionKey !== this.sessionKey) {
            this.sessionKey = nextSessionKey;
            this.lastLineIndex = currentLineIndex - 1;
            this.cancelPendingMessages();
            this.messageAbortController = new AbortController();
            this.queueMessage(ChannelLyricsBot.headerPayload(playbackState), this.generation, playbackState);
        }
        else if (currentLineIndex < this.lastLineIndex) {
            this.cancelPendingMessages();
            this.messageAbortController = new AbortController();
            this.lastLineIndex = currentLineIndex - 1;
        }
        if (currentLineIndex < 0 || currentLineIndex === this.lastLineIndex)
            return;
        this.lastLineIndex = currentLineIndex;
        const rawText = String(((_b = lines[currentLineIndex]) === null || _b === void 0 ? void 0 : _b.text) || "").trim();
        const text = config.useFonts === false
            ? rawText
            : (0, TextStyle_1.applyFontStyle)(rawText, this.resolveFontStyle(currentLineIndex));
        if (!text)
            return;
        this.queueMessage({
            content: ChannelLyricsBot.fitMessage(text),
            allowed_mentions: { parse: [] }
        }, this.generation, playbackState);
    }
    getStatus() {
        if (Settings_1.Settings.channelBot.hostedEnabled)
            return "Hosted mode is handling Channel Bot playback";
        if (!Settings_1.Settings.channelBot.enabled)
            return "Disabled";
        if (Settings_1.Settings.channelBot.showOnline === false)
            return this.status;
        const activity = this.gatewayReady && this.gatewayActivityLabel
            ? `, listening to ${this.gatewayActivityLabel}`
            : "";
        return `${this.status} | ${this.gatewayReady ? `Bot online${activity}` : "Bot connecting"}`;
    }
    static normalizeBotToken(value) {
        let token = Settings_1.Settings.normalizeDiscordToken(value);
        token = token.replace(/^Bot\s+/i, "").trim();
        return token;
    }
    static inspectConfiguration() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e;
            const token = this.normalizeBotToken(Settings_1.Settings.channelBot.botToken);
            const channelId = String(Settings_1.Settings.channelBot.channelId || "").trim();
            if (!token)
                return { ok: false, status: "Enter the bot token first." };
            if (!channelId)
                return { ok: false, status: "Enter the channel ID first." };
            const [bot, channel] = yield Promise.all([
                this.request(token, "/users/@me"),
                this.request(token, `/channels/${encodeURIComponent(channelId)}`)
            ]);
            if (!bot.ok)
                return { ok: false, status: this.errorForStatus(bot.status, "Discord could not verify that bot token.") };
            if (!channel.ok)
                return { ok: false, status: this.errorForStatus(channel.status, "The bot cannot access that channel.") };
            const botId = String(((_a = bot.data) === null || _a === void 0 ? void 0 : _a.id) || "");
            const botName = String(((_b = bot.data) === null || _b === void 0 ? void 0 : _b.global_name) || ((_c = bot.data) === null || _c === void 0 ? void 0 : _c.username) || "Discord bot");
            const channelName = String(((_d = channel.data) === null || _d === void 0 ? void 0 : _d.name) || channelId);
            const guildId = String(((_e = channel.data) === null || _e === void 0 ? void 0 : _e.guild_id) || "");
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
            };
        });
    }
    static createInvite() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c;
            const token = this.normalizeBotToken(Settings_1.Settings.channelBot.botToken);
            if (!token)
                return { ok: false, status: "Enter the bot token first." };
            const bot = yield this.request(token, "/users/@me");
            if (!bot.ok)
                return { ok: false, status: this.errorForStatus(bot.status, "Discord could not verify that bot token.") };
            const botId = String(((_a = bot.data) === null || _a === void 0 ? void 0 : _a.id) || "");
            const botName = String(((_b = bot.data) === null || _b === void 0 ? void 0 : _b.global_name) || ((_c = bot.data) === null || _c === void 0 ? void 0 : _c.username) || "Discord bot");
            if (!botId)
                return { ok: false, status: "Discord verified the token but did not return a bot application ID." };
            return {
                ok: true,
                status: `Opening the server invite for ${botName}.`,
                botId,
                botName,
                inviteUrl: `https://discord.com/oauth2/authorize?client_id=${encodeURIComponent(botId)}&scope=bot&permissions=${BOT_PERMISSIONS}`
            };
        });
    }
    static sendTestMessage() {
        return __awaiter(this, void 0, void 0, function* () {
            const inspection = yield this.inspectConfiguration();
            if (!inspection.ok)
                return inspection;
            const token = this.normalizeBotToken(Settings_1.Settings.channelBot.botToken);
            const channelId = String(Settings_1.Settings.channelBot.channelId || "").trim();
            const sent = yield this.request(token, `/channels/${encodeURIComponent(channelId)}/messages`, "POST", {
                content: "dihlyrics channel bot is connected. Timed lyric lines will appear here when playback starts.",
                allowed_mentions: { parse: [] }
            });
            return sent.ok
                ? Object.assign(Object.assign({}, inspection), { status: `Test message sent to #${inspection.channelName || channelId}.` }) : { ok: false, status: this.errorForStatus(sent.status, "Discord rejected the test message.") };
        });
    }
    resetSession() {
        this.sessionKey = "";
        this.lastLineIndex = -1;
        this.cancelPendingMessages();
        this.cancelAvatarChange(true);
    }
    cancelPendingMessages() {
        this.generation++;
        if (this.messageAbortController)
            this.messageAbortController.abort();
        this.messageAbortController = null;
        this.sendChain = Promise.resolve();
    }
    observeFontCycleSong(songKey) {
        const cycle = Settings_1.Settings.view.advanced.fontCycle;
        if (!(cycle === null || cycle === void 0 ? void 0 : cycle.enabled)) {
            this.fontCycleSongKey = "";
            this.fontCycleSongIndex = 0;
            this.fontCycleRandomScope = "";
            this.fontCycleRandomSignature = "";
            this.fontCycleRandomSequence = [];
            return;
        }
        if (!songKey || songKey === this.fontCycleSongKey)
            return;
        if (this.fontCycleSongKey)
            this.fontCycleSongIndex++;
        this.fontCycleSongKey = songKey;
    }
    resolveFontStyle(lineIndex) {
        const advanced = Settings_1.Settings.view.advanced;
        const cycle = advanced.fontCycle;
        const fallback = (0, TextStyle_1.isFontStyle)(advanced.fontStyle) ? advanced.fontStyle : "none";
        if (!(cycle === null || cycle === void 0 ? void 0 : cycle.enabled))
            return fallback;
        const enabled = Array.isArray(cycle.order)
            ? cycle.order.filter((style) => { var _a; return ((_a = cycle.enabledStyles) === null || _a === void 0 ? void 0 : _a.includes(style)) && (0, TextStyle_1.isFontStyle)(style); })
            : [];
        if (!enabled.length)
            return fallback;
        let cycleIndex = this.fontCycleSongIndex;
        if (cycle.mode === "line")
            cycleIndex = Math.max(0, lineIndex);
        if (cycle.mode === "lines") {
            const interval = Math.max(2, Math.round(Number(cycle.everyLines) || 3));
            cycleIndex = Math.floor(Math.max(0, lineIndex) / interval);
        }
        if (!cycle.randomize)
            return enabled[cycleIndex % enabled.length];
        const scope = cycle.mode === "song" ? "songs" : `${cycle.mode}:${this.fontCycleSongKey}`;
        const signature = enabled.join("\u0000");
        if (scope !== this.fontCycleRandomScope || signature !== this.fontCycleRandomSignature) {
            this.fontCycleRandomScope = scope;
            this.fontCycleRandomSignature = signature;
            this.fontCycleRandomSequence = [];
        }
        while (this.fontCycleRandomSequence.length <= cycleIndex) {
            const previous = this.fontCycleRandomSequence[this.fontCycleRandomSequence.length - 1];
            const candidates = enabled.length > 1 ? enabled.filter((style) => style !== previous) : enabled;
            this.fontCycleRandomSequence.push(candidates[Math.floor(Math.random() * candidates.length)]);
        }
        return this.fontCycleRandomSequence[cycleIndex];
    }
    ensureGateway(token) {
        if (this.gatewayBlockedToken === token)
            return;
        if (this.gateway && this.gatewayToken === token
            && (this.gateway.readyState === ws_1.WebSocket.OPEN || this.gateway.readyState === ws_1.WebSocket.CONNECTING))
            return;
        this.stopGateway();
        this.gatewayToken = token;
        const gateway = new ws_1.WebSocket(GATEWAY_URL);
        this.gateway = gateway;
        gateway.on("message", (raw) => {
            var _a;
            if (gateway !== this.gateway)
                return;
            let message = {};
            try {
                message = JSON.parse(raw.toString());
            }
            catch (_b) {
                return;
            }
            if (message.op === 10) {
                const heartbeatInterval = Math.max(1000, Number((_a = message.d) === null || _a === void 0 ? void 0 : _a.heartbeat_interval) || 41250);
                if (this.gatewayHeartbeatTimer)
                    clearInterval(this.gatewayHeartbeatTimer);
                this.gatewayHeartbeatTimer = setInterval(() => {
                    if (gateway.readyState === ws_1.WebSocket.OPEN)
                        gateway.send(JSON.stringify({ op: 1, d: null }));
                }, heartbeatInterval);
                this.gatewayHeartbeatTimer.unref();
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
                }));
            }
            if (message.op === 0 && message.t === "READY") {
                this.gatewayReady = true;
                this.gatewayActivityKey = "";
            }
            if (message.op === 7 || message.op === 9)
                gateway.close(4000, "Reconnect requested");
        });
        gateway.on("close", (code) => {
            if (gateway !== this.gateway)
                return;
            this.gateway = null;
            this.gatewayReady = false;
            this.gatewayActivityKey = "";
            this.gatewayActivityLabel = "";
            if (this.gatewayHeartbeatTimer)
                clearInterval(this.gatewayHeartbeatTimer);
            this.gatewayHeartbeatTimer = null;
            if (code === 4004) {
                this.gatewayBlockedToken = token;
                this.status = "The bot token was rejected by Discord";
                return;
            }
            if (Settings_1.Settings.channelBot.enabled
                && Settings_1.Settings.channelBot.showOnline !== false
                && ChannelLyricsBot.normalizeBotToken(Settings_1.Settings.channelBot.botToken) === token) {
                this.gatewayReconnectTimer = setTimeout(() => this.ensureGateway(token), 5000);
                this.gatewayReconnectTimer.unref();
            }
        });
        gateway.on("error", (error) => {
            Debug_1.Debug.write(`[Channel bot] Gateway connection error: ${error.message}`);
        });
    }
    stopGateway() {
        if (this.gatewayReconnectTimer)
            clearTimeout(this.gatewayReconnectTimer);
        if (this.gatewayHeartbeatTimer)
            clearInterval(this.gatewayHeartbeatTimer);
        this.gatewayReconnectTimer = null;
        this.gatewayHeartbeatTimer = null;
        this.gatewayReady = false;
        this.gatewayActivityKey = "";
        this.gatewayActivityLabel = "";
        const gateway = this.gateway;
        this.gateway = null;
        if (gateway && (gateway.readyState === ws_1.WebSocket.OPEN || gateway.readyState === ws_1.WebSocket.CONNECTING)) {
            gateway.close(1000, "Channel bot disabled");
        }
    }
    updateGatewayActivity(playbackState) {
        const gateway = this.gateway;
        if (!gateway || !this.gatewayReady || gateway.readyState !== ws_1.WebSocket.OPEN)
            return;
        const showListening = Settings_1.Settings.channelBot.showListeningActivity !== false;
        const isListening = showListening && playbackState.isPlaying && !!playbackState.songName;
        const songName = isListening ? ChannelLyricsBot.fitActivityText(playbackState.songName) : "";
        const artist = isListening ? ChannelLyricsBot.fitActivityText(playbackState.songAuthor) : "";
        const activityLabel = [songName, artist].filter(Boolean).join(" - ");
        const activityKey = isListening ? `${playbackState.songId}::${songName}::${artist}` : "idle";
        if (activityKey === this.gatewayActivityKey)
            return;
        const activities = isListening
            ? [{
                    name: songName,
                    state: artist || undefined,
                    type: 2
                }]
            : [];
        try {
            gateway.send(JSON.stringify({
                op: 3,
                d: {
                    since: null,
                    activities,
                    status: "online",
                    afk: false
                }
            }));
            this.gatewayActivityKey = activityKey;
            this.gatewayActivityLabel = isListening ? activityLabel : "";
        }
        catch (error) {
            Debug_1.Debug.write(`[Channel bot] Could not update listening activity: ${(error === null || error === void 0 ? void 0 : error.message) || error}`);
        }
    }
    scheduleAvatarChange(albumArtUrl, sessionKey, token) {
        this.cancelAvatarChange(false);
        const artwork = String(albumArtUrl || "").trim();
        if (!artwork || artwork === this.lastAvatarUrl)
            return;
        const delay = Math.max(AVATAR_CHANGE_DELAY_MS, this.avatarCooldownUntil - Date.now());
        this.avatarTimer = setTimeout(() => {
            this.avatarTimer = null;
            void this.applyAvatarChange(artwork, sessionKey, token);
        }, delay);
        this.avatarTimer.unref();
    }
    cancelAvatarChange(resetSession) {
        if (this.avatarTimer)
            clearTimeout(this.avatarTimer);
        this.avatarTimer = null;
        if (resetSession)
            this.avatarSessionKey = "";
    }
    applyAvatarChange(artwork, sessionKey, token) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            if (!Settings_1.Settings.channelBot.enabled
                || Settings_1.Settings.channelBot.changeAvatar === false
                || this.avatarSessionKey !== sessionKey
                || ChannelLyricsBot.normalizeBotToken(Settings_1.Settings.channelBot.botToken) !== token)
                return;
            try {
                const url = new URL(artwork);
                if (url.protocol !== "https:")
                    throw new Error("Album artwork must use HTTPS.");
                const image = yield fetch(url, { headers: { "User-Agent": "dihlyrics/67.5" } });
                if (!image.ok)
                    throw new Error(`Artwork returned HTTP ${image.status}.`);
                const advertisedSize = Number(image.headers.get("content-length")) || 0;
                if (advertisedSize > MAX_AVATAR_BYTES)
                    throw new Error("Album artwork is too large for a bot avatar.");
                const mimeType = String(image.headers.get("content-type") || "").split(";")[0].toLowerCase();
                if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(mimeType)) {
                    throw new Error("Album artwork is not a supported Discord avatar image.");
                }
                const imageBytes = Buffer.from(yield image.arrayBuffer());
                if (!imageBytes.length || imageBytes.length > MAX_AVATAR_BYTES)
                    throw new Error("Album artwork is empty or too large.");
                if (this.avatarSessionKey !== sessionKey)
                    return;
                const result = yield ChannelLyricsBot.request(token, "/users/@me", "PATCH", {
                    avatar: `data:${mimeType};base64,${imageBytes.toString("base64")}`
                });
                if (result.ok) {
                    this.lastAvatarUrl = artwork;
                    this.status = "Bot avatar matched to the current song";
                    return;
                }
                if (result.status === 429) {
                    const retryAfterSeconds = Math.max(1, Number((_a = result.data) === null || _a === void 0 ? void 0 : _a.retry_after) || 60);
                    this.avatarCooldownUntil = Date.now() + Math.ceil(retryAfterSeconds * 1000);
                    this.status = "Discord rate limited the avatar change; lyric messages are still running";
                    return;
                }
                this.status = ChannelLyricsBot.errorForStatus(result.status, "Discord rejected the bot avatar change.");
            }
            catch (error) {
                this.status = "Could not load the album artwork for the bot avatar";
                Debug_1.Debug.write(`[Channel bot] Avatar update failed: ${(error === null || error === void 0 ? void 0 : error.message) || error}`);
            }
        });
    }
    queueMessage(payload, generation, playbackState) {
        const token = ChannelLyricsBot.normalizeBotToken(Settings_1.Settings.channelBot.botToken);
        const channelId = String(Settings_1.Settings.channelBot.channelId || "").trim();
        const signal = this.messageAbortController && this.messageAbortController.signal;
        if (!token || !channelId || !signal)
            return;
        const isCurrent = () => !signal.aborted
            && generation === this.generation
            && Settings_1.Settings.channelBot.enabled
            && !Settings_1.Settings.channelBot.hostedEnabled
            && !Settings_1.Settings.pauseStatus.enabled
            && ChannelLyricsBot.normalizeBotToken(Settings_1.Settings.channelBot.botToken) === token
            && String(Settings_1.Settings.channelBot.channelId || "").trim() === channelId
            && playbackState.isPlaying
            && !!(playbackState.lyrics && playbackState.lyrics.lines && playbackState.lyrics.lines.length)
            && ChannelLyricsBot.playbackSessionKey(playbackState) === this.sessionKey;
        this.sendChain = this.sendChain.then(() => __awaiter(this, void 0, void 0, function* () {
            if (!isCurrent())
                return;
            const result = yield ChannelLyricsBot.request(token, `/channels/${encodeURIComponent(channelId)}/messages`, "POST", payload, true, signal, isCurrent);
            if (!isCurrent())
                return;
            if (result.ok) {
                this.status = "Sending live lyrics";
                return;
            }
            this.status = ChannelLyricsBot.errorForStatus(result.status, "Discord rejected a lyric message.");
            Debug_1.Debug.write(`[Channel bot] ${this.status}`);
        })).catch((error) => {
            if (!isCurrent())
                return;
            this.status = "Could not reach Discord";
            Debug_1.Debug.write(`[Channel bot] Message send failed: ${(error === null || error === void 0 ? void 0 : error.message) || error}`);
        });
    }
    static headerPayload(playbackState) {
        const contentType = String(playbackState.contentType || "").toLowerCase();
        const isYouTube = contentType.includes("youtube");
        const description = [
            playbackState.albumName ? `*${playbackState.albumName}*` : "",
            playbackState.songAuthor ? `**${playbackState.songAuthor}**` : ""
        ].filter(Boolean).join("\n");
        const embed = {
            title: this.fitEmbedText(playbackState.songName, 256),
            description: this.fitEmbedText(description, 4096),
            color: isYouTube ? 0xff0033 : 0x1db954,
            footer: { text: isYouTube ? "YouTube lyrics via dihlyrics" : "Lyrics via dihlyrics" }
        };
        if (playbackState.albumArtUrl) {
            embed.thumbnail = { url: playbackState.albumArtUrl };
        }
        return {
            embeds: [embed],
            allowed_mentions: { parse: [] }
        };
    }
    static playbackSessionKey(playbackState) {
        return [
            playbackState.contentType,
            playbackState.songId,
            playbackState.songName,
            playbackState.songAuthor,
            playbackState.songDuration
        ].join("::");
    }
    static findCurrentLine(lines, position) {
        var _a;
        let low = 0;
        let high = lines.length - 1;
        let current = -1;
        while (low <= high) {
            const middle = Math.floor((low + high) / 2);
            if ((Number((_a = lines[middle]) === null || _a === void 0 ? void 0 : _a.time) || 0) <= position) {
                current = middle;
                low = middle + 1;
            }
            else {
                high = middle - 1;
            }
        }
        return current;
    }
    static fitMessage(value) {
        if (value.length <= 2000)
            return value;
        let result = "";
        for (const character of value) {
            if (result.length + character.length > 1997)
                break;
            result += character;
        }
        return `${result}...`;
    }
    static fitEmbedText(value, maxLength) {
        if (value.length <= maxLength)
            return value;
        return `${value.slice(0, Math.max(0, maxLength - 3))}...`;
    }
    static fitActivityText(value) {
        return [...String(value || "")].slice(0, 128).join("");
    }
    static errorForStatus(status, fallback) {
        if (status === 401)
            return "The bot token is invalid. Reset it in the Discord Developer Portal and try again.";
        if (status === 403)
            return "The bot is missing View Channel, Send Messages, or Embed Links permission.";
        if (status === 404)
            return "Discord could not find that channel, or the bot has not been added to its server.";
        if (status === 429)
            return "Discord is rate limiting the bot. dihlyrics will wait before sending again.";
        return `${fallback} (HTTP ${status || "network error"})`;
    }
    static request(token_1, path_1) {
        return __awaiter(this, arguments, void 0, function* (token, path, method = "GET", payload, retryRateLimit = false, signal, isCurrent) {
            try {
                if ((signal && signal.aborted) || (isCurrent && isCurrent() === false))
                    return { ok: false, status: 0, data: null };
                const response = yield fetch(`${DISCORD_API}${path}`, {
                    method,
                    signal,
                    headers: Object.assign({ "Authorization": `Bot ${token}` }, (payload ? { "Content-Type": "application/json" } : {})),
                    body: payload ? JSON.stringify(payload) : undefined
                });
                let data = null;
                try {
                    data = yield response.json();
                }
                catch (_a) {
                    data = null;
                }
                if (response.status === 429 && retryRateLimit) {
                    if ((signal && signal.aborted) || (isCurrent && isCurrent() === false))
                        return { ok: false, status: 0, data: null };
                    const retryAfterSeconds = Math.max(0.25, Number(data === null || data === void 0 ? void 0 : data.retry_after) || 1);
                    yield new Promise((resolve) => {
                        const finish = () => {
                            clearTimeout(timer);
                            if (signal)
                                signal.removeEventListener("abort", finish);
                            resolve();
                        };
                        const timer = setTimeout(finish, Math.ceil(retryAfterSeconds * 1000));
                        if (signal)
                            signal.addEventListener("abort", finish, { once: true });
                        if (signal && signal.aborted)
                            finish();
                    });
                    return this.request(token, path, method, payload, false, signal, isCurrent);
                }
                return { ok: response.ok, status: response.status, data };
            }
            catch (_b) {
                return { ok: false, status: 0, data: null };
            }
        });
    }
}
exports.ChannelLyricsBot = ChannelLyricsBot;

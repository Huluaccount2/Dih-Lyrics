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
exports.StatusChanger = void 0;
const Settings_1 = require("./Settings");
const Autooffset_1 = require("./Autooffset");
const Debug_1 = require("./Debug");
const DiscordAuth_1 = require("./DiscordAuth");
const EmojiCache_1 = require("./EmojiCache");
const TextStyle_1 = require("./TextStyle");
const RICH_PRESENCE_SMALL_CAPS = {
    a: "\u1D00", b: "\u0299", c: "\u1D04", d: "\u1D05", e: "\u1D07", f: "\uA730",
    g: "\u0262", h: "\u029C", i: "\u026A", j: "\u1D0A", k: "\u1D0B", l: "\u029F",
    m: "\u1D0D", n: "\u0274", o: "\u1D0F", p: "\u1D18", q: "q", r: "\u0280",
    s: "s", t: "\u1D1B", u: "\u1D1C", v: "\u1D20", w: "\u1D21", x: "x",
    y: "\u028F", z: "\u1D22"
};
class StatusChanger {
    constructor(playbackState, gatewayStatusClient = null, richPresenceClient = null) {
        this.statusRequestPending = false;
        this.playbackState = playbackState;
        this.sentLines = [];
        this.statusSentLines = [];
        this.richPresenceSentLines = [];
        this.autooffset = new Autooffset_1.Autooffset();
        this.lastSentAt = 0;
        this.retryUntil = 0;
        this.lastRateLimitAt = 0;
        this.recentRateLimits = [];
        this.restTransportActive = !Settings_1.Settings.gateway.enabled;
        this.successCount = 0;
        this.failCount = 0;
        this.lastStatusText = "";
        this.lastStatusEmoji = "";
        this.lastCommunityText = "";
        this.lastCommunityEmoji = "";
        this.lastCommunityOutputType = "status";
        this.communityOutputListener = null;
        this.lastNoLyricsKey = "";
        this.emojiRotationIndex = 0;
        this.emojiShuffledPool = [];
        this.emojiShuffledSignature = "";
        this.gatewayStatusClient = gatewayStatusClient;
        this.richPresenceClient = richPresenceClient;
        this.lastStandaloneLineText = "";
        this.lastRichPresenceStandaloneLineText = "";
        this.outputSongKey = "";
        this.outputSongIndex = 0;
        this.outputSongElapsedMs = 0;
        this.outputSongLastObservedAt = Date.now();
        this.outputSongQualified = false;
        this.lastDeliveryRoute = "";
        this.fontCycleSongKey = "";
        this.fontCycleSongIndex = 0;
        this.fontCycleRandomScope = "";
        this.fontCycleRandomSignature = "";
        this.fontCycleRandomSequence = [];
    }
    setCommunityOutputListener(listener) {
        this.communityOutputListener = listener;
    }
    changeStatusRequest(text, token, emoji) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!text || !token || this.statusRequestPending || (0, DiscordAuth_1.discordRejected)(token))
                return false;
            const now = Date.now();
            try {
                emoji = this.resolveStatusEmoji(emoji);
                this.lastStatusEmoji = emoji;
                const { id: emojiId, name: emojiName } = this.parseEmoji(emoji);
                Debug_1.Debug.write(`REQUEST: ${text} | emoji input: ${JSON.stringify(emoji)} | parsed: emoji_id=${emojiId} emoji_name=${emojiName}`);
                if (Settings_1.Settings.gateway.enabled && this.gatewayStatusClient) {
                    const gatewayResult = this.gatewayStatusClient.setCustomStatus(text, emojiName, emojiId);
                    if (gatewayResult === true) {
                        this.restTransportActive = false;
                        this.successCount++;
                        this.lastSentAt = Date.now();
                        this.lastStatusText = text;
                        this.autooffset.addValue(Date.now() - now);
                        Debug_1.Debug.write(`SUCCESS(GATEWAY): ${text}`);
                        return true;
                    }
                    if (gatewayResult === "hold") {
                        this.restTransportActive = false;
                        this.lastStatusText = text;
                        Debug_1.Debug.write(`[GatewayStatus] Latest status queued: "${text}"`);
                        return true;
                    }
                    Debug_1.Debug.write("[GatewayStatus] Gateway unavailable; falling back to REST");
                }
                this.restTransportActive = true;
                this.statusRequestPending = true;
                const response = yield fetch("https://discord.com/api/v9/users/@me/settings", {
                    method: "PATCH",
                    signal: AbortSignal.timeout(15000),
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": token
                    },
                    body: JSON.stringify({
                        custom_status: {
                            text,
                            emoji_id: emojiId,
                            emoji_name: emojiName,
                            expires_at: new Date(Date.now() + 60000).toISOString()
                        }
                    })
                });
                let body = "";
                try {
                    body = yield response.text();
                }
                catch (_a) {
                    body = "";
                }
                if (!response.ok) {
                    if (response.status === 401)
                        (0, DiscordAuth_1.rejectDiscord)(token);
                    this.failCount++;
                    if (response.status === 429) {
                        this.registerRateLimit(body);
                    }
                    Debug_1.Debug.write(`FAIL: ${response.status}${body ? ` ${body}` : ""}`);
                    return false;
                }
                this.successCount++;
                this.lastSentAt = Date.now();
                this.lastStatusText = text;
                this.autooffset.addValue(Date.now() - now);
                let returnedEmoji = "unknown";
                try {
                    const parsedBody = JSON.parse(body);
                    returnedEmoji = JSON.stringify(parsedBody.custom_status ? { emoji_id: parsedBody.custom_status.emoji_id, emoji_name: parsedBody.custom_status.emoji_name } : parsedBody);
                }
                catch (_b) {
                    returnedEmoji = body.slice(0, 200);
                }
                Debug_1.Debug.write(`SUCCESS: ${text} | discord returned: ${returnedEmoji}`);
                return true;
            }
            catch (e) {
                this.failCount++;
                Debug_1.Debug.write(`CRASH: ${(e === null || e === void 0 ? void 0 : e.stack) || e}`);
                return false;
            }
            finally {
                this.statusRequestPending = false;
            }
        });
    }
    clearStatusRequest(token) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!token || (0, DiscordAuth_1.discordRejected)(token))
                return;
            this.lastStatusText = "";
            this.lastStatusEmoji = "";
            const now = Date.now();
            try {
                if (Settings_1.Settings.gateway.enabled && this.gatewayStatusClient) {
                    const gatewayResult = this.gatewayStatusClient.clearCustomStatus();
                    if (gatewayResult === true) {
                        this.restTransportActive = false;
                        this.successCount++;
                        this.lastSentAt = Date.now();
                        this.lastStatusText = "None";
                        this.autooffset.addValue(Date.now() - now);
                        Debug_1.Debug.write("SUCCESS(GATEWAY CLEAR)");
                        return;
                    }
                    if (gatewayResult === "hold") {
                        this.restTransportActive = false;
                        this.lastStatusText = "None";
                        Debug_1.Debug.write("[GatewayStatus] Status clear queued");
                        return;
                    }
                    Debug_1.Debug.write("[GatewayStatus] Gateway unavailable for clear; falling back to REST");
                }
                this.restTransportActive = true;
                const response = yield fetch("https://discord.com/api/v9/users/@me/settings", {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": token
                    },
                    body: JSON.stringify({
                        custom_status: null
                    })
                });
                const body = yield response.text().catch(() => "");
                if (!response.ok) {
                    if (response.status === 401)
                        (0, DiscordAuth_1.rejectDiscord)(token);
                    this.failCount++;
                    if (response.status === 429) {
                        this.registerRateLimit(body);
                    }
                    Debug_1.Debug.write(`CLEAR FAIL: ${response.status}${body ? ` ${body}` : ""}`);
                    return;
                }
                this.successCount++;
                this.lastSentAt = Date.now();
                this.lastStatusText = "None";
                this.autooffset.addValue(Date.now() - now);
                Debug_1.Debug.write("SUCCESS(CLEAR)");
            }
            catch (e) {
                this.failCount++;
                Debug_1.Debug.write(`CLEAR CRASH: ${(e === null || e === void 0 ? void 0 : e.stack) || e}`);
            }
        });
    }
    parseEmoji(input) {
        const value = (input || "").trim();
        if (!value)
            return { id: null, name: "🎶" };
        // Matches custom Discord emoji formats, e.g. <:name:123456789012345678> or <a:name:123456789012345678>
        const customEmojiMatch = value.match(/^<a?:(\w+):(\d+)>$/);
        if (customEmojiMatch) {
            return { id: customEmojiMatch[2], name: customEmojiMatch[1] };
        }
        // Also accept the bare "name:id" form in case the user stripped the angle brackets
        const bareMatch = value.match(/^(\w+):(\d+)$/);
        if (bareMatch) {
            return { id: bareMatch[2], name: bareMatch[1] };
        }
        return { id: null, name: value };
    }
    registerRateLimit(body) {
        this.lastStatusText = "";
        const now = Date.now();
        this.lastRateLimitAt = now;
        this.recentRateLimits.push(now);
        this.recentRateLimits = this.recentRateLimits.filter((time) => now - time <= 60000);
        let serverRetryAfterMs = 30000;
        if (body) {
            try {
                const parsed = JSON.parse(body);
                if (typeof parsed.retry_after === "number" && !isNaN(parsed.retry_after)) {
                    serverRetryAfterMs = Math.ceil(parsed.retry_after * 1000);
                }
            }
            catch (_a) {
                serverRetryAfterMs = 30000;
            }
        }
        // Discord's retry_after is the minimum you're legally allowed to wait - never go
        // below it. But the configured backoffDurationMs is a floor on top of that: if you
        // want a more conservative pause than Discord strictly requires, this is where it
        // kicks in (e.g. Discord says 5s, you've configured 60s, you get 60s).
        const configuredMs = Settings_1.Settings.timings.rateLimit.autoBackoff
            ? Math.max(0, Settings_1.Settings.timings.rateLimit.backoffDurationMs || 0)
            : 0;
        const retryAfterMs = Math.max(serverRetryAfterMs, configuredMs);
        this.retryUntil = Math.max(this.retryUntil, now + retryAfterMs);
    }
    changeStatus() {
        var _a, _b, _c, _d;
        this.autooffset.setLimit(Settings_1.Settings.timings.autooffset);
        const playbackState = this.playbackState;
        this.observeOutputSong();
        this.observeFontCycleSong();
        if (Settings_1.Settings.pauseStatus.enabled) {
            (_a = this.gatewayStatusClient) === null || _a === void 0 ? void 0 : _a.stopStatusFlash(false);
            return;
        }
        if (playbackState.needsLineReset) {
            this.sentLines = [];
            this.statusSentLines = [];
            this.richPresenceSentLines = [];
            this.emojiRotationIndex = 0;
            this.lastStandaloneLineText = "";
            this.lastRichPresenceStandaloneLineText = "";
            playbackState.needsLineReset = false;
        }
        if (playbackState.ended || !playbackState.isPlaying) {
            (_b = this.gatewayStatusClient) === null || _b === void 0 ? void 0 : _b.stopStatusFlash(true);
            return;
        }
        this.handleDeliveryRouteTransition(this.resolveDeliveryRoute());
        const lyrics = playbackState.lyrics;
        if (!playbackState.hasLyrics || !lyrics || !Array.isArray(lyrics.lines) || !lyrics.lines.length) {
            this.handleNoLyrics();
            return;
        }
        const songProgress = playbackState.songProgress;
        const lines = lyrics.lines;
        const offset = this.getEffectiveOffset();
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            const nextLine = lines[i + 1];
            if (!line || typeof line.time !== "number")
                continue;
            if (line.time < (songProgress + offset)) {
                if (!line.text)
                    continue;
                if (nextLine && typeof nextLine.time === "number" && nextLine.time < (songProgress + offset))
                    continue;
                if (this.sentLines.some((sentLine) => sentLine.time === line.time))
                    break;
                const route = this.resolveDeliveryRoute();
                const statusPayload = route === "status" || route === "both" ? this.buildStatusPayload(lines, i) : null;
                const richPayload = route === "richPresence" || route === "both" ? this.buildRichPresencePayload(lines, i) : null;
                playbackState.currentLine = line;
                if (!statusPayload && !richPayload) {
                    // Community follows the lyric timeline independently. A merged Discord
                    // payload may have already consumed this line, but the unmerged community
                    // view still needs to publish it at its own timestamp.
                    this.updateCommunityOutput(null, null, this.lastCommunityEmoji || "\uD83C\uDFB6", route, null);
                    this.markLines(this.sentLines, [line]);
                    break;
                }
                const privacy = this.getPrivacyDecision();
                if (privacy.skip) {
                    Debug_1.Debug.write(`PRIVACY SKIP: ${privacy.reason}`);
                    this.updateCommunityOutput(privacy.statusText, null, privacy.emoji, route, null);
                    this.markLines(this.sentLines, [line]);
                    if (statusPayload)
                        this.markLines(this.statusSentLines, statusPayload.lines);
                    if (richPayload)
                        this.markLines(this.richPresenceSentLines, richPayload.lines);
                    break;
                }
                const songRule = this.getCurrentSongRule();
                const ruleTemplate = ((_c = songRule === null || songRule === void 0 ? void 0 : songRule.customTemplate) === null || _c === void 0 ? void 0 : _c.trim()) || "";
                const ruleEmoji = ((_d = songRule === null || songRule === void 0 ? void 0 : songRule.customEmoji) === null || _d === void 0 ? void 0 : _d.trim()) || "";
                const outputEmoji = privacy.active ? privacy.emoji : (ruleEmoji || (Settings_1.Settings.view.advanced.enabled ? this.resolveEmoji() : "🎶"));
                if (richPayload && !richPayload.richPresenceWheel) {
                    Object.assign(richPayload, this.fitMergedPayload(richPayload.lines, i, "richPresence", outputEmoji));
                }
                const statusRepeated = !!statusPayload && this.shouldSuppressRepeatedLine(statusPayload, "status");
                const richRepeated = !!richPayload && this.shouldSuppressRepeatedLine(richPayload, "richPresence");
                const statusText = statusPayload && !statusRepeated
                    ? this.formatOutputText(statusPayload, privacy, ruleTemplate)
                    : null;
                const richText = richPayload && !richRepeated
                    ? this.formatOutputText(richPayload, privacy, ruleTemplate)
                    : null;
                const richWheelPayload = richPayload
                    && !privacy.active
                    && !ruleTemplate
                    ? richPayload
                    : null;
                const delivered = this.deliverOutput(statusText, richText, outputEmoji, route, richWheelPayload, statusPayload);
                const statusHandled = statusRepeated || delivered.status;
                const richHandled = richRepeated || delivered.richPresence;
                if (statusRepeated)
                    Debug_1.Debug.write(`REPEATED STATUS LINE SKIPPED: ${line.text.trim()}`);
                if (richRepeated)
                    Debug_1.Debug.write(`REPEATED RICH PRESENCE LINE SKIPPED: ${line.text.trim()}`);
                if (statusPayload && statusHandled) {
                    this.markLines(this.statusSentLines, statusPayload.lines);
                    if (delivered.status)
                        this.rememberStandaloneLine(statusPayload, "status");
                }
                if (richPayload && richHandled) {
                    // Consume the complete displayed group. This makes merged Rich Presence
                    // updates non-overlapping (1+2, then 3+4) instead of sending a new IPC
                    // activity for sliding windows (1+2, then 2+3).
                    this.markLines(this.richPresenceSentLines, richPayload.lines);
                    if (delivered.richPresence)
                        this.rememberStandaloneLine(richPayload, "richPresence");
                }
                if ((!statusPayload || statusHandled) && (!richPayload || richHandled))
                    this.markLines(this.sentLines, [line]);
                break;
            }
        }
    }
    shouldSuppressRepeatedLine(payload, output) {
        var _a;
        const normalized = String(((_a = payload.lines[0]) === null || _a === void 0 ? void 0 : _a.text) || "").replace(/\s+/g, " ").trim();
        if (!Settings_1.Settings.statusOutput.suppressRepeatingLines || this.isMergingForOutput(output) || payload.lines.length !== 1)
            return false;
        const previous = output === "richPresence"
            ? this.lastRichPresenceStandaloneLineText
            : this.lastStandaloneLineText;
        return !!normalized && normalized === previous;
    }
    rememberStandaloneLine(payload, output) {
        var _a;
        const value = !this.isMergingForOutput(output) && payload.lines.length === 1
            ? String(((_a = payload.lines[0]) === null || _a === void 0 ? void 0 : _a.text) || "").replace(/\s+/g, " ").trim()
            : "";
        if (output === "richPresence")
            this.lastRichPresenceStandaloneLineText = value;
        else
            this.lastStandaloneLineText = value;
    }
    isMergingForOutput(output) {
        var _a;
        if (output === "richPresence") {
            if (["pair", "wheel"].includes(Settings_1.Settings.statusOutput.richPresenceDisplayMode))
                return true;
            return !!Settings_1.Settings.statusOutput.richPresenceMerge
                && Math.max(1, Number(Settings_1.Settings.statusOutput.richPresenceMergeLineCount) || 1) > 1;
        }
        const rateLimit = Settings_1.Settings.timings.rateLimit;
        return !!((_a = rateLimit.smartMerge) === null || _a === void 0 ? void 0 : _a.enabled)
            || !!(rateLimit.enabled && rateLimit.mergeLines && Math.max(1, rateLimit.mergeLineCount || 1) > 1);
    }
    hasActiveMergedOutput() {
        const mode = this.getOutputMode();
        if (mode === "both") {
            return this.isMergingForOutput("status") || this.isMergingForOutput("richPresence");
        }
        if (mode === "richPresence")
            return this.isMergingForOutput("richPresence");
        if (mode === "alternate") {
            return this.isMergingForOutput(this.resolveDeliveryRoute() === "richPresence" ? "richPresence" : "status");
        }
        return this.isMergingForOutput("status");
    }
    formatOutputText(payload, privacy, ruleTemplate, maxLength = 128) {
        var _a;
        if (privacy.active)
            return this.smartTruncate(privacy.statusText, maxLength);
        if (ruleTemplate)
            return this.parseStatusString(ruleTemplate, payload.text, maxLength);
        if (Settings_1.Settings.view.advanced.enabled)
            return this.parseStatusString(Settings_1.Settings.view.advanced.customStatus, payload.text, maxLength);
        return this.getStatusString(payload.text, ((_a = payload.lines[0]) === null || _a === void 0 ? void 0 : _a.time) || 0, maxLength);
    }
    markLines(target, lines) {
        target.push(...lines.filter((line) => !target.some((existing) => existing.time === line.time)));
    }
    deliverOutput(statusText, richText, emoji, route, richPayload = null, statusPayload = null) {
        var _a;
        const applicationId = Settings_1.Settings.statusOutput.richPresenceApplicationId;
        const delivered = { status: false, richPresence: false };
        this.updateCommunityOutput(statusText, richText, emoji, route, richPayload);
        this.handleDeliveryRouteTransition(route);
        if (statusText && (route === "status" || route === "both") && this.canSend()) {
            this.sendTrackedStatus(statusText, emoji, statusPayload, "status");
            delivered.status = true;
        }
        if (richText && (route === "richPresence" || route === "both")) {
            const richState = [this.playbackState.songName, this.playbackState.songAuthor].filter(Boolean).join(" - ");
            const wheel = richPayload === null || richPayload === void 0 ? void 0 : richPayload.richPresenceWheel;
            const lyricPair = wheel ? this.formatRichPresenceLyricPair(wheel, emoji) : null;
            const media = this.getRichPresenceMediaLink();
            const richDelivered = !!((_a = this.richPresenceClient) === null || _a === void 0 ? void 0 : _a.setActivity(applicationId, {
                name: "dihlyrics",
                details: lyricPair
                    ? lyricPair.details
                    : this.smartTruncate(this.getRichPresenceText(richText, emoji)),
                state: lyricPair
                    ? lyricPair.state
                    : (richState ? this.smartTruncate(richState) : undefined),
                details_url: media === null || media === void 0 ? void 0 : media.url,
                state_url: media === null || media === void 0 ? void 0 : media.url,
                buttons: media ? [media] : undefined,
                timestamps: this.getRichPresenceTimestamps(),
                assets: this.getRichPresenceAssets(),
                instance: false
            }));
            delivered.richPresence = richDelivered;
            if (!richDelivered && route === "richPresence" && this.canSend()) {
                Debug_1.Debug.write("[RichPresence] No valid application ID; falling back to custom status for this line");
                this.sendTrackedStatus(richText, emoji, richPayload, "richPresence");
                delivered.richPresence = true;
            }
        }
        return delivered;
    }
    sendTrackedStatus(text, emoji, payload, output) {
        const lyricSession = this.playbackState.lyrics;
        void this.changeStatusRequest(text, Settings_1.Settings.credentials.token, emoji).then(ok => {
            if (ok || !payload || lyricSession !== this.playbackState.lyrics)
                return;
            const failedTimes = new Set(payload.lines.map(line => line.time));
            this.sentLines = this.sentLines.filter(line => !failedTimes.has(line.time));
            if (output === "status") {
                this.statusSentLines = this.statusSentLines.filter(line => !failedTimes.has(line.time));
                this.lastStandaloneLineText = "";
            }
            else {
                this.richPresenceSentLines = this.richPresenceSentLines.filter(line => !failedTimes.has(line.time));
                this.lastRichPresenceStandaloneLineText = "";
            }
            // Retry the current line, not a backlog, without a tight failure loop.
            this.retryUntil = Math.max(this.retryUntil, Date.now() + 1000);
        });
    }
    updateCommunityOutput(statusText, richText, emoji, route, richPayload) {
        var _a, _b;
        let displayText = "";
        let displayEmoji = emoji;
        const privacy = this.getPrivacyDecision();
        if (privacy.active) {
            displayText = privacy.statusText || Settings_1.Settings.privacy.privateStatusText || "Listening privately";
            displayEmoji = privacy.emoji;
        }
        else if (Settings_1.Settings.communityProfiles.mirrorOutputSettings !== false) {
            if (route === "richPresence") {
                displayText = this.getCommunityRichPresenceText(richPayload, richText);
            }
            else {
                displayText = statusText || this.getCommunityRichPresenceText(richPayload, richText);
            }
        }
        else {
            const currentLine = String(((_a = this.playbackState.currentLine) === null || _a === void 0 ? void 0 : _a.text) || "").trim();
            displayText = currentLine
                ? (0, TextStyle_1.applyFontStyle)(this.smartTruncate(currentLine), this.resolveFontStyle(this.getCurrentLineIndex()))
                : (statusText || richText || "");
        }
        displayText = String(displayText || "").trim();
        if (!displayText)
            return;
        const outputType = route === "richPresence"
            ? "richPresence"
            : (route === "both" ? "both" : "status");
        const resolvedEmoji = this.resolveStatusEmoji(displayEmoji);
        const changed = displayText !== this.lastCommunityText
            || resolvedEmoji !== this.lastCommunityEmoji
            || outputType !== this.lastCommunityOutputType;
        this.lastCommunityText = displayText;
        this.lastCommunityEmoji = resolvedEmoji;
        this.lastCommunityOutputType = outputType;
        if (changed)
            (_b = this.communityOutputListener) === null || _b === void 0 ? void 0 : _b.call(this);
    }
    getCommunityRichPresenceText(payload, fallback) {
        const wheel = payload === null || payload === void 0 ? void 0 : payload.richPresenceWheel;
        if (!wheel)
            return fallback || "";
        const current = this.formatRichPresenceCurrentLine(wheel.current);
        const outerSource = wheel.next || wheel.previous;
        const outer = outerSource ? this.formatRichPresenceOuterLine(outerSource) : "";
        return [current, outer].filter(Boolean).join("\n");
    }
    getOutputMode() {
        const videoMode = Settings_1.Settings.statusOutput.youtubeVideoMode;
        if ((this.playbackState.contentType || "").toLowerCase() === "youtube"
            && ["status", "richPresence", "both", "alternate"].includes(videoMode))
            return videoMode;
        return Settings_1.Settings.statusOutput.mode || "status";
    }
    resolveDeliveryRoute() {
        const mode = this.getOutputMode();
        if (mode === "richPresence" || mode === "both")
            return mode;
        if (mode !== "alternate")
            return "status";
        const statusCount = Math.max(1, Number(Settings_1.Settings.statusOutput.statusSongCount) || 1);
        const richCount = Math.max(1, Number(Settings_1.Settings.statusOutput.richPresenceSongCount) || 1);
        const position = this.outputSongIndex % (statusCount + richCount);
        const startsWithRich = Settings_1.Settings.statusOutput.alternateStartsWith === "richPresence";
        if (startsWithRich)
            return position < richCount ? "richPresence" : "status";
        return position < statusCount ? "status" : "richPresence";
    }
    observeOutputSong(now = Date.now()) {
        const songKey = this.playbackState.songId
            || StatusChanger.songOffsetKey(this.playbackState.songName, this.playbackState.songAuthor);
        if (this.getOutputMode() !== "alternate") {
            // Preserve completed rotation progress when the panel briefly sends another
            // output mode or the user checks a different mode and switches back. Reset only
            // the in-progress listen so time spent outside alternate mode is never counted.
            this.outputSongKey = songKey;
            this.outputSongElapsedMs = 0;
            this.outputSongLastObservedAt = now;
            this.outputSongQualified = false;
            return;
        }
        if (!songKey) {
            this.outputSongLastObservedAt = now;
            return;
        }
        if (songKey !== this.outputSongKey) {
            if (this.outputSongKey) {
                if (this.outputSongQualified) {
                    this.outputSongIndex++;
                    Debug_1.Debug.write(`[RichPresence] Counted completed listen (${this.outputSongIndex}); advancing the output rotation.`);
                }
                else {
                    Debug_1.Debug.write(`[RichPresence] Skipped short listen (${Math.floor(this.outputSongElapsedMs / 1000)}s); keeping the current output slot.`);
                }
            }
            this.outputSongKey = songKey;
            this.outputSongElapsedMs = 0;
            this.outputSongLastObservedAt = now;
            this.outputSongQualified = false;
            return;
        }
        const elapsedSinceLastObservation = Math.max(0, Math.min(5000, now - this.outputSongLastObservedAt));
        this.outputSongLastObservedAt = now;
        if (this.outputSongQualified || !this.playbackState.isPlaying || Settings_1.Settings.pauseStatus.enabled)
            return;
        this.outputSongElapsedMs += elapsedSinceLastObservation;
        if (this.outputSongElapsedMs >= 60000) {
            this.outputSongQualified = true;
            Debug_1.Debug.write("[RichPresence] Current song reached one minute and will count when the next song begins.");
        }
    }
    observeFontCycleSong() {
        const cycle = Settings_1.Settings.view.advanced.fontCycle;
        if (!(cycle === null || cycle === void 0 ? void 0 : cycle.enabled)) {
            this.fontCycleSongKey = "";
            this.fontCycleSongIndex = 0;
            this.fontCycleRandomScope = "";
            this.fontCycleRandomSignature = "";
            this.fontCycleRandomSequence = [];
            return;
        }
        const songKey = this.playbackState.songId
            || StatusChanger.songOffsetKey(this.playbackState.songName, this.playbackState.songAuthor);
        if (!songKey || songKey === this.fontCycleSongKey)
            return;
        if (this.fontCycleSongKey)
            this.fontCycleSongIndex++;
        this.fontCycleSongKey = songKey;
    }
    resolveFontStyle(lineIndex = 0) {
        const advanced = Settings_1.Settings.view.advanced;
        const cycle = advanced.fontCycle;
        const mergeConstrained = this.hasActiveMergedOutput();
        const compatible = (style) => (0, TextStyle_1.isFontStyle)(style)
            && (!mergeConstrained || (0, TextStyle_1.isMergeSafeFontStyle)(style));
        const fallback = compatible(advanced.fontStyle) ? advanced.fontStyle : "none";
        if (!(cycle === null || cycle === void 0 ? void 0 : cycle.enabled))
            return fallback;
        const enabled = Array.isArray(cycle.order)
            ? cycle.order.filter((style) => { var _a; return ((_a = cycle.enabledStyles) === null || _a === void 0 ? void 0 : _a.includes(style)) && compatible(style); })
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
            const candidates = enabled.length > 1
                ? enabled.filter((style) => style !== previous)
                : enabled;
            const selected = candidates[Math.floor(Math.random() * candidates.length)];
            this.fontCycleRandomSequence.push(selected);
        }
        return this.fontCycleRandomSequence[cycleIndex];
    }
    getCurrentFontStyle() {
        return this.resolveFontStyle(this.getCurrentLineIndex());
    }
    getCurrentLineIndex() {
        var _a, _b;
        const lines = ((_a = this.playbackState.lyrics) === null || _a === void 0 ? void 0 : _a.lines) || [];
        const currentTime = (_b = this.playbackState.currentLine) === null || _b === void 0 ? void 0 : _b.time;
        const index = lines.findIndex((line) => line.time === currentTime);
        return Math.max(0, index);
    }
    handleDeliveryRouteTransition(route) {
        var _a;
        if (route === this.lastDeliveryRoute)
            return;
        this.sentLines = [];
        this.statusSentLines = [];
        this.richPresenceSentLines = [];
        this.lastStandaloneLineText = "";
        this.lastRichPresenceStandaloneLineText = "";
        this.lastNoLyricsKey = "";
        if (this.getOutputMode() === "alternate") {
            Debug_1.Debug.write(`[RichPresence] Alternating output is now using ${route === "richPresence" ? "Rich Presence" : "custom status"}.`);
        }
        if (route === "status") {
            (_a = this.richPresenceClient) === null || _a === void 0 ? void 0 : _a.clear(Settings_1.Settings.statusOutput.richPresenceApplicationId);
        }
        else if (route === "richPresence" && ["status", "both"].includes(this.lastDeliveryRoute) && this.canSend()) {
            void this.clearStatusRequest(Settings_1.Settings.credentials.token);
        }
        this.lastDeliveryRoute = route;
    }
    getRichPresenceText(text, emoji) {
        const parsedEmoji = this.parseEmoji(this.resolveStatusEmoji(emoji));
        const prefix = parsedEmoji.id ? "" : parsedEmoji.name.trim();
        return [prefix, text].filter(Boolean).join(" ");
    }
    formatRichPresenceCurrentLine(text) {
        return (0, TextStyle_1.applyFontStyle)(this.smartTruncate(String(text || ""), 38), "bold");
    }
    formatRichPresenceOuterLine(text, maxLength = 72) {
        const normalized = this.smartTruncate(String(text || ""), maxLength).toLowerCase();
        if (!normalized)
            return "\u200B";
        return [...normalized].map((character) => RICH_PRESENCE_SMALL_CAPS[character] || character).join("");
    }
    formatRichPresenceLyricPair(wheel, emoji) {
        const currentLine = this.getRichPresenceText(this.formatRichPresenceCurrentLine(wheel.current), emoji);
        if (wheel.next) {
            return {
                details: currentLine,
                state: this.formatRichPresenceOuterLine(wheel.next)
            };
        }
        return {
            details: this.formatRichPresenceOuterLine(wheel.previous),
            state: currentLine
        };
    }
    getRichPresenceMediaLink() {
        if (this.getPrivacyDecision().active)
            return undefined;
        const id = String(this.playbackState.songId || "").trim();
        const type = String(this.playbackState.contentType || "").toLowerCase();
        if (["youtube", "youtubemusic"].includes(type)) {
            if (!/^[A-Za-z0-9_-]{11}$/.test(id))
                return undefined;
            return {
                label: type === "youtube" ? "Watch video" : "Open song",
                url: `https://${type === "youtube" ? "www" : "music"}.youtube.com/watch?v=${id}`
            };
        }
        const spotifyId = id.replace(/^spotify:(track|episode):/, "");
        if (!/^[A-Za-z0-9]{22}$/.test(spotifyId))
            return undefined;
        const kind = type === "episode" || id.startsWith("spotify:episode:") ? "episode" : "track";
        return { label: kind === "episode" ? "Open episode" : "Open song", url: `https://open.spotify.com/${kind}/${spotifyId}` };
    }
    getRichPresenceAssets() {
        var _a;
        if (!Settings_1.Settings.statusOutput.richPresenceAlbumArt)
            return undefined;
        const imageUrl = String(this.playbackState.albumArtUrl || "").trim();
        if (!/^https?:\/\//i.test(imageUrl))
            return undefined;
        return {
            large_image: imageUrl,
            large_url: (_a = this.getRichPresenceMediaLink()) === null || _a === void 0 ? void 0 : _a.url,
            large_text: [this.playbackState.songName, this.playbackState.songAuthor].filter(Boolean).join(" - ")
                || this.playbackState.albumName
                || undefined
        };
    }
    getRichPresenceTimestamps() {
        const state = this.playbackState;
        if (!state.songDuration)
            return undefined;
        const rate = Math.max(0.25, state.playbackRate || 1);
        const start = Date.now() - Math.max(0, state.songProgress) / rate;
        const end = start + Math.max(0, state.songDuration) / rate;
        return { start: Math.round(start), end: Math.round(end) };
    }
    resolveEmoji() {
        const rotation = Settings_1.Settings.view.advanced.emojiRotation;
        if (!rotation || !rotation.enabled)
            return Settings_1.Settings.view.advanced.customEmoji;
        const pool = EmojiCache_1.EmojiCache.getPool(rotation);
        if (!pool.length)
            return Settings_1.Settings.view.advanced.customEmoji;
        const order = rotation.order || "sequential";
        if (order === "random") {
            return pool[Math.floor(Math.random() * pool.length)];
        }
        if (order === "shuffled") {
            const signature = pool.join("|");
            if (signature !== this.emojiShuffledSignature || this.emojiRotationIndex >= this.emojiShuffledPool.length) {
                this.emojiShuffledPool = this.shuffle([...pool]);
                this.emojiShuffledSignature = signature;
                this.emojiRotationIndex = 0;
            }
            const emoji = this.emojiShuffledPool[this.emojiRotationIndex];
            this.emojiRotationIndex++;
            return emoji;
        }
        // sequential
        const emoji = pool[this.emojiRotationIndex % pool.length];
        this.emojiRotationIndex++;
        return emoji;
    }
    resolveStatusEmoji(defaultEmoji) {
        if (!Settings_1.Settings.statusEmojis.enabled)
            return defaultEmoji;
        const state = this.playbackState;
        if (!state.isPlaying)
            return Settings_1.Settings.statusEmojis.paused || Settings_1.Settings.statusEmojis.fallback || defaultEmoji;
        if (!state.hasLyrics)
            return Settings_1.Settings.statusEmojis.noLyrics || Settings_1.Settings.statusEmojis.fallback || defaultEmoji;
        return Settings_1.Settings.statusEmojis.playing || Settings_1.Settings.statusEmojis.fallback || defaultEmoji;
    }
    handleNoLyrics() {
        var _a, _b;
        const state = this.playbackState;
        const mode = Settings_1.Settings.noLyricsBehavior.mode || "none";
        (_a = this.gatewayStatusClient) === null || _a === void 0 ? void 0 : _a.stopStatusFlash(true);
        if (mode === "none")
            return;
        if (!state.songName)
            return;
        const key = `${StatusChanger.songOffsetKey(state.songName, state.songAuthor)}::${mode}::${Settings_1.Settings.noLyricsBehavior.customStatus || ""}`;
        if (this.lastNoLyricsKey === key)
            return;
        if (mode === "clear") {
            void this.clearStatusRequest(Settings_1.Settings.credentials.token);
            (_b = this.richPresenceClient) === null || _b === void 0 ? void 0 : _b.clear(Settings_1.Settings.statusOutput.richPresenceApplicationId);
            this.lastNoLyricsKey = key;
            return;
        }
        const text = this.getNoLyricsStatusText(mode);
        if (!text)
            return;
        const route = this.resolveDeliveryRoute();
        const formattedText = (0, TextStyle_1.applyFontStyle)(this.smartTruncate(text), this.resolveFontStyle(0));
        this.deliverOutput(route === "status" || route === "both" ? formattedText : null, route === "richPresence" || route === "both" ? formattedText : null, this.resolveStatusEmoji(Settings_1.Settings.statusEmojis.noLyrics || Settings_1.Settings.statusEmojis.fallback || "🔍"), route);
        this.lastNoLyricsKey = key;
    }
    getNoLyricsStatusText(mode) {
        const state = this.playbackState;
        const songName = state.songName || "";
        const songAuthor = state.songAuthor || "";
        if (mode === "song")
            return songName;
        if (mode === "artistSong")
            return [songAuthor, songName].filter(Boolean).join(" - ");
        if (mode === "custom")
            return this.parseNoLyricsTemplate(Settings_1.Settings.noLyricsBehavior.customStatus || "");
        return "";
    }
    parseNoLyricsTemplate(template) {
        const songName = this.playbackState.songName || "";
        const songAuthor = this.playbackState.songAuthor || "";
        const albumName = this.playbackState.albumName || "";
        return (template || "")
            .replace(/\{song_name\}/g, songName)
            .replace(/\{song_author\}/g, songAuthor)
            .replace(/\{artist\}/g, songAuthor)
            .replace(/\{album\}/g, albumName)
            .replace(/\{lyrics\}/g, "");
    }
    getSongOffset() {
        if (!Settings_1.Settings.songOffsets.enabled || !Array.isArray(Settings_1.Settings.songOffsets.entries))
            return 0;
        const key = StatusChanger.songOffsetKey(this.playbackState.songName, this.playbackState.songAuthor);
        const entry = Settings_1.Settings.songOffsets.entries.find((candidate) => candidate.key === key);
        return entry ? Number(entry.offsetMs) || 0 : 0;
    }
    getCurrentSongRule() {
        if (!Settings_1.Settings.songRules.enabled || !Array.isArray(Settings_1.Settings.songRules.entries))
            return null;
        const key = StatusChanger.songOffsetKey(this.playbackState.songName, this.playbackState.songAuthor);
        const entry = Settings_1.Settings.songRules.entries.find((candidate) => candidate.key === key);
        return entry || null;
    }
    getPrivacyDecision() {
        const songRule = this.getCurrentSongRule();
        if ((songRule === null || songRule === void 0 ? void 0 : songRule.action) === "skip") {
            return {
                active: true,
                skip: true,
                reason: "per-song rule",
                statusText: "",
                emoji: Settings_1.Settings.privacy.privateEmoji || "🔒"
            };
        }
        if ((songRule === null || songRule === void 0 ? void 0 : songRule.action) === "private") {
            return {
                active: true,
                skip: false,
                reason: "per-song rule",
                statusText: Settings_1.Settings.privacy.privateStatusText || "Listening privately",
                emoji: songRule.customEmoji || Settings_1.Settings.privacy.privateEmoji || "🔒"
            };
        }
        if (!Settings_1.Settings.privacy.enabled) {
            return {
                active: false,
                skip: false,
                reason: "",
                statusText: "",
                emoji: Settings_1.Settings.privacy.privateEmoji || "🔒"
            };
        }
        const reason = this.getPrivacyReason();
        if (!reason) {
            return {
                active: false,
                skip: false,
                reason: "",
                statusText: "",
                emoji: Settings_1.Settings.privacy.privateEmoji || "🔒"
            };
        }
        return {
            active: true,
            skip: Settings_1.Settings.privacy.mode === "skip",
            reason,
            statusText: Settings_1.Settings.privacy.privateStatusText || "Listening privately",
            emoji: Settings_1.Settings.privacy.privateEmoji || "🔒"
        };
    }
    getPrivacyReason() {
        const state = this.playbackState;
        const blockedArtists = this.splitPrivacyList(Settings_1.Settings.privacy.blockedArtists);
        const blockedWords = this.splitPrivacyList(Settings_1.Settings.privacy.blockedWords);
        const haystack = `${state.songName} ${state.songAuthor} ${state.albumName}`.toLowerCase();
        if (Settings_1.Settings.privacy.hideExplicit && state.explicit)
            return "explicit track";
        if (Settings_1.Settings.privacy.hidePodcasts && ["episode", "show", "podcast"].includes((state.contentType || "").toLowerCase()))
            return "podcast/episode";
        if (blockedArtists.some((artist) => (state.songAuthor || "").toLowerCase().includes(artist)))
            return "blocked artist";
        if (blockedWords.some((word) => haystack.includes(word)))
            return "blocked word";
        return "";
    }
    splitPrivacyList(value) {
        return String(value || "")
            .split(/[,\n]/g)
            .map((item) => item.trim().toLowerCase())
            .filter(Boolean);
    }
    getEffectiveOffset() {
        var _a;
        const manualOffset = (this.playbackState.contentType || "").toLowerCase() === "youtube"
            ? Number((_a = Settings_1.Settings.youtube) === null || _a === void 0 ? void 0 : _a.sendTimeOffset) || 0
            : Number(Settings_1.Settings.timings.sendTimeOffset) || 0;
        const autoOffset = Settings_1.Settings.timings.enableAutooffset && this.autooffset.limit > 0
            ? this.autooffset.getAverageValue() + 100
            : 0;
        return manualOffset + autoOffset + this.getSongOffset();
    }
    static songOffsetKey(songName, artist) {
        return `${songName || ""}::${artist || ""}`.trim().toLowerCase();
    }
    shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
    buildRichPresencePayload(lines, startIndex) {
        var _a, _b, _c;
        const current = lines[startIndex];
        if (!current || !current.text)
            return null;
        if (this.richPresenceSentLines.some((sentLine) => sentLine.time === current.time))
            return null;
        if (["pair", "wheel"].includes(Settings_1.Settings.statusOutput.richPresenceDisplayMode)) {
            const upcoming = lines[startIndex + 1];
            const payloadLines = [current];
            const includeUpcoming = !!(upcoming === null || upcoming === void 0 ? void 0 : upcoming.text)
                && !this.richPresenceSentLines.some((sentLine) => sentLine.time === upcoming.time);
            if (includeUpcoming)
                payloadLines.push(upcoming);
            return {
                text: (0, TextStyle_1.applyFontStyle)(this.smartTruncate(current.text.trim()), this.resolveFontStyle(startIndex)),
                lines: payloadLines,
                richPresenceWheel: {
                    previous: ((_b = (_a = lines[startIndex - 1]) === null || _a === void 0 ? void 0 : _a.text) === null || _b === void 0 ? void 0 : _b.trim()) || "",
                    current: current.text.trim(),
                    next: includeUpcoming ? ((_c = upcoming === null || upcoming === void 0 ? void 0 : upcoming.text) === null || _c === void 0 ? void 0 : _c.trim()) || "" : ""
                }
            };
        }
        const mergeCount = Settings_1.Settings.statusOutput.richPresenceMerge
            ? Math.max(1, Number(Settings_1.Settings.statusOutput.richPresenceMergeLineCount) || 1)
            : 1;
        const payloadLines = [];
        for (let offset = 0; offset < mergeCount; offset++) {
            const mergedLine = lines[startIndex + offset];
            if (!mergedLine || !mergedLine.text)
                continue;
            if (this.richPresenceSentLines.some((sentLine) => sentLine.time === mergedLine.time))
                continue;
            payloadLines.push(mergedLine);
        }
        if (!payloadLines.length)
            return null;
        return this.fitMergedPayload(payloadLines, startIndex);
    }
    buildStatusPayload(lines, startIndex) {
        const current = lines[startIndex];
        if (!current || !current.text)
            return null;
        if (this.statusSentLines.some((sentLine) => sentLine.time === current.time))
            return null;
        const rateLimitSettings = Settings_1.Settings.timings.rateLimit;
        const smartMergeEnabled = !!(rateLimitSettings.smartMerge && rateLimitSettings.smartMerge.enabled);
        let payloadLines;
        if (smartMergeEnabled) {
            payloadLines = this.buildSmartMergeLines(lines, startIndex);
            const totalWords = payloadLines.reduce((sum, l) => sum + StatusChanger.countWords(l.text), 0);
            Debug_1.Debug.write(`SMART MERGE: ${payloadLines.length} line(s), ${totalWords} word(s), settings: max=${Settings_1.Settings.timings.rateLimit.smartMerge.maxCombinedWords} solo=${Settings_1.Settings.timings.rateLimit.smartMerge.soloWordThreshold}`);
        }
        else {
            const mergeEnabled = rateLimitSettings.enabled && rateLimitSettings.mergeLines;
            const mergeCount = Math.max(1, rateLimitSettings.mergeLineCount || 1);
            payloadLines = [];
            for (let offset = 0; offset < (mergeEnabled ? mergeCount : 1); offset++) {
                const mergedLine = lines[startIndex + offset];
                if (!mergedLine || !mergedLine.text)
                    continue;
                if (this.statusSentLines.some((sentLine) => sentLine.time === mergedLine.time))
                    continue;
                payloadLines.push(mergedLine);
            }
        }
        if (!payloadLines.length)
            return null;
        return this.fitMergedPayload(payloadLines, startIndex);
    }
    fitMergedPayload(lines, startIndex, output = "status", emoji = "") {
        var _a, _b;
        const selected = [...lines];
        const font = this.resolveFontStyle(startIndex);
        const privacy = this.getPrivacyDecision();
        const template = ((_b = (_a = this.getCurrentSongRule()) === null || _a === void 0 ? void 0 : _a.customTemplate) === null || _b === void 0 ? void 0 : _b.trim()) || "";
        let text = "";
        while (selected.length) {
            text = (0, TextStyle_1.applyFontStyle)(selected.map(line => line.text.trim()).filter(Boolean).join(" / "), font);
            let formatted = this.formatOutputText({ text, lines: selected }, privacy, template, Number.MAX_SAFE_INTEGER);
            if (output === "richPresence")
                formatted = this.getRichPresenceText(formatted, emoji);
            if (formatted.length <= 128 || selected.length === 1)
                break;
            selected.pop();
        }
        // Future lines that did not fit remain eligible at their own timestamps.
        return { text, lines: selected };
    }
    static countWords(text) {
        return text.trim().split(/\s+/).filter(Boolean).length;
    }
    /**
     * Builds a merge group starting at `startIndex`:
     * - A line with more words than `soloWordThreshold` is never merged with others - it's
     *   sent on its own.
     * - Otherwise, consecutive lines keep getting added to the group as long as the running
     *   total stays within `maxCombinedWords`.
     */
    buildSmartMergeLines(lines, startIndex) {
        const smart = Settings_1.Settings.timings.rateLimit.smartMerge;
        const maxCombinedWords = Math.max(1, smart.maxCombinedWords || 20);
        const soloWordThreshold = Math.max(1, smart.soloWordThreshold || 10);
        const maxChars = 128; // Discord's custom status character limit
        const separator = " / ";
        const payloadLines = [];
        let totalWords = 0;
        let totalChars = 0;
        for (let offset = 0;; offset++) {
            const line = lines[startIndex + offset];
            if (!line || !line.text)
                break;
            if (this.statusSentLines.some((sentLine) => sentLine.time === line.time)) {
                if (payloadLines.length)
                    break;
                continue;
            }
            const trimmed = line.text.trim();
            const words = StatusChanger.countWords(trimmed);
            if (words > soloWordThreshold) {
                if (payloadLines.length === 0)
                    payloadLines.push(line);
                break;
            }
            const projectedChars = totalChars + trimmed.length + (payloadLines.length > 0 ? separator.length : 0);
            if (payloadLines.length > 0 && (totalWords + words > maxCombinedWords || projectedChars > maxChars))
                break;
            payloadLines.push(line);
            totalWords += words;
            totalChars = projectedChars;
        }
        return payloadLines;
    }
    canSend() {
        if ((0, DiscordAuth_1.discordRejected)(Settings_1.Settings.credentials.token))
            return false;
        if (this.statusRequestPending)
            return false;
        const now = Date.now();
        const rateLimitSettings = Settings_1.Settings.timings.rateLimit;
        // Gateway mode has its own latest-wins queue and presence-rate accounting.
        // Let every new lyric reach that queue instead of applying REST backoff here.
        if (Settings_1.Settings.gateway.enabled && this.gatewayStatusClient) {
            const gatewayState = this.gatewayStatusClient.getDebugState();
            if (gatewayState.connected || !this.restTransportActive)
                return true;
        }
        if (!rateLimitSettings.enabled)
            return true;
        if (this.retryUntil > now)
            return false;
        const minSendInterval = Math.max(0, rateLimitSettings.minSendInterval || 0);
        if (minSendInterval && now - this.lastSentAt < minSendInterval)
            return false;
        return true;
    }
    songChanged() {
        var _a;
        this.sentLines = [];
        this.statusSentLines = [];
        this.richPresenceSentLines = [];
        this.lastStatusText = "";
        this.lastStatusEmoji = "";
        this.lastCommunityText = "";
        this.lastCommunityEmoji = "";
        this.lastCommunityOutputType = "status";
        this.lastNoLyricsKey = "";
        this.lastStandaloneLineText = "";
        this.lastRichPresenceStandaloneLineText = "";
        (_a = this.communityOutputListener) === null || _a === void 0 ? void 0 : _a.call(this);
    }
    formatSeconds(s) {
        return (s - (s %= 60)) / 60 + (9 < s ? ':' : ':0') + s;
    }
    getStatusString(textOrLine, time, maxLength = 128) {
        const lineText = typeof textOrLine === "string" ? textOrLine : (textOrLine === null || textOrLine === void 0 ? void 0 : textOrLine.text) || "";
        const lineTime = typeof textOrLine === "string" ? (time || 0) : (textOrLine === null || textOrLine === void 0 ? void 0 : textOrLine.time) || 0;
        const status = `${Settings_1.Settings.view.timestamp ? `[${this.formatSeconds(+(lineTime / 1000).toFixed(0))}] ` : ""}${Settings_1.Settings.view.label ? "Song lyrics - " : ""}${lineText.replace(/♪/g, "🎶")}`;
        return this.smartTruncate(status, maxLength);
    }
    smartTruncate(text, maxLength = 128) {
        const normalized = (text || "").replace(/\s+/g, " ").trim();
        const characters = [...normalized];
        if (characters.length <= maxLength)
            return normalized;
        const hardSlice = characters.slice(0, Math.max(1, maxLength - 1)).join("").trim();
        const lastSpace = hardSlice.lastIndexOf(" ");
        const safeSlice = lastSpace > 24 ? hardSlice.slice(0, lastSpace).trim() : hardSlice;
        return `${safeSlice}…`;
    }
    parseStatusString(status, lyricsOverride, maxLength = 128) {
        const currentLine = this.playbackState.currentLine;
        const lineText = lyricsOverride || (currentLine === null || currentLine === void 0 ? void 0 : currentLine.text) || "";
        const lineTime = (currentLine === null || currentLine === void 0 ? void 0 : currentLine.time) || 0;
        const songName = this.playbackState.songName || "";
        const songAuthor = this.playbackState.songAuthor || "";
        status = (status || "")
            .replace("{lyrics}", lineText)
            .replace("{lyrics_upper}", lineText.toUpperCase())
            .replace("{lyrics_lower}", lineText.toLowerCase())
            .replace("{lyrics_letters_only}", lineText.replace(/['",\.]/gi, ""))
            .replace("{lyrics_upper_letters_only}", lineText.toUpperCase().replace(/['",\.]/gi, ""))
            .replace("{lyrics_lower_letters_only}", lineText.toLowerCase().replace(/['",\.]/gi, ""))
            .replace(/♪/g, "🎶")
            .replace("{timestamp}", this.formatSeconds(+(lineTime / 1000).toFixed()))
            .replace("{song_name}", songName)
            .replace("{song_name_upper}", songName.toUpperCase())
            .replace("{song_name_lower}", songName.toLowerCase())
            .replace("{song_name_cropped}", songName.replace(/( ?- ?.+)|(\(.+\))/gi, ""))
            .replace("{song_name_upper_cropped}", songName.toUpperCase().replace(/( ?- ?.+)|(\(.+\))/gi, ""))
            .replace("{song_name_lower_cropped}", songName.toLowerCase().replace(/( ?- ?.+)|(\(.+\))/gi, ""))
            .replace("{song_author}", songAuthor)
            .replace("{song_author_upper}", songAuthor.toUpperCase())
            .replace("{song_author_lower}", songAuthor.toLowerCase());
        return this.smartTruncate(status, maxLength);
    }
    getDebugState() {
        const now = Date.now();
        const privacy = this.getPrivacyDecision();
        const outputRoute = this.resolveDeliveryRoute();
        const statusCount = Math.max(1, Number(Settings_1.Settings.statusOutput.statusSongCount) || 1);
        const richCount = Math.max(1, Number(Settings_1.Settings.statusOutput.richPresenceSongCount) || 1);
        const cyclePosition = this.outputSongIndex % (statusCount + richCount);
        const startsWithRich = Settings_1.Settings.statusOutput.alternateStartsWith === "richPresence";
        const outputBlockSize = outputRoute === "richPresence" ? richCount : statusCount;
        const outputBlockPosition = startsWithRich
            ? (outputRoute === "richPresence" ? cyclePosition + 1 : cyclePosition - richCount + 1)
            : (outputRoute === "status" ? cyclePosition + 1 : cyclePosition - statusCount + 1);
        return {
            minSendInterval: Settings_1.Settings.timings.rateLimit.minSendInterval,
            autoBackoff: Settings_1.Settings.timings.rateLimit.autoBackoff,
            mergeLines: Settings_1.Settings.timings.rateLimit.mergeLines,
            mergeLineCount: Settings_1.Settings.timings.rateLimit.mergeLineCount,
            restTransportActive: this.restTransportActive,
            effectiveOffset: this.getEffectiveOffset(),
            songOffset: this.getSongOffset(),
            paused: Settings_1.Settings.pauseStatus.enabled,
            privacy: privacy.active,
            privacyReason: privacy.reason || "None",
            nextSendInMs: Math.max(0, (this.lastSentAt + Settings_1.Settings.timings.rateLimit.minSendInterval) - now),
            retryInMs: Math.max(0, this.retryUntil - now),
            recentRateLimits: this.recentRateLimits.length,
            successCount: this.successCount,
            failCount: this.failCount,
            outputSongIndex: this.outputSongIndex,
            outputMode: this.getOutputMode(),
            outputRoute,
            outputBlockPosition: Math.max(1, outputBlockPosition),
            outputBlockSize,
            outputSongListenSeconds: Math.floor(this.outputSongElapsedMs / 1000),
            outputSongQualified: this.outputSongQualified,
            lastStatusText: this.lastStatusText || "None",
            lastStatusEmoji: this.lastStatusEmoji || "None"
        };
    }
}
exports.StatusChanger = StatusChanger;

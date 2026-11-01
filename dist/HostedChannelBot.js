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
exports.HostedChannelBot = void 0;
const Settings_1 = require("./Settings");
const Debug_1 = require("./Debug");
const UnifiedLyricsCache_1 = require("./UnifiedLyricsCache");
class HostedChannelBot {
    static enroll() {
        return __awaiter(this, arguments, void 0, function* (community = null) {
            const endpoint = this.endpoint("/api/dihlyrics/hosted-bot/enroll");
            if (!endpoint.ok)
                return endpoint.response;
            const channelBot = Settings_1.Settings.channelBot;
            const credentials = Settings_1.Settings.credentials;
            const spotifyClientId = String(channelBot.spotifyClientId || credentials.clientID || "").trim();
            const spotifyClientSecret = String(channelBot.spotifyClientSecret || credentials.clientSecret || "").trim();
            const spotifyRefreshToken = String(channelBot.spotifyRefreshToken || credentials.refreshToken || "").trim();
            if (!channelBot.botToken || !channelBot.channelId) {
                return { ok: false, status: "Enter and save the Discord bot token and channel ID first." };
            }
            if (!spotifyClientId || !spotifyClientSecret || !spotifyRefreshToken) {
                return { ok: false, status: "Hosted mode requires a Spotify client ID, client secret, and refresh token." };
            }
            const result = yield this.request(endpoint.url, "POST", {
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
                    fontStyle: Settings_1.Settings.view.advanced.fontStyle,
                    fontCycle: Settings_1.Settings.view.advanced.fontCycle,
                    community,
                    presets: this.collectSafePresets()
                }
            });
            if (result.ok && result.hostedId) {
                channelBot.hostedId = result.hostedId;
                if (result.managementToken)
                    channelBot.hostedManagementToken = result.managementToken;
                if (result.bridgeToken)
                    channelBot.hostedBridgeToken = result.bridgeToken;
                channelBot.hostedEnabled = true;
                Settings_1.Settings.save();
                const synced = yield this.syncLyricsCache();
                if (synced)
                    result.status += ` Synced ${synced} cached songs.`;
            }
            return result;
        });
    }
    static collectSafePresets() {
        return {
            view: Settings_1.Settings.view,
            timings: Settings_1.Settings.timings,
            statusOutput: Settings_1.Settings.statusOutput,
            noLyricsBehavior: Settings_1.Settings.noLyricsBehavior,
            sources: Settings_1.Settings.sources,
            songOffsets: Settings_1.Settings.songOffsets,
            profiles: Settings_1.Settings.profiles
        };
    }
    static collectLyricsCache() {
        const cache = new UnifiedLyricsCache_1.UnifiedLyricsCache();
        try {
            return cache.export(50000);
        }
        catch (_a) {
            return [];
        }
        finally {
            cache.close();
        }
    }
    static syncLyricsCache() {
        return __awaiter(this, void 0, void 0, function* () {
            const entries = this.collectLyricsCache();
            const endpoint = this.endpoint("/api/dihlyrics/hosted-bot/cache");
            if (!endpoint.ok)
                return 0;
            let synced = 0;
            for (let index = 0; index < entries.length; index += 100) {
                const result = yield this.request(endpoint.url, "POST", {
                    hostedId: Settings_1.Settings.channelBot.hostedId,
                    lyricsCache: entries.slice(index, index + 100)
                });
                if (!result.ok)
                    break;
                synced += Math.min(100, entries.length - index);
            }
            return synced;
        });
    }
    static status() {
        return __awaiter(this, void 0, void 0, function* () {
            const channelBot = Settings_1.Settings.channelBot;
            if (!channelBot.hostedId || !channelBot.hostedManagementToken) {
                return { ok: false, status: "This installation has no hosted enrollment yet." };
            }
            const endpoint = this.endpoint(`/api/dihlyrics/hosted-bot/status?hostedId=${encodeURIComponent(channelBot.hostedId)}`);
            if (!endpoint.ok)
                return endpoint.response;
            const result = yield this.request(endpoint.url, "GET");
            if (result.ok && typeof result.enabled === "boolean") {
                channelBot.hostedEnabled = result.enabled;
                Settings_1.Settings.save();
            }
            return result;
        });
    }
    static stop() {
        return __awaiter(this, void 0, void 0, function* () {
            const channelBot = Settings_1.Settings.channelBot;
            if (!channelBot.hostedId || !channelBot.hostedManagementToken) {
                return { ok: false, status: "This installation has no hosted enrollment yet." };
            }
            const endpoint = this.endpoint("/api/dihlyrics/hosted-bot/stop");
            if (!endpoint.ok)
                return endpoint.response;
            const result = yield this.request(endpoint.url, "POST", { hostedId: channelBot.hostedId });
            if (result.ok) {
                channelBot.hostedEnabled = false;
                Settings_1.Settings.save();
            }
            return result;
        });
    }
    static remove() {
        return __awaiter(this, void 0, void 0, function* () {
            const channelBot = Settings_1.Settings.channelBot;
            if (!channelBot.hostedId || !channelBot.hostedManagementToken) {
                return { ok: false, status: "This installation has no hosted enrollment yet." };
            }
            const endpoint = this.endpoint("/api/dihlyrics/hosted-bot");
            if (!endpoint.ok)
                return endpoint.response;
            const result = yield this.request(endpoint.url, "DELETE", { hostedId: channelBot.hostedId });
            if (result.ok) {
                channelBot.hostedEnabled = false;
                channelBot.hostedId = "";
                channelBot.hostedManagementToken = "";
                channelBot.hostedBridgeToken = "";
                Settings_1.Settings.save();
            }
            return result;
        });
    }
    static endpoint(route) {
        const configured = String(process.env.DIHLYRICS_HOSTED_BOT_URL || this.defaultServerUrl).trim();
        try {
            const url = new URL(route, configured.endsWith("/") ? configured : `${configured}/`);
            if (url.protocol !== "https:") {
                return { ok: false, response: { ok: false, status: "Hosted mode requires an HTTPS Daki server URL." } };
            }
            return { ok: true, url: url.toString() };
        }
        catch (_a) {
            return { ok: false, response: { ok: false, status: "The hosted Daki server URL is invalid." } };
        }
    }
    static request(url, method, payload) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const managementToken = String(Settings_1.Settings.channelBot.hostedManagementToken || "").trim();
                const response = yield fetch(url, {
                    method,
                    headers: Object.assign(Object.assign({ "Accept": "application/json" }, (payload ? { "Content-Type": "application/json" } : {})), (managementToken ? { "Authorization": `Bearer ${managementToken}` } : {})),
                    body: payload ? JSON.stringify(payload) : undefined
                });
                const result = yield response.json();
                if (!response.ok && !result.status)
                    result.status = `Hosted service returned HTTP ${response.status}.`;
                return result;
            }
            catch (error) {
                Debug_1.Debug.write(`[Hosted Channel Bot] ${(error === null || error === void 0 ? void 0 : error.message) || error}`);
                return { ok: false, status: "Could not securely reach the Daki hosted bot service." };
            }
        });
    }
}
exports.HostedChannelBot = HostedChannelBot;
HostedChannelBot.defaultServerUrl = "https://api.moddest.uk";

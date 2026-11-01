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
exports.SpotifyService = void 0;
const Settings_1 = require("./Settings");
const Debug_1 = require("./Debug");
const crypto_1 = require("crypto");
class SpotifyService {
    static invalidateToken() {
        this.token = "";
        this.tokenExpiresAt = 0;
    }
    static refreshViaDiscordConnection() {
        return __awaiter(this, void 0, void 0, function* () {
            if (Date.now() < this.discordConnectionRetryAt)
                return false;
            this.discordConnectionRetryAt = Date.now() + 15000;
            const discordToken = Settings_1.Settings.normalizeDiscordToken(Settings_1.Settings.credentials.token);
            this.lastDiscordConnectionError = "";
            if (!discordToken) {
                this.lastDiscordConnectionError = "No Discord token is configured.";
                Debug_1.Debug.write(`[SpotifyService] ${this.lastDiscordConnectionError}`);
                return false;
            }
            try {
                const connectionRequest = yield fetch("https://discord.com/api/v9/users/@me/connections", {
                    headers: {
                        "Accept": "application/json",
                        "Authorization": discordToken,
                        "User-Agent": "dihlyrics"
                    }
                });
                if (!connectionRequest.ok) {
                    this.lastDiscordConnectionError = `Discord could not list connected accounts (HTTP ${connectionRequest.status}).`;
                    Debug_1.Debug.write(`[SpotifyService] ${this.lastDiscordConnectionError}`);
                    return false;
                }
                const connections = yield connectionRequest.json();
                const spotifyConnection = Array.isArray(connections)
                    ? connections.find((connection) => (connection === null || connection === void 0 ? void 0 : connection.type) === "spotify" && !connection.revoked && connection.id)
                    : null;
                if (!(spotifyConnection === null || spotifyConnection === void 0 ? void 0 : spotifyConnection.id)) {
                    this.lastDiscordConnectionError = "No active Spotify account is linked in Discord Connections.";
                    Debug_1.Debug.write(`[SpotifyService] ${this.lastDiscordConnectionError}`);
                    return false;
                }
                const tokenRequest = yield fetch(`https://discord.com/api/v9/users/@me/connections/spotify/${encodeURIComponent(spotifyConnection.id)}/access-token`, {
                    headers: {
                        "Accept": "application/json",
                        "Authorization": discordToken,
                        "User-Agent": "dihlyrics"
                    }
                });
                if (!tokenRequest.ok) {
                    this.lastDiscordConnectionError = `Discord could not refresh the connected Spotify token (HTTP ${tokenRequest.status}).`;
                    Debug_1.Debug.write(`[SpotifyService] ${this.lastDiscordConnectionError}`);
                    return false;
                }
                const responseBody = yield tokenRequest.json();
                const accessToken = typeof responseBody === "string"
                    ? responseBody
                    : (responseBody.access_token || responseBody.accessToken || "");
                if (!accessToken) {
                    this.lastDiscordConnectionError = "Discord returned an empty Spotify access token.";
                    Debug_1.Debug.write(`[SpotifyService] ${this.lastDiscordConnectionError}`);
                    return false;
                }
                this.token = accessToken;
                // Spotify access tokens normally live for one hour. Refresh a little early;
                // a 401 also invalidates and refreshes it immediately.
                this.tokenExpiresAt = Date.now() + (50 * 60 * 1000);
                this.discordConnectionRetryAt = 0;
                Debug_1.Debug.write("[SpotifyService] Refreshed Spotify access through Discord Connections.");
                return true;
            }
            catch (error) {
                this.lastDiscordConnectionError = `Discord connection request failed: ${error.message}`;
                Debug_1.Debug.write(`[SpotifyService] ${this.lastDiscordConnectionError}`);
                return false;
            }
        });
    }
    static getCookieHeader(input) {
        const cleaned = input
            .trim()
            .replace(/^cookie\s*:\s*/i, "")
            .replace(/[\r\n]/g, "");
        if (!cleaned)
            return null;
        if (/(?:^|;\s*)sp_dc=/i.test(cleaned))
            return cleaned;
        // A lone name=value pair for another cookie cannot authenticate Spotify.
        if (/^[^=;\s]+=[^;]*$/.test(cleaned))
            return null;
        return `sp_dc=${cleaned}`;
    }
    static decodeJavascriptString(value) {
        const escapes = {
            "0": "\0",
            "b": "\b",
            "f": "\f",
            "n": "\n",
            "r": "\r",
            "t": "\t",
            "v": "\v",
            "\\": "\\",
            "'": "'",
            "\"": "\""
        };
        return value
            .replace(/\\x([0-9a-f]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
            .replace(/\\u([0-9a-f]{4})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
            .replace(/\\([0bfnrtv\\'"])/g, (_, character) => escapes[character]);
    }
    static getTotpConfig() {
        return __awaiter(this, void 0, void 0, function* () {
            if (this.totpConfig && Date.now() < this.totpConfigExpiresAt)
                return this.totpConfig;
            try {
                const pageRequest = yield fetch("https://open.spotify.com/", {
                    headers: {
                        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36"
                    }
                });
                if (!pageRequest.ok)
                    throw new Error(`Spotify page returned HTTP ${pageRequest.status}`);
                const page = yield pageRequest.text();
                const scriptMatch = page.match(/<script[^>]+src=["']([^"']*mobile-web-player[^"']*\.js)["']/i);
                if (!scriptMatch)
                    throw new Error("Spotify web-player bundle was not listed");
                const scriptUrl = new URL(scriptMatch[1], "https://open.spotify.com/");
                if (!/(?:^|\.)spotify(?:cdn)?\.com$/i.test(scriptUrl.hostname)) {
                    throw new Error("Spotify returned an unexpected web-player bundle host");
                }
                const scriptRequest = yield fetch(scriptUrl);
                if (!scriptRequest.ok)
                    throw new Error(`Spotify bundle returned HTTP ${scriptRequest.status}`);
                const script = yield scriptRequest.text();
                const singleQuoted = script.match(/\[\{secret:'((?:\\.|[^'])*)',version:(\d+)/);
                const doubleQuoted = singleQuoted
                    ? null
                    : script.match(/\[\{secret:"((?:\\.|[^"])*)",version:(\d+)/);
                const configMatch = singleQuoted || doubleQuoted;
                if (!configMatch)
                    throw new Error("Spotify TOTP configuration was not found");
                this.totpConfig = {
                    secret: this.decodeJavascriptString(configMatch[1]),
                    version: Number(configMatch[2])
                };
                this.totpConfigExpiresAt = Date.now() + (6 * 60 * 60 * 1000);
                Debug_1.Debug.write(`[SpotifyService] Loaded Spotify web token configuration v${this.totpConfig.version}.`);
                return this.totpConfig;
            }
            catch (error) {
                Debug_1.Debug.write(`[SpotifyService] Could not refresh Spotify web token configuration; using bundled fallback: ${error.message}`);
                this.totpConfig = this.fallbackTotpConfig;
                this.totpConfigExpiresAt = Date.now() + (15 * 60 * 1000);
                return this.totpConfig;
            }
        });
    }
    static generateTotp(config, timestampMs) {
        const transformedSecret = Array.from(config.secret)
            .map((character, index) => character.charCodeAt(0) ^ ((index % 33) + 9))
            .join("");
        const counter = Buffer.alloc(8);
        counter.writeBigUInt64BE(BigInt(Math.floor(timestampMs / 30000)));
        const digest = (0, crypto_1.createHmac)("sha1", Buffer.from(transformedSecret, "utf8"))
            .update(counter)
            .digest();
        const offset = digest[digest.length - 1] & 0x0f;
        const value = (((digest[offset] & 0x7f) << 24)
            | ((digest[offset + 1] & 0xff) << 16)
            | ((digest[offset + 2] & 0xff) << 8)
            | (digest[offset + 3] & 0xff)) % 1000000;
        return value.toString().padStart(6, "0");
    }
    static getSpotifyServerTime() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const request = yield fetch("https://open.spotify.com/api/server-time");
                if (!request.ok)
                    return null;
                const json = yield request.json();
                const serverTimeMs = Number(json.serverTime) * 1000;
                return Number.isFinite(serverTimeMs) ? serverTimeMs : null;
            }
            catch (_a) {
                return null;
            }
        });
    }
    // Cookie-based auth is an alternative to the Client ID/Secret app flow above - it uses
    // the sp_dc session cookie from a logged-in open.spotify.com browser session instead.
    // No Spotify Developer app needed. The trade-off: it's using an internal endpoint
    // (open.spotify.com/get_access_token) that isn't a documented public API, so if Spotify
    // changes it, this breaks until it's updated - same category of risk as the Musixmatch
    // and internal lyrics-endpoint tricks already used elsewhere in this app.
    static refreshViaCookie() {
        return __awaiter(this, void 0, void 0, function* () {
            const cookie = Settings_1.Settings.credentials.spotifyCookie;
            this.lastCookieError = "";
            if (!(cookie === null || cookie === void 0 ? void 0 : cookie.trim())) {
                Debug_1.Debug.write("[SpotifyService] No Spotify cookie configured.");
                this.lastCookieError = "No Spotify cookie is configured.";
                return false;
            }
            const cookieHeader = this.getCookieHeader(cookie);
            if (!cookieHeader) {
                this.lastCookieError = "No sp_dc cookie was found. Paste the raw sp_dc value or a Cookie header containing sp_dc.";
                Debug_1.Debug.write(`[SpotifyService] ${this.lastCookieError}`);
                return false;
            }
            const config = yield this.getTotpConfig();
            const serverTime = yield this.getSpotifyServerTime();
            const query = new URLSearchParams({
                reason: "init",
                productType: "web-player",
                totp: this.generateTotp(config, Date.now()),
                totpServer: serverTime === null ? "unavailable" : this.generateTotp(config, serverTime),
                totpVer: String(config.version)
            });
            const request = yield fetch(`https://open.spotify.com/api/token?${query}`, {
                headers: {
                    "Accept": "application/json",
                    "app-platform": "WebPlayer",
                    "Cookie": cookieHeader,
                    "Referer": "https://open.spotify.com/",
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36"
                }
            });
            if (!request.ok) {
                this.lastCookieError = request.status === 401 || request.status === 403
                    ? `Spotify rejected the web session (HTTP ${request.status}). Refresh sp_dc from a currently logged-in Spotify tab.`
                    : `Spotify's web token service returned HTTP ${request.status}.`;
                Debug_1.Debug.write(`[SpotifyService] Cookie token refresh failed: HTTP ${request.status}`);
                return false;
            }
            let json;
            try {
                json = yield request.json();
            }
            catch (_a) {
                this.lastCookieError = "Spotify returned an unreadable token response. Its web authentication may have changed again.";
                Debug_1.Debug.write(`[SpotifyService] ${this.lastCookieError}`);
                return false;
            }
            if (json.isAnonymous || !json.accessToken) {
                this.lastCookieError = "Spotify accepted the request but treated it as logged out. Refresh the sp_dc cookie from a logged-in Spotify tab.";
                Debug_1.Debug.write("[SpotifyService] Cookie token came back anonymous - the sp_dc cookie is likely expired or invalid.");
                return false;
            }
            this.token = json.accessToken;
            this.tokenExpiresAt = json.accessTokenExpirationTimestampMs;
            Debug_1.Debug.write("[SpotifyService] Refreshed access token via cookie.");
            return true;
        });
    }
    static exchange() {
        return __awaiter(this, void 0, void 0, function* () {
            const request = yield fetch("https://accounts.spotify.com/api/token", {
                "headers": {
                    "Authorization": `Basic ${Buffer.from(`${Settings_1.Settings.credentials.clientID}:${Settings_1.Settings.credentials.clientSecret}`).toString('base64')}`,
                    "content-type": "application/x-www-form-urlencoded;charset=UTF-8",
                },
                body: new URLSearchParams({
                    client_id: Settings_1.Settings.credentials.clientID,
                    grant_type: "authorization_code",
                    code: Settings_1.Settings.credentials.code,
                    redirect_uri: Settings_1.Settings.credentials.customRedirectUri
                }).toString(),
                "method": "POST"
            });
            if (!request.ok) {
                Debug_1.Debug.write(`[SpotifyService] Authorization exchange failed: HTTP ${request.status}`);
                return;
            }
            const json = yield request.json();
            this.token = json.access_token;
            this.tokenExpiresAt = Date.now() + (Math.max(60, Number(json.expires_in) || 3600) * 1000);
            Settings_1.Settings.credentials.refreshToken = json.refresh_token;
        });
    }
    static refresh() {
        return __awaiter(this, void 0, void 0, function* () {
            if (Settings_1.Settings.playback.source === "spotifyDiscord") {
                yield this.refreshViaDiscordConnection();
                return;
            }
            if (Settings_1.Settings.credentials.spotifyAuthMethod === "cookie") {
                yield this.refreshViaCookie();
                return;
            }
            const request = yield fetch("https://accounts.spotify.com/api/token", {
                "headers": {
                    "Authorization": `Basic ${Buffer.from(`${Settings_1.Settings.credentials.clientID}:${Settings_1.Settings.credentials.clientSecret}`).toString('base64')}`,
                    "content-type": "application/x-www-form-urlencoded",
                },
                body: new URLSearchParams({
                    grant_type: "refresh_token",
                    refresh_token: Settings_1.Settings.credentials.refreshToken,
                    redirect_uri: Settings_1.Settings.credentials.customRedirectUri
                }).toString(),
                "method": "POST"
            });
            if (!request.ok) {
                Debug_1.Debug.write(`[SpotifyService] App token refresh failed: HTTP ${request.status}`);
                return;
            }
            const json = yield request.json();
            this.token = json.access_token;
            this.tokenExpiresAt = Date.now() + (Math.max(60, Number(json.expires_in) || 3600) * 1000);
            if (json.refresh_token)
                Settings_1.Settings.credentials.refreshToken = json.refresh_token;
        });
    }
}
exports.SpotifyService = SpotifyService;
SpotifyService.token = "";
SpotifyService.tokenExpiresAt = 0;
SpotifyService.lastCookieError = "";
SpotifyService.lastDiscordConnectionError = "";
SpotifyService.totpConfig = null;
SpotifyService.totpConfigExpiresAt = 0;
SpotifyService.discordConnectionRetryAt = 0;
// Kept only as a short-term fallback if Spotify's bundle cannot be downloaded.
SpotifyService.fallbackTotpConfig = {
    secret: ',7/*F("rLJ2oxaKL^f+E1xvP@N',
    version: 61
};

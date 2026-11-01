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
exports.SpotifySource = void 0;
const BaseSource_1 = require("./BaseSource");
const Settings_1 = require("../Settings");
const SpotifyService_1 = require("../SpotifyService");
class SpotifySource extends BaseSource_1.BaseSource {
    ensureToken() {
        return __awaiter(this, void 0, void 0, function* () {
            if (SpotifyService_1.SpotifyService.token && SpotifyService_1.SpotifyService.tokenExpiresAt > Date.now() + 30000)
                return;
            yield SpotifyService_1.SpotifyService.refresh();
            if (!SpotifyService_1.SpotifyService.token && Settings_1.Settings.normalizeDiscordToken(Settings_1.Settings.credentials.token)) {
                yield SpotifyService_1.SpotifyService.refreshViaDiscordConnection();
            }
            if (!SpotifyService_1.SpotifyService.token)
                throw new Error("Spotify authentication is unavailable");
        });
    }
    request(url) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.ensureToken();
            return fetch(url, {
                "headers": {
                    "accept": "application/json",
                    "accept-language": "ru",
                    "app-platform": "WebPlayer",
                    "authorization": "Bearer " + SpotifyService_1.SpotifyService.token,
                    "spotify-app-version": "1.2.40.176.g6d58cb73",
                    "Cookie": Settings_1.Settings.credentials.cookies
                },
                "referrer": "https://open.spotify.com/",
                "referrerPolicy": "strict-origin-when-cross-origin",
                "body": null,
                "method": "GET",
            });
        });
    }
    normalize(value) {
        return String(value || "")
            .toLowerCase()
            .replace(/\([^)]*(official|audio|video|lyrics?|visualizer)[^)]*\)/gi, " ")
            .replace(/\[[^\]]*(official|audio|video|lyrics?|visualizer)[^\]]*\]/gi, " ")
            .replace(/[^a-z0-9]+/g, " ")
            .trim();
    }
    matchesRequestedTrack(item, name, artist) {
        const requestedName = this.normalize(name);
        const requestedArtist = this.normalize(artist);
        const itemName = this.normalize(item.name || "");
        const itemArtists = this.normalize((item.artists || []).map((entry) => entry.name || "").join(" "));
        if (!requestedName || !itemName)
            return false;
        const titleMatches = itemName === requestedName
            || itemName.includes(requestedName)
            || requestedName.includes(itemName);
        const artistMatches = !requestedArtist
            || (!!itemArtists
                && (itemArtists.includes(requestedArtist) || requestedArtist.includes(itemArtists)));
        return titleMatches && artistMatches;
    }
    getSongId(name, artist) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            const playerRequest = yield this.request("https://api.spotify.com/v1/me/player");
            if (playerRequest.ok && playerRequest.status !== 204) {
                const player = yield playerRequest.json();
                if (((_a = player.item) === null || _a === void 0 ? void 0 : _a.id) && this.matchesRequestedTrack(player.item, name, artist)) {
                    return player.item.id;
                }
            }
            const query = [name, artist].filter(Boolean).join(" ");
            const searchRequest = yield this.request(`https://api.spotify.com/v1/search?type=track&limit=5&q=${encodeURIComponent(query)}`);
            if (!searchRequest.ok)
                throw new Error(`Spotify search failed: ${searchRequest.status}`);
            const search = yield searchRequest.json();
            const tracks = ((_b = search.tracks) === null || _b === void 0 ? void 0 : _b.items) || [];
            const match = tracks.find((track) => this.matchesRequestedTrack(track, name, artist)) || tracks[0];
            if (!(match === null || match === void 0 ? void 0 : match.id))
                throw new Error("Spotify could not match this song");
            return match.id;
        });
    }
    getLyrics(name, artist) {
        return __awaiter(this, void 0, void 0, function* () {
            const songId = yield this.getSongId(name, artist);
            const request = yield this.request(`https://spclient.wg.spotify.com/color-lyrics/v2/track/${songId}?format=json&vocalRemoval=false&market=from_token`);
            const json = yield request.json();
            if (json.lyrics.showUpsell || json.lyrics.syncType === "UNSYNCED")
                throw "Lyrics not found";
            return this.parseLyrics(json.lyrics.lines);
        });
    }
    parseLyrics(lines) {
        const result = {
            lines: []
        };
        for (const line of lines) {
            result.lines.push({
                time: +line.startTimeMs,
                text: line.words
            });
        }
        return result;
    }
    getAppName() {
        return "Spotify";
    }
}
exports.SpotifySource = SpotifySource;

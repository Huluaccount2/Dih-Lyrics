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
exports.PlaybackStateUpdater = void 0;
const SpotifyService_1 = require("./SpotifyService");
const Settings_1 = require("./Settings");
const ExternalAuthServerAPI_1 = require("./ExternalAuthServerAPI");
const Debug_1 = require("./Debug");
const WindowsNotification_1 = require("./WindowsNotification");
const SpotifyPlaybackBridge_1 = require("./SpotifyPlaybackBridge");
class PlaybackStateUpdater {
    constructor(playbackState, lyricsFetcher, onRateLimited = null) {
        this.playbackState = playbackState;
        this.lyricsFetcher = lyricsFetcher;
        this.rateLimitedUntil = 0;
        this.lastPlaybackIssueLogAt = 0;
        this.onRateLimited = onRateLimited;
    }
    logPlaybackIssue(message) {
        const now = Date.now();
        if (now - this.lastPlaybackIssueLogAt < 30000)
            return;
        this.lastPlaybackIssueLogAt = now;
        Debug_1.Debug.write(message);
    }
    applyRefreshedLyrics(songName, songAuthor, lyrics) {
        return this.playbackState.applyLyricsForSong(songName, songAuthor, lyrics);
    }
    update() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e, _f, _g, _h;
            var _j;
            if (Date.now() < this.rateLimitedUntil)
                return;
            const roundTripTimeStart = Date.now();
            if (SpotifyService_1.SpotifyService.tokenExpiresAt && Date.now() >= SpotifyService_1.SpotifyService.tokenExpiresAt - 60000) {
                SpotifyService_1.SpotifyService.invalidateToken();
            }
            if (!SpotifyService_1.SpotifyService.token) {
                if (Settings_1.Settings.playback.source !== "spotifyDiscord" && ((_a = Settings_1.Settings.credentials) === null || _a === void 0 ? void 0 : _a.useExternalAuthServer)) {
                    SpotifyService_1.SpotifyService.token = (yield ExternalAuthServerAPI_1.ExternalAuthServerAPI.getToken()) || "";
                }
                else {
                    yield SpotifyService_1.SpotifyService.refresh();
                }
                if (!SpotifyService_1.SpotifyService.token) {
                    this.logPlaybackIssue("SPOTIFY PLAYBACK POLL: no access token available yet. Re-authorize Spotify if this keeps repeating.");
                }
                return;
            }
            // Fetch current playback from Spotify
            const request = yield fetch("https://api.spotify.com/v1/me/player", {
                signal: AbortSignal.timeout(10000),
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + SpotifyService_1.SpotifyService.token,
                },
            });
            // Handle auth/refresh
            if (request.status === 401 || request.status === 400) {
                SpotifyService_1.SpotifyService.invalidateToken();
                if (Settings_1.Settings.playback.source !== "spotifyDiscord" && ((_b = Settings_1.Settings.credentials) === null || _b === void 0 ? void 0 : _b.useExternalAuthServer)) {
                    SpotifyService_1.SpotifyService.token = (yield ExternalAuthServerAPI_1.ExternalAuthServerAPI.getToken()) || "";
                }
                else {
                    yield SpotifyService_1.SpotifyService.refresh();
                }
                this.logPlaybackIssue(`SPOTIFY PLAYBACK POLL: Spotify returned HTTP ${request.status}; refreshed token and will retry.`);
                return; // try again on next tick
            }
            if (request.status === 429) {
                const retryAfterHeader = request.headers.get("retry-after") || "2";
                const parsedRetryAfter = Number.parseInt(retryAfterHeader, 10);
                const retryAfterSeconds = Number.isFinite(parsedRetryAfter) ? Math.max(1, parsedRetryAfter) : 2;
                this.rateLimitedUntil = Date.now() + Math.max(1, retryAfterSeconds) * 1000;
                const resumesAt = new Date(this.rateLimitedUntil).toLocaleTimeString();
                (_c = this.onRateLimited) === null || _c === void 0 ? void 0 : _c.call(this, retryAfterSeconds);
                WindowsNotification_1.WindowsNotification.show("dihlyrics switched playback sources", `Spotify rate limited playback detection. Discord Presence will be used temporarily, then dihlyrics will return to your selected source after ${retryAfterSeconds}s.`);
                Debug_1.Debug.write(`PLAYBACK POLL RATE LIMITED: Spotify requested ${retryAfterSeconds}s of backoff (until ${resumesAt}); using Discord Presence temporarily.`);
                return;
            }
            if (request.status === 204) {
                this.playbackState.isPlaying = false;
                return;
            }
            if (request.status !== 200) {
                this.logPlaybackIssue(`SPOTIFY PLAYBACK POLL: Spotify returned HTTP ${request.status}.`);
                return; // nothing to do
            }
            const json = (yield request.json());
            const item = json.item;
            if (!item) {
                this.playbackState.isPlaying = false;
                this.logPlaybackIssue("SPOTIFY PLAYBACK POLL: Spotify returned no active track item.");
                return;
            }
            const playbackState = this.playbackState;
            const previousProgress = playbackState.songProgress;
            const wasSameSong = playbackState.songId === item.id;
            // Spotify's Web API does not account for browser extensions that alter the local
            // Web Player speed. When the bundled browser bridge sees a media element matching
            // this track's duration, its local clock is the authoritative playback position.
            const browserPlayback = SpotifyPlaybackBridge_1.SpotifyPlaybackBridge.getMatchingPlayer(item.id, item.duration_ms, json.is_playing);
            const browserPlaybackRate = (browserPlayback === null || browserPlayback === void 0 ? void 0 : browserPlayback.playbackRate) || 1;
            const browserElapsed = browserPlayback
                ? Math.max(0, Date.now() - browserPlayback.receivedAt)
                : 0;
            const apiProgress = json.progress_ms + (Date.now() - roundTripTimeStart);
            const newProgress = browserPlayback
                ? browserPlayback.player.currentTimeMs
                    + (browserPlayback.player.isPlaying ? browserElapsed * browserPlayback.playbackRate : 0)
                : apiProgress;
            // A rewind/seek backward (or replaying the same song from the start) leaves stale
            // "already sent" lines behind that would otherwise silently block lyrics from
            // reappearing until playback passes the point it previously reached. A small
            // threshold avoids false positives from normal polling/network jitter.
            if (wasSameSong && newProgress < previousProgress - 1500) {
                playbackState.needsLineReset = true;
            }
            playbackState.songProgress = newProgress;
            playbackState.playbackRate = browserPlaybackRate;
            playbackState.lastProgressUpdateAt = Date.now();
            playbackState.isPlaying = (_j = browserPlayback === null || browserPlayback === void 0 ? void 0 : browserPlayback.player.isPlaying) !== null && _j !== void 0 ? _j : json.is_playing;
            // Detect song change
            if (playbackState.songId !== item.id) {
                // IMPORTANT: keep parentheses; DO NOT strip with a regex.
                // This preserves titles like "Enough (Live)" so the correct lyrics can be fetched.
                playbackState.songName = item.name; // ← parentheses fix (no )
                playbackState.songAuthor = (item.artists && ((_d = item.artists[0]) === null || _d === void 0 ? void 0 : _d.name)) || "";
                playbackState.albumName = ((_e = item.album) === null || _e === void 0 ? void 0 : _e.name) || "";
                playbackState.albumArtUrl = ((_h = (_g = (_f = item.album) === null || _f === void 0 ? void 0 : _f.images) === null || _g === void 0 ? void 0 : _g[0]) === null || _h === void 0 ? void 0 : _h.url) || "";
                playbackState.explicit = !!item.explicit;
                playbackState.contentType = item.type || "";
                playbackState.oldSongId = playbackState.songId;
                playbackState.songId = item.id;
                playbackState.songDuration = item.duration_ms;
                // Fetch lyrics using the exact title with parentheses intact
                playbackState.lyrics = yield this.lyricsFetcher.fetchLyrics(playbackState.songName, playbackState.songAuthor);
                playbackState.currentLine = null;
                playbackState.hasLyrics = !!playbackState.lyrics;
                playbackState.needsLineReset = true;
            }
            // Safety: if we switched songs and hadn't yet fetched correct lyrics,
            // re-fetch to ensure we’re synced to the exact (Live) vs studio version.
            if (this.lyricsFetcher.lastFetchedFor !==
                playbackState.songName + playbackState.songAuthor) {
                playbackState.lyrics = yield this.lyricsFetcher.fetchLyrics(playbackState.songName, playbackState.songAuthor);
                playbackState.hasLyrics = !!playbackState.lyrics;
            }
        });
    }
}
exports.PlaybackStateUpdater = PlaybackStateUpdater;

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
exports.YouTubePlaybackStateUpdater = void 0;
const YouTubePlaybackBridge_1 = require("./YouTubePlaybackBridge");
const Settings_1 = require("./Settings");
class YouTubePlaybackStateUpdater {
    constructor(playbackState, lyricsFetcher) {
        this.playbackState = playbackState;
        this.lyricsFetcher = lyricsFetcher;
    }
    applyRefreshedLyrics(songName, songAuthor, lyrics) {
        return this.playbackState.applyLyricsForSong(songName, songAuthor, lyrics);
    }
    update() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c;
            const snapshot = YouTubePlaybackBridge_1.YouTubePlaybackBridge.getLatest();
            const state = this.playbackState;
            if (!snapshot || Date.now() - snapshot.receivedAt > 5000) {
                state.isPlaying = false;
                return;
            }
            const isYouTubeMusic = snapshot.sourceType === "youtubeMusic";
            const changed = state.songId !== snapshot.videoId
                || state.contentType !== (isYouTubeMusic ? "youtubeMusic" : "youtube");
            const musicMetadataChanged = isYouTubeMusic
                && !changed
                && (state.songName !== snapshot.title
                    || state.songAuthor !== (snapshot.channelName || "YouTube Music"));
            const shouldReloadTrack = changed || musicMetadataChanged;
            const previousProgress = state.songProgress;
            if (shouldReloadTrack) {
                state.songName = snapshot.title;
                state.songAuthor = snapshot.channelName || (isYouTubeMusic ? "YouTube Music" : "YouTube");
                state.albumName = isYouTubeMusic
                    ? (snapshot.albumName || "YouTube Music")
                    : "YouTube";
                state.albumArtUrl = snapshot.albumArtUrl
                    || `https://i.ytimg.com/vi/${snapshot.videoId}/hqdefault.jpg`;
                state.explicit = false;
                state.contentType = isYouTubeMusic ? "youtubeMusic" : "youtube";
                if (changed)
                    state.oldSongId = state.songId;
                state.songId = snapshot.videoId;
                state.songDuration = snapshot.durationMs;
                state.currentLine = null;
                state.needsLineReset = true;
                if (isYouTubeMusic) {
                    state.lyrics = yield this.lyricsFetcher.fetchLyrics(state.songName, state.songAuthor);
                }
                else {
                    const canFetchTranscript = !snapshot.isShort || ((_a = Settings_1.Settings.youtube) === null || _a === void 0 ? void 0 : _a.enableShortsTranscripts) !== false;
                    state.lyrics = snapshot.transcriptLines.length
                        ? this.lyricsFetcher.useProvidedYouTubeTranscript(snapshot.videoId, snapshot.transcriptLines, snapshot.title, snapshot.channelName)
                        : (canFetchTranscript ? yield this.lyricsFetcher.fetchYouTubeTranscript(snapshot.videoId, snapshot.url, snapshot.title, snapshot.channelName) : null);
                    if (!state.lyrics) {
                        state.lyrics = yield this.lyricsFetcher.fetchLyrics(state.songName, state.songAuthor);
                    }
                }
                state.hasLyrics = !!state.lyrics;
            }
            else {
                if (snapshot.title && snapshot.title !== state.songName) {
                    state.songName = snapshot.title;
                    state.needsLineReset = true;
                }
                if (snapshot.channelName && snapshot.channelName !== state.songAuthor) {
                    state.songAuthor = snapshot.channelName;
                }
                if (isYouTubeMusic) {
                    if (snapshot.albumName)
                        state.albumName = snapshot.albumName;
                    if (snapshot.albumArtUrl)
                        state.albumArtUrl = snapshot.albumArtUrl;
                }
            }
            if (!isYouTubeMusic && !changed && snapshot.transcriptLines.length) {
                const currentLineCount = ((_c = (_b = state.lyrics) === null || _b === void 0 ? void 0 : _b.lines) === null || _c === void 0 ? void 0 : _c.length) || 0;
                if (!state.lyrics || snapshot.transcriptLines.length > currentLineCount) {
                    state.lyrics = this.lyricsFetcher.useProvidedYouTubeTranscript(snapshot.videoId, snapshot.transcriptLines, snapshot.title, snapshot.channelName);
                    state.hasLyrics = !!state.lyrics;
                    state.needsLineReset = true;
                }
            }
            const estimatedProgress = snapshot.isPlaying
                ? snapshot.currentTimeMs + ((Date.now() - snapshot.receivedAt) * snapshot.playbackRate)
                : snapshot.currentTimeMs;
            const newProgress = Math.min(snapshot.durationMs || estimatedProgress, Math.max(0, estimatedProgress));
            if (!changed && newProgress < previousProgress - 1500) {
                state.currentLine = null;
                state.needsLineReset = true;
            }
            state.songProgress = newProgress;
            state.songDuration = snapshot.durationMs;
            state.playbackRate = snapshot.playbackRate;
            state.lastProgressUpdateAt = snapshot.receivedAt;
            state.isPlaying = snapshot.isPlaying;
        });
    }
}
exports.YouTubePlaybackStateUpdater = YouTubePlaybackStateUpdater;

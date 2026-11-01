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
exports.AutomaticYouTubePlaybackStateUpdater = void 0;
const Debug_1 = require("./Debug");
const YouTubePlaybackBridge_1 = require("./YouTubePlaybackBridge");
class AutomaticYouTubePlaybackStateUpdater {
    constructor(playbackState, musicState, musicUpdater, youtubeState, youtubeUpdater) {
        this.playbackState = playbackState;
        this.musicState = musicState;
        this.musicUpdater = musicUpdater;
        this.youtubeState = youtubeState;
        this.youtubeUpdater = youtubeUpdater;
        this.lastYouTubePlayingAt = 0;
        this.displayingYouTube = false;
    }
    update() {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.musicUpdater.update();
            const now = Date.now();
            const snapshot = YouTubePlaybackBridge_1.YouTubePlaybackBridge.getLatest();
            const youtubeIsPlaying = !!snapshot
                && now - snapshot.receivedAt <= 3000
                && snapshot.isPlaying;
            if (youtubeIsPlaying)
                this.lastYouTubePlayingAt = now;
            const youtubeIsInRestoreWindow = this.lastYouTubePlayingAt > 0
                && now - this.lastYouTubePlayingAt < AutomaticYouTubePlaybackStateUpdater.youtubeRestoreDelayMs;
            const shouldDisplayYouTube = !this.musicState.isPlaying
                && (youtubeIsPlaying || youtubeIsInRestoreWindow);
            if (shouldDisplayYouTube) {
                yield this.youtubeUpdater.update();
                this.copyState(this.youtubeState);
            }
            else {
                this.copyState(this.musicState);
            }
            if (shouldDisplayYouTube !== this.displayingYouTube) {
                Debug_1.Debug.write(shouldDisplayYouTube
                    ? "[Playback] Auto-detection switched temporarily to YouTube."
                    : "[Playback] Auto-detection restored the selected music source.");
                this.displayingYouTube = shouldDisplayYouTube;
            }
        });
    }
    stop() {
        var _a, _b, _c, _d;
        (_b = (_a = this.musicUpdater).stop) === null || _b === void 0 ? void 0 : _b.call(_a);
        (_d = (_c = this.youtubeUpdater).stop) === null || _d === void 0 ? void 0 : _d.call(_c);
    }
    applyRefreshedLyrics(songName, songAuthor, lyrics) {
        var _a, _b, _c, _d;
        var _e, _f;
        const musicApplied = (_e = (_b = (_a = this.musicUpdater).applyRefreshedLyrics) === null || _b === void 0 ? void 0 : _b.call(_a, songName, songAuthor, lyrics)) !== null && _e !== void 0 ? _e : this.musicState.applyLyricsForSong(songName, songAuthor, lyrics);
        const youtubeApplied = (_f = (_d = (_c = this.youtubeUpdater).applyRefreshedLyrics) === null || _d === void 0 ? void 0 : _d.call(_c, songName, songAuthor, lyrics)) !== null && _f !== void 0 ? _f : this.youtubeState.applyLyricsForSong(songName, songAuthor, lyrics);
        const visibleApplied = this.playbackState.applyLyricsForSong(songName, songAuthor, lyrics);
        return musicApplied || youtubeApplied || visibleApplied;
    }
    copyState(source) {
        const identityChanged = this.playbackState.songId !== source.songId
            || this.playbackState.contentType !== source.contentType;
        const lyricsChanged = this.playbackState.lyrics !== source.lyrics;
        const needsReset = identityChanged || lyricsChanged || source.needsLineReset;
        if (identityChanged)
            this.playbackState.oldSongId = this.playbackState.songId;
        this.playbackState.songName = source.songName;
        this.playbackState.songAuthor = source.songAuthor;
        this.playbackState.albumName = source.albumName;
        this.playbackState.albumArtUrl = source.albumArtUrl;
        this.playbackState.explicit = source.explicit;
        this.playbackState.contentType = source.contentType;
        this.playbackState.songId = source.songId;
        this.playbackState.songDuration = source.songDuration;
        this.playbackState.songProgress = source.songProgress;
        this.playbackState.playbackRate = source.playbackRate;
        this.playbackState.lastProgressUpdateAt = source.lastProgressUpdateAt;
        this.playbackState.lyrics = source.lyrics;
        this.playbackState.hasLyrics = source.hasLyrics;
        this.playbackState.isPlaying = source.isPlaying;
        if (needsReset) {
            this.playbackState.currentLine = null;
            this.playbackState.needsLineReset = true;
            source.needsLineReset = false;
        }
    }
}
exports.AutomaticYouTubePlaybackStateUpdater = AutomaticYouTubePlaybackStateUpdater;
AutomaticYouTubePlaybackStateUpdater.youtubeRestoreDelayMs = 10000;

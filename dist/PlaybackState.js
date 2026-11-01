"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlaybackState = void 0;
class PlaybackState {
    constructor() {
        this.songName = "";
        this.songAuthor = "";
        this.albumName = "";
        this.albumArtUrl = "";
        this.explicit = false;
        this.contentType = "";
        this.songId = "";
        this.oldSongId = "";
        this.songDuration = 0;
        this.songProgress = 0;
        this.playbackRate = 1;
        this.lastProgressUpdateAt = Date.now();
        this.lyrics = null;
        this.currentLine = null;
        this.hasLyrics = false;
        this.isPlaying = false;
        this.needsLineReset = false;
    }
    applyLyricsForSong(songName, songAuthor, lyrics) {
        const currentKey = `${this.songName || ""}::${this.songAuthor || ""}`.trim().toLowerCase();
        const requestedKey = `${songName || ""}::${songAuthor || ""}`.trim().toLowerCase();
        if (!this.songName || currentKey !== requestedKey)
            return false;
        this.lyrics = lyrics;
        this.hasLyrics = Array.isArray(lyrics.lines) && lyrics.lines.length > 0;
        this.currentLine = null;
        this.needsLineReset = true;
        return true;
    }
    get ended() {
        return this.songDuration < this.songProgress;
    }
}
exports.PlaybackState = PlaybackState;

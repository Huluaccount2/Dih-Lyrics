"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.YouTubePlaybackBridge = void 0;
class YouTubePlaybackBridge {
    static update(data) {
        var _a;
        const url = String(data.url || "").trim();
        const videoId = String(data.videoId || "").trim();
        const title = String(data.title || "").trim();
        const channelName = String(data.channelName || "").trim();
        const sourceType = data.sourceType === "youtubeMusic" ? "youtubeMusic" : "youtube";
        if (!url || !videoId || !title)
            return null;
        const snapshot = {
            url,
            videoId,
            isShort: !!data.isShort,
            sourceType,
            title,
            channelName,
            albumName: String(data.albumName || "").trim(),
            albumArtUrl: String(data.albumArtUrl || "").trim(),
            currentTimeMs: Math.max(0, Number(data.currentTimeMs) || 0),
            durationMs: Math.max(0, Number(data.durationMs) || 0),
            isPlaying: !!data.isPlaying,
            playbackRate: Math.max(0.25, Number(data.playbackRate) || 1),
            transcriptLines: this.normalizeTranscriptLines(data.transcriptLines),
            transcriptStatus: String(data.transcriptStatus || ""),
            captionTrackCount: Math.max(0, Number(data.captionTrackCount) || 0),
            receivedAt: Date.now()
        };
        if (snapshot.sourceType === "youtube"
            && !snapshot.transcriptLines.length
            && ((_a = this.latest) === null || _a === void 0 ? void 0 : _a.videoId) === videoId
            && this.latest.sourceType === "youtube") {
            snapshot.transcriptLines = this.latest.transcriptLines;
        }
        this.latest = snapshot;
        return snapshot;
    }
    static getLatest() {
        return this.latest;
    }
    static queueControl(action) {
        this.latestCommand = {
            id: ++this.commandId,
            action,
            createdAt: Date.now()
        };
        return this.latestCommand;
    }
    static getControl(afterId = 0) {
        if (!this.latestCommand || this.latestCommand.id <= afterId)
            return null;
        if (Date.now() - this.latestCommand.createdAt > 10000)
            return null;
        return this.latestCommand;
    }
    static normalizeTranscriptLines(lines) {
        if (!Array.isArray(lines))
            return [];
        return lines
            .map((line) => ({
            time: Math.max(0, Number(line === null || line === void 0 ? void 0 : line.time) || 0),
            text: String((line === null || line === void 0 ? void 0 : line.text) || "").replace(/\s+/g, " ").trim()
        }))
            .filter((line) => line.text)
            .sort((a, b) => a.time - b.time);
    }
}
exports.YouTubePlaybackBridge = YouTubePlaybackBridge;
YouTubePlaybackBridge.latest = null;
YouTubePlaybackBridge.latestCommand = null;
YouTubePlaybackBridge.commandId = 0;

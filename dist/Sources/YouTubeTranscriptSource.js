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
exports.YouTubeTranscriptSource = void 0;
const he_1 = require("he");
const Settings_1 = require("../Settings");
class YouTubeTranscriptSource {
    getAppName() {
        return "YouTube transcript";
    }
    getLyricsByVideoId(videoId, videoUrl) {
        return __awaiter(this, void 0, void 0, function* () {
            const transcript = yield this.getTranscript(videoId, videoUrl);
            return {
                lines: transcript.captions.map((caption) => ({
                    time: Math.max(0, Math.round(Number(caption.start) * 1000)),
                    text: caption.text
                }))
            };
        });
    }
    getTranscript(videoId_1, videoUrl_1) {
        return __awaiter(this, arguments, void 0, function* (videoId, videoUrl, providedTracks = [], options = {}) {
            var _a, _b, _c;
            let title = "";
            let watchHtml = "";
            const isShort = !!options.isShort || this.isShortUrl(videoUrl || "");
            const candidates = [];
            const providedLines = yield this.fetchFromTracks(providedTracks);
            if (providedLines.length)
                candidates.push({ lines: providedLines, source: "YouTube timedtext (extension tracks)" });
            const androidLines = yield this.fetchAndroidPlayerTranscript(videoId);
            if (androidLines.length)
                candidates.push({ lines: androidLines, source: "YouTube Android player" });
            try {
                const watchData = yield this.fetchWatchData(videoId);
                watchHtml = watchData.html;
                const playerResponse = watchData.playerResponse;
                title = ((_a = playerResponse.videoDetails) === null || _a === void 0 ? void 0 : _a.title) || "";
                const tracks = ((_c = (_b = playerResponse.captions) === null || _b === void 0 ? void 0 : _b.playerCaptionsTracklistRenderer) === null || _c === void 0 ? void 0 : _c.captionTracks) || [];
                const trackLines = yield this.fetchFromTracks(tracks);
                if (trackLines.length)
                    candidates.push({ lines: trackLines, source: "YouTube timedtext" });
            }
            catch (_d) { }
            const innertubeLines = yield this.fetchInnertubeTranscript(watchHtml, videoId);
            if (innertubeLines.length)
                candidates.push({ lines: innertubeLines, source: "YouTube transcript panel" });
            const transcriptUrl = isShort
                ? this.toWatchUrl(videoId)
                : (videoUrl || this.toWatchUrl(videoId));
            const apiLines = yield this.fetchTranscriptApiLines(transcriptUrl);
            if (apiLines.length)
                candidates.push({ lines: apiLines, source: "TranscriptAPI" });
            const best = this.chooseBestTranscript(candidates);
            if (best)
                return this.toTranscriptResult(title, best.lines, best.source);
            throw new Error("YouTube caption tracks had no timed lines");
        });
    }
    fetchFromTracks(tracks) {
        return __awaiter(this, void 0, void 0, function* () {
            const orderedTracks = this.orderCaptionTracks(tracks);
            for (const track of orderedTracks) {
                const lines = yield this.fetchCaptionLines(track.baseUrl);
                if (lines.length)
                    return lines;
            }
            return [];
        });
    }
    toTranscriptResult(title, lines, source) {
        return {
            title,
            source,
            captions: lines
                .map((line) => ({
                start: Math.max(0, Number(line.time) || 0) / 1000,
                text: String(line.text || "").replace(/\s+/g, " ").trim()
            }))
                .filter((caption) => caption.text)
                .sort((a, b) => a.start - b.start)
        };
    }
    chooseBestTranscript(candidates) {
        return candidates
            .filter((candidate) => candidate.lines.length)
            .map((candidate) => {
            const sorted = this.mergeDuplicateTimes(candidate.lines);
            const duration = sorted.length ? sorted[sorted.length - 1].time - sorted[0].time : 0;
            return Object.assign(Object.assign({}, candidate), { lines: sorted, duration });
        })
            .sort((a, b) => (b.lines.length - a.lines.length) || (b.duration - a.duration))[0] || null;
    }
    fetchTranscriptApiLines(videoUrl) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            const key = String(((_a = Settings_1.Settings.youtube) === null || _a === void 0 ? void 0 : _a.transcriptApiKey) || "").trim();
            if (!key)
                return [];
            const url = new URL("https://transcriptapi.com/api/v2/youtube/transcript");
            url.searchParams.set("video_url", videoUrl);
            url.searchParams.set("format", "json");
            const language = String(((_b = Settings_1.Settings.youtube) === null || _b === void 0 ? void 0 : _b.transcriptLanguage) || "").trim();
            if (language)
                url.searchParams.set("language", language);
            const response = yield fetch(url.toString(), {
                headers: {
                    "Authorization": `Bearer ${key}`
                }
            });
            if (!response.ok)
                return [];
            const json = yield response.json();
            return (json.segments || [])
                .map((segment) => ({
                time: Math.max(0, Math.round((Number(segment.start) || 0) * 1000)),
                text: String(segment.text || "").replace(/\s+/g, " ").trim()
            }))
                .filter((line) => line.text)
                .sort((a, b) => a.time - b.time);
        });
    }
    isShortUrl(videoUrl) {
        try {
            return new URL(videoUrl).pathname.startsWith("/shorts/");
        }
        catch (_a) {
            return false;
        }
    }
    toWatchUrl(videoId) {
        return `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
    }
    fetchAndroidPlayerTranscript(videoId) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            try {
                const response = yield fetch("https://www.youtube.com/youtubei/v1/player?prettyPrint=false", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "User-Agent": "com.google.android.youtube/20.10.38 (Linux; U; Android 14)"
                    },
                    body: JSON.stringify({
                        context: {
                            client: {
                                clientName: "ANDROID",
                                clientVersion: "20.10.38"
                            }
                        },
                        videoId
                    })
                });
                if (!response.ok)
                    return [];
                const json = yield response.json();
                const tracks = ((_b = (_a = json.captions) === null || _a === void 0 ? void 0 : _a.playerCaptionsTracklistRenderer) === null || _b === void 0 ? void 0 : _b.captionTracks) || [];
                return this.fetchFromTracks(tracks);
            }
            catch (_c) {
                return [];
            }
        });
    }
    fetchWatchData(videoId) {
        return __awaiter(this, void 0, void 0, function* () {
            const watchUrl = `${this.toWatchUrl(videoId)}&bpctr=9999999999&has_verified=1`;
            const response = yield fetch(watchUrl, {
                headers: {
                    "Accept-Language": "en-US,en;q=0.9",
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
                }
            });
            if (!response.ok)
                throw new Error(`YouTube watch page returned HTTP ${response.status}`);
            const html = yield response.text();
            const playerResponse = this.extractInitialPlayerResponse(html);
            if (playerResponse)
                return { html, playerResponse };
            throw new Error("Could not find YouTube player response");
        });
    }
    fetchInnertubeTranscript(html, videoId) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            if (!html)
                return [];
            const apiKey = this.matchHtmlValue(html, "INNERTUBE_API_KEY");
            const clientVersion = this.matchHtmlValue(html, "INNERTUBE_CLIENT_VERSION");
            const visitorData = this.matchHtmlValue(html, "VISITOR_DATA") || this.matchHtmlValue(html, "visitorData");
            const initialData = this.extractJsonAfterMarker(html, "ytInitialData");
            const params = initialData ? this.findTranscriptParams(initialData) : [];
            if (!apiKey || !params.length)
                return [];
            for (const param of params) {
                try {
                    const response = yield fetch(`https://www.youtube.com/youtubei/v1/get_transcript?key=${encodeURIComponent(apiKey)}&prettyPrint=false`, {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            "Accept-Language": "en-US,en;q=0.9",
                            "Origin": "https://www.youtube.com",
                            "Referer": `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`,
                            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
                            "X-YouTube-Client-Name": "1",
                            "X-YouTube-Client-Version": clientVersion || "2.20240726.00.00"
                        },
                        body: JSON.stringify({
                            context: {
                                client: {
                                    clientName: "WEB",
                                    clientVersion: clientVersion || "2.20240726.00.00",
                                    hl: String(((_a = Settings_1.Settings.youtube) === null || _a === void 0 ? void 0 : _a.transcriptLanguage) || "en"),
                                    gl: "US",
                                    visitorData
                                },
                                request: { useSsl: true },
                                user: { lockedSafetyMode: false }
                            },
                            params: param
                        })
                    });
                    if (!response.ok)
                        continue;
                    const json = yield response.json();
                    const lines = this.findTranscriptSegments(json);
                    if (lines.length)
                        return lines;
                }
                catch (_b) {
                    continue;
                }
            }
            return [];
        });
    }
    matchHtmlValue(html, key) {
        const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const match = new RegExp(`"${escapedKey}"\\s*:\\s*"([^"]+)"`).exec(html);
        return match ? (0, he_1.decode)(match[1]) : "";
    }
    extractJsonAfterMarker(html, marker) {
        const markerIndex = html.indexOf(marker);
        if (markerIndex < 0)
            return null;
        const start = html.indexOf("{", markerIndex);
        if (start < 0)
            return null;
        let depth = 0;
        let inString = false;
        let escaped = false;
        for (let i = start; i < html.length; i++) {
            const ch = html[i];
            if (inString) {
                if (escaped)
                    escaped = false;
                else if (ch === "\\")
                    escaped = true;
                else if (ch === "\"")
                    inString = false;
                continue;
            }
            if (ch === "\"")
                inString = true;
            else if (ch === "{")
                depth++;
            else if (ch === "}") {
                depth--;
                if (depth === 0) {
                    try {
                        return JSON.parse(html.slice(start, i + 1));
                    }
                    catch (_a) {
                        return null;
                    }
                }
            }
        }
        return null;
    }
    findTranscriptParams(root) {
        const params = new Set();
        const visit = (value) => {
            if (!value || typeof value !== "object")
                return;
            const record = value;
            const endpoint = record.getTranscriptEndpoint;
            if (typeof (endpoint === null || endpoint === void 0 ? void 0 : endpoint.params) === "string")
                params.add(endpoint.params);
            for (const child of Object.values(record))
                visit(child);
        };
        visit(root);
        return Array.from(params);
    }
    findTranscriptSegments(root) {
        const lines = [];
        const visit = (value) => {
            var _a;
            if (!value || typeof value !== "object")
                return;
            const record = value;
            const segment = record.transcriptSegmentRenderer;
            if (segment) {
                const text = this.runsText((_a = segment.snippet) === null || _a === void 0 ? void 0 : _a.runs);
                const start = Number(segment.startMs || segment.startTimeMs);
                if (text && Number.isFinite(start)) {
                    lines.push({ time: start, text });
                }
            }
            for (const child of Object.values(record))
                visit(child);
        };
        visit(root);
        return this.mergeDuplicateTimes(lines);
    }
    runsText(runs) {
        if (!Array.isArray(runs))
            return "";
        return runs
            .map((run) => String(run.text || ""))
            .join("")
            .replace(/\s+/g, " ")
            .trim();
    }
    extractInitialPlayerResponse(html) {
        const marker = "ytInitialPlayerResponse";
        const markerIndex = html.indexOf(marker);
        if (markerIndex < 0)
            return null;
        const start = html.indexOf("{", markerIndex);
        if (start < 0)
            return null;
        let depth = 0;
        let inString = false;
        let escaped = false;
        for (let i = start; i < html.length; i++) {
            const ch = html[i];
            if (inString) {
                if (escaped) {
                    escaped = false;
                }
                else if (ch === "\\") {
                    escaped = true;
                }
                else if (ch === "\"") {
                    inString = false;
                }
                continue;
            }
            if (ch === "\"") {
                inString = true;
            }
            else if (ch === "{") {
                depth++;
            }
            else if (ch === "}") {
                depth--;
                if (depth === 0) {
                    try {
                        return JSON.parse(html.slice(start, i + 1));
                    }
                    catch (_a) {
                        return null;
                    }
                }
            }
        }
        return null;
    }
    orderCaptionTracks(tracks) {
        const buckets = [
            tracks.filter((track) => this.isEnglish(track) && track.kind !== "asr"),
            tracks.filter((track) => this.isEnglish(track)),
            tracks.filter((track) => track.kind !== "asr"),
            tracks
        ];
        const ordered = [];
        for (const bucket of buckets) {
            for (const track of bucket) {
                if (!track.baseUrl)
                    continue;
                if (ordered.some((existing) => existing.baseUrl === track.baseUrl))
                    continue;
                ordered.push(track);
            }
        }
        return ordered;
    }
    isEnglish(track) {
        const code = String(track.languageCode || track.vssId || "").toLowerCase();
        return code === "en" || code.startsWith("en-") || code.includes(".en");
    }
    fetchCaptionLines(baseUrl) {
        return __awaiter(this, void 0, void 0, function* () {
            for (const format of ["json3", "srv3", "vtt", ""]) {
                const url = new URL(baseUrl);
                if (format)
                    url.searchParams.set("fmt", format);
                else
                    url.searchParams.delete("fmt");
                const response = yield fetch(url.toString(), {
                    headers: {
                        "Accept-Language": "en-US,en;q=0.9",
                        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
                    }
                });
                if (!response.ok)
                    continue;
                const text = yield response.text();
                if (!text.trim())
                    continue;
                try {
                    const lines = format === "json3"
                        ? this.parseJson3(JSON.parse(text))
                        : this.parseCaptionText(text);
                    if (lines.length)
                        return lines;
                }
                catch (_a) {
                    continue;
                }
            }
            return [];
        });
    }
    parseJson3(json) {
        const lines = [];
        for (const event of json.events || []) {
            const text = (event.segs || [])
                .map((segment) => segment.utf8 || "")
                .join("")
                .replace(/\s+/g, " ")
                .trim();
            if (!text || typeof event.tStartMs !== "number")
                continue;
            lines.push({
                time: event.tStartMs,
                text: (0, he_1.decode)(text)
            });
        }
        return this.mergeDuplicateTimes(lines);
    }
    parseTimedTextXml(xml) {
        const lines = [];
        const paragraphPattern = /<p\b[^>]*\bt="([^"]+)"[^>]*>([\s\S]*?)<\/p>/g;
        const pattern = /<text\b[^>]*\bstart="([^"]+)"[^>]*>([\s\S]*?)<\/text>/g;
        let match;
        while ((match = paragraphPattern.exec(xml))) {
            const time = Math.round(Number(match[1]));
            const text = (0, he_1.decode)(match[2] || "")
                .replace(/<[^>]+>/g, "")
                .replace(/\s+/g, " ")
                .trim();
            if (!text || !Number.isFinite(time))
                continue;
            lines.push({ time, text });
        }
        if (lines.length)
            return this.mergeDuplicateTimes(lines);
        while ((match = pattern.exec(xml))) {
            const time = Math.round(Number(match[1]) * 1000);
            const text = (0, he_1.decode)(match[2] || "")
                .replace(/<[^>]+>/g, "")
                .replace(/\s+/g, " ")
                .trim();
            if (!text || !Number.isFinite(time))
                continue;
            lines.push({ time, text });
        }
        return this.mergeDuplicateTimes(lines);
    }
    parseWebVtt(vtt) {
        const lines = [];
        const blocks = String(vtt || "").split(/\n\s*\n/g);
        for (const block of blocks) {
            const parts = block.split(/\r?\n/g).filter(Boolean);
            const timing = parts.find((line) => line.includes("-->"));
            if (!timing)
                continue;
            const text = parts.slice(parts.indexOf(timing) + 1)
                .join(" ")
                .replace(/<[^>]+>/g, "")
                .replace(/\s+/g, " ")
                .trim();
            const time = this.parseVttTime(timing.split("-->")[0].trim());
            if (!text || !Number.isFinite(time))
                continue;
            lines.push({ time, text: (0, he_1.decode)(text) });
        }
        return this.mergeDuplicateTimes(lines);
    }
    parseVttTime(value) {
        const parts = String(value || "").split(":").map(Number);
        const seconds = parts.length === 3
            ? (parts[0] * 3600) + (parts[1] * 60) + parts[2]
            : (parts[0] * 60) + parts[1];
        return Math.round(seconds * 1000);
    }
    parseCaptionText(text) {
        const trimmed = String(text || "").trim();
        if (trimmed.startsWith("WEBVTT"))
            return this.parseWebVtt(trimmed);
        return this.parseTimedTextXml(trimmed);
    }
    mergeDuplicateTimes(lines) {
        const merged = [];
        for (const line of lines.sort((a, b) => a.time - b.time)) {
            const previous = merged[merged.length - 1];
            if (previous && previous.time === line.time) {
                previous.text = `${previous.text} ${line.text}`.trim();
            }
            else {
                merged.push(Object.assign({}, line));
            }
        }
        return merged;
    }
}
exports.YouTubeTranscriptSource = YouTubeTranscriptSource;

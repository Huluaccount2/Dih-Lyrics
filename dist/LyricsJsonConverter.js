"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LyricsJsonConverter = void 0;
const fs_1 = require("fs");
const he_1 = require("he");
const path_1 = require("path");
const ManualCacheIdentity_1 = require("./ManualCacheIdentity");
class LyricsJsonConverter {
    static convert(request) {
        const outputType = request.outputType === "youtube" ? "youtube" : "song";
        const input = String(request.input || "").replace(/^\uFEFF/, "").trim();
        const title = this.cleanMetadata(request.title, outputType === "youtube" ? "Video title" : "Song name");
        const artist = this.cleanMetadata(request.artist, outputType === "youtube" ? "Channel name" : "Artist");
        const source = this.cleanMetadata(request.source || "Manual import", "Source");
        if (!input)
            throw new Error("Paste timed lyrics, captions, or JSON before converting.");
        if (input.length > this.MAX_INPUT_LENGTH)
            throw new Error("The input is larger than the 5 MB conversion limit.");
        const lines = this.normalizeLines(this.parseInput(input, String(request.inputFormat || "auto").toLowerCase()));
        if (!lines.length) {
            throw new Error("No timed lyric lines were found. Check the selected input format and timestamps.");
        }
        const titlePart = this.sanitizeFilename(title);
        const artistPart = this.sanitizeFilename(artist);
        const filename = outputType === "youtube" ? `${titlePart}-${artistPart}.json` : (0, ManualCacheIdentity_1.manualCacheFilename)(title, artist);
        const data = outputType === "youtube"
            ? {
                lines,
                appName: source,
                videoId: String(request.videoId || "manual").trim().slice(0, 128) || "manual",
                videoTitle: title,
                channelName: artist
            }
            : {
                lines,
                appName: source,
                songName: title,
                songArtist: artist
            };
        return {
            outputType,
            filename,
            relativeCachePath: outputType === "youtube" ? `cache/youtube/${filename}` : `cache/${filename}`,
            lineCount: lines.length,
            firstTimestampMs: lines[0].time,
            lastTimestampMs: lines[lines.length - 1].time,
            data
        };
    }
    static save(projectRoot, request) {
        const result = this.convert(request);
        result.data.manual = true;
        const cacheDirectory = result.outputType === "youtube"
            ? (0, path_1.join)(projectRoot, "cache", "youtube")
            : (0, path_1.join)(projectRoot, "cache");
        if (result.outputType === "song") {
            result.filename = (0, ManualCacheIdentity_1.manualCacheFilename)(result.data.songName || "", result.data.songArtist || "", cacheDirectory);
            result.relativeCachePath = `cache/${result.filename}`;
        }
        const cachePath = (0, path_1.join)(cacheDirectory, result.filename);
        (0, fs_1.mkdirSync)(cacheDirectory, { recursive: true });
        if ((0, fs_1.existsSync)(cachePath))
            (0, fs_1.copyFileSync)(cachePath, `${cachePath}.bak`);
        (0, fs_1.writeFileSync)(cachePath, `${JSON.stringify(result.data, null, 2)}\n`, "utf8");
        return result;
    }
    static cleanMetadata(value, label) {
        const cleaned = String(value || "").replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 300);
        if (!cleaned)
            throw new Error(`${label} is required.`);
        return cleaned;
    }
    static sanitizeFilename(value) {
        const sanitized = value
            .replace(/[\x00-\x1f\\/:*?"<>|]/g, "")
            .replace(/\s+/g, " ")
            .replace(/[. ]+$/g, "")
            .trim()
            .slice(0, 120);
        return sanitized || "untitled";
    }
    static parseInput(input, requestedFormat) {
        const format = requestedFormat === "auto" ? this.detectFormat(input) : requestedFormat;
        switch (format) {
            case "json": return this.parseJson(input);
            case "srt": return this.parseSubtitleBlocks(input, true);
            case "vtt": return this.parseSubtitleBlocks(input, false);
            case "lrc": return this.parseLrc(input);
            case "xml": return this.parseTimedTextXml(input);
            default: throw new Error(`Unsupported input format: ${format}.`);
        }
    }
    static detectFormat(input) {
        const trimmed = input.trim();
        if (/^[\[{]/.test(trimmed))
            return "json";
        if (/^WEBVTT/i.test(trimmed))
            return "vtt";
        if (/<(?:text|p)\b[^>]*(?:start|t|begin)=/i.test(trimmed))
            return "xml";
        if (/^\s*\[\d{1,3}:\d{2}(?:[.:]\d+)?\]/m.test(trimmed))
            return "lrc";
        if (/\d{1,2}:\d{2}:\d{2}[,.]\d{1,3}\s*-->/m.test(trimmed))
            return "srt";
        if (/\d{1,2}:\d{2}(?::\d{2})?[.]\d{1,3}\s*-->/m.test(trimmed))
            return "vtt";
        throw new Error("The input format could not be detected. Choose a format manually.");
    }
    static parseJson(input) {
        let parsed;
        try {
            parsed = JSON.parse(input);
        }
        catch (_a) {
            throw new Error("The pasted JSON is not valid.");
        }
        const root = parsed;
        if (Array.isArray(root === null || root === void 0 ? void 0 : root.events)) {
            return root.events.map((event) => ({
                time: Number(event === null || event === void 0 ? void 0 : event.tStartMs),
                text: Array.isArray(event === null || event === void 0 ? void 0 : event.segs)
                    ? event.segs.map((segment) => String((segment === null || segment === void 0 ? void 0 : segment.utf8) || "")).join("")
                    : String((event === null || event === void 0 ? void 0 : event.text) || "")
            }));
        }
        const candidates = this.findLineArray(root);
        if (!candidates)
            throw new Error("The JSON does not contain a recognized timed lyrics or captions array.");
        return candidates.map((entry) => this.lineFromJson(entry)).filter((line) => !!line);
    }
    static findLineArray(value, depth = 0) {
        if (depth > 4 || value == null)
            return null;
        if (Array.isArray(value))
            return value;
        if (typeof value !== "object")
            return null;
        for (const key of ["lines", "transcriptLines", "captions", "transcript", "segments", "results", "data"]) {
            const candidate = value[key];
            if (Array.isArray(candidate))
                return candidate;
            const nested = this.findLineArray(candidate, depth + 1);
            if (nested)
                return nested;
        }
        return null;
    }
    static lineFromJson(entry) {
        var _a, _b, _c, _d;
        if (entry == null)
            return null;
        if (Array.isArray(entry) && entry.length >= 2) {
            return { time: this.parseJsonTime(entry[0], "time"), text: String(entry[1] || "") };
        }
        if (typeof entry !== "object")
            return null;
        const text = Array.isArray(entry.segs)
            ? entry.segs.map((segment) => String((segment === null || segment === void 0 ? void 0 : segment.utf8) || (segment === null || segment === void 0 ? void 0 : segment.text) || "")).join("")
            : String((_d = (_c = (_b = (_a = entry.text) !== null && _a !== void 0 ? _a : entry.caption) !== null && _b !== void 0 ? _b : entry.content) !== null && _c !== void 0 ? _c : entry.utf8) !== null && _d !== void 0 ? _d : "");
        const timeKeys = ["time", "timeMs", "startMs", "tStartMs", "offsetMs", "start", "offset", "startTime", "begin"];
        const key = timeKeys.find((name) => entry[name] != null);
        if (!key)
            return null;
        return { time: this.parseJsonTime(entry[key], key), text };
    }
    static parseJsonTime(value, key) {
        if (typeof value === "string" && value.includes(":"))
            return this.parseTimestamp(value);
        const numeric = Number(value);
        if (!Number.isFinite(numeric))
            return Number.NaN;
        return ["start", "offset", "startTime", "begin"].includes(key) ? numeric * 1000 : numeric;
    }
    static parseSubtitleBlocks(input, commaMilliseconds) {
        const blocks = input.replace(/^WEBVTT[^\n]*\n/i, "").split(/\r?\n\s*\r?\n/g);
        const lines = [];
        for (const block of blocks) {
            const rows = block.split(/\r?\n/g).map((row) => row.trimEnd());
            const timingIndex = rows.findIndex((row) => row.includes("-->"));
            if (timingIndex < 0)
                continue;
            const start = rows[timingIndex].split("-->")[0].trim();
            const text = rows.slice(timingIndex + 1)
                .join(" ")
                .replace(/<[^>]+>/g, " ")
                .trim();
            lines.push({
                time: this.parseTimestamp(commaMilliseconds ? start.replace(",", ".") : start),
                text
            });
        }
        return lines;
    }
    static parseLrc(input) {
        const result = [];
        const timestamp = /\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]/g;
        for (const row of input.split(/\r?\n/g)) {
            const text = row.replace(timestamp, "").trim();
            let match;
            timestamp.lastIndex = 0;
            while ((match = timestamp.exec(row))) {
                const fraction = String(match[3] || "0");
                const milliseconds = fraction.length === 1
                    ? Number(fraction) * 100
                    : fraction.length === 2
                        ? Number(fraction) * 10
                        : Number(fraction.slice(0, 3));
                result.push({
                    time: (Number(match[1]) * 60000) + (Number(match[2]) * 1000) + milliseconds,
                    text
                });
            }
        }
        return result;
    }
    static parseTimedTextXml(input) {
        var _a, _b;
        const lines = [];
        const tagPattern = /<(text|p)\b([^>]*)>([\s\S]*?)<\/\1>/gi;
        let match;
        while ((match = tagPattern.exec(input))) {
            const attributes = match[2];
            const value = (_b = (_a = this.xmlAttribute(attributes, "start")) !== null && _a !== void 0 ? _a : this.xmlAttribute(attributes, "t")) !== null && _b !== void 0 ? _b : this.xmlAttribute(attributes, "begin");
            if (value == null)
                continue;
            const usesMilliseconds = this.xmlAttribute(attributes, "t") != null;
            const time = value.includes(":")
                ? this.parseTimestamp(value)
                : Number(value) * (usesMilliseconds ? 1 : 1000);
            const text = (0, he_1.decode)(match[3].replace(/<br\s*\/?\s*>/gi, " ").replace(/<[^>]+>/g, " "));
            lines.push({ time, text });
        }
        return lines;
    }
    static xmlAttribute(attributes, name) {
        const match = attributes.match(new RegExp(`\\b${name}=["']([^"']+)["']`, "i"));
        return match ? match[1] : null;
    }
    static parseTimestamp(value) {
        const cleaned = String(value || "").trim().replace(",", ".");
        const parts = cleaned.split(":");
        if (parts.length < 2 || parts.length > 3)
            return Number.NaN;
        const seconds = Number(parts.pop());
        const minutes = Number(parts.pop());
        const hours = parts.length ? Number(parts.pop()) : 0;
        if (![seconds, minutes, hours].every(Number.isFinite))
            return Number.NaN;
        return Math.round(((hours * 3600) + (minutes * 60) + seconds) * 1000);
    }
    static normalizeLines(lines) {
        const normalized = lines
            .map((line) => ({
            time: Math.max(0, Math.round(Number(line === null || line === void 0 ? void 0 : line.time))),
            text: (0, he_1.decode)(String((line === null || line === void 0 ? void 0 : line.text) || ""))
                .replace(/\{\\[^}]+\}/g, "")
                .replace(/<[^>]+>/g, " ")
                .replace(/\s+/g, " ")
                .trim()
        }))
            .filter((line) => Number.isFinite(line.time) && !!line.text)
            .sort((a, b) => a.time - b.time);
        const merged = [];
        for (const line of normalized) {
            const previous = merged[merged.length - 1];
            if ((previous === null || previous === void 0 ? void 0 : previous.time) === line.time) {
                if (previous.text !== line.text && !previous.text.includes(line.text)) {
                    previous.text = `${previous.text} / ${line.text}`;
                }
            }
            else {
                merged.push(line);
            }
        }
        if (merged.length > this.MAX_LINES)
            throw new Error(`The input contains more than ${this.MAX_LINES} timed lines.`);
        return merged;
    }
}
exports.LyricsJsonConverter = LyricsJsonConverter;
LyricsJsonConverter.MAX_INPUT_LENGTH = 5 * 1024 * 1024;
LyricsJsonConverter.MAX_LINES = 50000;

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
exports.LyricsFetcher = void 0;
const YouTubeTranscriptSource_1 = require("./Sources/YouTubeTranscriptSource");
const fs_1 = require("fs");
const path_1 = require("path");
const Settings_1 = require("./Settings");
const UnifiedLyricsCache_1 = require("./UnifiedLyricsCache");
class LyricsFetcher {
    constructor() {
        this.sources = [];
        this.lastFetchedFrom = "Not fetched";
        this.lastFetchedFor = "";
        this.cacheListenKey = "";
        this.cacheListenElapsedMs = 0;
        this.cacheListenLastObservedAt = 0;
        this.cacheListenCounted = false;
        this.sourceFetchTails = new Map();
        this.unifiedCache = new UnifiedLyricsCache_1.UnifiedLyricsCache();
        this.restoreManualCacheFiles();
    }
    sanitizeForFilename(value) {
        const original = value;
        // Remove characters that commonly break filenames on Windows and in URLs.
        const sanitized = original
            .replace(/[\x00-\x1f\\/:*?"<>|]/g, "")
            .replace(/\s+/g, " ")
            .trim();
        return { sanitized, changed: sanitized !== original };
    }
    buildCachePaths(name, artist) {
        if (this.isYouTubeCacheKey(name, artist)) {
            return [`./cache/youtube/${this.youtubeCacheKey(name)}.json`];
        }
        const legacy = `./cache/${name}-${artist}.json`;
        const nameSan = this.sanitizeForFilename(name);
        const artistSan = this.sanitizeForFilename(artist);
        const sanitizedKey = `${nameSan.sanitized}-${artistSan.sanitized}`;
        const sanitized = `./cache/${sanitizedKey}.json`;
        const changed = nameSan.changed || artistSan.changed;
        const lowered = changed ? `./cache/${sanitizedKey.toLowerCase()}.json` : null;
        const safeLegacy = !/[\\/\x00-\x1f]/.test(name + artist) ? [legacy] : [];
        return [this.buildCacheWritePath(name, artist), ...safeLegacy, sanitized, ...(lowered ? [lowered] : [])];
    }
    buildCacheWritePath(name, artist) {
        if (this.isYouTubeCacheKey(name, artist)) {
            return `./cache/youtube/${this.youtubeCacheKey(name)}.json`;
        }
        const nameSan = this.sanitizeForFilename(name);
        const artistSan = this.sanitizeForFilename(artist);
        const key = `${nameSan.sanitized}-${artistSan.sanitized}`;
        const changed = nameSan.changed || artistSan.changed;
        // Only force lowercase when we had to strip characters.
        const finalKey = changed ? key.toLowerCase() : key;
        return `./cache/${(0, ManualCacheIdentity_1.manualCacheFilename)(name, artist)}`;
    }
    isYouTubeCacheKey(name, artist) {
        return String(name || "").startsWith("YouTube-") && artist === "Transcript";
    }
    youtubeCacheKey(name) {
        const videoId = String(name || "").replace(/^YouTube-/, "");
        const sanitized = this.sanitizeForFilename(videoId).sanitized;
        return sanitized || "unknown-video";
    }
    buildYouTubeCachePaths(videoId, title, channelName) {
        const titleSan = this.sanitizeForFilename(title || `YouTube-${videoId}`);
        const channelSan = this.sanitizeForFilename(channelName || "YouTube");
        const readableKey = `${titleSan.sanitized}-${channelSan.sanitized}`;
        const finalReadableKey = titleSan.changed || channelSan.changed
            ? readableKey.toLowerCase()
            : readableKey;
        const readablePath = `./cache/youtube/${finalReadableKey || this.youtubeCacheKey(`YouTube-${videoId}`)}.json`;
        const legacyPath = `./cache/youtube/${this.youtubeCacheKey(`YouTube-${videoId}`)}.json`;
        return readablePath === legacyPath ? [readablePath] : [readablePath, legacyPath];
    }
    fetchCachedYouTubeTranscript(videoId, title, channelName) {
        const paths = this.buildYouTubeCachePaths(videoId, title, channelName);
        let emptyCache = null;
        let fileCache = null;
        for (const [index, path] of paths.entries()) {
            try {
                const cache = JSON.parse((0, fs_1.readFileSync)(path).toString());
                if (this.cacheHasUsableLines(cache)) {
                    if (cache.manual || String(cache.appName || "").startsWith("Manual import"))
                        return cache;
                    if (index > 0 && !(0, fs_1.existsSync)(paths[0])) {
                        this.cacheYouTubeTranscript(videoId, title, channelName, cache, cache.appName || "YouTube transcript");
                    }
                    if (!fileCache)
                        fileCache = cache;
                }
                if (!emptyCache)
                    emptyCache = cache;
            }
            catch (_a) { }
        }
        const unified = this.unifiedCache.get(`YouTube-${videoId}`, "Transcript")
            || this.unifiedCache.get(title, channelName);
        return unified || fileCache || emptyCache;
    }
    cacheYouTubeTranscript(videoId, title, channelName, lyrics, appName) {
        this.unifiedCache.set(`YouTube-${videoId}`, "Transcript", lyrics, appName);
    }
    buildCacheBackupPath(path) {
        return `${path}.bak`;
    }
    writeManualCacheFile(name, artist, lyrics, appName) {
        const path = this.buildCacheWritePath(name, artist);
        (0, fs_1.mkdirSync)((0, path_1.dirname)(path), { recursive: true });
        if ((0, fs_1.existsSync)(path))
            (0, fs_1.copyFileSync)(path, this.buildCacheBackupPath(path));
        (0, fs_1.writeFileSync)(path, `${JSON.stringify(Object.assign(Object.assign({}, lyrics), { appName: appName || "Manual import", manual: true, originalName: name, originalArtist: artist }), null, 2)}\n`, "utf8");
        return path;
    }
    restoreManualCacheFiles() {
        for (const entry of this.unifiedCache.manualEntries()) {
            try {
                const path = this.buildCacheWritePath(entry.name, entry.artist);
                if (!(0, fs_1.existsSync)(path))
                    this.writeManualCacheFile(entry.name, entry.artist, { lines: entry.lines }, entry.source);
                this.unifiedCache.remove(entry.name, entry.artist);
            }
            catch (_a) { }
        }
    }
    cacheReloadKey(name, artist) {
        return `${name || ""}::${artist || ""}`.trim().toLowerCase();
    }
    cacheReloadDisplayKey(name, artist) {
        return `${name || ""} - ${artist || ""}`.trim().toLowerCase();
    }
    cacheHasUsableLines(cache) {
        return !!cache && Array.isArray(cache.lines) && cache.lines.some((line) => String((line === null || line === void 0 ? void 0 : line.text) || "").trim());
    }
    cacheReloadExemptions() {
        var _a;
        return String(((_a = Settings_1.Settings.sources.cacheReload) === null || _a === void 0 ? void 0 : _a.exemptions) || "")
            .split(/[,\n]/g)
            .map((item) => item.trim().toLowerCase())
            .filter(Boolean);
    }
    isCacheReloadExempt(name, artist) {
        const key = this.cacheReloadKey(name, artist);
        const displayKey = this.cacheReloadDisplayKey(name, artist);
        return this.cacheReloadExemptions().some((entry) => entry === key || entry === displayKey);
    }
    incrementCacheListenCount(key) {
        const cacheReload = Settings_1.Settings.sources.cacheReload;
        if (!cacheReload.listenCounts || typeof cacheReload.listenCounts !== "object") {
            cacheReload.listenCounts = {};
        }
        cacheReload.listenCounts[key] = Math.max(0, Number(cacheReload.listenCounts[key]) || 0) + 1;
        Settings_1.Settings.save();
        return cacheReload.listenCounts[key];
    }
    observeCacheListen(name, artist, isPlaying) {
        var _a;
        const now = Date.now();
        const key = this.cacheReloadKey(name, artist);
        if (!name || key !== this.cacheListenKey) {
            this.cacheListenKey = key;
            this.cacheListenElapsedMs = 0;
            this.cacheListenLastObservedAt = now;
            this.cacheListenCounted = false;
        }
        const elapsedSinceLastObservation = Math.max(0, Math.min(5000, now - this.cacheListenLastObservedAt));
        this.cacheListenLastObservedAt = now;
        if (!name || this.cacheListenCounted || !isPlaying)
            return;
        if (!((_a = Settings_1.Settings.sources.cacheReload) === null || _a === void 0 ? void 0 : _a.enabled) || this.isCacheReloadExempt(name, artist))
            return;
        this.cacheListenElapsedMs += elapsedSinceLastObservation;
        if (this.cacheListenElapsedMs < 60000)
            return;
        this.incrementCacheListenCount(key);
        this.cacheListenCounted = true;
    }
    resetCacheListenCount(key) {
        const cacheReload = Settings_1.Settings.sources.cacheReload;
        if (!cacheReload.listenCounts || typeof cacheReload.listenCounts !== "object") {
            cacheReload.listenCounts = {};
        }
        cacheReload.listenCounts[key] = 0;
        Settings_1.Settings.save();
    }
    withSourceFetchLock(name, artist, work) {
        return __awaiter(this, void 0, void 0, function* () {
            const key = this.cacheReloadKey(name, artist);
            const previous = this.sourceFetchTails.get(key) || Promise.resolve();
            let release;
            const gate = new Promise((resolve) => { release = resolve; });
            const tail = previous.catch(() => { }).then(() => gate);
            this.sourceFetchTails.set(key, tail);
            yield previous.catch(() => { });
            try {
                return yield work();
            }
            finally {
                release();
                if (this.sourceFetchTails.get(key) === tail) {
                    this.sourceFetchTails.delete(key);
                }
            }
        });
    }
    fetchFromSources(name, artist) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.withSourceFetchLock(name, artist, () => __awaiter(this, void 0, void 0, function* () {
                let result = null;
                for (const source of this.sources) {
                    try {
                        result = yield source.getLyrics(name, artist);
                        this.lastFetchedFrom = source.getAppName();
                    }
                    catch (_a) {
                        result = null;
                    }
                    // Browser/manual selections win over automatic requests already in flight.
                    const selected = this.fetchCachedLyrics(name, artist);
                    if (selected && selected.manual && this.cacheHasUsableLines(selected)) {
                        this.lastFetchedFrom = selected.appName || "Manual cache";
                        return selected;
                    }
                    if (!result || !Array.isArray(result.lines) || !result.lines.some((line) => String((line === null || line === void 0 ? void 0 : line.text) || "").trim())) {
                        result = null;
                        continue;
                    }
                    this.cacheLyrics(name, artist, result, this.lastFetchedFrom);
                    if (result)
                        break;
                }
                return result;
            }));
        });
    }
    addSource(source) {
        this.sources.push(source);
    }
    fetchLyrics(name, artist) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            this.lastFetchedFrom = "Not fetched";
            this.lastFetchedFor = name + artist;
            const cache = this.fetchCachedLyrics(name, artist);
            const hasUsableCache = this.cacheHasUsableLines(cache);
            const cacheReload = Settings_1.Settings.sources.cacheReload;
            const reloadEnabled = !!(cacheReload === null || cacheReload === void 0 ? void 0 : cacheReload.enabled);
            const reloadKey = this.cacheReloadKey(name, artist);
            const exempt = this.isCacheReloadExempt(name, artist);
            const threshold = Math.max(1, Number(cacheReload === null || cacheReload === void 0 ? void 0 : cacheReload.listensBeforeReload) || 5);
            if (cache && hasUsableCache && (cache.manual || String(cache.appName || "").startsWith("Manual import"))) {
                this.lastFetchedFrom = `Manual cache (${cache.appName})`;
                return cache;
            }
            else if (cache && !hasUsableCache) {
                this.lastFetchedFrom = "Empty cache (rechecking)";
            }
            else if (cache && (!reloadEnabled || exempt)) {
                this.lastFetchedFrom = `${exempt ? "Cache exempt" : "Cache"} (${cache.appName})`;
                return cache;
            }
            else if (cache && reloadEnabled) {
                const listenCount = Math.max(0, Number((_a = cacheReload.listenCounts) === null || _a === void 0 ? void 0 : _a[reloadKey]) || 0);
                if (listenCount < threshold) {
                    this.lastFetchedFrom = `Cache (${cache.appName})`;
                    return cache;
                }
                this.lastFetchedFrom = "Cache recheck";
                this.resetCacheListenCount(reloadKey);
            }
            const result = yield this.fetchFromSources(name, artist);
            if (result)
                return result;
            if (cache && hasUsableCache) {
                this.lastFetchedFrom = `Cache kept (${cache.appName})`;
                return cache;
            }
            return null;
        });
    }
    researchLyricsFromAllSources(name, artist) {
        return __awaiter(this, void 0, void 0, function* () {
            this.lastFetchedFrom = "Manual source research";
            this.lastFetchedFor = name + artist;
            return this.withSourceFetchLock(name, artist, () => __awaiter(this, void 0, void 0, function* () {
                const candidates = [];
                const attempts = [];
                for (const source of this.sources) {
                    const sourceName = source.getAppName();
                    try {
                        const lyrics = yield source.getLyrics(name, artist);
                        const usable = !!lyrics && Array.isArray(lyrics.lines)
                            && lyrics.lines.some((line) => String((line === null || line === void 0 ? void 0 : line.text) || "").trim());
                        if (usable) {
                            candidates.push({ sourceName, lyrics });
                            attempts.push({ sourceName, status: "found" });
                        }
                        else {
                            attempts.push({ sourceName, status: "not-found" });
                        }
                    }
                    catch (_a) {
                        attempts.push({ sourceName, status: "error" });
                    }
                }
                return { candidates, attempts };
            }));
        });
    }
    applyResearchedLyrics(name, artist, lyrics, sourceName) {
        this.cacheManualLyrics(name, artist, lyrics, sourceName);
        this.resetCacheListenCount(this.cacheReloadKey(name, artist));
        this.lastFetchedFrom = sourceName;
        this.lastFetchedFor = name + artist;
    }
    fetchYouTubeTranscript(videoId_1, videoUrl_1) {
        return __awaiter(this, arguments, void 0, function* (videoId, videoUrl, title = "", channelName = "") {
            this.lastFetchedFrom = "Not fetched";
            this.lastFetchedFor = `${title || videoId} - ${channelName || "YouTube"}`;
            const cache = this.fetchCachedYouTubeTranscript(videoId, title, channelName);
            if (this.cacheHasUsableLines(cache)) {
                this.lastFetchedFrom = `Cache (${(cache === null || cache === void 0 ? void 0 : cache.appName) || "YouTube transcript"})`;
                return cache;
            }
            try {
                const source = new YouTubeTranscriptSource_1.YouTubeTranscriptSource();
                const result = yield source.getLyricsByVideoId(videoId, videoUrl);
                this.lastFetchedFrom = source.getAppName();
                this.cacheYouTubeTranscript(videoId, title, channelName, result, this.lastFetchedFrom);
                return result;
            }
            catch (_a) {
                this.lastFetchedFrom = "YouTube transcript unavailable";
                return null;
            }
        });
    }
    useProvidedYouTubeTranscript(videoId, lines, title = "", channelName = "") {
        const cleanLines = lines
            .map((line) => ({
            time: Math.max(0, Number(line.time) || 0),
            text: String(line.text || "").replace(/\s+/g, " ").trim()
        }))
            .filter((line) => line.text)
            .sort((a, b) => a.time - b.time);
        if (!cleanLines.length)
            return null;
        const result = { lines: cleanLines };
        this.lastFetchedFrom = "YouTube transcript (extension)";
        this.lastFetchedFor = `${title || videoId} - ${channelName || "YouTube"}`;
        this.cacheYouTubeTranscript(videoId, title, channelName, result, this.lastFetchedFrom);
        return result;
    }
    fetchCachedLyrics(name, artist) {
        const paths = this.buildCachePaths(name, artist);
        // Imports retain title capitalization; macOS can use a case-sensitive filesystem.
        try {
            const directory = (0, path_1.dirname)(paths[1] || paths[0]);
            const keys = new Set(paths.map((path) => (0, path_1.basename)(path).toLowerCase()));
            for (const filename of (0, fs_1.readdirSync)(directory).sort()) {
                if (keys.has(filename.toLowerCase()))
                    paths.push((0, path_1.join)(directory, filename));
            }
        }
        catch (_a) { }
        let emptyCache = null;
        let fileCache = null;
        for (const path of paths) {
            try {
                const cache = JSON.parse((0, fs_1.readFileSync)(path).toString());
                if (!(0, ManualCacheIdentity_1.sameCacheIdentity)(cache, name, artist))
                    continue;
                if (this.cacheHasUsableLines(cache)) {
                    if (cache.manual || String(cache.appName || "").startsWith("Manual import"))
                        return cache;
                    if (!fileCache)
                        fileCache = cache;
                }
                if (!emptyCache)
                    emptyCache = cache;
            }
            catch (_b) { }
        }
        const unified = this.unifiedCache.get(name, artist);
        return unified || fileCache || emptyCache;
    }
    hasCacheUndo(name, artist) {
        return this.unifiedCache.hasUndo(name, artist)
            || this.buildCachePaths(name, artist).some(path => {
                try {
                    const backup = JSON.parse((0, fs_1.readFileSync)(this.buildCacheBackupPath(path), "utf8"));
                    return (0, ManualCacheIdentity_1.sameCacheIdentity)(backup, name, artist);
                }
                catch (_a) {
                    return false;
                }
            });
    }
    undoLastCacheOverwrite(name, artist) {
        const unified = this.unifiedCache.undo(name, artist);
        if (unified)
            return unified;
        const paths = this.buildCachePaths(name, artist);
        for (const path of paths) {
            const backupPath = this.buildCacheBackupPath(path);
            if (!(0, fs_1.existsSync)(backupPath))
                continue;
            try {
                const backup = JSON.parse((0, fs_1.readFileSync)(backupPath).toString());
                if (!(0, ManualCacheIdentity_1.sameCacheIdentity)(backup, name, artist))
                    continue;
                (0, fs_1.copyFileSync)(backupPath, path);
                return backup;
            }
            catch (_a) {
                return null;
            }
        }
        return null;
    }
    cacheLyrics(name, artist, lyrics, appName) {
        if (appName === "Mega Cache") {
            const path = this.buildCacheWritePath(name, artist);
            if ((0, fs_1.existsSync)(path)) {
                try {
                    const previous = JSON.parse((0, fs_1.readFileSync)(path, "utf8"));
                    if (!(0, ManualCacheIdentity_1.sameCacheIdentity)(previous, name, artist) || previous.manual || String(previous.appName || "").startsWith("Manual import"))
                        return;
                }
                catch (_a) {
                    return;
                }
            }
            (0, fs_1.mkdirSync)((0, path_1.dirname)(path), { recursive: true });
            (0, fs_1.writeFileSync)(path, JSON.stringify(Object.assign(Object.assign({}, lyrics), { appName: "Mega Cache", manual: false, originalName: name, originalArtist: artist }), null, 2) + "\n", "utf8");
        }
        this.unifiedCache.set(name, artist, lyrics, appName);
    }
    cacheManualLyrics(name, artist, lyrics, appName) {
        this.unifiedCache.remove(name, artist);
        return this.writeManualCacheFile(name, artist, lyrics, appName);
    }
    exportCacheLibrary() {
        return this.unifiedCache.exportLibrary();
    }
    closeCache() {
        this.unifiedCache.close();
    }
}
exports.LyricsFetcher = LyricsFetcher;
const ManualCacheIdentity_1 = require("./ManualCacheIdentity");

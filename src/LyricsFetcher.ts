import { BaseSource, CachedSongLyrics, SongLyrics } from "./Sources/BaseSource"
import { YouTubeTranscriptSource } from "./Sources/YouTubeTranscriptSource"
import { copyFileSync, existsSync, mkdirSync, writeFileSync, readFileSync, readdirSync } from "fs"
import { dirname, basename, join } from "path"
import { Settings } from "./Settings"
import { UnifiedLyricsCache } from "./UnifiedLyricsCache"

export interface LyricsResearchCandidate {
    sourceName: string
    lyrics: SongLyrics
}

export interface LyricsResearchAttempt {
    sourceName: string
    status: "found" | "not-found" | "error"
}

export interface LyricsResearchResult {
    candidates: LyricsResearchCandidate[]
    attempts: LyricsResearchAttempt[]
}

export class LyricsFetcher {
    public sources: BaseSource[]

    public lastFetchedFrom: string
    public lastFetchedFor: string

    private cacheListenKey: string
    private cacheListenElapsedMs: number
    private cacheListenLastObservedAt: number
    private cacheListenCounted: boolean
    private sourceFetchTails: Map<string, Promise<void>>
    private unifiedCache: UnifiedLyricsCache

    constructor() {
        this.sources = []

        this.lastFetchedFrom = "Not fetched"
        this.lastFetchedFor = ""

        this.cacheListenKey = ""
        this.cacheListenElapsedMs = 0
        this.cacheListenLastObservedAt = 0
        this.cacheListenCounted = false
        this.sourceFetchTails = new Map()
        this.unifiedCache = new UnifiedLyricsCache()
        this.restoreManualCacheFiles()
    }

    private sanitizeForFilename(value: string): { sanitized: string; changed: boolean } {
        const original = value
        // Remove characters that commonly break filenames on Windows and in URLs.
        const sanitized = original
            .replace(/[\x00-\x1f\\/:*?"<>|]/g, "")
            .replace(/\s+/g, " ")
            .trim()
        return { sanitized, changed: sanitized !== original }
    }

    private buildCachePaths(name: string, artist: string): string[] {
        if (this.isYouTubeCacheKey(name, artist)) {
            return [`./cache/youtube/${this.youtubeCacheKey(name)}.json`]
        }

        const legacy = `./cache/${name}-${artist}.json`

        const nameSan = this.sanitizeForFilename(name)
        const artistSan = this.sanitizeForFilename(artist)

        const sanitizedKey = `${nameSan.sanitized}-${artistSan.sanitized}`
        const sanitized = `./cache/${sanitizedKey}.json`

        const changed = nameSan.changed || artistSan.changed
        const lowered = changed ? `./cache/${sanitizedKey.toLowerCase()}.json` : null

        const safeLegacy = !/[\\/\x00-\x1f]/.test(name + artist) ? [legacy] : []
        return [this.buildCacheWritePath(name, artist), ...safeLegacy, sanitized, ...(lowered ? [lowered] : [])]
    }

    private buildCacheWritePath(name: string, artist: string): string {
        if (this.isYouTubeCacheKey(name, artist)) {
            return `./cache/youtube/${this.youtubeCacheKey(name)}.json`
        }

        const nameSan = this.sanitizeForFilename(name)
        const artistSan = this.sanitizeForFilename(artist)

        const key = `${nameSan.sanitized}-${artistSan.sanitized}`
        const changed = nameSan.changed || artistSan.changed

        // Only force lowercase when we had to strip characters.
        const finalKey = changed ? key.toLowerCase() : key

        return `./cache/${manualCacheFilename(name, artist)}`
    }

    private isYouTubeCacheKey(name: string, artist: string): boolean {
        return String(name || "").startsWith("YouTube-") && artist === "Transcript"
    }

    private youtubeCacheKey(name: string): string {
        const videoId = String(name || "").replace(/^YouTube-/, "")
        const sanitized = this.sanitizeForFilename(videoId).sanitized

        return sanitized || "unknown-video"
    }

    private buildYouTubeCachePaths(videoId: string, title: string, channelName: string): string[] {
        const titleSan = this.sanitizeForFilename(title || `YouTube-${videoId}`)
        const channelSan = this.sanitizeForFilename(channelName || "YouTube")
        const readableKey = `${titleSan.sanitized}-${channelSan.sanitized}`
        const finalReadableKey = titleSan.changed || channelSan.changed
            ? readableKey.toLowerCase()
            : readableKey
        const readablePath = `./cache/youtube/${finalReadableKey || this.youtubeCacheKey(`YouTube-${videoId}`)}.json`
        const legacyPath = `./cache/youtube/${this.youtubeCacheKey(`YouTube-${videoId}`)}.json`

        return readablePath === legacyPath ? [readablePath] : [readablePath, legacyPath]
    }

    private fetchCachedYouTubeTranscript(videoId: string, title: string, channelName: string): CachedSongLyrics | null {
        const paths = this.buildYouTubeCachePaths(videoId, title, channelName)
        let emptyCache: CachedSongLyrics | null = null
        let fileCache: CachedSongLyrics | null = null

        for (const [index, path] of paths.entries()) {
            try {
                const cache = JSON.parse(readFileSync(path).toString()) as CachedSongLyrics

                if (this.cacheHasUsableLines(cache)) {
                    if (cache.manual || String(cache.appName || "").startsWith("Manual import")) return cache
                    if (index > 0 && !existsSync(paths[0])) {
                        this.cacheYouTubeTranscript(videoId, title, channelName, cache, cache.appName || "YouTube transcript")
                    }
                    if (!fileCache) fileCache = cache
                }

                if (!emptyCache) emptyCache = cache
            } catch {}
        }

        const unified = this.unifiedCache.get(`YouTube-${videoId}`, "Transcript")
            || this.unifiedCache.get(title, channelName)
        return unified || fileCache || emptyCache
    }

    private cacheYouTubeTranscript(
        videoId: string,
        title: string,
        channelName: string,
        lyrics: SongLyrics,
        appName: string
    ): void {
        this.unifiedCache.set(`YouTube-${videoId}`, "Transcript", lyrics, appName)
    }

    private buildCacheBackupPath(path: string): string {
        return `${path}.bak`
    }

    private writeManualCacheFile(name: string, artist: string, lyrics: SongLyrics, appName: string): string {
        const path = this.buildCacheWritePath(name, artist)
        mkdirSync(dirname(path), { recursive: true })
        if (existsSync(path)) copyFileSync(path, this.buildCacheBackupPath(path))
        writeFileSync(path, `${JSON.stringify({
            ...lyrics,
            appName: appName || "Manual import",
            manual: true,
            originalName: name,
            originalArtist: artist
        }, null, 2)}\n`, "utf8")
        return path
    }

    private restoreManualCacheFiles(): void {
        for (const entry of this.unifiedCache.manualEntries()) {
            try {
                const path = this.buildCacheWritePath(entry.name, entry.artist)
                if (!existsSync(path)) this.writeManualCacheFile(entry.name, entry.artist, { lines: entry.lines }, entry.source)
                this.unifiedCache.remove(entry.name, entry.artist)
            } catch {}
        }
    }

    private cacheReloadKey(name: string, artist: string): string {
        return `${name || ""}::${artist || ""}`.trim().toLowerCase()
    }

    private cacheReloadDisplayKey(name: string, artist: string): string {
        return `${name || ""} - ${artist || ""}`.trim().toLowerCase()
    }

    private cacheHasUsableLines(cache: CachedSongLyrics | null): boolean {
        return !!cache && Array.isArray(cache.lines) && cache.lines.some((line) => String(line?.text || "").trim())
    }

    private cacheReloadExemptions(): string[] {
        return String(Settings.sources.cacheReload?.exemptions || "")
            .split(/[,\n]/g)
            .map((item) => item.trim().toLowerCase())
            .filter(Boolean)
    }

    private isCacheReloadExempt(name: string, artist: string): boolean {
        const key = this.cacheReloadKey(name, artist)
        const displayKey = this.cacheReloadDisplayKey(name, artist)

        return this.cacheReloadExemptions().some((entry) => entry === key || entry === displayKey)
    }

    private incrementCacheListenCount(key: string): number {
        const cacheReload = Settings.sources.cacheReload

        if (!cacheReload.listenCounts || typeof cacheReload.listenCounts !== "object") {
            cacheReload.listenCounts = {}
        }

        cacheReload.listenCounts[key] = Math.max(0, Number(cacheReload.listenCounts[key]) || 0) + 1
        Settings.save()

        return cacheReload.listenCounts[key]
    }

    public observeCacheListen(name: string, artist: string, isPlaying: boolean): void {
        const now = Date.now()
        const key = this.cacheReloadKey(name, artist)

        if (!name || key !== this.cacheListenKey) {
            this.cacheListenKey = key
            this.cacheListenElapsedMs = 0
            this.cacheListenLastObservedAt = now
            this.cacheListenCounted = false
        }

        const elapsedSinceLastObservation = Math.max(0, Math.min(5000, now - this.cacheListenLastObservedAt))
        this.cacheListenLastObservedAt = now

        if (!name || this.cacheListenCounted || !isPlaying) return
        if (!Settings.sources.cacheReload?.enabled || this.isCacheReloadExempt(name, artist)) return

        this.cacheListenElapsedMs += elapsedSinceLastObservation

        if (this.cacheListenElapsedMs < 60000) return

        this.incrementCacheListenCount(key)
        this.cacheListenCounted = true
    }

    private resetCacheListenCount(key: string): void {
        const cacheReload = Settings.sources.cacheReload

        if (!cacheReload.listenCounts || typeof cacheReload.listenCounts !== "object") {
            cacheReload.listenCounts = {}
        }

        cacheReload.listenCounts[key] = 0
        Settings.save()
    }

    private async withSourceFetchLock<T>(name: string, artist: string, work: () => Promise<T>): Promise<T> {
        const key = this.cacheReloadKey(name, artist)
        const previous = this.sourceFetchTails.get(key) || Promise.resolve()
        let release!: () => void
        const gate = new Promise<void>((resolve) => { release = resolve })
        const tail = previous.catch(() => {}).then(() => gate)

        this.sourceFetchTails.set(key, tail)
        await previous.catch(() => {})

        try {
            return await work()
        } finally {
            release()

            if (this.sourceFetchTails.get(key) === tail) {
                this.sourceFetchTails.delete(key)
            }
        }
    }

    private async fetchFromSources(name: string, artist: string): Promise<SongLyrics | null> {
        return this.withSourceFetchLock(name, artist, async () => {
            let result: SongLyrics | null = null

            for (const source of this.sources) {
                try {
                    result = await source.getLyrics(name, artist)

                    this.lastFetchedFrom = source.getAppName()

                } catch { result = null }

                // Browser/manual selections win over automatic requests already in flight.
                const selected = this.fetchCachedLyrics(name, artist)
                if (selected && selected.manual && this.cacheHasUsableLines(selected)) {
                    this.lastFetchedFrom = selected.appName || "Manual cache"
                    return selected
                }
                if (!result || !Array.isArray(result.lines) || !result.lines.some((line) => String(line?.text || "").trim())) {
                    result = null
                    continue
                }
                this.cacheLyrics(name, artist, result, this.lastFetchedFrom)

                if (result) break
            }

            return result
        })
    }

    public addSource(source: BaseSource): void {
        this.sources.push(source)
    }

    public async fetchLyrics(name: string, artist: string): Promise<SongLyrics | null> {
        this.lastFetchedFrom = "Not fetched"
        this.lastFetchedFor = name + artist

        const cache = this.fetchCachedLyrics(name, artist)
        const hasUsableCache = this.cacheHasUsableLines(cache)
        const cacheReload = Settings.sources.cacheReload
        const reloadEnabled = !!cacheReload?.enabled
        const reloadKey = this.cacheReloadKey(name, artist)
        const exempt = this.isCacheReloadExempt(name, artist)
        const threshold = Math.max(1, Number(cacheReload?.listensBeforeReload) || 5)

        if (cache && hasUsableCache && (cache.manual || String(cache.appName || "").startsWith("Manual import"))) {
            this.lastFetchedFrom = `Manual cache (${cache.appName})`
            return cache
        } else if (cache && !hasUsableCache) {
            this.lastFetchedFrom = "Empty cache (rechecking)"
        } else if (cache && (!reloadEnabled || exempt)) {
            this.lastFetchedFrom = `${exempt ? "Cache exempt" : "Cache"} (${cache.appName})`

            return cache
        } else if (cache && reloadEnabled) {
            const listenCount = Math.max(0, Number(cacheReload.listenCounts?.[reloadKey]) || 0)

            if (listenCount < threshold) {
                this.lastFetchedFrom = `Cache (${cache.appName})`

                return cache
            }

            this.lastFetchedFrom = "Cache recheck"
            this.resetCacheListenCount(reloadKey)
        }

        const result = await this.fetchFromSources(name, artist)

        if (result) return result

        if (cache && hasUsableCache) {
            this.lastFetchedFrom = `Cache kept (${cache.appName})`

            return cache
        }

        return null
    }

    public async researchLyricsFromAllSources(name: string, artist: string): Promise<LyricsResearchResult> {
        this.lastFetchedFrom = "Manual source research"
        this.lastFetchedFor = name + artist

        return this.withSourceFetchLock(name, artist, async () => {
            const candidates: LyricsResearchCandidate[] = []
            const attempts: LyricsResearchAttempt[] = []

            for (const source of this.sources) {
                const sourceName = source.getAppName()

                try {
                    const lyrics = await source.getLyrics(name, artist)
                    const usable = !!lyrics && Array.isArray(lyrics.lines)
                        && lyrics.lines.some((line) => String(line?.text || "").trim())

                    if (usable) {
                        candidates.push({ sourceName, lyrics })
                        attempts.push({ sourceName, status: "found" })
                    } else {
                        attempts.push({ sourceName, status: "not-found" })
                    }
                } catch {
                    attempts.push({ sourceName, status: "error" })
                }
            }

            return { candidates, attempts }
        })
    }

    public applyResearchedLyrics(name: string, artist: string, lyrics: SongLyrics, sourceName: string): void {
        this.cacheManualLyrics(name, artist, lyrics, sourceName)
        this.resetCacheListenCount(this.cacheReloadKey(name, artist))
        this.lastFetchedFrom = sourceName
        this.lastFetchedFor = name + artist
    }

    public async fetchYouTubeTranscript(videoId: string, videoUrl?: string, title = "", channelName = ""): Promise<SongLyrics | null> {
        this.lastFetchedFrom = "Not fetched"
        this.lastFetchedFor = `${title || videoId} - ${channelName || "YouTube"}`

        const cache = this.fetchCachedYouTubeTranscript(videoId, title, channelName)

        if (this.cacheHasUsableLines(cache)) {
            this.lastFetchedFrom = `Cache (${cache?.appName || "YouTube transcript"})`

            return cache
        }

        try {
            const source = new YouTubeTranscriptSource()
            const result = await source.getLyricsByVideoId(videoId, videoUrl)

            this.lastFetchedFrom = source.getAppName()
            this.cacheYouTubeTranscript(videoId, title, channelName, result, this.lastFetchedFrom)

            return result
        } catch {
            this.lastFetchedFrom = "YouTube transcript unavailable"

            return null
        }
    }

    public useProvidedYouTubeTranscript(
        videoId: string,
        lines: { time: number; text: string }[],
        title = "",
        channelName = ""
    ): SongLyrics | null {
        const cleanLines = lines
            .map((line) => ({
                time: Math.max(0, Number(line.time) || 0),
                text: String(line.text || "").replace(/\s+/g, " ").trim()
            }))
            .filter((line) => line.text)
            .sort((a, b) => a.time - b.time)

        if (!cleanLines.length) return null

        const result = { lines: cleanLines }

        this.lastFetchedFrom = "YouTube transcript (extension)"
        this.lastFetchedFor = `${title || videoId} - ${channelName || "YouTube"}`
        this.cacheYouTubeTranscript(videoId, title, channelName, result, this.lastFetchedFrom)

        return result
    }

    public fetchCachedLyrics(name: string, artist: string): CachedSongLyrics | null {
        const paths = this.buildCachePaths(name, artist)
        // Imports retain title capitalization; macOS can use a case-sensitive filesystem.
        try {
            const directory = dirname(paths[1] || paths[0])
            const keys = new Set(paths.map((path) => basename(path).toLowerCase()))
            for (const filename of readdirSync(directory).sort()) {
                if (keys.has(filename.toLowerCase())) paths.push(join(directory, filename))
            }
        } catch {}
        let emptyCache: CachedSongLyrics | null = null
        let fileCache: CachedSongLyrics | null = null

        for (const path of paths) {
            try {
                const cache = JSON.parse(readFileSync(path).toString()) as CachedSongLyrics
                if (!sameCacheIdentity(cache, name, artist)) continue

                if (this.cacheHasUsableLines(cache)) {
                    if (cache.manual || String(cache.appName || "").startsWith("Manual import")) return cache
                    if (!fileCache) fileCache = cache
                }
                if (!emptyCache) emptyCache = cache
            } catch {}
        }

        const unified = this.unifiedCache.get(name, artist)
        return unified || fileCache || emptyCache
    }

    public hasCacheUndo(name: string, artist: string): boolean {
        return this.unifiedCache.hasUndo(name, artist)
            || this.buildCachePaths(name, artist).some(path => {
                try {
                    const backup = JSON.parse(readFileSync(this.buildCacheBackupPath(path), "utf8"))
                    return sameCacheIdentity(backup, name, artist)
                } catch { return false }
            })
    }

    public undoLastCacheOverwrite(name: string, artist: string): CachedSongLyrics | null {
        const unified = this.unifiedCache.undo(name, artist)
        if (unified) return unified

        const paths = this.buildCachePaths(name, artist)

        for (const path of paths) {
            const backupPath = this.buildCacheBackupPath(path)

            if (!existsSync(backupPath)) continue

            try {
                const backup = JSON.parse(readFileSync(backupPath).toString()) as CachedSongLyrics
                if (!sameCacheIdentity(backup, name, artist)) continue
                copyFileSync(backupPath, path)
                return backup
            } catch {
                return null
            }
        }

        return null
    }

    public cacheLyrics(name: string, artist: string, lyrics: SongLyrics, appName: string): void {
        if (appName === "Mega Cache") {
            const path = this.buildCacheWritePath(name, artist)
            if (existsSync(path)) {
                try {
                    const previous = JSON.parse(readFileSync(path, "utf8")) as CachedSongLyrics
                    if (!sameCacheIdentity(previous, name, artist) || previous.manual || String(previous.appName || "").startsWith("Manual import")) return
                } catch { return }
            }
            mkdirSync(dirname(path), {recursive:true})
            writeFileSync(path, JSON.stringify({...lyrics, appName:"Mega Cache", manual:false, originalName:name, originalArtist:artist}, null, 2) + "\n", "utf8")
        }
        this.unifiedCache.set(name, artist, lyrics, appName)
    }

    public cacheManualLyrics(name: string, artist: string, lyrics: SongLyrics, appName: string): string {
        this.unifiedCache.remove(name, artist)
        return this.writeManualCacheFile(name, artist, lyrics, appName)
    }

    public exportCacheLibrary() {
        return this.unifiedCache.exportLibrary()
    }

    public closeCache(): void {
        this.unifiedCache.close()
    }
}
import { manualCacheFilename, sameCacheIdentity } from "./ManualCacheIdentity"

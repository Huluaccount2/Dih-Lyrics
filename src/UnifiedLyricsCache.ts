import { DatabaseSync } from "node:sqlite"
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync } from "node:fs"
import { basename, dirname, join, relative } from "node:path"
import { CachedSongLyrics, SongLyrics } from "./Sources/BaseSource"

interface CacheRow {
    cache_key: string
    name: string
    artist: string
    app_name: string
    lines: string
    backup_app_name: string | null
    backup_lines: string | null
    updated_at: number
}

export interface PortableCacheEntry {
    name: string
    artist: string
    source: string
    lines: { time: number; text: string }[]
}

export interface PortableLyricsLibrary {
    version: 1
    songs: Record<string, PortableCacheEntry & { kind: "song" | "youtube"; manual: boolean; videoId?: string }>
    skippedFiles: string[]
}

export class UnifiedLyricsCache {
    private readonly database: DatabaseSync

    constructor(private readonly databasePath = "./cache/cache.db") {
        mkdirSync(dirname(databasePath), { recursive: true })
        this.database = new DatabaseSync(databasePath)
        this.database.exec("PRAGMA journal_mode = DELETE; PRAGMA busy_timeout = 3000;")
        this.database.exec(`
            CREATE TABLE IF NOT EXISTS lyrics (
                cache_key TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                artist TEXT NOT NULL,
                app_name TEXT NOT NULL,
                lines TEXT NOT NULL,
                backup_app_name TEXT,
                backup_lines TEXT,
                updated_at INTEGER NOT NULL
            );
            CREATE INDEX IF NOT EXISTS lyrics_updated_at ON lyrics(updated_at);
        `)
        this.migrateLegacyCacheKeys()
        this.migrateLegacyDirectory(dirname(databasePath))
    }

    public get(name: string, artist: string): CachedSongLyrics | null {
        const row = this.database.prepare("SELECT * FROM lyrics WHERE cache_key = ?").get(this.key(name, artist)) as unknown as CacheRow | undefined
        if (!row) return null
        try {
            return { lines: JSON.parse(row.lines), appName: row.app_name, originalName: row.name, originalArtist: row.artist } as CachedSongLyrics
        } catch {
            return null
        }
    }

    public set(name: string, artist: string, lyrics: SongLyrics, appName: string): void {
        const cleanLines = this.cleanLines(lyrics.lines)
        if (!name.trim() || !artist.trim() || !cleanLines.length) return
        this.database.prepare(`
            INSERT INTO lyrics (cache_key, name, artist, app_name, lines, backup_app_name, backup_lines, updated_at)
            VALUES (?, ?, ?, ?, ?, NULL, NULL, ?)
            ON CONFLICT(cache_key) DO UPDATE SET
                backup_app_name = lyrics.app_name,
                backup_lines = lyrics.lines,
                name = excluded.name,
                artist = excluded.artist,
                app_name = excluded.app_name,
                lines = excluded.lines,
                updated_at = excluded.updated_at
        `).run(this.key(name, artist), name.trim(), artist.trim(), appName || "unknown", JSON.stringify(cleanLines), Date.now())
    }

    public hasUndo(name: string, artist: string): boolean {
        const row = this.database.prepare("SELECT backup_lines FROM lyrics WHERE cache_key = ?").get(this.key(name, artist)) as { backup_lines?: string | null } | undefined
        return !!row?.backup_lines
    }

    public undo(name: string, artist: string): CachedSongLyrics | null {
        const row = this.database.prepare("SELECT * FROM lyrics WHERE cache_key = ?").get(this.key(name, artist)) as unknown as CacheRow | undefined
        if (!row?.backup_lines) return null
        this.database.prepare(`
            UPDATE lyrics SET app_name = COALESCE(backup_app_name, app_name), lines = backup_lines,
                backup_app_name = app_name, backup_lines = lines, updated_at = ? WHERE cache_key = ?
        `).run(Date.now(), this.key(name, artist))
        return this.get(name, artist)
    }

    public export(limit = 10_000): PortableCacheEntry[] {
        const rows = this.database.prepare("SELECT name, artist, app_name, lines FROM lyrics ORDER BY updated_at DESC LIMIT ?").all(Math.max(1, Math.min(50_000, limit))) as unknown as CacheRow[]
        return rows.flatMap((row) => {
            try {
                return [{ name: row.name, artist: row.artist, source: row.app_name, lines: this.cleanLines(JSON.parse(row.lines)) }]
            } catch {
                return []
            }
        })
    }

    public exportLibrary(): PortableLyricsLibrary {
        const library: PortableLyricsLibrary = { version: 1, songs: Object.create(null), skippedFiles: [] }
        const add = (name: string, artist: string, source: string, value: unknown, manual: boolean, videoId?: string, youtube = false): void => {
            if (!name || !artist || !Array.isArray(value)) return
            const key = youtube
                ? `youtube:${videoId && videoId !== "manual" ? videoId : this.key(name, artist)}`
                : this.key(name, artist)
            if (library.songs[key] && !manual) return
            const lines = value.map((line) => {
                const time = Number(line?.time)
                if (!Number.isFinite(time) || time < 0 || typeof line?.text !== "string") throw new Error("Invalid timed lyric")
                return { time, text: line.text }
            }).sort((left, right) => left.time - right.time)
            library.songs[key] = {
                name, artist, source, lines,
                kind: youtube ? "youtube" : "song", manual,
                ...(youtube && videoId ? { videoId } : {})
            }
        }
        const rows = this.database.prepare("SELECT name, artist, app_name, lines FROM lyrics ORDER BY cache_key").all() as unknown as CacheRow[]
        for (const row of rows) {
            try {
                const videoId = row.name.startsWith("YouTube-") && row.artist === "Transcript" ? row.name.slice(8) : undefined
                add(row.name, row.artist, row.app_name, JSON.parse(row.lines), row.app_name.startsWith("Manual import"), videoId, !!videoId)
            } catch {
                library.skippedFiles.push(`Database entry: ${row.name} - ${row.artist}`)
            }
        }
        const cacheDirectory = dirname(this.databasePath)
        const walk = (directory: string): void => {
            for (const file of readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
                const path = join(directory, file.name)
                if (file.isDirectory()) { walk(path); continue }
                if (!file.isFile() || !file.name.toLowerCase().endsWith(".json")) continue
                try {
                    const data = JSON.parse(readFileSync(path, "utf8").replace(/^\uFEFF/, ""))
                    const fallback = basename(path, ".json")
                    const separator = fallback.lastIndexOf("-")
                    const name = String(data.originalName || data.songName || data.videoTitle || (separator > 0 ? fallback.slice(0, separator) : "")).trim()
                    const artist = String(data.originalArtist || data.songArtist || data.channelName || (separator > 0 ? fallback.slice(separator + 1) : "")).trim()
                    const youtube = relative(cacheDirectory, path).split(/[\\/]/)[0].toLowerCase() === "youtube"
                    add(name, artist, String(data.appName || "Legacy cache"), data.lines,
                        data.manual === true || String(data.appName || "").startsWith("Manual import"),
                        youtube && data.videoId ? String(data.videoId) : undefined, youtube)
                } catch {
                    library.skippedFiles.push(relative(cacheDirectory, path))
                }
            }
        }
        walk(cacheDirectory)
        return library
    }

    public manualEntries(): PortableCacheEntry[] {
        const rows = this.database.prepare("SELECT * FROM lyrics WHERE app_name LIKE 'Manual import%'").all() as unknown as CacheRow[]
        return rows.flatMap((row) => {
            try {
                return [{ name: row.name, artist: row.artist, source: row.app_name, lines: this.cleanLines(JSON.parse(row.lines)) }]
            } catch {
                return []
            }
        })
    }

    public remove(name: string, artist: string): void {
        this.database.prepare("DELETE FROM lyrics WHERE cache_key = ?").run(this.key(name, artist))
    }

    public close(): void {
        this.database.close()
    }

    private migrateLegacyDirectory(cacheDirectory: string): void {
        const files: string[] = []
        const walk = (directory: string): void => {
            try {
                for (const entry of readdirSync(directory, { withFileTypes: true })) {
                    const path = join(directory, entry.name)
                    if (entry.isDirectory()) walk(path)
                    else if (entry.isFile() && entry.name.toLowerCase().endsWith(".json")) files.push(path)
                }
            } catch {}
        }
        walk(cacheDirectory)

        for (const path of files) {
            try {
                const data = JSON.parse(readFileSync(path, "utf8")) as Record<string, unknown>
                const fallback = basename(path, ".json")
                const separator = fallback.lastIndexOf("-")
                const isYouTube = dirname(path).toLowerCase().endsWith(`${join("cache", "youtube")}`.toLowerCase())
                const name = String(data.originalName || data.songName || data.videoTitle || (separator > 0 ? fallback.slice(0, separator) : "")).trim()
                const artist = String(data.originalArtist || data.songArtist || data.channelName || (separator > 0 ? fallback.slice(separator + 1) : "")).trim()
                const lines = this.cleanLines(data.lines)
                if (!name || !artist || !lines.length) continue
                const manual = data.manual === true || String(data.appName || "").startsWith("Manual import")
                if (manual) continue
                const cacheName = isYouTube && data.videoId ? `YouTube-${String(data.videoId)}` : name
                const cacheArtist = isYouTube && data.videoId ? "Transcript" : artist
                if (!this.get(cacheName, cacheArtist)) this.set(cacheName, cacheArtist, { lines }, String(data.appName || "Legacy cache"))
                unlinkSync(path)
                if (existsSync(`${path}.bak`)) unlinkSync(`${path}.bak`)
            } catch {}
        }
    }

    private migrateLegacyCacheKeys(): void {
        const rows = this.database.prepare("SELECT * FROM lyrics WHERE cache_key NOT LIKE 'v2:%'").all() as unknown as CacheRow[]
        const insert = this.database.prepare(`
            INSERT INTO lyrics (cache_key, name, artist, app_name, lines, backup_app_name, backup_lines, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(cache_key) DO NOTHING
        `)
        this.database.exec("BEGIN")
        try {
            for (const row of rows) {
                insert.run(
                    this.key(row.name, row.artist),
                    row.name,
                    row.artist,
                    row.app_name,
                    row.lines,
                    row.backup_app_name,
                    row.backup_lines,
                    row.updated_at
                )
            }
            this.database.exec("DELETE FROM lyrics WHERE cache_key NOT LIKE 'v2:%'")
            this.database.exec("COMMIT")
        } catch (error) {
            this.database.exec("ROLLBACK")
            throw error
        }
    }

    private key(name: string, artist: string): string {
        const normalize = (value: string) => value.normalize("NFKC").replace(/\s+/g, " ").toLowerCase().trim()
        return `v2:${normalize(name)}\u0000${normalize(artist)}`
    }

    private cleanLines(value: unknown): { time: number; text: string }[] {
        if (!Array.isArray(value)) return []
        return value.slice(0, 50_000).map((line) => ({
            time: Math.max(0, Math.round(Number(line?.time) || 0)),
            text: String(line?.text || "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim()
        })).filter((line) => line.text).sort((left, right) => left.time - right.time)
    }
}

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UnifiedLyricsCache = void 0;
const node_sqlite_1 = require("node:sqlite");
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
class UnifiedLyricsCache {
    constructor(databasePath = "./cache/cache.db") {
        this.databasePath = databasePath;
        (0, node_fs_1.mkdirSync)((0, node_path_1.dirname)(databasePath), { recursive: true });
        this.database = new node_sqlite_1.DatabaseSync(databasePath);
        this.database.exec("PRAGMA journal_mode = DELETE; PRAGMA busy_timeout = 3000;");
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
        `);
        this.migrateLegacyCacheKeys();
        this.migrateLegacyDirectory((0, node_path_1.dirname)(databasePath));
    }
    get(name, artist) {
        const row = this.database.prepare("SELECT * FROM lyrics WHERE cache_key = ?").get(this.key(name, artist));
        if (!row)
            return null;
        try {
            return { lines: JSON.parse(row.lines), appName: row.app_name, originalName: row.name, originalArtist: row.artist };
        }
        catch (_a) {
            return null;
        }
    }
    set(name, artist, lyrics, appName) {
        const cleanLines = this.cleanLines(lyrics.lines);
        if (!name.trim() || !artist.trim() || !cleanLines.length)
            return;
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
        `).run(this.key(name, artist), name.trim(), artist.trim(), appName || "unknown", JSON.stringify(cleanLines), Date.now());
    }
    hasUndo(name, artist) {
        const row = this.database.prepare("SELECT backup_lines FROM lyrics WHERE cache_key = ?").get(this.key(name, artist));
        return !!(row === null || row === void 0 ? void 0 : row.backup_lines);
    }
    undo(name, artist) {
        const row = this.database.prepare("SELECT * FROM lyrics WHERE cache_key = ?").get(this.key(name, artist));
        if (!(row === null || row === void 0 ? void 0 : row.backup_lines))
            return null;
        this.database.prepare(`
            UPDATE lyrics SET app_name = COALESCE(backup_app_name, app_name), lines = backup_lines,
                backup_app_name = app_name, backup_lines = lines, updated_at = ? WHERE cache_key = ?
        `).run(Date.now(), this.key(name, artist));
        return this.get(name, artist);
    }
    export(limit = 10000) {
        const rows = this.database.prepare("SELECT name, artist, app_name, lines FROM lyrics ORDER BY updated_at DESC LIMIT ?").all(Math.max(1, Math.min(50000, limit)));
        return rows.flatMap((row) => {
            try {
                return [{ name: row.name, artist: row.artist, source: row.app_name, lines: this.cleanLines(JSON.parse(row.lines)) }];
            }
            catch (_a) {
                return [];
            }
        });
    }
    exportLibrary() {
        const library = { version: 1, songs: Object.create(null), skippedFiles: [] };
        const add = (name, artist, source, value, manual, videoId, youtube = false) => {
            if (!name || !artist || !Array.isArray(value))
                return;
            const key = youtube
                ? `youtube:${videoId && videoId !== "manual" ? videoId : this.key(name, artist)}`
                : this.key(name, artist);
            if (library.songs[key] && !manual)
                return;
            const lines = value.map((line) => {
                const time = Number(line === null || line === void 0 ? void 0 : line.time);
                if (!Number.isFinite(time) || time < 0 || typeof (line === null || line === void 0 ? void 0 : line.text) !== "string")
                    throw new Error("Invalid timed lyric");
                return { time, text: line.text };
            }).sort((left, right) => left.time - right.time);
            library.songs[key] = Object.assign({ name, artist, source, lines, kind: youtube ? "youtube" : "song", manual }, (youtube && videoId ? { videoId } : {}));
        };
        const rows = this.database.prepare("SELECT name, artist, app_name, lines FROM lyrics ORDER BY cache_key").all();
        for (const row of rows) {
            try {
                const videoId = row.name.startsWith("YouTube-") && row.artist === "Transcript" ? row.name.slice(8) : undefined;
                add(row.name, row.artist, row.app_name, JSON.parse(row.lines), row.app_name.startsWith("Manual import"), videoId, !!videoId);
            }
            catch (_a) {
                library.skippedFiles.push(`Database entry: ${row.name} - ${row.artist}`);
            }
        }
        const cacheDirectory = (0, node_path_1.dirname)(this.databasePath);
        const walk = (directory) => {
            for (const file of (0, node_fs_1.readdirSync)(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
                const path = (0, node_path_1.join)(directory, file.name);
                if (file.isDirectory()) {
                    walk(path);
                    continue;
                }
                if (!file.isFile() || !file.name.toLowerCase().endsWith(".json"))
                    continue;
                try {
                    const data = JSON.parse((0, node_fs_1.readFileSync)(path, "utf8").replace(/^\uFEFF/, ""));
                    const fallback = (0, node_path_1.basename)(path, ".json");
                    const separator = fallback.lastIndexOf("-");
                    const name = String(data.originalName || data.songName || data.videoTitle || (separator > 0 ? fallback.slice(0, separator) : "")).trim();
                    const artist = String(data.originalArtist || data.songArtist || data.channelName || (separator > 0 ? fallback.slice(separator + 1) : "")).trim();
                    const youtube = (0, node_path_1.relative)(cacheDirectory, path).split(/[\\/]/)[0].toLowerCase() === "youtube";
                    add(name, artist, String(data.appName || "Legacy cache"), data.lines, data.manual === true || String(data.appName || "").startsWith("Manual import"), youtube && data.videoId ? String(data.videoId) : undefined, youtube);
                }
                catch (_a) {
                    library.skippedFiles.push((0, node_path_1.relative)(cacheDirectory, path));
                }
            }
        };
        walk(cacheDirectory);
        return library;
    }
    manualEntries() {
        const rows = this.database.prepare("SELECT * FROM lyrics WHERE app_name LIKE 'Manual import%'").all();
        return rows.flatMap((row) => {
            try {
                return [{ name: row.name, artist: row.artist, source: row.app_name, lines: this.cleanLines(JSON.parse(row.lines)) }];
            }
            catch (_a) {
                return [];
            }
        });
    }
    remove(name, artist) {
        this.database.prepare("DELETE FROM lyrics WHERE cache_key = ?").run(this.key(name, artist));
    }
    close() {
        this.database.close();
    }
    migrateLegacyDirectory(cacheDirectory) {
        const files = [];
        const walk = (directory) => {
            try {
                for (const entry of (0, node_fs_1.readdirSync)(directory, { withFileTypes: true })) {
                    const path = (0, node_path_1.join)(directory, entry.name);
                    if (entry.isDirectory())
                        walk(path);
                    else if (entry.isFile() && entry.name.toLowerCase().endsWith(".json"))
                        files.push(path);
                }
            }
            catch (_a) { }
        };
        walk(cacheDirectory);
        for (const path of files) {
            try {
                const data = JSON.parse((0, node_fs_1.readFileSync)(path, "utf8"));
                const fallback = (0, node_path_1.basename)(path, ".json");
                const separator = fallback.lastIndexOf("-");
                const isYouTube = (0, node_path_1.dirname)(path).toLowerCase().endsWith(`${(0, node_path_1.join)("cache", "youtube")}`.toLowerCase());
                const name = String(data.originalName || data.songName || data.videoTitle || (separator > 0 ? fallback.slice(0, separator) : "")).trim();
                const artist = String(data.originalArtist || data.songArtist || data.channelName || (separator > 0 ? fallback.slice(separator + 1) : "")).trim();
                const lines = this.cleanLines(data.lines);
                if (!name || !artist || !lines.length)
                    continue;
                const manual = data.manual === true || String(data.appName || "").startsWith("Manual import");
                if (manual)
                    continue;
                const cacheName = isYouTube && data.videoId ? `YouTube-${String(data.videoId)}` : name;
                const cacheArtist = isYouTube && data.videoId ? "Transcript" : artist;
                if (!this.get(cacheName, cacheArtist))
                    this.set(cacheName, cacheArtist, { lines }, String(data.appName || "Legacy cache"));
                (0, node_fs_1.unlinkSync)(path);
                if ((0, node_fs_1.existsSync)(`${path}.bak`))
                    (0, node_fs_1.unlinkSync)(`${path}.bak`);
            }
            catch (_a) { }
        }
    }
    migrateLegacyCacheKeys() {
        const rows = this.database.prepare("SELECT * FROM lyrics WHERE cache_key NOT LIKE 'v2:%'").all();
        const insert = this.database.prepare(`
            INSERT INTO lyrics (cache_key, name, artist, app_name, lines, backup_app_name, backup_lines, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(cache_key) DO NOTHING
        `);
        this.database.exec("BEGIN");
        try {
            for (const row of rows) {
                insert.run(this.key(row.name, row.artist), row.name, row.artist, row.app_name, row.lines, row.backup_app_name, row.backup_lines, row.updated_at);
            }
            this.database.exec("DELETE FROM lyrics WHERE cache_key NOT LIKE 'v2:%'");
            this.database.exec("COMMIT");
        }
        catch (error) {
            this.database.exec("ROLLBACK");
            throw error;
        }
    }
    key(name, artist) {
        const normalize = (value) => value.normalize("NFKC").replace(/\s+/g, " ").toLowerCase().trim();
        return `v2:${normalize(name)}\u0000${normalize(artist)}`;
    }
    cleanLines(value) {
        if (!Array.isArray(value))
            return [];
        return value.slice(0, 50000).map((line) => ({
            time: Math.max(0, Math.round(Number(line === null || line === void 0 ? void 0 : line.time) || 0)),
            text: String((line === null || line === void 0 ? void 0 : line.text) || "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim()
        })).filter((line) => line.text).sort((left, right) => left.time - right.time);
    }
}
exports.UnifiedLyricsCache = UnifiedLyricsCache;

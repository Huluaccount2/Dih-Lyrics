import { BaseSource, SongLyrics } from "./BaseSource"
import { existsSync, readFileSync, mkdirSync, writeFileSync, renameSync, statSync } from "node:fs"
import { brotliDecompressSync } from "node:zlib"
import { dirname } from "node:path"

export class MegaCacheSource extends BaseSource {
    private modified = -1
    private library: any
    constructor(private readonly file = "./cache/mega-cache.json.br") { super() }
    public static decode(bytes: Buffer): any {
        if (bytes.length > 32 * 1024 * 1024) throw new Error("Compressed library exceeds 32 MB")
        const data = JSON.parse(brotliDecompressSync(bytes,{maxOutputLength:128 * 1024 * 1024}).toString("utf8"))
        if (data.version !== 1 || !data.songs || typeof data.songs !== "object" || Array.isArray(data.songs) || Object.keys(data.songs).length > 100000) throw new Error("Invalid Mega Cache library")
        for (const song of Object.values(data.songs) as any[]) {
            if (typeof song.name !== "string" || typeof song.artist !== "string" || !Array.isArray(song.lines) || song.lines.length > 50000
                || song.lines.some((line: any)=>!Number.isFinite(line.time)||line.time<0||typeof line.text!=="string"||line.text.length>5000)) throw new Error("Invalid Mega Cache entry")
        }
        return data
    }
    public static importArchive(bytes: Buffer, file = "./cache/mega-cache.json.br"): number {
        const library = this.decode(bytes)
        mkdirSync(dirname(file),{recursive:true})
        const temp = file + ".tmp"
        writeFileSync(temp,bytes); renameSync(temp,file)
        return Object.keys(library.songs).length
    }
    public getAppName(): string { return "Mega Cache" }
    public async getLyrics(name: string, artist: string): Promise<SongLyrics> {
        if (existsSync(this.file)) {
            const modified = statSync(this.file).mtimeMs
            if (modified !== this.modified) { this.library = MegaCacheSource.decode(readFileSync(this.file)); this.modified = modified }
            const normalize = (value: string) => value.normalize("NFKC").toLowerCase().replace(/\s+/g," ").trim()
            const matches = (Object.values(this.library.songs) as any[]).filter(song=>song.kind !== "youtube" && normalize(song.name) === normalize(name) && normalize(song.artist) === normalize(artist))
                .sort((a,b)=>Number(b.manual)-Number(a.manual)||Number(a.estimated)-Number(b.estimated))
            if (matches.length) return {lines:matches[0].lines}
        }
        const query = new URLSearchParams({ name, artist, cacheOnly: "1" })
        const response = await fetch("https://api.moddest.uk/api/dihlyrics/lyrics?" + query, { signal: AbortSignal.timeout(8000), redirect: "error" })
        if (!response.ok) throw new Error("Mega Cache has no matching lyrics")
        const reader = response.body?.getReader(), chunks: Buffer[] = []; let length = 0
        if (!reader) throw new Error("Empty Mega Cache response")
        for (;;) { const {value,done} = await reader.read(); if (done) break; length += value.length; if (length > 16 * 1024 * 1024) { await reader.cancel(); throw new Error("Mega Cache result is too large") }; chunks.push(Buffer.from(value)) }
        const value = JSON.parse(Buffer.concat(chunks).toString("utf8"))
        const lines = value?.lyrics?.lines
        if (!Array.isArray(lines) || !lines.length || lines.length > 50000
            || lines.some(line => !Number.isFinite(line.time) || line.time < 0 || typeof line.text !== "string" || line.text.length > 5000)) throw new Error("Invalid Mega Cache lyrics")
        return { lines: lines.map(line => ({time:line.time,text:line.text})) }
    }
}

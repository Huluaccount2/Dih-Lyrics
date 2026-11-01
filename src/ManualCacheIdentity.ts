import { createHash } from "node:crypto"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"

export function sameCacheIdentity(cache: any, name: string, artist: string): boolean {
    const storedName = cache.originalName || cache.songName
    const storedArtist = cache.originalArtist || cache.songArtist
    const normalize = (value: unknown) => String(value || "").trim().toLowerCase()
    return (!storedName || normalize(storedName) === normalize(name))
        && (!storedArtist || normalize(storedArtist) === normalize(artist))
}

export function manualCacheFilename(name: string, artist: string, directory = "./cache"): string {
    const clean = (value: string) => value.replace(/[\x00-\x1f\\/:*?"<>|]/g, "")
        .replace(/\s+/g, " ").replace(/[. ]+$/g, "").trim().slice(0, 100) || "untitled"
    const title = clean(name), author = clean(artist)
    const readable = `${title}-${author}`
    let unique = title !== name || author !== artist || /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(readable)
    const existing = join(directory, readable + ".json")
    if (!unique && existsSync(existing)) {
        try { unique = !sameCacheIdentity(JSON.parse(readFileSync(existing, "utf8")), name, artist) } catch {}
    }
    const hash = createHash("sha256").update(JSON.stringify([name.trim().toLowerCase(), artist.trim().toLowerCase()])).digest("hex").slice(0, 16)
    return readable + (unique ? "--" + hash : "") + ".json"
}

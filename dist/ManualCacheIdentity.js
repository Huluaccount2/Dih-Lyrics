"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sameCacheIdentity = sameCacheIdentity;
exports.manualCacheFilename = manualCacheFilename;
const node_crypto_1 = require("node:crypto");
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
function sameCacheIdentity(cache, name, artist) {
    const storedName = cache.originalName || cache.songName;
    const storedArtist = cache.originalArtist || cache.songArtist;
    const normalize = (value) => String(value || "").trim().toLowerCase();
    return (!storedName || normalize(storedName) === normalize(name))
        && (!storedArtist || normalize(storedArtist) === normalize(artist));
}
function manualCacheFilename(name, artist, directory = "./cache") {
    const clean = (value) => value.replace(/[\x00-\x1f\\/:*?"<>|]/g, "")
        .replace(/\s+/g, " ").replace(/[. ]+$/g, "").trim().slice(0, 100) || "untitled";
    const title = clean(name), author = clean(artist);
    const readable = `${title}-${author}`;
    let unique = title !== name || author !== artist || /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(readable);
    const existing = (0, node_path_1.join)(directory, readable + ".json");
    if (!unique && (0, node_fs_1.existsSync)(existing)) {
        try {
            unique = !sameCacheIdentity(JSON.parse((0, node_fs_1.readFileSync)(existing, "utf8")), name, artist);
        }
        catch (_a) { }
    }
    const hash = (0, node_crypto_1.createHash)("sha256").update(JSON.stringify([name.trim().toLowerCase(), artist.trim().toLowerCase()])).digest("hex").slice(0, 16);
    return readable + (unique ? "--" + hash : "") + ".json";
}

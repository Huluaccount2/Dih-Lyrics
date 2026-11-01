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
exports.MegaCacheSource = void 0;
const BaseSource_1 = require("./BaseSource");
const node_fs_1 = require("node:fs");
const node_zlib_1 = require("node:zlib");
const node_path_1 = require("node:path");
class MegaCacheSource extends BaseSource_1.BaseSource {
    constructor(file = "./cache/mega-cache.json.br") {
        super();
        this.file = file;
        this.modified = -1;
    }
    static decode(bytes) {
        if (bytes.length > 32 * 1024 * 1024)
            throw new Error("Compressed library exceeds 32 MB");
        const data = JSON.parse((0, node_zlib_1.brotliDecompressSync)(bytes, { maxOutputLength: 128 * 1024 * 1024 }).toString("utf8"));
        if (data.version !== 1 || !data.songs || typeof data.songs !== "object" || Array.isArray(data.songs) || Object.keys(data.songs).length > 100000)
            throw new Error("Invalid Mega Cache library");
        for (const song of Object.values(data.songs)) {
            if (typeof song.name !== "string" || typeof song.artist !== "string" || !Array.isArray(song.lines) || song.lines.length > 50000
                || song.lines.some((line) => !Number.isFinite(line.time) || line.time < 0 || typeof line.text !== "string" || line.text.length > 5000))
                throw new Error("Invalid Mega Cache entry");
        }
        return data;
    }
    static importArchive(bytes, file = "./cache/mega-cache.json.br") {
        const library = this.decode(bytes);
        (0, node_fs_1.mkdirSync)((0, node_path_1.dirname)(file), { recursive: true });
        const temp = file + ".tmp";
        (0, node_fs_1.writeFileSync)(temp, bytes);
        (0, node_fs_1.renameSync)(temp, file);
        return Object.keys(library.songs).length;
    }
    getAppName() { return "Mega Cache"; }
    getLyrics(name, artist) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            if ((0, node_fs_1.existsSync)(this.file)) {
                const modified = (0, node_fs_1.statSync)(this.file).mtimeMs;
                if (modified !== this.modified) {
                    this.library = MegaCacheSource.decode((0, node_fs_1.readFileSync)(this.file));
                    this.modified = modified;
                }
                const normalize = (value) => value.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
                const matches = Object.values(this.library.songs).filter(song => song.kind !== "youtube" && normalize(song.name) === normalize(name) && normalize(song.artist) === normalize(artist))
                    .sort((a, b) => Number(b.manual) - Number(a.manual) || Number(a.estimated) - Number(b.estimated));
                if (matches.length)
                    return { lines: matches[0].lines };
            }
            const query = new URLSearchParams({ name, artist, cacheOnly: "1" });
            const response = yield fetch("https://api.moddest.uk/api/dihlyrics/lyrics?" + query, { signal: AbortSignal.timeout(8000), redirect: "error" });
            if (!response.ok)
                throw new Error("Mega Cache has no matching lyrics");
            const reader = (_a = response.body) === null || _a === void 0 ? void 0 : _a.getReader(), chunks = [];
            let length = 0;
            if (!reader)
                throw new Error("Empty Mega Cache response");
            for (;;) {
                const { value, done } = yield reader.read();
                if (done)
                    break;
                length += value.length;
                if (length > 16 * 1024 * 1024) {
                    yield reader.cancel();
                    throw new Error("Mega Cache result is too large");
                }
                ;
                chunks.push(Buffer.from(value));
            }
            const value = JSON.parse(Buffer.concat(chunks).toString("utf8"));
            const lines = (_b = value === null || value === void 0 ? void 0 : value.lyrics) === null || _b === void 0 ? void 0 : _b.lines;
            if (!Array.isArray(lines) || !lines.length || lines.length > 50000
                || lines.some(line => !Number.isFinite(line.time) || line.time < 0 || typeof line.text !== "string" || line.text.length > 5000))
                throw new Error("Invalid Mega Cache lyrics");
            return { lines: lines.map(line => ({ time: line.time, text: line.text })) };
        });
    }
}
exports.MegaCacheSource = MegaCacheSource;

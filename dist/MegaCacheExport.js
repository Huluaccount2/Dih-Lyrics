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
exports.exportMegaCache = exportMegaCache;
const node_zlib_1 = require("node:zlib");
const node_util_1 = require("node:util");
const compress = (0, node_util_1.promisify)(node_zlib_1.brotliCompress);
function exportMegaCache(library) {
    return __awaiter(this, void 0, void 0, function* () {
        const songs = Object.fromEntries(Object.entries(library.songs).map(([key, song]) => [key, Object.assign(Object.assign({ name: song.name, artist: song.artist, source: song.source, kind: song.kind, manual: song.manual === true }, (song.videoId ? { videoId: song.videoId } : {})), { lines: song.lines.map((line) => ({ time: line.time, text: line.text })) })]));
        const data = Buffer.from(JSON.stringify({ version: 1, format: "dihlyrics-mega-cache", songs }));
        if (data.length > 128 * 1024 * 1024)
            throw new Error("The decoded archive exceeds 128 MB");
        const packed = yield compress(data, { params: { [node_zlib_1.constants.BROTLI_PARAM_QUALITY]: 9 } });
        if (packed.length > 32 * 1024 * 1024)
            throw new Error("The compressed archive exceeds 32 MB");
        return packed;
    });
}

import { brotliCompress, constants } from "node:zlib"
import { promisify } from "node:util"
const compress = promisify(brotliCompress)
export async function exportMegaCache(library: { version: number; songs: Record<string, any> }): Promise<Buffer> {
    const songs = Object.fromEntries(Object.entries(library.songs).map(([key,song]) => [key, {
        name: song.name, artist: song.artist, source: song.source, kind: song.kind, manual: song.manual === true,
        ...(song.videoId ? {videoId:song.videoId} : {}), lines: song.lines.map((line: any) => ({time:line.time,text:line.text}))
    }]))
    const data = Buffer.from(JSON.stringify({version:1,format:"dihlyrics-mega-cache",songs}))
    if (data.length > 128 * 1024 * 1024) throw new Error("The decoded archive exceeds 128 MB")
    const packed = await compress(data, {params:{[constants.BROTLI_PARAM_QUALITY]:9}})
    if (packed.length > 32 * 1024 * 1024) throw new Error("The compressed archive exceeds 32 MB")
    return packed
}

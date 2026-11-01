import { copyFileSync, existsSync, mkdirSync, writeFileSync } from "fs"
import { decode } from "he"
import { join } from "path"
import { LyricsLine } from "./Sources/BaseSource"
import { manualCacheFilename } from "./ManualCacheIdentity"

export type LyricsJsonOutputType = "song" | "youtube"

export interface LyricsJsonConversionRequest {
    outputType?: string
    inputFormat?: string
    input?: string
    title?: string
    artist?: string
    source?: string
    videoId?: string
}

interface LyricsJsonData {
    lines: LyricsLine[]
    appName: string
    manual?: boolean
    songName?: string
    songArtist?: string
    videoId?: string
    videoTitle?: string
    channelName?: string
}

export interface LyricsJsonConversionResult {
    outputType: LyricsJsonOutputType
    filename: string
    relativeCachePath: string
    lineCount: number
    firstTimestampMs: number
    lastTimestampMs: number
    data: LyricsJsonData
}

export class LyricsJsonConverter {
    private static readonly MAX_INPUT_LENGTH = 5 * 1024 * 1024
    private static readonly MAX_LINES = 50000

    public static convert(request: LyricsJsonConversionRequest): LyricsJsonConversionResult {
        const outputType = request.outputType === "youtube" ? "youtube" : "song"
        const input = String(request.input || "").replace(/^\uFEFF/, "").trim()
        const title = this.cleanMetadata(request.title, outputType === "youtube" ? "Video title" : "Song name")
        const artist = this.cleanMetadata(request.artist, outputType === "youtube" ? "Channel name" : "Artist")
        const source = this.cleanMetadata(request.source || "Manual import", "Source")

        if (!input) throw new Error("Paste timed lyrics, captions, or JSON before converting.")
        if (input.length > this.MAX_INPUT_LENGTH) throw new Error("The input is larger than the 5 MB conversion limit.")

        const lines = this.normalizeLines(this.parseInput(input, String(request.inputFormat || "auto").toLowerCase()))

        if (!lines.length) {
            throw new Error("No timed lyric lines were found. Check the selected input format and timestamps.")
        }

        const titlePart = this.sanitizeFilename(title)
        const artistPart = this.sanitizeFilename(artist)
        const filename = outputType === "youtube" ? `${titlePart}-${artistPart}.json` : manualCacheFilename(title, artist)
        const data: LyricsJsonData = outputType === "youtube"
            ? {
                lines,
                appName: source,
                videoId: String(request.videoId || "manual").trim().slice(0, 128) || "manual",
                videoTitle: title,
                channelName: artist
            }
            : {
                lines,
                appName: source,
                songName: title,
                songArtist: artist
            }

        return {
            outputType,
            filename,
            relativeCachePath: outputType === "youtube" ? `cache/youtube/${filename}` : `cache/${filename}`,
            lineCount: lines.length,
            firstTimestampMs: lines[0].time,
            lastTimestampMs: lines[lines.length - 1].time,
            data
        }
    }

    public static save(projectRoot: string, request: LyricsJsonConversionRequest): LyricsJsonConversionResult {
        const result = this.convert(request)
        result.data.manual = true
        const cacheDirectory = result.outputType === "youtube"
            ? join(projectRoot, "cache", "youtube")
            : join(projectRoot, "cache")
        if (result.outputType === "song") {
            result.filename = manualCacheFilename(result.data.songName || "", result.data.songArtist || "", cacheDirectory)
            result.relativeCachePath = `cache/${result.filename}`
        }
        const cachePath = join(cacheDirectory, result.filename)

        mkdirSync(cacheDirectory, { recursive: true })
        if (existsSync(cachePath)) copyFileSync(cachePath, `${cachePath}.bak`)
        writeFileSync(cachePath, `${JSON.stringify(result.data, null, 2)}\n`, "utf8")

        return result
    }

    private static cleanMetadata(value: unknown, label: string): string {
        const cleaned = String(value || "").replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 300)

        if (!cleaned) throw new Error(`${label} is required.`)
        return cleaned
    }

    private static sanitizeFilename(value: string): string {
        const sanitized = value
            .replace(/[\x00-\x1f\\/:*?"<>|]/g, "")
            .replace(/\s+/g, " ")
            .replace(/[. ]+$/g, "")
            .trim()
            .slice(0, 120)

        return sanitized || "untitled"
    }

    private static parseInput(input: string, requestedFormat: string): LyricsLine[] {
        const format = requestedFormat === "auto" ? this.detectFormat(input) : requestedFormat

        switch (format) {
            case "json": return this.parseJson(input)
            case "srt": return this.parseSubtitleBlocks(input, true)
            case "vtt": return this.parseSubtitleBlocks(input, false)
            case "lrc": return this.parseLrc(input)
            case "xml": return this.parseTimedTextXml(input)
            default: throw new Error(`Unsupported input format: ${format}.`)
        }
    }

    private static detectFormat(input: string): string {
        const trimmed = input.trim()

        if (/^[\[{]/.test(trimmed)) return "json"
        if (/^WEBVTT/i.test(trimmed)) return "vtt"
        if (/<(?:text|p)\b[^>]*(?:start|t|begin)=/i.test(trimmed)) return "xml"
        if (/^\s*\[\d{1,3}:\d{2}(?:[.:]\d+)?\]/m.test(trimmed)) return "lrc"
        if (/\d{1,2}:\d{2}:\d{2}[,.]\d{1,3}\s*-->/m.test(trimmed)) return "srt"
        if (/\d{1,2}:\d{2}(?::\d{2})?[.]\d{1,3}\s*-->/m.test(trimmed)) return "vtt"

        throw new Error("The input format could not be detected. Choose a format manually.")
    }

    private static parseJson(input: string): LyricsLine[] {
        let parsed: unknown

        try {
            parsed = JSON.parse(input)
        } catch {
            throw new Error("The pasted JSON is not valid.")
        }

        const root = parsed as any
        if (Array.isArray(root?.events)) {
            return root.events.map((event: any) => ({
                time: Number(event?.tStartMs),
                text: Array.isArray(event?.segs)
                    ? event.segs.map((segment: any) => String(segment?.utf8 || "")).join("")
                    : String(event?.text || "")
            }))
        }

        const candidates = this.findLineArray(root)
        if (!candidates) throw new Error("The JSON does not contain a recognized timed lyrics or captions array.")

        return candidates.map((entry: any) => this.lineFromJson(entry)).filter((line): line is LyricsLine => !!line)
    }

    private static findLineArray(value: any, depth = 0): any[] | null {
        if (depth > 4 || value == null) return null
        if (Array.isArray(value)) return value
        if (typeof value !== "object") return null

        for (const key of ["lines", "transcriptLines", "captions", "transcript", "segments", "results", "data"]) {
            const candidate = value[key]
            if (Array.isArray(candidate)) return candidate
            const nested = this.findLineArray(candidate, depth + 1)
            if (nested) return nested
        }

        return null
    }

    private static lineFromJson(entry: any): LyricsLine | null {
        if (entry == null) return null
        if (Array.isArray(entry) && entry.length >= 2) {
            return { time: this.parseJsonTime(entry[0], "time"), text: String(entry[1] || "") }
        }
        if (typeof entry !== "object") return null

        const text = Array.isArray(entry.segs)
            ? entry.segs.map((segment: any) => String(segment?.utf8 || segment?.text || "")).join("")
            : String(entry.text ?? entry.caption ?? entry.content ?? entry.utf8 ?? "")
        const timeKeys = ["time", "timeMs", "startMs", "tStartMs", "offsetMs", "start", "offset", "startTime", "begin"]
        const key = timeKeys.find((name) => entry[name] != null)

        if (!key) return null
        return { time: this.parseJsonTime(entry[key], key), text }
    }

    private static parseJsonTime(value: unknown, key: string): number {
        if (typeof value === "string" && value.includes(":")) return this.parseTimestamp(value)

        const numeric = Number(value)
        if (!Number.isFinite(numeric)) return Number.NaN

        return ["start", "offset", "startTime", "begin"].includes(key) ? numeric * 1000 : numeric
    }

    private static parseSubtitleBlocks(input: string, commaMilliseconds: boolean): LyricsLine[] {
        const blocks = input.replace(/^WEBVTT[^\n]*\n/i, "").split(/\r?\n\s*\r?\n/g)
        const lines: LyricsLine[] = []

        for (const block of blocks) {
            const rows = block.split(/\r?\n/g).map((row) => row.trimEnd())
            const timingIndex = rows.findIndex((row) => row.includes("-->"))
            if (timingIndex < 0) continue

            const start = rows[timingIndex].split("-->")[0].trim()
            const text = rows.slice(timingIndex + 1)
                .join(" ")
                .replace(/<[^>]+>/g, " ")
                .trim()

            lines.push({
                time: this.parseTimestamp(commaMilliseconds ? start.replace(",", ".") : start),
                text
            })
        }

        return lines
    }

    private static parseLrc(input: string): LyricsLine[] {
        const result: LyricsLine[] = []
        const timestamp = /\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]/g

        for (const row of input.split(/\r?\n/g)) {
            const text = row.replace(timestamp, "").trim()
            let match: RegExpExecArray | null
            timestamp.lastIndex = 0

            while ((match = timestamp.exec(row))) {
                const fraction = String(match[3] || "0")
                const milliseconds = fraction.length === 1
                    ? Number(fraction) * 100
                    : fraction.length === 2
                        ? Number(fraction) * 10
                        : Number(fraction.slice(0, 3))
                result.push({
                    time: (Number(match[1]) * 60000) + (Number(match[2]) * 1000) + milliseconds,
                    text
                })
            }
        }

        return result
    }

    private static parseTimedTextXml(input: string): LyricsLine[] {
        const lines: LyricsLine[] = []
        const tagPattern = /<(text|p)\b([^>]*)>([\s\S]*?)<\/\1>/gi
        let match: RegExpExecArray | null

        while ((match = tagPattern.exec(input))) {
            const attributes = match[2]
            const value = this.xmlAttribute(attributes, "start")
                ?? this.xmlAttribute(attributes, "t")
                ?? this.xmlAttribute(attributes, "begin")
            if (value == null) continue

            const usesMilliseconds = this.xmlAttribute(attributes, "t") != null
            const time = value.includes(":")
                ? this.parseTimestamp(value)
                : Number(value) * (usesMilliseconds ? 1 : 1000)
            const text = decode(match[3].replace(/<br\s*\/?\s*>/gi, " ").replace(/<[^>]+>/g, " "))

            lines.push({ time, text })
        }

        return lines
    }

    private static xmlAttribute(attributes: string, name: string): string | null {
        const match = attributes.match(new RegExp(`\\b${name}=["']([^"']+)["']`, "i"))
        return match ? match[1] : null
    }

    private static parseTimestamp(value: string): number {
        const cleaned = String(value || "").trim().replace(",", ".")
        const parts = cleaned.split(":")
        if (parts.length < 2 || parts.length > 3) return Number.NaN

        const seconds = Number(parts.pop())
        const minutes = Number(parts.pop())
        const hours = parts.length ? Number(parts.pop()) : 0

        if (![seconds, minutes, hours].every(Number.isFinite)) return Number.NaN
        return Math.round(((hours * 3600) + (minutes * 60) + seconds) * 1000)
    }

    private static normalizeLines(lines: LyricsLine[]): LyricsLine[] {
        const normalized = lines
            .map((line) => ({
                time: Math.max(0, Math.round(Number(line?.time))),
                text: decode(String(line?.text || ""))
                    .replace(/\{\\[^}]+\}/g, "")
                    .replace(/<[^>]+>/g, " ")
                    .replace(/\s+/g, " ")
                    .trim()
            }))
            .filter((line) => Number.isFinite(line.time) && !!line.text)
            .sort((a, b) => a.time - b.time)

        const merged: LyricsLine[] = []
        for (const line of normalized) {
            const previous = merged[merged.length - 1]
            if (previous?.time === line.time) {
                if (previous.text !== line.text && !previous.text.includes(line.text)) {
                    previous.text = `${previous.text} / ${line.text}`
                }
            } else {
                merged.push(line)
            }
        }

        if (merged.length > this.MAX_LINES) throw new Error(`The input contains more than ${this.MAX_LINES} timed lines.`)
        return merged
    }
}

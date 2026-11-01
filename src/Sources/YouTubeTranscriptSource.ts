import { decode } from "he"
import { SongLyrics, LyricsLine } from "./BaseSource"
import { Settings } from "../Settings"

interface CaptionTrack {
    baseUrl: string
    languageCode?: string
    name?: { simpleText?: string; runs?: { text: string }[] }
    kind?: string
    vssId?: string
}

interface PlayerResponse {
    videoDetails?: {
        title?: string
    }
    captions?: {
        playerCaptionsTracklistRenderer?: {
            captionTracks?: CaptionTrack[]
        }
    }
}

interface Json3Caption {
    events?: {
        tStartMs?: number
        dDurationMs?: number
        segs?: { utf8?: string }[]
    }[]
}

interface TranscriptApiResponse {
    segments?: { start?: number; text?: string }[]
}

interface YouTubeTranscriptResult {
    title: string
    captions: { start: number; text: string }[]
    source: string
}

interface YouTubeTranscriptOptions {
    isShort?: boolean
}

export class YouTubeTranscriptSource {
    public getAppName(): string {
        return "YouTube transcript"
    }

    public async getLyricsByVideoId(videoId: string, videoUrl?: string): Promise<SongLyrics> {
        const transcript = await this.getTranscript(videoId, videoUrl)

        return {
            lines: transcript.captions.map((caption) => ({
                time: Math.max(0, Math.round(Number(caption.start) * 1000)),
                text: caption.text
            }))
        }
    }

    public async getTranscript(videoId: string, videoUrl?: string, providedTracks: CaptionTrack[] = [], options: YouTubeTranscriptOptions = {}): Promise<YouTubeTranscriptResult> {
        let title = ""
        let watchHtml = ""
        const isShort = !!options.isShort || this.isShortUrl(videoUrl || "")
        const candidates: { lines: LyricsLine[]; source: string }[] = []

        const providedLines = await this.fetchFromTracks(providedTracks)

        if (providedLines.length) candidates.push({ lines: providedLines, source: "YouTube timedtext (extension tracks)" })

        const androidLines = await this.fetchAndroidPlayerTranscript(videoId)

        if (androidLines.length) candidates.push({ lines: androidLines, source: "YouTube Android player" })

        try {
            const watchData = await this.fetchWatchData(videoId)
            watchHtml = watchData.html
            const playerResponse = watchData.playerResponse
            title = playerResponse.videoDetails?.title || ""
            const tracks = playerResponse.captions?.playerCaptionsTracklistRenderer?.captionTracks || []
            const trackLines = await this.fetchFromTracks(tracks)

            if (trackLines.length) candidates.push({ lines: trackLines, source: "YouTube timedtext" })
        } catch {}

        const innertubeLines = await this.fetchInnertubeTranscript(watchHtml, videoId)

        if (innertubeLines.length) candidates.push({ lines: innertubeLines, source: "YouTube transcript panel" })

        const transcriptUrl = isShort
            ? this.toWatchUrl(videoId)
            : (videoUrl || this.toWatchUrl(videoId))
        const apiLines = await this.fetchTranscriptApiLines(transcriptUrl)

        if (apiLines.length) candidates.push({ lines: apiLines, source: "TranscriptAPI" })

        const best = this.chooseBestTranscript(candidates)

        if (best) return this.toTranscriptResult(title, best.lines, best.source)

        throw new Error("YouTube caption tracks had no timed lines")
    }

    private async fetchFromTracks(tracks: CaptionTrack[]): Promise<LyricsLine[]> {
        const orderedTracks = this.orderCaptionTracks(tracks)

        for (const track of orderedTracks) {
            const lines = await this.fetchCaptionLines(track.baseUrl)

            if (lines.length) return lines
        }

        return []
    }

    private toTranscriptResult(title: string, lines: LyricsLine[], source: string): YouTubeTranscriptResult {
        return {
            title,
            source,
            captions: lines
                .map((line) => ({
                    start: Math.max(0, Number(line.time) || 0) / 1000,
                    text: String(line.text || "").replace(/\s+/g, " ").trim()
                }))
                .filter((caption) => caption.text)
                .sort((a, b) => a.start - b.start)
        }
    }

    private chooseBestTranscript(candidates: { lines: LyricsLine[]; source: string }[]): { lines: LyricsLine[]; source: string } | null {
        return candidates
            .filter((candidate) => candidate.lines.length)
            .map((candidate) => {
                const sorted = this.mergeDuplicateTimes(candidate.lines)
                const duration = sorted.length ? sorted[sorted.length - 1].time - sorted[0].time : 0

                return { ...candidate, lines: sorted, duration }
            })
            .sort((a, b) => (b.lines.length - a.lines.length) || (b.duration - a.duration))[0] || null
    }

    private async fetchTranscriptApiLines(videoUrl: string): Promise<LyricsLine[]> {
        const key = String(Settings.youtube?.transcriptApiKey || "").trim()

        if (!key) return []

        const url = new URL("https://transcriptapi.com/api/v2/youtube/transcript")
        url.searchParams.set("video_url", videoUrl)
        url.searchParams.set("format", "json")

        const language = String(Settings.youtube?.transcriptLanguage || "").trim()
        if (language) url.searchParams.set("language", language)

        const response = await fetch(url.toString(), {
            headers: {
                "Authorization": `Bearer ${key}`
            }
        })

        if (!response.ok) return []

        const json = await response.json() as TranscriptApiResponse

        return (json.segments || [])
            .map((segment) => ({
                time: Math.max(0, Math.round((Number(segment.start) || 0) * 1000)),
                text: String(segment.text || "").replace(/\s+/g, " ").trim()
            }))
            .filter((line) => line.text)
            .sort((a, b) => a.time - b.time)
    }

    private isShortUrl(videoUrl: string): boolean {
        try {
            return new URL(videoUrl).pathname.startsWith("/shorts/")
        } catch {
            return false
        }
    }

    private toWatchUrl(videoId: string): string {
        return `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`
    }

    private async fetchAndroidPlayerTranscript(videoId: string): Promise<LyricsLine[]> {
        try {
            const response = await fetch("https://www.youtube.com/youtubei/v1/player?prettyPrint=false", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "User-Agent": "com.google.android.youtube/20.10.38 (Linux; U; Android 14)"
                },
                body: JSON.stringify({
                    context: {
                        client: {
                            clientName: "ANDROID",
                            clientVersion: "20.10.38"
                        }
                    },
                    videoId
                })
            })

            if (!response.ok) return []

            const json = await response.json() as PlayerResponse
            const tracks = json.captions?.playerCaptionsTracklistRenderer?.captionTracks || []

            return this.fetchFromTracks(tracks)
        } catch {
            return []
        }
    }

    private async fetchWatchData(videoId: string): Promise<{ html: string; playerResponse: PlayerResponse }> {
        const watchUrl = `${this.toWatchUrl(videoId)}&bpctr=9999999999&has_verified=1`
        const response = await fetch(watchUrl, {
            headers: {
                "Accept-Language": "en-US,en;q=0.9",
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
            }
        })

        if (!response.ok) throw new Error(`YouTube watch page returned HTTP ${response.status}`)

        const html = await response.text()
        const playerResponse = this.extractInitialPlayerResponse(html)

        if (playerResponse) return { html, playerResponse }

        throw new Error("Could not find YouTube player response")
    }

    private async fetchInnertubeTranscript(html: string, videoId: string): Promise<LyricsLine[]> {
        if (!html) return []

        const apiKey = this.matchHtmlValue(html, "INNERTUBE_API_KEY")
        const clientVersion = this.matchHtmlValue(html, "INNERTUBE_CLIENT_VERSION")
        const visitorData = this.matchHtmlValue(html, "VISITOR_DATA") || this.matchHtmlValue(html, "visitorData")
        const initialData = this.extractJsonAfterMarker(html, "ytInitialData")
        const params = initialData ? this.findTranscriptParams(initialData) : []

        if (!apiKey || !params.length) return []

        for (const param of params) {
            try {
                const response = await fetch(`https://www.youtube.com/youtubei/v1/get_transcript?key=${encodeURIComponent(apiKey)}&prettyPrint=false`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Accept-Language": "en-US,en;q=0.9",
                        "Origin": "https://www.youtube.com",
                        "Referer": `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`,
                        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
                        "X-YouTube-Client-Name": "1",
                        "X-YouTube-Client-Version": clientVersion || "2.20240726.00.00"
                    },
                    body: JSON.stringify({
                        context: {
                            client: {
                                clientName: "WEB",
                                clientVersion: clientVersion || "2.20240726.00.00",
                                hl: String(Settings.youtube?.transcriptLanguage || "en"),
                                gl: "US",
                                visitorData
                            },
                            request: { useSsl: true },
                            user: { lockedSafetyMode: false }
                        },
                        params: param
                    })
                })

                if (!response.ok) continue

                const json = await response.json()
                const lines = this.findTranscriptSegments(json)

                if (lines.length) return lines
            } catch {
                continue
            }
        }

        return []
    }

    private matchHtmlValue(html: string, key: string): string {
        const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        const match = new RegExp(`"${escapedKey}"\\s*:\\s*"([^"]+)"`).exec(html)

        return match ? decode(match[1]) : ""
    }

    private extractJsonAfterMarker(html: string, marker: string): unknown {
        const markerIndex = html.indexOf(marker)

        if (markerIndex < 0) return null

        const start = html.indexOf("{", markerIndex)
        if (start < 0) return null

        let depth = 0
        let inString = false
        let escaped = false

        for (let i = start; i < html.length; i++) {
            const ch = html[i]

            if (inString) {
                if (escaped) escaped = false
                else if (ch === "\\") escaped = true
                else if (ch === "\"") inString = false
                continue
            }

            if (ch === "\"") inString = true
            else if (ch === "{") depth++
            else if (ch === "}") {
                depth--

                if (depth === 0) {
                    try {
                        return JSON.parse(html.slice(start, i + 1))
                    } catch {
                        return null
                    }
                }
            }
        }

        return null
    }

    private findTranscriptParams(root: unknown): string[] {
        const params = new Set<string>()
        const visit = (value: unknown): void => {
            if (!value || typeof value !== "object") return

            const record = value as Record<string, unknown>
            const endpoint = record.getTranscriptEndpoint as Record<string, unknown> | undefined

            if (typeof endpoint?.params === "string") params.add(endpoint.params)

            for (const child of Object.values(record)) visit(child)
        }

        visit(root)

        return Array.from(params)
    }

    private findTranscriptSegments(root: unknown): LyricsLine[] {
        const lines: LyricsLine[] = []
        const visit = (value: unknown): void => {
            if (!value || typeof value !== "object") return

            const record = value as Record<string, unknown>
            const segment = record.transcriptSegmentRenderer as Record<string, unknown> | undefined

            if (segment) {
                const text = this.runsText((segment.snippet as Record<string, unknown> | undefined)?.runs)
                const start = Number(segment.startMs || segment.startTimeMs)

                if (text && Number.isFinite(start)) {
                    lines.push({ time: start, text })
                }
            }

            for (const child of Object.values(record)) visit(child)
        }

        visit(root)

        return this.mergeDuplicateTimes(lines)
    }

    private runsText(runs: unknown): string {
        if (!Array.isArray(runs)) return ""

        return runs
            .map((run) => String((run as { text?: string }).text || ""))
            .join("")
            .replace(/\s+/g, " ")
            .trim()
    }

    private extractInitialPlayerResponse(html: string): PlayerResponse | null {
        const marker = "ytInitialPlayerResponse"
        const markerIndex = html.indexOf(marker)

        if (markerIndex < 0) return null

        const start = html.indexOf("{", markerIndex)
        if (start < 0) return null

        let depth = 0
        let inString = false
        let escaped = false

        for (let i = start; i < html.length; i++) {
            const ch = html[i]

            if (inString) {
                if (escaped) {
                    escaped = false
                } else if (ch === "\\") {
                    escaped = true
                } else if (ch === "\"") {
                    inString = false
                }
                continue
            }

            if (ch === "\"") {
                inString = true
            } else if (ch === "{") {
                depth++
            } else if (ch === "}") {
                depth--

                if (depth === 0) {
                    try {
                        return JSON.parse(html.slice(start, i + 1)) as PlayerResponse
                    } catch {
                        return null
                    }
                }
            }
        }

        return null
    }

    private orderCaptionTracks(tracks: CaptionTrack[]): CaptionTrack[] {
        const buckets = [
            tracks.filter((track) => this.isEnglish(track) && track.kind !== "asr"),
            tracks.filter((track) => this.isEnglish(track)),
            tracks.filter((track) => track.kind !== "asr"),
            tracks
        ]
        const ordered: CaptionTrack[] = []

        for (const bucket of buckets) {
            for (const track of bucket) {
                if (!track.baseUrl) continue
                if (ordered.some((existing) => existing.baseUrl === track.baseUrl)) continue

                ordered.push(track)
            }
        }

        return ordered
    }

    private isEnglish(track: CaptionTrack): boolean {
        const code = String(track.languageCode || track.vssId || "").toLowerCase()

        return code === "en" || code.startsWith("en-") || code.includes(".en")
    }

    private async fetchCaptionLines(baseUrl: string): Promise<LyricsLine[]> {
        for (const format of ["json3", "srv3", "vtt", ""]) {
            const url = new URL(baseUrl)

            if (format) url.searchParams.set("fmt", format)
            else url.searchParams.delete("fmt")

            const response = await fetch(url.toString(), {
                headers: {
                    "Accept-Language": "en-US,en;q=0.9",
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
                }
            })

            if (!response.ok) continue

            const text = await response.text()
            if (!text.trim()) continue

            try {
                const lines = format === "json3"
                    ? this.parseJson3(JSON.parse(text) as Json3Caption)
                    : this.parseCaptionText(text)

                if (lines.length) return lines
            } catch {
                continue
            }
        }

        return []
    }

    private parseJson3(json: Json3Caption): LyricsLine[] {
        const lines: LyricsLine[] = []

        for (const event of json.events || []) {
            const text = (event.segs || [])
                .map((segment) => segment.utf8 || "")
                .join("")
                .replace(/\s+/g, " ")
                .trim()

            if (!text || typeof event.tStartMs !== "number") continue

            lines.push({
                time: event.tStartMs,
                text: decode(text)
            })
        }

        return this.mergeDuplicateTimes(lines)
    }

    private parseTimedTextXml(xml: string): LyricsLine[] {
        const lines: LyricsLine[] = []
        const paragraphPattern = /<p\b[^>]*\bt="([^"]+)"[^>]*>([\s\S]*?)<\/p>/g
        const pattern = /<text\b[^>]*\bstart="([^"]+)"[^>]*>([\s\S]*?)<\/text>/g
        let match: RegExpExecArray | null

        while ((match = paragraphPattern.exec(xml))) {
            const time = Math.round(Number(match[1]))
            const text = decode(match[2] || "")
                .replace(/<[^>]+>/g, "")
                .replace(/\s+/g, " ")
                .trim()

            if (!text || !Number.isFinite(time)) continue

            lines.push({ time, text })
        }

        if (lines.length) return this.mergeDuplicateTimes(lines)

        while ((match = pattern.exec(xml))) {
            const time = Math.round(Number(match[1]) * 1000)
            const text = decode(match[2] || "")
                .replace(/<[^>]+>/g, "")
                .replace(/\s+/g, " ")
                .trim()

            if (!text || !Number.isFinite(time)) continue

            lines.push({ time, text })
        }

        return this.mergeDuplicateTimes(lines)
    }

    private parseWebVtt(vtt: string): LyricsLine[] {
        const lines: LyricsLine[] = []
        const blocks = String(vtt || "").split(/\n\s*\n/g)

        for (const block of blocks) {
            const parts = block.split(/\r?\n/g).filter(Boolean)
            const timing = parts.find((line) => line.includes("-->"))

            if (!timing) continue

            const text = parts.slice(parts.indexOf(timing) + 1)
                .join(" ")
                .replace(/<[^>]+>/g, "")
                .replace(/\s+/g, " ")
                .trim()
            const time = this.parseVttTime(timing.split("-->")[0].trim())

            if (!text || !Number.isFinite(time)) continue

            lines.push({ time, text: decode(text) })
        }

        return this.mergeDuplicateTimes(lines)
    }

    private parseVttTime(value: string): number {
        const parts = String(value || "").split(":").map(Number)
        const seconds = parts.length === 3
            ? (parts[0] * 3600) + (parts[1] * 60) + parts[2]
            : (parts[0] * 60) + parts[1]

        return Math.round(seconds * 1000)
    }

    private parseCaptionText(text: string): LyricsLine[] {
        const trimmed = String(text || "").trim()

        if (trimmed.startsWith("WEBVTT")) return this.parseWebVtt(trimmed)

        return this.parseTimedTextXml(trimmed)
    }

    private mergeDuplicateTimes(lines: LyricsLine[]): LyricsLine[] {
        const merged: LyricsLine[] = []

        for (const line of lines.sort((a, b) => a.time - b.time)) {
            const previous = merged[merged.length - 1]

            if (previous && previous.time === line.time) {
                previous.text = `${previous.text} ${line.text}`.trim()
            } else {
                merged.push({ ...line })
            }
        }

        return merged
    }
}

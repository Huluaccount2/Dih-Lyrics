import { PlaybackState } from "./PlaybackState"
import { Debug } from "./Debug"
import { Settings } from "./Settings"

const jpeg = require("jpeg-js") as {
    decode(buffer: Buffer, options?: { useTArray?: boolean }): { width: number; height: number; data: Uint8Array }
}

interface HsvColor {
    h: number
    s: number
    v: number
}

export class ProfileColorManager {
    private songKey = ""
    private songElapsedMs = 0
    private lastObservedAt = Date.now()
    private countedCurrentSong = false
    private updateInFlight = false
    private status = "Off"
    private statusHoldUntil = 0

    public observe(playbackState: PlaybackState, now: number = Date.now()): void {
        if (!Settings.profileColor.enabled) {
            this.resetObservation(now)
            if (Date.now() >= this.statusHoldUntil) this.status = "Off - manual shift is still available."
            return
        }

        if (!this.isMusicSong(playbackState)) {
            this.resetObservation(now)
            this.status = "Waiting for a music song - videos and podcasts do not count."
            return
        }

        const nextSongKey = playbackState.songId
            || `${playbackState.songName || ""}::${playbackState.songAuthor || ""}`.trim().toLowerCase()

        if (!nextSongKey) {
            this.resetObservation(now)
            this.status = "Waiting for a music song."
            return
        }

        if (nextSongKey !== this.songKey) {
            this.songKey = nextSongKey
            this.songElapsedMs = 0
            this.countedCurrentSong = false
            this.lastObservedAt = now
        }

        const elapsed = Math.max(0, Math.min(5000, now - this.lastObservedAt))
        this.lastObservedAt = now

        if (this.countedCurrentSong) return

        if (!playbackState.isPlaying) {
            this.status = `Paused at ${Math.floor(this.songElapsedMs / 1000)} / ${this.listenTargetSeconds()} seconds.`
            return
        }

        this.songElapsedMs += elapsed
        const listenTargetMs = this.listenTargetSeconds() * 1000

        if (this.songElapsedMs < listenTargetMs) {
            this.status = `Listening: ${Math.floor(this.songElapsedMs / 1000)} / ${this.listenTargetSeconds()} seconds for this song to count.`
            return
        }

        this.countedCurrentSong = true
        const target = this.songTarget()
        Settings.profileColor.qualifyingSongs = Math.min(
            target,
            Math.max(0, Number(Settings.profileColor.qualifyingSongs) || 0) + 1
        )
        Settings.save()

        Debug.write(`[ProfileColor] Counted ${playbackState.songName} after ${this.listenTargetSeconds()} seconds (${Settings.profileColor.qualifyingSongs}/${target}).`)

        if (Settings.profileColor.qualifyingSongs >= target) {
            void this.applyAlbumColors(playbackState.albumArtUrl)
        } else {
            this.status = `${Settings.profileColor.qualifyingSongs} / ${target} qualifying songs.`
        }
    }

    public async applyCurrentSong(playbackState: PlaybackState): Promise<{ ok: boolean; status: string }> {
        if (!this.isMusicSong(playbackState)) {
            this.status = "Play a music song before shifting profile colors. Videos and podcasts are excluded."
            this.statusHoldUntil = Date.now() + 8000
            return { ok: false, status: this.status }
        }

        const ok = await this.applyAlbumColors(playbackState.albumArtUrl)
        this.statusHoldUntil = Date.now() + 8000

        return { ok, status: this.status }
    }

    public getStatus(): Record<string, number | string | boolean | null> {
        return {
            enabled: Settings.profileColor.enabled,
            qualifyingSongs: Math.max(0, Number(Settings.profileColor.qualifyingSongs) || 0),
            songsPerShift: this.songTarget(),
            qualifyingListenSeconds: this.listenTargetSeconds(),
            status: this.status,
            primaryColor: Settings.profileColor.lastPrimaryColor,
            accentColor: Settings.profileColor.lastAccentColor,
            lastAppliedAt: Settings.profileColor.lastAppliedAt
        }
    }

    private resetObservation(now: number): void {
        this.songKey = ""
        this.songElapsedMs = 0
        this.lastObservedAt = now
        this.countedCurrentSong = false
    }

    private songTarget(): number {
        return Math.max(1, Math.min(10000, Math.round(Number(Settings.profileColor.songsPerShift) || 50)))
    }

    private listenTargetSeconds(): number {
        return Math.max(1, Math.min(3600, Math.round(Number(Settings.profileColor.qualifyingListenSeconds) || 50)))
    }

    private isMusicSong(playbackState: PlaybackState): boolean {
        if (!playbackState.songName || !playbackState.songAuthor) return false

        const contentType = String(playbackState.contentType || "").toLowerCase()

        return !["youtube", "video", "short", "episode", "show", "podcast"].includes(contentType)
    }

    private async applyAlbumColors(albumArtUrl: string): Promise<boolean> {
        if (this.updateInFlight) {
            this.status = "A profile color update is already running."
            return false
        }

        const token = Settings.normalizeDiscordToken(Settings.credentials.token)

        if (!token) {
            this.status = "Color change is ready, but a Discord token is required."
            return false
        }

        if (!albumArtUrl) {
            this.status = "Color change is ready, but this song has no album artwork. The next qualifying song will retry."
            return false
        }

        this.updateInFlight = true
        this.status = "Reading the album artwork and updating Discord profile colors..."

        try {
            const primary = await this.colorFromAlbumArt(albumArtUrl)
            const accent = this.shiftColor(primary, Number(Settings.profileColor.accentHueShift) || 30)
            const response = await fetch("https://discord.com/api/v9/users/@me/profile", {
                method: "PATCH",
                headers: {
                    "Authorization": token,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ theme_colors: [primary, accent] })
            })
            const responseText = await response.text().catch(() => "")

            if (!response.ok) {
                const reason = response.status === 403
                    ? "Discord rejected profile themes. Full Nitro may be required."
                    : response.status === 401
                        ? "Discord rejected the saved token."
                        : response.status === 429
                            ? "Discord rate limited the profile color change. The next qualifying song will retry."
                            : `Discord returned HTTP ${response.status}. The next qualifying song will retry.`

                this.status = reason
                Debug.write(`[ProfileColor] ${reason}${responseText ? ` ${responseText.slice(0, 300)}` : ""}`)
                return false
            }

            Settings.profileColor.qualifyingSongs = 0
            Settings.profileColor.lastPrimaryColor = primary
            Settings.profileColor.lastAccentColor = accent
            Settings.profileColor.lastAppliedAt = Date.now()
            Settings.save()
            this.status = `Profile colors updated. Next change in ${this.songTarget()} qualifying songs.`
            Debug.write(`[ProfileColor] Applied album colors #${primary.toString(16).padStart(6, "0")} and #${accent.toString(16).padStart(6, "0")}.`)
            return true
        } catch (error) {
            this.status = "Album artwork could not be read. The next qualifying song will retry."
            Debug.write(`[ProfileColor] ${(error as Error)?.stack || error}`)
            return false
        } finally {
            this.updateInFlight = false
        }
    }

    private async colorFromAlbumArt(url: string): Promise<number> {
        const response = await fetch(url)
        if (!response.ok) throw new Error(`Album art returned HTTP ${response.status}`)

        const image = jpeg.decode(Buffer.from(await response.arrayBuffer()), { useTArray: true })
        const bins = Array.from({ length: 24 }, () => ({ weight: 0, r: 0, g: 0, b: 0 }))
        const pixelCount = image.width * image.height
        const step = Math.max(1, Math.floor(Math.sqrt(pixelCount / 12000)))
        let fallbackWeight = 0
        let fallbackR = 0
        let fallbackG = 0
        let fallbackB = 0

        for (let pixel = 0; pixel < pixelCount; pixel += step) {
            const index = pixel * 4
            const alpha = image.data[index + 3]
            if (alpha < 180) continue

            const r = image.data[index]
            const g = image.data[index + 1]
            const b = image.data[index + 2]
            const hsv = this.rgbToHsv(r, g, b)
            const fallback = 0.2 + hsv.v

            fallbackWeight += fallback
            fallbackR += r * fallback
            fallbackG += g * fallback
            fallbackB += b * fallback

            if (hsv.v < 0.09 || hsv.v > 0.96 || hsv.s < 0.12) continue

            const weight = (0.3 + hsv.s * 1.7) * (0.35 + hsv.v)
            const bin = bins[Math.min(bins.length - 1, Math.floor(hsv.h * bins.length))]
            bin.weight += weight
            bin.r += r * weight
            bin.g += g * weight
            bin.b += b * weight
        }

        const dominant = bins.reduce((best, candidate) => candidate.weight > best.weight ? candidate : best, bins[0])
        const source = dominant.weight > 0
            ? dominant
            : { weight: fallbackWeight, r: fallbackR, g: fallbackG, b: fallbackB }

        if (!source.weight) throw new Error("Album art did not contain readable pixels")

        const hsv = this.rgbToHsv(
            Math.round(source.r / source.weight),
            Math.round(source.g / source.weight),
            Math.round(source.b / source.weight)
        )
        const polished = this.hsvToRgb(hsv.h, Math.max(0.35, hsv.s), Math.max(0.28, Math.min(0.82, hsv.v)))

        return this.rgbInteger(polished.r, polished.g, polished.b)
    }

    private shiftColor(color: number, degrees: number): number {
        const r = (color >> 16) & 255
        const g = (color >> 8) & 255
        const b = color & 255
        const hsv = this.rgbToHsv(r, g, b)
        const shiftedHue = ((hsv.h + (degrees / 360)) % 1 + 1) % 1
        const shifted = this.hsvToRgb(shiftedHue, Math.max(0.38, hsv.s), Math.max(0.32, hsv.v))

        return this.rgbInteger(shifted.r, shifted.g, shifted.b)
    }

    private rgbInteger(r: number, g: number, b: number): number {
        return (Math.max(0, Math.min(255, Math.round(r))) << 16)
            | (Math.max(0, Math.min(255, Math.round(g))) << 8)
            | Math.max(0, Math.min(255, Math.round(b)))
    }

    private rgbToHsv(red: number, green: number, blue: number): HsvColor {
        const r = red / 255
        const g = green / 255
        const b = blue / 255
        const max = Math.max(r, g, b)
        const min = Math.min(r, g, b)
        const delta = max - min
        let h = 0

        if (delta) {
            if (max === r) h = ((g - b) / delta) % 6
            else if (max === g) h = ((b - r) / delta) + 2
            else h = ((r - g) / delta) + 4
            h /= 6
            if (h < 0) h += 1
        }

        return { h, s: max ? delta / max : 0, v: max }
    }

    private hsvToRgb(h: number, s: number, v: number): { r: number; g: number; b: number } {
        const scaled = ((h % 1) + 1) % 1 * 6
        const sector = Math.floor(scaled)
        const fraction = scaled - sector
        const p = v * (1 - s)
        const q = v * (1 - fraction * s)
        const t = v * (1 - (1 - fraction) * s)
        const values = [
            [v, t, p], [q, v, p], [p, v, t],
            [p, q, v], [t, p, v], [v, p, q]
        ][sector % 6]

        return { r: values[0] * 255, g: values[1] * 255, b: values[2] * 255 }
    }
}

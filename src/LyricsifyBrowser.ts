"use strict";
type BrowserJob = {
    id: string; nonce: string; name: string; artist: string; expiresAt: number;
    state: string; message: string; promise: Promise<any>; resolve: (lyrics: any) => void;
};
const { randomUUID, randomBytes } = require("node:crypto");
const { LyricsJsonConverter } = require("./LyricsJsonConverter");
const normalize = (value: unknown) => String(value || "").normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const plainTitle = (value: unknown) => String(value || "").replace(/\s*(?:\([^)]*remaster[^)]*\)|-\s*(?:\d{4}\s*)?remaster(?:ed)?(?:\s+\d{4})?)\s*$/i, "").trim();
const matches = (label: unknown, name: unknown, artist: unknown) => [plainTitle(name), String(artist || "").split(/\s+(?:feat\.?|featuring|ft\.?)\s+/i)[0]].every(value => {
    const target = normalize(value);
    return target && (` ${normalize(label)} `).includes(` ${target} `);
});
function createLyricsifyBrowser({ now = Date.now, apply = () => {} }: {
    now?: () => number; apply?: (name: string, artist: string, lyrics: any) => void;
} = {}) {
    let job: BrowserJob | null = null, lastSeen = 0;
    function expire() {
        if (job && !["saved", "failed", "cancelled"].includes(job.state) && now() >= job.expiresAt) {
            job.state = "failed"; job.message = "Lyricsify lookup expired. Retry after browser verification."; job.resolve(null);
        }
    }
    function status() {
        expire();
        return { connected: lastSeen > 0 && now() - lastSeen < 65000,
            job: job ? { id: job.id, name: job.name, artist: job.artist, state: job.state, message: job.message } : null };
    }
    function cancel() {
        if (job && !["saved", "failed", "cancelled"].includes(job.state)) {
            job.state = "cancelled"; job.message = "Lookup cancelled."; job.resolve(null);
        }
    }
    function request(name: string, artist: string, force = false) {
        name = String(name || "").trim(); artist = String(artist || "").trim();
        if (!name || !artist || name.length > 300 || artist.length > 300) throw new Error("Song name and artist are required (maximum 300 characters each).");
        if (/[\x00-\x1f\\]/.test(name + artist)) throw new Error("Unsupported characters in song metadata.");
        expire();
        if (job && job.name === name && job.artist === artist && !["saved", "failed", "cancelled"].includes(job.state)) return job;
        if (!force && job && job.name === name && job.artist === artist && job.state === "failed" && now() < job.expiresAt + 60000) return job;
        cancel();
        let resolve!: (lyrics: any) => void;
        const promise = new Promise<any>(done => { resolve = done; });
        job = { id: randomUUID(), nonce: randomBytes(24).toString("hex"), name, artist,
            expiresAt: now() + 180000, state: "queued", message: "Waiting for Playback Bridge. Reload the updated extension if needed.", promise, resolve };
        return job;
    }
    function poll() {
        lastSeen = now(); expire();
        if (!job || ["saved", "failed", "cancelled"].includes(job.state)) return null;
        return { id: job.id, nonce: job.nonce, name: job.name, artist: job.artist, expiresAt: job.expiresAt };
    }
    function report(body: any) {
        expire();
        if (!job || body.id !== job.id || body.nonce !== job.nonce || ["saved", "failed", "cancelled"].includes(job.state)) throw new Error("Lookup expired or cancelled.");
        const states: Record<string, string> = { opening: "Opening Lyricsify", searching: "Searching Lyricsify", verification: "Waiting for Lyricsify browser verification. Complete any interactive challenge in its tab.", reading: "Reading timed lyrics" };
        if (states[body.state]) { job.state = body.state; job.message = states[body.state]; return status(); }
        if (body.state === "failed") {
            job.state = "failed"; job.message = "No matching timed lyrics found, or the Lyricsify tab was closed. Other sources remain available."; job.resolve(null); return status();
        }
        const url = new URL(String(body.url || ""));
        if (url.protocol !== "https:" || !["www.lyricsify.com", "lyricsify.com"].includes(url.hostname) || url.port || url.username || url.password || !/^\/lyrics?\//.test(url.pathname)) throw new Error("Invalid Lyricsify result URL.");
        if (typeof body.lrc !== "string" || body.lrc.length > 500000 || !/\[\d{1,3}:\d{2}(?:[.:]\d+)?\]/.test(body.lrc)) throw new Error("No usable timed LRC data.");
        // Match the result again locally; do not trust arbitrary extension-provided metadata.
        const title = body.lrc.match(/^\s*\[ti:\s*([^\]]+)\]/mi)?.[1];
        const artist = body.lrc.match(/^\s*\[ar:\s*([^\]]+)\]/mi)?.[1];
        let path;
        try { path = decodeURIComponent(url.pathname); } catch { throw new Error("Invalid result path."); }
        if (!matches(title && artist ? `${artist} ${title}` : path, job.name, job.artist)) throw new Error("Lyricsify result does not match the requested song and artist.");
        const lyrics = LyricsJsonConverter.convert({ input: body.lrc, inputFormat: "lrc", outputType: "song", title: job.name, artist: job.artist, source: "Lyricsify (browser beta)" }).data;
        if (lyrics.lines.length > 10000 || !lyrics.lines.some((line: {text: string; time: number}) => line.text && line.time > 0)) throw new Error("No usable timed lyric lines.");
        apply(job.name, job.artist, lyrics);
        job.state = "saved"; job.message = `Saved ${lyrics.lines.length} timed lines to the local cache.`; job.resolve(lyrics);
        return status();
    }
    return { request, poll, report, status, cancel, setApply: (value: typeof apply) => { apply = value; } };
}
const browser = createLyricsifyBrowser();
function mountLyricsifyBrowser(app: any, express: any, options: any) {
    const broker = options.broker || browser;
    broker.setApply(options.apply);
    // The extension can exchange lyric jobs, never settings, credentials or browsing cookies.
    app.use("/api/playback-bridge/lyricsify", (req: any, res: any, next: any) => {
        const remote = req.socket.remoteAddress || "";
        const origin = req.get("origin") || "";
        if (!["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(remote) || !/^(127\.0\.0\.1|localhost):8999$/.test(req.get("host") || "") ||
            (origin && !/^chrome-extension:\/\/[a-p]{32}$/.test(origin)) ||
            (req.method !== "OPTIONS" && req.get("X-Dihlyrics-Extension") !== "playback-bridge")) return res.sendStatus(403);
        if (origin) res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Vary", "Origin");
        res.setHeader("Access-Control-Allow-Headers", "Content-Type,X-Dihlyrics-Extension");
        res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
        res.setHeader("Cache-Control", "no-store");
        if (req.method === "OPTIONS") return res.sendStatus(204);
        next();
    });
    app.get("/api/playback-bridge/lyricsify/job", (req: any, res: any) => res.json({ ok: true, job: broker.poll() }));
    app.post("/api/playback-bridge/lyricsify/result", express.json({ limit: "600kb" }), (req: any, res: any) => {
        try { res.json({ ok: true, ...broker.report(req.body || {}) }); }
        catch (error: any) { res.status(400).json({ ok: false, error: error.message }); }
    });
    app.get("/api/lyricsify-browser", (req: any, res: any) => {
        if (!options.trusted(req)) return res.sendStatus(403);
        res.json({ ok: true, ...broker.status() });
    });
    app.post("/api/lyricsify-browser", express.json({ limit: "4kb" }), (req: any, res: any) => {
        if (!options.trusted(req)) return res.sendStatus(403);
        try {
            if (req.body?.cancel === true) broker.cancel();
            else {
                const track = options.track();
                broker.request(req.body?.name || track.name, req.body?.artist || track.artist, true);
            }
            res.json({ ok: true, ...broker.status() });
        } catch (error: any) { res.status(400).json({ ok: false, error: error.message }); }
    });
}
class LyricsifyBrowserSource {
    getAppName() { return "LyricsifyBrowser"; }
    async getLyrics(name: string, artist: string) {
        if (!browser.status().connected) throw new Error("Playback Bridge is not connected.");
        const job = browser.request(name, artist);
        let timer: ReturnType<typeof setTimeout> | undefined;
        try {
            const lyrics = await Promise.race([job.promise, new Promise(resolve => { timer = setTimeout(() => resolve(null), 10000); })]);
            if (!lyrics) throw new Error("Browser lookup pending; other sources can continue.");
            return lyrics;
        } finally { clearTimeout(timer); }
    }
}
module.exports = { createLyricsifyBrowser, mountLyricsifyBrowser, LyricsifyBrowserSource, browser, matches };
export {};

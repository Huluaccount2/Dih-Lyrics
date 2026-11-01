"use strict";
const lyricsifyApi = "http://127.0.0.1:8999/api/playback-bridge/lyricsify";
const lyricsifyHosts = new Set(["www.lyricsify.com", "lyricsify.com"]);
let lyricsifyPolling = false;
function lyricsifyQueries(job) {
    const title = job.name.replace(/\s*(?:\([^)]*remaster[^)]*\)|-\s*(?:\d{4}\s*)?remaster(?:ed)?(?:\s+\d{4})?)\s*$/i, "").trim();
    const artist = job.artist.split(/\s+(?:feat\.?|featuring|ft\.?)\s+/i)[0].trim();
    return [...new Set([`${job.artist} ${job.name}`, `${artist} ${title}`, `${title} ${artist}`])];
}
function lyricsifySearch(query) {
    const url = new URL("https://www.lyricsify.com/search"); url.searchParams.set("q", query); return url.href;
}
function lyricsifyUrl(value) {
    try { const url = new URL(value); return url.protocol === "https:" && !url.port && !url.username && !url.password && lyricsifyHosts.has(url.hostname); }
    catch { return false; }
}
async function lyricsifyLocal(path, body) {
    const response = await fetch(`${lyricsifyApi}/${path}`, {
        method: body ? "POST" : "GET", credentials: "omit", redirect: "error",
        headers: { "X-Dihlyrics-Extension": "playback-bridge", ...(body ? { "Content-Type": "application/json" } : {}) },
        ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(5000)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Local Lyricsify bridge unavailable.");
    return result;
}
async function lyricsifyFinish(saved) {
    await chrome.storage.local.set({ lyricsifyBeta: {} });
    // Only close the extension's own Lyricsify tab, not a window the user navigated elsewhere.
    if (!saved.windowId || !saved.tabId) return;
    try {
        const tab = await chrome.tabs.get(saved.tabId);
        const window = await chrome.windows.get(saved.windowId);
        if (tab.windowId === saved.windowId && window.type === "popup" && lyricsifyUrl(tab.url))
            await chrome.tabs.remove(tab.id);
    } catch {}
}
async function lyricsifyPopup() {
    const width = 420, height = 320;
    let position = {};
    try {
        const anchor = await chrome.windows.getLastFocused({ windowTypes: ["normal"] });
        if ([anchor.left, anchor.top, anchor.width, anchor.height].every(Number.isFinite))
            position = { left: Math.round(anchor.left + Math.max(0, anchor.width - width - 16)), top: Math.round(anchor.top + Math.max(0, anchor.height - height - 16)) };
    } catch {}
    const window = await chrome.windows.create({ url: "https://www.lyricsify.com/", type: "popup", focused: true, width, height, ...position });
    const tab = window.tabs?.[0] || (await chrome.tabs.query({ windowId: window.id }))[0];
    if (!tab) throw new Error("Could not open the Lyricsify popup.");
    return { tab, windowId: window.id };
}
async function lyricsifyPoll() {
    if (lyricsifyPolling) return;
    lyricsifyPolling = true;
    try {
        const { job } = await lyricsifyLocal("job");
        const saved = (await chrome.storage.local.get("lyricsifyBeta")).lyricsifyBeta || {};
        if (!job) {
            if (saved.job) await lyricsifyFinish(saved);
            return;
        }
        if (saved.windowId && job.id === saved.job?.id) {
            try { const tab = await chrome.tabs.get(saved.tabId); if (lyricsifyUrl(tab.url)) return; } catch {}
        }
        const search = new URL("https://www.lyricsify.com/search");
        search.searchParams.set("q", `${job.artist} ${job.name}`);
        let tab, windowId = saved.windowId;
        try { if (windowId && saved.tabId) tab = await chrome.tabs.get(saved.tabId); } catch {}
        if (tab && (!lyricsifyUrl(tab.url) || tab.windowId !== windowId)) tab = null;
        // Never reuse unrelated tabs or search multiple pages in parallel.
        if (!tab) ({ tab, windowId } = await lyricsifyPopup());
        await chrome.storage.local.set({ lyricsifyBeta: { tabId: tab.id, windowId, job, candidates: [], visited: [], queryIndex: 0 } });
        await lyricsifyLocal("result", { id: job.id, nonce: job.nonce, state: "opening" });
        await chrome.tabs.update(tab.id, { url: search.href });
    } catch {} finally { lyricsifyPolling = false; }
}
chrome.runtime.onMessage.addListener((message, sender, reply) => {
    if (message?.type === "lyricsifyWake") {
        const url = sender.url || sender.tab?.url || "";
        if (!/^http:\/\/(127\.0\.0\.1|localhost):8999\//.test(url)) return false;
        lyricsifyPoll().then(() => reply({ ok: true })); return true;
    }
    if (message?.type !== "lyricsifyPage") return false;
    (async () => {
        const saved = (await chrome.storage.local.get("lyricsifyBeta")).lyricsifyBeta;
        if (!saved?.job || saved.tabId !== sender.tab?.id || !lyricsifyUrl(sender.url || "")) return { ok: false, terminal: true };
        // Refresh the local lease before accepting a stale page or a cancelled lookup.
        const { job } = await lyricsifyLocal("job");
        if (!job || job.id !== saved.job.id || job.expiresAt <= Date.now()) return { ok: false, terminal: true };
        if (message.action === "context") return { ok: true, job: { ...job, visited: saved.visited || [] } };
        if (message.action === "navigate") {
            const target = new URL(message.url);
            if (!lyricsifyUrl(target.href) || !/^\/lyrics?\//.test(target.pathname)) return { ok: false };
            const candidates = [...new Set([target.href, ...(Array.isArray(message.urls) ? message.urls : [])])].filter(value => {
                try { return lyricsifyUrl(value) && /^\/lyrics?\//.test(new URL(value).pathname) && !(saved.visited || []).includes(value); } catch { return false; }
            }).slice(0, 5);
            if (!candidates.length) return { ok: false };
            saved.candidates = candidates.slice(1); saved.visited = [...(saved.visited || []), candidates[0]].slice(-20);
            await chrome.storage.local.set({ lyricsifyBeta: saved });
            await lyricsifyLocal("result", { id: job.id, nonce: job.nonce, state: "searching" });
            await chrome.tabs.update(saved.tabId, { url: candidates[0] }); return { ok: true };
        }
        if (message.action === "next") {
            const next = (saved.candidates || []).shift();
            if (next) {
                saved.visited = [...(saved.visited || []), next].slice(-20);
                await chrome.storage.local.set({ lyricsifyBeta: saved });
                await chrome.tabs.update(saved.tabId, { url: next }); return { ok: true };
            }
            const queries = lyricsifyQueries(job), index = (saved.queryIndex || 0) + 1;
            if (index < queries.length) {
                saved.queryIndex = index; await chrome.storage.local.set({ lyricsifyBeta: saved });
                await chrome.tabs.update(saved.tabId, { url: lyricsifySearch(queries[index]) }); return { ok: true };
            }
            await lyricsifyLocal("result", { id: job.id, nonce: job.nonce, state: "failed" });
            await lyricsifyFinish(saved); return { ok: true };
        }
        const result = await lyricsifyLocal("result", {
            id: job.id, nonce: job.nonce, state: message.state,
            url: sender.url, lrc: typeof message.lrc === "string" ? message.lrc.slice(0, 500001) : undefined
        });
        if (result.job?.state === "saved" || result.job?.state === "failed")
            await lyricsifyFinish(saved);
        return { ok: true };
    })().then(reply).catch(() => reply({ ok: false }));
    return true;
});
chrome.alarms.create("lyricsifyBeta", { periodInMinutes: 0.5 });
chrome.alarms.onAlarm.addListener(alarm => { if (alarm.name === "lyricsifyBeta") void lyricsifyPoll(); });
chrome.runtime.onStartup.addListener(() => { void lyricsifyPoll(); });
chrome.runtime.onInstalled.addListener(() => { void lyricsifyPoll(); });
chrome.tabs.onRemoved.addListener(tabId => {
    void (async () => {
        const saved = (await chrome.storage.local.get("lyricsifyBeta")).lyricsifyBeta;
        if (saved?.tabId !== tabId) return;
        if (saved.job) await lyricsifyLocal("result", { id: saved.job.id, nonce: saved.job.nonce, state: "failed" }).catch(() => {});
        await chrome.storage.local.remove("lyricsifyBeta");
    })();
});
void lyricsifyPoll();

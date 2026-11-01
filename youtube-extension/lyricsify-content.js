(() => {
    const normalize = value => String(value || "").normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    const plainTitle = value => value.replace(/\s*(?:\([^)]*remaster[^)]*\)|-\s*(?:\d{4}\s*)?remaster(?:ed)?(?:\s+\d{4})?)\s*$/i, "").trim();
    const match = (label, job) => [plainTitle(job.name), job.artist.split(/\s+(?:feat\.?|featuring|ft\.?)\s+/i)[0]].every(value => {
        const target = normalize(value);
        return target && (` ${normalize(label)} `).includes(` ${target} `);
    });
    const send = data => chrome.runtime.sendMessage({ type: "lyricsifyPage", ...data });
    let busy = false, done = false, attempts = 0, lastState = "";
    async function run() {
        if (busy || done) return;
        busy = true;
        try {
            const response = await send({ action: "context" });
            if (!response?.ok) { if (response?.terminal) done = true; return; }
            const job = response.job;
            const verification = /just a moment|verify you are human|performing security verification/i.test(document.title + " " + (document.querySelector("h1,h2")?.textContent || "")) ||
                !!document.querySelector('iframe[src*="challenges.cloudflare.com"],#challenge-running,#challenge-stage');
            if (verification) {
                if (lastState !== "verification") { await send({ state: "verification" }); lastState = "verification"; }
                return;
            }
            if (location.pathname === "/search") {
                const candidates = Array.from(document.querySelectorAll('a[href]')).map(el => {
                    try { return { url: new URL(el.getAttribute("href"), location.href), label: el.textContent }; } catch { return null; }
                }).filter(Boolean)
                    .filter(item => item.url.origin === location.origin && /^\/lyrics?\//.test(item.url.pathname) && !(job.visited || []).includes(item.url.href) && match(item.label, job))
                    .sort((a, b) => normalize(a.label).length - normalize(b.label).length);
                if (candidates.length) {
                    const result = await send({ action: "navigate", url: candidates[0].url.href, urls: candidates.map(item => item.url.href).slice(0, 5) });
                    if (result?.ok) done = true;
                    return;
                }
            } else if (/^\/lyrics?\//.test(location.pathname)) {
                const blocks = Array.from(document.querySelectorAll('#lyrics_display,pre,textarea,[data-lrc],#entry,[id^="lyrics_"][id$="_details"]'));
                for (const el of blocks) {
                    const lrc = el.getAttribute("data-lrc") || el.value || el.innerText || el.textContent;
                    if (!lrc || lrc.length > 500000 || !/\[\d{1,3}:\d{2}(?:[.:]\d+)?\]/.test(lrc)) continue;
                    const result = await send({ state: "complete", lrc });
                    if (result?.ok) { done = true; return; }
                }
            }
            // Only count normal-page attempts; an automatic challenge may take longer.
            if (++attempts >= 10) { const result = await send({ action: "next" }); if (result?.ok) done = true; else attempts = 0; }
        } catch {} finally { busy = false; }
    }
    run();
    const timer = setInterval(() => { if (done) clearInterval(timer); else void run(); }, 1500);
})();

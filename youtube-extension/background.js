importScripts("lyricsify-background.js");
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || message.type !== "fetchTranscript") return false;

  fetchTranscript(message.captionTracks || [])
    .then((lines) => sendResponse({ ok: true, lines }))
    .catch((error) => sendResponse({ ok: false, error: error?.message || "Transcript fetch failed", lines: [] }));

  return true;
});

function isEnglishTrack(track) {
  const code = String(track.languageCode || track.vssId || "").toLowerCase();

  return code === "en" || code.startsWith("en-") || code.includes(".en");
}

function orderCaptionTracks(tracks) {
  const buckets = [
    tracks.filter((track) => isEnglishTrack(track) && track.kind !== "asr"),
    tracks.filter((track) => isEnglishTrack(track)),
    tracks.filter((track) => track.kind !== "asr"),
    tracks
  ];
  const ordered = [];

  for (const bucket of buckets) {
    for (const track of bucket) {
      if (!track.baseUrl) continue;
      if (ordered.some((existing) => existing.baseUrl === track.baseUrl)) continue;

      ordered.push(track);
    }
  }

  return ordered;
}

async function fetchTranscript(captionTracks) {
  const candidates = [];

  for (const track of orderCaptionTracks(captionTracks)) {
    const lines = await fetchCaptionLines(track.baseUrl);

    if (lines.length) candidates.push(lines);
  }

  return chooseBestTranscript(candidates);
}

function chooseBestTranscript(candidates) {
  return candidates
    .filter((lines) => Array.isArray(lines) && lines.length)
    .map((lines) => ({
      lines,
      duration: lines[lines.length - 1].time - lines[0].time
    }))
    .sort((a, b) => (b.lines.length - a.lines.length) || (b.duration - a.duration))[0]?.lines || [];
}

async function fetchCaptionLines(baseUrl) {
  for (const format of ["json3", "srv3", "vtt", ""]) {
    const url = new URL(baseUrl);

    if (format) url.searchParams.set("fmt", format);
    else url.searchParams.delete("fmt");

    try {
      const response = await fetch(url.toString(), {
        credentials: "include",
        headers: {
          "Accept-Language": "en-US,en;q=0.9"
        }
      });
      const text = await response.text();

      if (!text.trim()) continue;

      const lines = format === "json3"
        ? parseJson3(JSON.parse(text))
        : parseCaptionText(text);

      if (lines.length) return lines;
    } catch {
      continue;
    }
  }

  return [];
}

function htmlDecode(value) {
  return String(value || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCharCode(parseInt(code, 16)));
}

function parseJson3(json) {
  const lines = [];

  for (const event of json.events || []) {
    const text = (event.segs || [])
      .map((segment) => segment.utf8 || "")
      .join("")
      .replace(/\s+/g, " ")
      .trim();

    if (!text || typeof event.tStartMs !== "number") continue;

    lines.push({
      time: event.tStartMs,
      text: htmlDecode(text)
    });
  }

  return mergeDuplicateTimes(lines);
}

function parseTimedTextXml(xml) {
  const lines = [];
  const paragraphPattern = /<p\b[^>]*\bt="([^"]+)"[^>]*>([\s\S]*?)<\/p>/g;
  const pattern = /<text\b[^>]*\bstart="([^"]+)"[^>]*>([\s\S]*?)<\/text>/g;
  let match = null;

  while ((match = paragraphPattern.exec(xml))) {
    const time = Math.round(Number(match[1]));
    const text = htmlDecode(match[2] || "")
      .replace(/<[^>]+>/g, "")
      .replace(/\s+/g, " ")
      .trim();

    if (!text || !Number.isFinite(time)) continue;

    lines.push({ time, text });
  }

  if (lines.length) return mergeDuplicateTimes(lines);

  while ((match = pattern.exec(xml))) {
    const time = Math.round(Number(match[1]) * 1000);
    const text = htmlDecode(match[2] || "")
      .replace(/<[^>]+>/g, "")
      .replace(/\s+/g, " ")
      .trim();

    if (!text || !Number.isFinite(time)) continue;

    lines.push({ time, text });
  }

  return mergeDuplicateTimes(lines);
}

function parseWebVtt(vtt) {
  const lines = [];
  const blocks = String(vtt || "").split(/\n\s*\n/g);

  for (const block of blocks) {
    const parts = block.split(/\r?\n/g).filter(Boolean);
    const timing = parts.find((line) => line.includes("-->"));

    if (!timing) continue;

    const text = parts.slice(parts.indexOf(timing) + 1)
      .join(" ")
      .replace(/<[^>]+>/g, "")
      .replace(/\s+/g, " ")
      .trim();
    const time = parseVttTime(timing.split("-->")[0].trim());

    if (!text || !Number.isFinite(time)) continue;

    lines.push({ time, text: htmlDecode(text) });
  }

  return mergeDuplicateTimes(lines);
}

function parseVttTime(value) {
  const parts = String(value || "").split(":").map(Number);
  const seconds = parts.length === 3
    ? (parts[0] * 3600) + (parts[1] * 60) + parts[2]
    : (parts[0] * 60) + parts[1];

  return Math.round(seconds * 1000);
}

function parseCaptionText(text) {
  const trimmed = String(text || "").trim();

  if (trimmed.startsWith("WEBVTT")) return parseWebVtt(trimmed);

  return parseTimedTextXml(trimmed);
}

function mergeDuplicateTimes(lines) {
  const merged = [];

  for (const line of lines.sort((a, b) => a.time - b.time)) {
    const previous = merged[merged.length - 1];

    if (previous && previous.time === line.time) {
      previous.text = `${previous.text} ${line.text}`.trim();
    } else {
      merged.push({ ...line });
    }
  }

  return merged;
}

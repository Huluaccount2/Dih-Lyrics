const DIHLYRICS_ENDPOINT = "http://127.0.0.1:8999/api/youtube/playback";
const DIHLYRICS_TRANSCRIPT_ENDPOINT = "http://127.0.0.1:8999/api/youtube/transcript";
const DIHLYRICS_CONTROL_ENDPOINT = "http://127.0.0.1:8999/api/youtube/control";
const DIHLYRICS_BRIDGE_CONFIG_ENDPOINT = "http://127.0.0.1:8999/api/playback-bridge/config";

let lastPayloadKey = "";
let lastSentAt = 0;
let lastVideo = null;
let lastTranscriptSentVideoId = "";
let lastControlId = 0;
let latestPageCaptionVideoId = "";
let latestPageCaptionTracks = [];
let latestPageTitle = "";
let latestPageChannelName = "";
let latestTranscriptStatus = "No caption tracks seen yet";
const transcriptCache = new Map();
const transcriptAttemptAt = new Map();
const transcriptLoading = new Set();
let hostedBridge = null;
let hostedBridgeCheckedAt = 0;
let lastHostedSentAt = 0;
let lastHostedTranscriptVideoId = "";

async function refreshHostedBridge() {
  if (Date.now() - hostedBridgeCheckedAt < 15000) return;
  hostedBridgeCheckedAt = Date.now();
  try {
    const response = await fetch(DIHLYRICS_BRIDGE_CONFIG_ENDPOINT, { headers: { "X-Dihlyrics-Extension": "playback-bridge" } });
    const config = await response.json();
    if (config.enabled && config.hostedId && config.bridgeToken) {
      hostedBridge = config;
      await chrome.storage.local.set({ dihlyricsHostedBridge: config });
    } else {
      hostedBridge = null;
      await chrome.storage.local.remove("dihlyricsHostedBridge");
    }
  } catch {}
}

async function sendHostedSnapshot(snapshot) {
  await refreshHostedBridge();
  if (!hostedBridge || Date.now() - lastHostedSentAt < 750) return;
  lastHostedSentAt = Date.now();
  const includeTranscript = snapshot.videoId !== lastHostedTranscriptVideoId && snapshot.transcriptLines?.length;
  const remoteSnapshot = { ...snapshot, transcriptLines: includeTranscript ? snapshot.transcriptLines : [] };
  if (includeTranscript) lastHostedTranscriptVideoId = snapshot.videoId;
  try {
    await fetch(`${hostedBridge.serverUrl}/api/dihlyrics/hosted-bot/playback`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${hostedBridge.bridgeToken}` },
      body: JSON.stringify({ hostedId: hostedBridge.hostedId, snapshot: remoteSnapshot })
    });
  } catch {}
}

chrome.storage.local.get("dihlyricsHostedBridge").then((stored) => { hostedBridge = stored.dihlyricsHostedBridge || null; }).catch(() => {});

function extensionContextAvailable() {
  try {
    return !!(chrome && chrome.runtime && chrome.runtime.id);
  } catch {
    return false;
  }
}

function injectPageBridge() {
  if (document.documentElement.dataset.dihlyricsPageBridgeInjected === "1") return;
  if (!extensionContextAvailable()) return;

  document.documentElement.dataset.dihlyricsPageBridgeInjected = "1";

  const script = document.createElement("script");
  try {
    script.src = chrome.runtime.getURL("page.js");
  } catch {
    return;
  }
  script.onload = () => script.remove();
  (document.head || document.documentElement).appendChild(script);
}

window.addEventListener("message", (event) => {
  if (event.source !== window) return;
  if (event.data?.source !== "dihlyrics-youtube-page") return;

  latestPageCaptionVideoId = String(event.data.videoId || "");
  latestPageCaptionTracks = Array.isArray(event.data.captionTracks) ? event.data.captionTracks : [];
  latestPageTitle = String(event.data.title || "").trim();
  latestPageChannelName = String(event.data.channelName || "").trim();

  if (latestPageCaptionVideoId && !isYouTubeMusic()) {
    transcriptCache.delete(latestPageCaptionVideoId);
    loadTranscript(latestPageCaptionVideoId)
      .then(() => sendSnapshot(true))
      .catch(() => {});
  }
});

function isYouTubeMusic() {
  return window.location.hostname === "music.youtube.com";
}

function getVideoId() {
  const url = new URL(window.location.href);

  if (url.hostname === "youtu.be") return url.pathname.slice(1);
  if (url.pathname.startsWith("/shorts/")) return url.pathname.split("/")[2] || "";
  if (url.pathname.startsWith("/embed/")) return url.pathname.split("/")[2] || "";

  return url.searchParams.get("v") || latestPageCaptionVideoId || "";
}

function isShortsUrl() {
  try {
    return new URL(window.location.href).pathname.startsWith("/shorts/");
  } catch {
    return false;
  }
}

function getTranscriptVideoUrl(videoId) {
  return isShortsUrl()
    ? `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`
    : window.location.href;
}

function getActiveVideo() {
  const videos = [...document.querySelectorAll("video")];

  if (!videos.length) return null;
  if (!isShortsUrl()) return videos.find((video) => video.readyState > 0) || videos[0];

  const visibleVideos = videos
    .map((video) => {
      const rect = video.getBoundingClientRect();
      const visibleWidth = Math.max(0, Math.min(rect.right, window.innerWidth) - Math.max(rect.left, 0));
      const visibleHeight = Math.max(0, Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0));

      return {
        video,
        area: visibleWidth * visibleHeight,
        playingScore: video.paused || video.ended ? 0 : 1000000000
      };
    })
    .filter((entry) => entry.area > 0)
    .sort((a, b) => (b.playingScore + b.area) - (a.playingScore + a.area));

  return visibleVideos[0]?.video || videos.find((video) => !video.paused && !video.ended) || videos[0];
}

function clickFirst(selectors) {
  for (const selector of selectors) {
    const node = document.querySelector(selector);

    if (node && !node.disabled) {
      node.click();
      return true;
    }
  }

  return false;
}

function applyPlaybackCommand(action) {
  const video = getActiveVideo();

  if (!video) return false;

  if (action === "play") {
    video.play().catch(() => {});
    return true;
  }

  if (action === "pause") {
    video.pause();
    return true;
  }

  if (action === "next") {
    return clickFirst([
      "ytmusic-player-bar #next-button",
      "ytmusic-player-bar .next-button",
      ".ytp-next-button",
      "button[aria-label='Next video']",
      "button[aria-label='Next']",
      "ytd-reel-video-renderer[is-active] button[aria-label='Next video']"
    ]);
  }

  if (action === "previous") {
    const clicked = clickFirst([
      "ytmusic-player-bar #previous-button",
      "ytmusic-player-bar .previous-button",
      ".ytp-prev-button",
      "button[aria-label='Previous video']",
      "button[aria-label='Previous']",
      "ytd-reel-video-renderer[is-active] button[aria-label='Previous video']"
    ]);

    if (clicked) return true;

    video.currentTime = 0;
    return true;
  }

  return false;
}

function getActiveShortContainer() {
  const video = getActiveVideo();

  return video?.closest("ytd-reel-video-renderer, ytd-shorts, ytd-reel-player-overlay-renderer") || null;
}

function cleanTitle(value) {
  return String(value || "")
    .replace(/\s+-\s+YouTube Music$/i, "")
    .replace(/\s+-\s+YouTube$/i, "")
    .trim();
}

function bestArtworkUrl(image) {
  if (!image) return "";

  const srcset = String(image.getAttribute("srcset") || "").trim();
  const srcsetUrls = srcset
    .split(",")
    .map((entry) => entry.trim().split(/\s+/)[0])
    .filter(Boolean);
  const source = srcsetUrls[srcsetUrls.length - 1]
    || image.currentSrc
    || image.getAttribute("src")
    || "";

  return String(source).replace(/=w\d+-h\d+[^?#]*/i, "=w544-h544-l90-rj");
}

function findYouTubeMusicMetadata() {
  if (!isYouTubeMusic()) return null;

  const playerBar = document.querySelector("ytmusic-player-bar");
  if (!playerBar) return null;

  const titleNode = playerBar.querySelector(
    "yt-formatted-string.title, #song-title, .title yt-formatted-string, .title"
  );
  const byline = playerBar.querySelector(
    "yt-formatted-string.byline, yt-formatted-string.subtitle, .byline, .subtitle"
  );
  const links = [...playerBar.querySelectorAll(".byline a, .subtitle a")]
    .map((node) => String(node.textContent || "").trim())
    .filter(Boolean);
  const bylineParts = String(byline?.textContent || "")
    .split(/[•·]/)
    .map((part) => part.trim())
    .filter(Boolean);
  const image = playerBar.querySelector(
    "img.image, .thumbnail-image-wrapper img, #song-image img, img"
  );

  return {
    title: cleanTitle(titleNode?.textContent || ""),
    artist: links[0] || bylineParts[0] || "",
    albumName: links[1] || bylineParts[1] || "YouTube Music",
    albumArtUrl: bestArtworkUrl(image)
  };
}

function findChannelName() {
  const musicMetadata = findYouTubeMusicMetadata();
  if (musicMetadata?.artist) return musicMetadata.artist;

  const videoId = getVideoId();
  if (latestPageCaptionVideoId === videoId && latestPageChannelName) return latestPageChannelName;

  const activeShort = getActiveShortContainer();
  const shortSelectors = [
    "ytd-channel-name yt-formatted-string a",
    "#channel-name a",
    "#channel-name",
    "a.yt-simple-endpoint[href^='/@']"
  ];

  if (activeShort) {
    for (const selector of shortSelectors) {
      const node = activeShort.querySelector(selector);
      const text = node && node.textContent && node.textContent.trim();

      if (text) return text;
    }
  }

  const selectors = [
    "ytd-reel-video-renderer[is-active] ytd-channel-name yt-formatted-string a",
    "ytd-reel-video-renderer[is-active] #channel-name a",
    "ytd-reel-player-overlay-renderer #channel-name a",
    "ytd-shorts ytd-channel-name yt-formatted-string a",
    "ytd-watch-metadata ytd-channel-name yt-formatted-string a",
    "ytd-watch-metadata ytd-channel-name yt-formatted-string",
    "#owner #channel-name a",
    "#upload-info #channel-name",
    "ytmusic-player-bar .subtitle a",
    "ytmusic-player-bar .byline"
  ];

  for (const selector of selectors) {
    const node = document.querySelector(selector);
    const text = node && node.textContent && node.textContent.trim();

    if (text) return text;
  }

  const owner = document.querySelector('link[itemprop="name"], meta[itemprop="name"], meta[name="author"]');
  const ownerText = owner && (owner.getAttribute("content") || owner.textContent || "").trim();
  if (ownerText) return ownerText;

  return "";
}

function findVideoTitle() {
  const musicMetadata = findYouTubeMusicMetadata();
  if (musicMetadata?.title) return musicMetadata.title;

  const videoId = getVideoId();
  if (latestPageCaptionVideoId === videoId && latestPageTitle) return cleanTitle(latestPageTitle);

  const activeShort = getActiveShortContainer();
  const shortSelectors = [
    "h2 yt-formatted-string",
    "#video-title",
    "yt-formatted-string[aria-label]",
    ".title"
  ];

  if (activeShort) {
    for (const selector of shortSelectors) {
      const node = activeShort.querySelector(selector);
      const text = (node && (node.textContent || node.getAttribute("aria-label")) || "").trim();

      if (text) return cleanTitle(text);
    }
  }

  const selectors = [
    "ytd-reel-video-renderer[is-active] h2 yt-formatted-string",
    "ytd-reel-video-renderer[is-active] #video-title",
    "ytd-reel-player-overlay-renderer #video-title",
    "ytd-shorts #video-title",
    "ytd-watch-metadata h1 yt-formatted-string",
    "h1.title yt-formatted-string",
    "ytmusic-player-bar .title",
    ".ytp-title-link"
  ];

  for (const selector of selectors) {
    const node = document.querySelector(selector);
    const text = node && node.textContent && node.textContent.trim();

    if (text) return text;
  }

  const metaTitle = document.querySelector('meta[property="og:title"], meta[name="title"]');
  const metaTitleText = metaTitle && metaTitle.getAttribute("content");
  if (metaTitleText) return cleanTitle(metaTitleText);

  return cleanTitle(document.title);
}

function getSnapshot() {
  const video = getActiveVideo();
  const videoId = getVideoId();
  const musicMetadata = findYouTubeMusicMetadata();
  const sourceType = isYouTubeMusic() ? "youtubeMusic" : "youtube";
  const title = musicMetadata?.title || findVideoTitle();

  if (!video || !videoId || !title || !Number.isFinite(video.duration)) return null;

  const snapshot = {
    url: window.location.href,
    videoId,
    isShort: isShortsUrl(),
    sourceType,
    title,
    channelName: musicMetadata?.artist || findChannelName(),
    albumName: musicMetadata?.albumName || "",
    albumArtUrl: musicMetadata?.albumArtUrl || "",
    currentTimeMs: Math.floor((video.currentTime || 0) * 1000),
    durationMs: Math.floor((video.duration || 0) * 1000),
    isPlaying: !video.paused && !video.ended,
    playbackRate: video.playbackRate || 1
  };

  if (sourceType === "youtubeMusic") {
    snapshot.captionTrackCount = 0;
    snapshot.transcriptLines = [];
    snapshot.transcriptStatus = "YouTube Music uses the configured music lyric sources";

    return snapshot;
  }

  const cachedTranscript = transcriptCache.get(videoId);
  snapshot.captionTrackCount = latestPageCaptionVideoId === videoId ? latestPageCaptionTracks.length : 0;
  snapshot.transcriptStatus = latestTranscriptStatus;

  if (cachedTranscript && shouldAttachTranscript(videoId)) {
    snapshot.transcriptLines = cachedTranscript;
    snapshot.transcriptStatus = cachedTranscript.length
      ? `Fetched ${cachedTranscript.length} transcript lines`
      : latestTranscriptStatus;
    lastTranscriptSentVideoId = videoId;
    if (isShortsUrl() && Date.now() - (transcriptAttemptAt.get(videoId) || 0) > 15000) {
      loadTranscript(videoId, true).catch(() => {});
    }
  } else {
    loadTranscript(videoId).catch(() => {});
  }

  return snapshot;
}

function shouldAttachTranscript(videoId) {
  return videoId !== lastTranscriptSentVideoId || Date.now() - lastSentAt > 30000;
}

function htmlDecode(value) {
  const textarea = document.createElement("textarea");
  textarea.innerHTML = value;

  return textarea.value;
}

function extractInitialPlayerResponse() {
  const scripts = [...document.scripts].map((script) => script.textContent || "");
  const marker = "ytInitialPlayerResponse";

  for (const script of scripts) {
    const markerIndex = script.indexOf(marker);
    if (markerIndex < 0) continue;

    const start = script.indexOf("{", markerIndex);
    if (start < 0) continue;

    let depth = 0;
    let inString = false;
    let escaped = false;

    for (let i = start; i < script.length; i++) {
      const ch = script[i];

      if (inString) {
        if (escaped) escaped = false;
        else if (ch === "\\") escaped = true;
        else if (ch === "\"") inString = false;
        continue;
      }

      if (ch === "\"") inString = true;
      else if (ch === "{") depth++;
      else if (ch === "}") {
        depth--;
        if (depth === 0) {
          try {
            return JSON.parse(script.slice(start, i + 1));
          } catch {
            return null;
          }
        }
      }
    }
  }

  return null;
}

function isEnglishTrack(track) {
  const code = String(track.languageCode || track.vssId || "").toLowerCase();

  return code === "en" || code.startsWith("en-") || code.includes(".en");
}

function pickCaptionTracks(tracks) {
  const manualEnglish = tracks.filter((track) => isEnglishTrack(track) && track.kind !== "asr");
  const english = tracks.filter((track) => isEnglishTrack(track));
  const manual = tracks.filter((track) => track.kind !== "asr");

  return [...manualEnglish, ...english, ...manual, ...tracks].filter((track, index, all) => {
    return track.baseUrl && all.findIndex((candidate) => candidate.baseUrl === track.baseUrl) === index;
  });
}

async function loadTranscript(videoId, force = false) {
  const cached = transcriptCache.get(videoId);
  const lastAttempt = transcriptAttemptAt.get(videoId) || 0;

  if (!force && cached?.length) return;
  if (!force && transcriptCache.has(videoId) && Date.now() - lastAttempt < 10000) return;
  if (transcriptLoading.has(videoId)) return;

  transcriptLoading.add(videoId);
  transcriptAttemptAt.set(videoId, Date.now());

  try {
    const playerResponse = extractInitialPlayerResponse();
    const tracks = latestPageCaptionVideoId === videoId && latestPageCaptionTracks.length
      ? latestPageCaptionTracks
      : (playerResponse?.captions?.playerCaptionsTracklistRenderer?.captionTracks || []);

    latestTranscriptStatus = tracks.length
      ? `Found ${tracks.length} caption tracks`
      : "No caption tracks found on this video";

    const backgroundLines = await fetchTranscriptViaBackground(pickCaptionTracks(tracks));
    const backendResult = await fetchTranscriptViaDihlyricsBackend(videoId, tracks);
    const lines = chooseBestTranscript([
      { source: "extension caption tracks", lines: backgroundLines },
      backendResult
    ]);

    if (lines.length) {
      latestTranscriptStatus = `Fetched ${lines.length} transcript lines`;
      transcriptCache.set(videoId, lines);
      sendSnapshot(true);
      return;
    }

    latestTranscriptStatus = tracks.length
      ? "Caption tracks were found, but every fetch returned empty or unreadable text"
      : "No caption tracks found on this video";
    transcriptCache.set(videoId, []);
  } finally {
    transcriptLoading.delete(videoId);
  }
}

function chooseBestTranscript(candidates) {
  return candidates
    .filter((candidate) => Array.isArray(candidate.lines) && candidate.lines.length)
    .map((candidate) => ({
      ...candidate,
      duration: candidate.lines[candidate.lines.length - 1].time - candidate.lines[0].time
    }))
    .sort((a, b) => (b.lines.length - a.lines.length) || (b.duration - a.duration))[0]?.lines || [];
}

async function fetchTranscriptViaDihlyricsBackend(videoId, captionTracks) {
  try {
    const response = await fetch(DIHLYRICS_TRANSCRIPT_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        videoId,
        videoUrl: getTranscriptVideoUrl(videoId),
        isShort: isShortsUrl(),
        captionTracks,
        langCode: "en"
      })
    });
    const json = await response.json();

    if (!response.ok || !Array.isArray(json.captions)) {
      return { source: json.error || "dihlyrics backend", lines: [] };
    }

    return {
      source: json.source || "dihlyrics backend",
      lines: json.captions
        .map((caption) => ({
          time: Math.max(0, Math.round((Number(caption.start) || 0) * 1000)),
          text: String(caption.text || "").replace(/\s+/g, " ").trim()
        }))
        .filter((line) => line.text)
    };
  } catch {
    return { source: "dihlyrics backend", lines: [] };
  }
}

function fetchTranscriptViaBackground(captionTracks) {
  return new Promise((resolve) => {
    if (!captionTracks.length || !extensionContextAvailable()) {
      resolve([]);
      return;
    }

    try {
      chrome.runtime.sendMessage({ type: "fetchTranscript", captionTracks }, (response) => {
        if (!extensionContextAvailable() || chrome.runtime.lastError || !response?.ok || !Array.isArray(response.lines)) {
          resolve([]);
          return;
        }

        resolve(response.lines);
      });
    } catch {
        resolve([]);
    }
  });
}

async function fetchCaptionLines(baseUrl) {
  for (const format of ["json3", "srv3", "vtt", ""]) {
    const url = new URL(baseUrl);

    if (format) url.searchParams.set("fmt", format);
    else url.searchParams.delete("fmt");

    try {
      const response = await fetch(url.toString(), { credentials: "include" });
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

async function sendSnapshot(force = false) {
  const snapshot = getSnapshot();

  if (!snapshot) return;

  const now = Date.now();
  const payloadKey = [
    snapshot.sourceType,
    snapshot.videoId,
    snapshot.title,
    snapshot.channelName,
    snapshot.albumName,
    snapshot.albumArtUrl,
    Math.floor(snapshot.currentTimeMs / 250),
    snapshot.durationMs,
    snapshot.isPlaying
  ].join("|");

  if (!force && payloadKey === lastPayloadKey && now - lastSentAt < 2000) return;

  lastPayloadKey = payloadKey;
  lastSentAt = now;
  void sendHostedSnapshot(snapshot);

  try {
    await fetch(DIHLYRICS_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(snapshot)
    });
  } catch {
    // dihlyrics may not be running yet. The next timer/event will try again.
  }
}

async function pollPlaybackControl() {
  try {
    const response = await fetch(`${DIHLYRICS_CONTROL_ENDPOINT}?afterId=${lastControlId}`);
    const json = await response.json();
    const command = json && json.command;

    if (!command || command.id <= lastControlId) return;

    lastControlId = command.id;

    if (applyPlaybackCommand(command.action)) {
      setTimeout(() => sendSnapshot(true).catch(() => {}), 100);
      setTimeout(() => sendSnapshot(true).catch(() => {}), 500);
    }
  } catch {
    // dihlyrics may not be running yet. The next poll will try again.
  }
}

function bindVideoEvents() {
  const video = getActiveVideo();

  if (!video || video === lastVideo) return;

  lastVideo = video;
  ["play", "pause", "seeked", "ratechange", "loadedmetadata", "durationchange"].forEach((eventName) => {
    video.addEventListener(eventName, () => sendSnapshot(true).catch(() => {}), { passive: true });
  });
}

function tick() {
  try {
    injectPageBridge();
    bindVideoEvents();
    sendSnapshot(false).catch(() => {});
  } catch {}
}

setInterval(tick, 500);
setInterval(() => pollPlaybackControl(), 500);
window.addEventListener("yt-navigate-finish", () => setTimeout(() => sendSnapshot(true).catch(() => {}), 500));
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) sendSnapshot(true).catch(() => {});
});

tick();

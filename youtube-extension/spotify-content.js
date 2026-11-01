const DIHLYRICS_SPOTIFY_ENDPOINT = "http://127.0.0.1:8999/api/spotify/playback";
const DIHLYRICS_BRIDGE_CONFIG_ENDPOINT = "http://127.0.0.1:8999/api/playback-bridge/config";

let latestSnapshot = null;
let lastSentAt = 0;
let sendPending = false;
let hostedBridge = null;
let hostedBridgeCheckedAt = 0;
let lastHostedSentAt = 0;

async function refreshHostedBridge() {
  if (Date.now() - hostedBridgeCheckedAt < 15000) return;
  hostedBridgeCheckedAt = Date.now();
  try {
    const response = await fetch(DIHLYRICS_BRIDGE_CONFIG_ENDPOINT, {
      headers: { "X-Dihlyrics-Extension": "playback-bridge" }
    });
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
  try {
    await fetch(`${hostedBridge.serverUrl}/api/dihlyrics/hosted-bot/playback`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${hostedBridge.bridgeToken}`
      },
      body: JSON.stringify({
        hostedId: hostedBridge.hostedId,
        snapshot: {
          kind: "spotify",
          trackId: snapshot.trackId,
          playbackRate: snapshot.playbackRate
        }
      })
    });
  } catch {}
}

chrome.storage.local.get("dihlyricsHostedBridge")
  .then((stored) => { hostedBridge = stored.dihlyricsHostedBridge || null; })
  .catch(() => {});

function injectSpotifyBridge() {
  if (document.documentElement.dataset.dihlyricsSpotifyBridgeInjected === "1") return;

  document.documentElement.dataset.dihlyricsSpotifyBridgeInjected = "1";

  const script = document.createElement("script");
  script.src = chrome.runtime.getURL("spotify-page.js");
  script.onload = () => script.remove();
  (document.head || document.documentElement).appendChild(script);
}

async function sendSnapshot() {
  if (!latestSnapshot || sendPending) return;

  const elapsed = Date.now() - lastSentAt;

  if (elapsed < 500) {
    setTimeout(sendSnapshot, 500 - elapsed);
    return;
  }

  sendPending = true;
  lastSentAt = Date.now();
  void sendHostedSnapshot(latestSnapshot);

  try {
    await fetch(DIHLYRICS_SPOTIFY_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(latestSnapshot)
    });
  } catch {
    // dihlyrics may not be running yet. A later page snapshot will retry.
  } finally {
    sendPending = false;
  }
}

window.addEventListener("message", (event) => {
  if (event.source !== window || event.data?.source !== "dihlyrics-spotify-page") return;

  if (event.data.kind === "manual-track-selection") {
    void fetch("http://127.0.0.1:8999/api/spotify/queue/regenerate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Dihlyrics-Extension": "playback-bridge"
      },
      body: JSON.stringify({
        trackId: String(event.data.trackId || ""),
        shuffleMode: String(event.data.shuffleMode || "shuffle"),
        contextUri: String(event.data.contextUri || ""),
        positionMs: Math.max(0, Math.round(Number(event.data.positionMs) || 0))
      })
    }).catch(() => {});
    return;
  }

  latestSnapshot = {
    trackId: event.data.trackId,
    playbackRate: event.data.playbackRate,
    players: Array.isArray(event.data.players) ? event.data.players : []
  };

  void sendSnapshot();
});

injectSpotifyBridge();

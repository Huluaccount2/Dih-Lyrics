(() => {
  if (window.__dihlyricsSpotifyBridgeInstalled) return;

  window.__dihlyricsSpotifyBridgeInstalled = true;

  const trackedMedia = new Set();
  const mediaState = new WeakMap();
  const originalCreateElement = document.createElement;
  let nextPlayerId = 1;
  let activitySequence = 0;
  let snapshotQueued = false;
  let pendingManualTrackSelection = null;

  function queueSnapshot() {
    if (snapshotQueued) return;

    snapshotQueued = true;
    setTimeout(() => {
      snapshotQueued = false;
      sendSnapshot();
    }, 0);
  }

  function track(element) {
    if (!(element instanceof HTMLMediaElement) || mediaState.has(element)) return element;

    trackedMedia.add(element);
    mediaState.set(element, {
      playerId: nextPlayerId++,
      activitySequence: ++activitySequence,
      lastAdvancedAt: Date.now(),
      lastCurrentTimeMs: Math.max(0, Math.round((Number(element.currentTime) || 0) * 1000))
    });

    ["play", "playing", "loadedmetadata", "durationchange", "emptied", "seeked", "ratechange"].forEach((eventName) => {
      element.addEventListener(eventName, () => {
        const state = mediaState.get(element);

        if (state) {
          state.activitySequence = ++activitySequence;
          state.lastAdvancedAt = Date.now();
        }

        queueSnapshot();
      }, { passive: true });
    });

    return element;
  }

  document.createElement = function (...args) {
    return track(originalCreateElement.apply(this, args));
  };

  function getPlaybackRate(players) {
    const sliderRate = Number(document.querySelector("#sps-input-slider")?.value);
    const storedRate = Number(localStorage.getItem("sps-speed"));
    const mediaRate = players
      .map((player) => Number(player.playbackRate))
      .find((rate) => Number.isFinite(rate) && rate > 0);
    const rate = sliderRate || storedRate || mediaRate || 1;

    return Math.min(16, Math.max(0.07, rate));
  }

  function getNowPlayingTrackId() {
    const selectors = [
      '[data-testid="now-playing-widget"] a[href*="/track/"]',
      '[data-testid="now-playing-bar"] a[href*="/track/"]',
      'a[data-testid="context-item-link"][href*="/track/"]'
    ];

    for (const selector of selectors) {
      const href = document.querySelector(selector)?.getAttribute("href") || "";
      const match = href.match(/\/track\/([A-Za-z0-9]+)/);

      if (match) return match[1];
    }

    return "";
  }

  function getShuffleMode() {
    const button = document.querySelector('button[data-testid="control-button-shuffle"]');
    const description = [button?.getAttribute("aria-label"), button?.getAttribute("title")]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    if (description.includes("disable smart shuffle")) return "smart";
    if (description.includes("enable smart shuffle") || description.includes("disable shuffle")) return "shuffle";
    if (description.includes("enable shuffle")) return "off";

    return "unknown";
  }

  function getClickedTrackId(target) {
    if (!(target instanceof Element)) return "";

    const row = target.closest('[data-testid="tracklist-row"], [data-testid="track-row"], [role="row"]');
    const link = target.closest('a[href*="/track/"]') || row?.querySelector('a[href*="/track/"]');
    const match = String(link?.getAttribute("href") || "").match(/\/track\/([A-Za-z0-9]+)/);

    return match?.[1] || "";
  }

  function getPlaybackContextUri() {
    const match = window.location.pathname.match(/(?:^|\/)(?:intl-[^/]+\/)?(playlist|album)\/([A-Za-z0-9]+)(?:\/|$)/i);

    if (!match) return "";

    return `spotify:${match[1].toLowerCase()}:${match[2]}`;
  }

  function rememberManualTrackSelection(event) {
    const targetTrackId = getClickedTrackId(event.target);
    const previousTrackId = getNowPlayingTrackId();
    const shuffleMode = getShuffleMode();
    const contextUri = getPlaybackContextUri();

    if (!targetTrackId || targetTrackId === previousTrackId) {
      return;
    }
    const selection = {
      targetTrackId,
      previousTrackId,
      shuffleMode,
      contextUri,
      expiresAt: Date.now() + 6000
    };
    pendingManualTrackSelection = selection;

    // Spotify changes its now-playing DOM asynchronously, and some layouts never expose
    // the current track URI there. Emit from the confirmed track click if that handoff
    // has not been observed after a short grace period.
    setTimeout(() => emitManualTrackSelection(selection, 0), 350);
  }

  function emitManualTrackSelection(selection, currentTimeMs) {
    if (!selection || pendingManualTrackSelection !== selection) return;

    pendingManualTrackSelection = null;
    window.postMessage({
      source: "dihlyrics-spotify-page",
      kind: "manual-track-selection",
      trackId: selection.targetTrackId,
      shuffleMode: selection.shuffleMode,
      contextUri: selection.contextUri,
      positionMs: Math.max(0, Math.round(Number(currentTimeMs) || 0))
    }, "*");
  }

  function reportCompletedManualTrackSelection(currentTrackId, currentTimeMs) {
    const pending = pendingManualTrackSelection;

    if (!pending) return;
    if (Date.now() >= pending.expiresAt) {
      pendingManualTrackSelection = null;
      return;
    }
    if (currentTrackId !== pending.targetTrackId || currentTrackId === pending.previousTrackId) return;

    emitManualTrackSelection(pending, currentTimeMs);
  }

  function collectPlayers() {
    document.querySelectorAll("audio, video").forEach(track);

    return [...trackedMedia]
      .filter((media) => Number.isFinite(media.duration) && media.duration > 0)
      .map((media) => {
        const state = mediaState.get(media);
        const currentTimeMs = Math.max(0, Math.round((Number(media.currentTime) || 0) * 1000));

        if (state && Math.abs(currentTimeMs - state.lastCurrentTimeMs) >= 25) {
          state.lastCurrentTimeMs = currentTimeMs;
          state.lastAdvancedAt = Date.now();
        }

        return {
          media,
          playerId: state?.playerId || 0,
          activitySequence: state?.activitySequence || 0,
          lastAdvancedAt: state?.lastAdvancedAt || 0,
          currentTimeMs,
          durationMs: Math.max(0, Math.round((Number(media.duration) || 0) * 1000)),
          isPlaying: !media.paused && !media.ended
        };
      })
      .sort((a, b) => {
        return Number(b.isPlaying) - Number(a.isPlaying)
          || b.activitySequence - a.activitySequence
          || b.lastAdvancedAt - a.lastAdvancedAt;
      })
      .slice(0, 20);
  }

  function sendSnapshot() {
    const entries = collectPlayers();
    const trackId = getNowPlayingTrackId();

    reportCompletedManualTrackSelection(trackId, entries[0]?.currentTimeMs || 0);

    window.postMessage({
      source: "dihlyrics-spotify-page",
      trackId,
      playbackRate: getPlaybackRate(entries.map((entry) => entry.media)),
      players: entries.map(({ media, ...entry }) => entry)
    }, "*");
  }

  document.addEventListener("click", rememberManualTrackSelection, true);
  setInterval(sendSnapshot, 250);
  sendSnapshot();
})();

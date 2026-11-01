(function () {
  let lastSignature = "";

  function getPlayerResponse() {
    if (window.ytInitialPlayerResponse) return window.ytInitialPlayerResponse;

    const raw = window.ytplayer && window.ytplayer.config && window.ytplayer.config.args && window.ytplayer.config.args.raw_player_response;

    if (!raw) return null;
    if (typeof raw === "object") return raw;

    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  function extractPlayerResponsesFromScripts() {
    const responses = [];
    const marker = "ytInitialPlayerResponse";

    for (const script of document.scripts) {
      const text = script.textContent || "";
      let searchFrom = 0;

      while (true) {
        const markerIndex = text.indexOf(marker, searchFrom);
        if (markerIndex < 0) break;

        const start = text.indexOf("{", markerIndex);
        if (start < 0) break;

        let depth = 0;
        let inString = false;
        let escaped = false;

        for (let i = start; i < text.length; i++) {
          const ch = text[i];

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
                responses.push(JSON.parse(text.slice(start, i + 1)));
              } catch {}
              searchFrom = i + 1;
              break;
            }
          }
        }

        if (searchFrom <= markerIndex) break;
      }
    }

    return responses;
  }

  function currentVideoIdFromUrl() {
    try {
      const url = new URL(window.location.href);

      if (url.pathname.startsWith("/shorts/")) return url.pathname.split("/")[2] || "";
      return url.searchParams.get("v") || "";
    } catch {
      return "";
    }
  }

  function postCaptionTracks(force) {
    const currentVideoId = currentVideoIdFromUrl();
    const playerResponses = [getPlayerResponse(), ...extractPlayerResponsesFromScripts()].filter(Boolean);
    const playerResponse = playerResponses.find((response) => {
      const videoId = response && response.videoDetails && response.videoDetails.videoId;

      return currentVideoId ? videoId === currentVideoId : !!videoId;
    }) || playerResponses[0];
    const videoId = playerResponse && playerResponse.videoDetails && playerResponse.videoDetails.videoId;
    const tracks = playerResponse && playerResponse.captions && playerResponse.captions.playerCaptionsTracklistRenderer && playerResponse.captions.playerCaptionsTracklistRenderer.captionTracks;

    if (!videoId) return;

    const captionTracks = (Array.isArray(tracks) ? tracks : [])
      .filter((track) => track && track.baseUrl)
      .map((track) => ({
        baseUrl: track.baseUrl,
        languageCode: track.languageCode || "",
        kind: track.kind || "",
        vssId: track.vssId || "",
        name: (track.name && (track.name.simpleText || (track.name.runs || []).map((run) => run.text).join(""))) || ""
      }));

    const signature = `${videoId}|${captionTracks.map((track) => `${track.languageCode}:${track.kind}:${track.vssId}`).join(",")}`;

    if (!force && signature === lastSignature) return;

    lastSignature = signature;
    window.postMessage({
      source: "dihlyrics-youtube-page",
      videoId,
      title: (playerResponse.videoDetails && playerResponse.videoDetails.title) || "",
      channelName: (playerResponse.videoDetails && playerResponse.videoDetails.author) || "",
      captionTracks
    }, "*");
  }

  setInterval(() => postCaptionTracks(false), 1000);
  window.addEventListener("yt-navigate-finish", () => setTimeout(() => postCaptionTracks(true), 250));
  window.addEventListener("yt-page-data-updated", () => setTimeout(() => postCaptionTracks(true), 250));
  postCaptionTracks(true);
}());

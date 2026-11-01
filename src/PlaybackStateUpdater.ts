import { PlaybackState } from "./PlaybackState";
import { LyricsFetcher } from "./LyricsFetcher";
import { SpotifyService } from "./SpotifyService";
import { Settings } from "./Settings";
import { ExternalAuthServerAPI } from "./ExternalAuthServerAPI";
import { Debug } from "./Debug";
import { WindowsNotification } from "./WindowsNotification";
import { SpotifyPlaybackBridge } from "./SpotifyPlaybackBridge";
import { SongLyrics } from "./Sources/BaseSource";

interface PlaybackResponse {
  item: {
    name: string;
    id: string;
    artists: { name: string }[];
    duration_ms: number;
    explicit?: boolean;
    type?: string;
    album: {
      name: string;
      images: { url: string; width: number; height: number }[];
    } | null;
  } | null;
  progress_ms: number;
  is_playing: boolean;
}

export class PlaybackStateUpdater {
  public playbackState: PlaybackState;
  public lyricsFetcher: LyricsFetcher;
  public rateLimitedUntil: number;
  private lastPlaybackIssueLogAt: number;
  private onRateLimited: ((retryAfterSeconds: number) => void) | null;

  constructor(playbackState: PlaybackState, lyricsFetcher: LyricsFetcher, onRateLimited: ((retryAfterSeconds: number) => void) | null = null) {
    this.playbackState = playbackState;
    this.lyricsFetcher = lyricsFetcher;
    this.rateLimitedUntil = 0;
    this.lastPlaybackIssueLogAt = 0;
    this.onRateLimited = onRateLimited;
  }

  private logPlaybackIssue(message: string): void {
    const now = Date.now();

    if (now - this.lastPlaybackIssueLogAt < 30000) return;

    this.lastPlaybackIssueLogAt = now;
    Debug.write(message);
  }

  public applyRefreshedLyrics(songName: string, songAuthor: string, lyrics: SongLyrics): boolean {
    return this.playbackState.applyLyricsForSong(songName, songAuthor, lyrics);
  }

  public async update(): Promise<void> {
    if (Date.now() < this.rateLimitedUntil) return;

    const roundTripTimeStart = Date.now();

    if (SpotifyService.tokenExpiresAt && Date.now() >= SpotifyService.tokenExpiresAt - 60000) {
      SpotifyService.invalidateToken();
    }

    if (!SpotifyService.token) {
      if (Settings.playback.source !== "spotifyDiscord" && Settings.credentials?.useExternalAuthServer) {
        SpotifyService.token = (await ExternalAuthServerAPI.getToken()) || "";
      } else {
        await SpotifyService.refresh();
      }

      if (!SpotifyService.token) {
        this.logPlaybackIssue("SPOTIFY PLAYBACK POLL: no access token available yet. Re-authorize Spotify if this keeps repeating.");
      }

      return;
    }

    // Fetch current playback from Spotify
    const request = await fetch("https://api.spotify.com/v1/me/player", {
      signal: AbortSignal.timeout(10000),
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + SpotifyService.token,
      },
    });

    // Handle auth/refresh
    if (request.status === 401 || request.status === 400) {
      SpotifyService.invalidateToken();

      if (Settings.playback.source !== "spotifyDiscord" && Settings.credentials?.useExternalAuthServer) {
        SpotifyService.token = (await ExternalAuthServerAPI.getToken()) || "";
      } else {
        await SpotifyService.refresh();
      }

      this.logPlaybackIssue(`SPOTIFY PLAYBACK POLL: Spotify returned HTTP ${request.status}; refreshed token and will retry.`);
      return; // try again on next tick
    }

    if (request.status === 429) {
      const retryAfterHeader = request.headers.get("retry-after") || "2";
      const parsedRetryAfter = Number.parseInt(retryAfterHeader, 10);
      const retryAfterSeconds = Number.isFinite(parsedRetryAfter) ? Math.max(1, parsedRetryAfter) : 2;
      this.rateLimitedUntil = Date.now() + Math.max(1, retryAfterSeconds) * 1000;
      const resumesAt = new Date(this.rateLimitedUntil).toLocaleTimeString();
      this.onRateLimited?.(retryAfterSeconds);
      WindowsNotification.show(
        "dihlyrics switched playback sources",
        `Spotify rate limited playback detection. Discord Presence will be used temporarily, then dihlyrics will return to your selected source after ${retryAfterSeconds}s.`
      );
      Debug.write(`PLAYBACK POLL RATE LIMITED: Spotify requested ${retryAfterSeconds}s of backoff (until ${resumesAt}); using Discord Presence temporarily.`);
      return;
    }

    if (request.status === 204) {
      this.playbackState.isPlaying = false;
      return;
    }

    if (request.status !== 200) {
      this.logPlaybackIssue(`SPOTIFY PLAYBACK POLL: Spotify returned HTTP ${request.status}.`);
      return; // nothing to do
    }

    const json = (await request.json()) as PlaybackResponse;
    const item = json.item;
    if (!item) {
      this.playbackState.isPlaying = false;
      this.logPlaybackIssue("SPOTIFY PLAYBACK POLL: Spotify returned no active track item.");
      return;
    }

    const playbackState = this.playbackState;

    const previousProgress = playbackState.songProgress;
    const wasSameSong = playbackState.songId === item.id;

    // Spotify's Web API does not account for browser extensions that alter the local
    // Web Player speed. When the bundled browser bridge sees a media element matching
    // this track's duration, its local clock is the authoritative playback position.
    const browserPlayback = SpotifyPlaybackBridge.getMatchingPlayer(item.id, item.duration_ms, json.is_playing);
    const browserPlaybackRate = browserPlayback?.playbackRate || 1;
    const browserElapsed = browserPlayback
      ? Math.max(0, Date.now() - browserPlayback.receivedAt)
      : 0;
    const apiProgress = json.progress_ms + (Date.now() - roundTripTimeStart);
    const newProgress = browserPlayback
      ? browserPlayback.player.currentTimeMs
        + (browserPlayback.player.isPlaying ? browserElapsed * browserPlayback.playbackRate : 0)
      : apiProgress;

    // A rewind/seek backward (or replaying the same song from the start) leaves stale
    // "already sent" lines behind that would otherwise silently block lyrics from
    // reappearing until playback passes the point it previously reached. A small
    // threshold avoids false positives from normal polling/network jitter.
    if (wasSameSong && newProgress < previousProgress - 1500) {
      playbackState.needsLineReset = true;
    }

    playbackState.songProgress = newProgress;
    playbackState.playbackRate = browserPlaybackRate;
    playbackState.lastProgressUpdateAt = Date.now();
    playbackState.isPlaying = browserPlayback?.player.isPlaying ?? json.is_playing;

    // Detect song change
    if (playbackState.songId !== item.id) {
      // IMPORTANT: keep parentheses; DO NOT strip with a regex.
      // This preserves titles like "Enough (Live)" so the correct lyrics can be fetched.
      playbackState.songName = item.name; // ← parentheses fix (no )
      playbackState.songAuthor = (item.artists && item.artists[0]?.name) || "";
      playbackState.albumName = item.album?.name || "";
      playbackState.albumArtUrl = item.album?.images?.[0]?.url || "";
      playbackState.explicit = !!item.explicit;
      playbackState.contentType = item.type || "";
      playbackState.oldSongId = playbackState.songId;
      playbackState.songId = item.id;
      playbackState.songDuration = item.duration_ms;

      // Fetch lyrics using the exact title with parentheses intact
      playbackState.lyrics = await this.lyricsFetcher.fetchLyrics(
        playbackState.songName,
        playbackState.songAuthor
      );
      playbackState.currentLine = null;
      playbackState.hasLyrics = !!playbackState.lyrics;
      playbackState.needsLineReset = true;
    }

    // Safety: if we switched songs and hadn't yet fetched correct lyrics,
    // re-fetch to ensure we’re synced to the exact (Live) vs studio version.
    if (
      this.lyricsFetcher.lastFetchedFor !==
      playbackState.songName + playbackState.songAuthor
    ) {
      playbackState.lyrics = await this.lyricsFetcher.fetchLyrics(
        playbackState.songName,
        playbackState.songAuthor
      );
      playbackState.hasLyrics = !!playbackState.lyrics;
    }
  }
}

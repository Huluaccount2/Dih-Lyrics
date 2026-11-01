# dihlyrics Playback Bridge

This is a local unpacked browser extension for YouTube and YouTube Music playback detection plus Spotify Web playback-speed synchronization.

## Install

1. Open `chrome://extensions` or `edge://extensions`.
2. Turn on Developer mode.
3. Click Load unpacked.
4. Select this `youtube-extension` folder.
5. Reload any open YouTube, YouTube Music, and Spotify Web tabs.
6. In dihlyrics, set Playback source to YouTube / YouTube Music extension when using either YouTube site. Keep Spotify API selected when using Spotify.

For regular YouTube, the extension sends the URL, video ID, title, channel, timestamp, duration, play state, playback speed, and available timed captions to `http://127.0.0.1:8999/api/youtube/playback`.

For YouTube Music, it sends the track title, artist, album, square artwork, timing, and play state. Dihlyrics deliberately skips transcript fetching and searches the enabled music lyric sources in the order configured in the Sources tab.

On Spotify Web, it also reports the current Spotify track ID, local media position, and the playback rate selected by Spotify Playback Speed. Track-aware handoffs keep the browser clock synchronized when a song starts automatically from the queue instead of reusing the previous track's timing. All bridge traffic stays on your computer at `127.0.0.1`.

Manually selecting a track from a playlist or album asks the local dihlyrics backend to restart that full context at the selected track. On Home, Search, Liked Songs, and other pages without a reusable playlist or album context, dihlyrics starts a fresh single-track context so Spotify can rebuild autoplay from the selected song instead of retaining the old queue. The song's current playback position is preserved, and rapid selections are debounced into one regeneration. This requires Spotify Premium playback control authorization; App authentication users may need to authorize Spotify again to add the `user-modify-playback-state` scope.
# Lyricsify Browser Beta (0.5.2)

This lookup is local-only. It never sends Lyricsify cookies or page data to Daki.

- Reload this extension in `chrome://extensions` after updating its files. Accept the new Lyricsify host access when prompted, then reload any open Dihlyrics settings tabs.
- Restart the local Dihlyrics app to load its new bridge endpoints.
- In Sources, use **Lyricsify browser beta > Look up current song** for a manual test. This replaces that song's cache, backs up its previous JSON, and updates live lyrics only if the same song is still playing.
- For automatic lookup, enable **Lyricsify (browser beta)** in the source list, choose its priority, and restart Dihlyrics as with other source changes. It is off by default.
- The extension opens a visible 420 x 320 popup near the bottom-right corner of your current browser window only when a lookup is requested. It reuses that popup during the lookup and closes its own Lyricsify tab when finished or cancelled. Browser window-size limits may adjust the requested dimensions. Any interactive challenge must be completed by you; the extension does not simulate visibility or interaction.
- Normal pages are searched and read automatically. Results must match song and artist and contain real timestamps. Results are saved as editable local song JSON, so cached playback needs no browser lookup.
- After ten seconds, other lyric sources can continue while the browser job finishes. A later validated result updates the local cache. A lookup expires after three minutes; failed automatic lookups cool down before retrying.
- The local settings tab wakes the worker every five seconds. With settings closed, background checks may take up to thirty seconds. Cancellation and closing the Lyricsify tab stop the current lookup.

Beta limitation: strict song/artist matching may reject alternate spellings, collaborations, or remaster titles. Live page access has been checked, but the installed-extension flow still needs user testing after reload.

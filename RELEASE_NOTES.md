## Rich Presence
- Renamed the displayed activity to **dihlyrics**.
- Click the activity text or cover art to open the current Spotify song, episode, YouTube video, or YouTube Music song.
- Added an **Open song**, **Open episode**, or **Watch video** button that follows the current playback item.
- Private playback does not expose a media link; missing or invalid media IDs do not generate links.
- Added independent YouTube video output: **Follow lyrics settings**, **Custom status only**, **Rich Presence only**, **Both**, or **Alternate by song/video**. Spotify and YouTube Music retain the main lyrics output mode.
- Switching output routes clears the previous output and lets the current lyric update on the new route.

## Equicord Integration
- Included the optimized AccountPanelServerProfile userplugin, retaining existing profile, font, status, and composer controls.
- Reduced lyric-status layout-observer churn and kept text and emoji nodes mounted during updates.
- Added a checksum-verified preservation snapshot and rebuild helper for source updates. Prebuilt reinstalls and breaking upstream API changes can still require repair.
- Fixed bundled-source build identity so installing from a release ZIP does not require this project to be a Git checkout.

## Release Packaging
- Windows and macOS downloads keep the established **dihlyrics-windows.zip** and **dihlyrics-mac.zip** names.
- Updated version and build markers to 67.8.
- Packages exclude personal settings, tokens, listening caches, chat data, logs, local dependencies, device fingerprints, and private build backups.

Discord may hide your own Rich Presence buttons from you; other viewers can use them. Older Discord clients may display fewer clickable fields.

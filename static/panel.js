$(`
<div id="menu-UI">
    <div id="weather-sky" aria-hidden="true">
        <div class="weather-stars"></div>
        <div class="weather-sun"></div>
        <div class="weather-moon"></div>
        <div class="weather-cloud weather-cloud-one"></div>
        <div class="weather-cloud weather-cloud-two"></div>
        <div class="weather-cloud weather-cloud-three"></div>
        <div id="weather-precipitation"></div>
        <div class="weather-lightning"></div>
    </div>
    <div id="menu-header">
        <div id="app-title"><span id="app-title-accent">dih</span>lyrics</div>
        <div id="menu-tabs">
            <button id="settings-tab-button" class="tab-button">General</button>
            <button id="youtube-tab-button" class="tab-button">YouTube</button>
            <button id="channel-bot-tab-button" class="tab-button">Channel Bot</button>
            <button id="status-tab-button" class="tab-button">Status &amp; Emoji</button>
            <button id="rich-presence-tab-button" class="tab-button">Rich Presence</button>
            <button id="timings-tab-button" class="tab-button">Timings &amp; Merging</button>
            <button id="appearance-tab-button" class="tab-button">Appearance</button>
            <button id="sources-tab-button" class="tab-button">Sources</button>
            <button id="equicord-tab-button" class="tab-button">Equicord</button>
            <button id="community-chat-tab-button" class="tab-button">Chat</button>
            <button id="help-tab-button" class="tab-button">Help</button>
        </div>
        <div id="header-experience-picker">
            <label for="header-settings-experience">Settings UI</label>
            <select id="header-settings-experience" aria-label="Settings UI">
                <option value="classic">Classic</option>
                <option value="v2">Modern</option>
                <option value="v3">Focus</option>
            </select>
        </div>
        <div id="active-users-counter">Active users: --</div>
    </div>
    <div id="menu-contents">
        <div id="now-playing-sidebar">
            <div id="np-backdrop"></div>
            <div id="np-backdrop-overlay"></div>
            <div id="np-content">
                <div id="np-empty">Nothing playing right now</div>
                <div id="np-playing" class="hid">
                    <img id="np-cover" src="" alt="">
                    <div id="np-title"></div>
                    <div id="np-artist"></div>
                    <div id="np-progress-row">
                        <span id="np-time-elapsed">0:00</span>
                        <div id="np-progress-track"><div id="np-progress-fill"></div></div>
                        <span id="np-time-total">0:00</span>
                    </div>
                    <div id="np-controls">
                        <button id="np-prev" class="np-control-btn" title="Previous">⏮</button>
                        <button id="np-playpause" class="np-control-btn np-control-btn-main" title="Play/Pause">⏸</button>
                        <button id="np-next" class="np-control-btn" title="Next">⏭</button>
                    </div>
                    <div id="np-lyrics"></div>
                </div>
            </div>
            <section id="classic-community-view" aria-label="Community leaderboard">
                <div class="classic-community-heading">
                    <div><span class="classic-community-live-dot"></span><strong>Leaderboard</strong></div>
                    <span>Live</span>
                </div>
                <div id="classic-community-body"></div>
            </section>
        </div>
        <div id="tab-area">
        <div id="community-chat-tab" class="tab-content"><div id="community-chat-root"></div></div>
        <div id="settings-tab" class="tab-content act">
            <div class="settings-grid general-grid">
            <div class="section-heading section-general-account">
                <span class="section-heading-title">Account & Playback</span>
                <span class="section-heading-description">Discord token, Spotify login, and where the current song comes from.</span>
            </div>
            <div class="settings connection-settings">
                <span class="settings-name">Connection</span>
                <div class="option">
                    <label for="user-token">Token:</label>
                    <input type="password" id="user-token" class="text-input1 sensitive-input" autocomplete="off">
                    <button id="check-token" class="button1">Check</button>
                    <button type="button" class="sensitive-toggle" data-target="user-token" data-label="token">View token</button>
                </div>
                <div class="option">
                    <label for="spotify-auth-method">
                        Spotify auth method:
                        <img id="spotify-auth-method-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                    </label>
                    <select id="spotify-auth-method">
                        <option value="app">App (Client ID/Secret)</option>
                        <option value="cookie">Cookie (sp_dc)</option>
                    </select>
                </div>
                <div id="spotify-app-fields" class="sub-settings act">
                <div class="option">
                    <label for="client-id">Client ID:</label>
                    <input type="password" id="client-id" class="text-input1 sensitive-input" autocomplete="off">
                    <button type="button" class="sensitive-toggle" data-target="client-id" data-label="client ID">View client ID</button>
                </div>
                <div class="option">
                    <label for="client-secret">Client secret:</label>
                    <input type="password" id="client-secret" class="text-input1 sensitive-input" autocomplete="off">
                    <button type="button" class="sensitive-toggle" data-target="client-secret" data-label="client secret">View client secret</button>
                </div>
                <div class="option">
                    <label for="custom-redirect-uri">Type your redirect URI that you added to your app:</label>
                    <input type="text" id="custom-redirect-uri" class="text-input1">
                </div>
                <div class="option">
                    <button id="authorize-spotify" class="button1">Authorize Spotify</button>
                </div>
                </div>
                <div id="spotify-cookie-fields" class="sub-settings hid">
                <div class="option">
                    <label for="spotify-cookie">sp_dc cookie:</label>
                    <input type="password" id="spotify-cookie" class="text-input1 sensitive-input" autocomplete="off" placeholder="Paste the sp_dc cookie value">
                    <button id="check-spotify-cookie" class="button1">Check</button>
                    <button type="button" class="sensitive-toggle" data-target="spotify-cookie" data-label="cookie">View cookie</button>
                </div>
                <div class="option">
                    <span id="spotify-cookie-status" class="b-area">Not checked yet</span>
                </div>
                </div>
                <div class="option">
                    <label for="use-external-auth-server">Use external auth server</label>
                    <input type="checkbox" id="use-external-auth-server">
                </div>
            </div>
            <div class="settings playback-settings">
                <span class="settings-name">Playback source</span>
                <div class="option">
                    <label for="playback-source">
                        Get song info from:
                        <img id="playback-source-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                    </label>
                    <select id="playback-source">
                        <option value="spotify">Spotify API</option>
                        <option value="spotifyDiscord">Spotify Discord Connection</option>
                        <option value="discordPresence">Discord presence</option>
                        <option value="youtube">YouTube / YouTube Music extension</option>
                    </select>
                </div>
                <div class="option">
                    <span id="playback-source-status" class="b-area">-</span>
                </div>
            </div>
            <div class="settings dynamic-weather-settings">
                <span class="settings-name">Dynamic Weather</span>
                <div class="option">
                    <label for="weather-location">Current location:</label>
                    <div class="weather-location-search">
                        <input type="password" id="weather-location" class="text-input1 sensitive-input" placeholder="City, state, country, or postal code" autocomplete="off" aria-autocomplete="list" aria-controls="weather-location-suggestions" aria-expanded="false">
                        <div id="weather-location-suggestions" class="weather-location-suggestions hid" role="listbox"></div>
                    </div>
                    <button id="weather-location-update" class="button1">Update weather</button>
                    <img id="weather-location-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                    <button type="button" class="sensitive-toggle" data-target="weather-location" data-label="location">View location</button>
                </div>
                <div class="option">
                    <span id="weather-location-status" class="b-area">Set a location to use the Dynamic Weather panel theme.</span>
                </div>
                <div class="option">
                    <label for="weather-temperature-unit">Temperature unit:</label>
                    <select id="weather-temperature-unit">
                        <option value="celsius">Celsius (°C)</option>
                        <option value="fahrenheit">Fahrenheit (°F)</option>
                    </select>
                </div>
                <div class="option">
                    <span class="b-area">Weather data provided by Open-Meteo.</span>
                </div>
            </div>
            <div class="section-heading section-general-app">
                <span class="section-heading-title">App Management</span>
                <span class="section-heading-description">Updates, restarts, and saved profiles for switching setups quickly.</span>
            </div>
            <div class="settings update-settings">
                <span class="settings-name">Update</span>
                <div class="option">
                    <label id="enable-autoupdate-label" for="enable-autoupdate">Automatically install new GitHub releases</label>
                    <input type="checkbox" id="enable-autoupdate">
                </div>
            </div>
            <div id="github-export-settings" class="settings hid">
                <span class="settings-name">Owner export</span>
                <div class="option">
                    <button id="export-github-zip" class="button1 action-button">Export GitHub-ready ZIP</button>
                    <img id="export-github-zip-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                </div>
                <div class="option">
                    <span id="export-github-zip-status" class="b-area">Creates a clean public copy without local user data.</span>
                </div>
            </div>
            <div class="settings process-settings">
                <span class="settings-name">Process</span>
                <div class="option settings-experience-option">
                    <label for="settings-experience">Settings layout:</label>
                    <select id="settings-experience">
                        <option value="classic">Classic</option>
                        <option value="v2">Modern</option>
                        <option value="v3">Focus</option>
                    </select>
                    <span class="b-area">Choose Classic, the widget-rich Modern layout, or the quieter Focus layout.</span>
                </div>
                <div class="option">
                    <label for="open-panel-on-launch">Open settings panel when dihlyrics starts</label>
                    <img id="open-panel-on-launch-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                    <input type="checkbox" id="open-panel-on-launch" checked>
                </div>
                <div class="option">
                    <button id="play-tutorial" class="button1 action-button">Play tutorial</button>
                    <span class="b-area">Replay the first-time setup walkthrough.</span>
                </div>
                <div class="option">
                    <label for="pause-status-enabled">Pause Discord status updates</label>
                    <img id="pause-status-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                    <input type="checkbox" id="pause-status-enabled">
                </div>
                <div class="option">
                    <span id="pause-status-status" class="b-area">dihlyrics will keep tracking playback while paused.</span>
                </div>
                <div class="option">
                    <button id="restart-lyric-status" class="button1 action-button danger-action">Restart dihlyrics</button>
                    <img id="restart-lyric-status-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                    <span id="restart-lyric-status-status" class="b-area">Restarts dihlyrics in this terminal.</span>
                </div>
            </div>
            <div class="settings profile-settings">
                <span class="settings-name">Profiles</span>
                <div class="option">
                    <label for="profile-name">Name:</label>
                    <input style="width: 180px;" id="profile-name" class="text-input1" type="text" maxlength="40" placeholder="Late night, Stream, etc.">
                    <button id="save-profile" class="button1 action-button">Save current settings as profile</button>
                    <img id="profiles-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                </div>
                <div class="option">
                    <span id="active-profile" class="b-area">Active profile: none</span>
                </div>
                <div id="profiles-list" class="sources-list"></div>
            </div>
            <div class="settings community-profile-settings">
                <span class="settings-name">Community profiles</span>
                <div class="option">
                    <label for="community-profiles-enabled">Appear in the Modern community widget</label>
                    <img id="community-profiles-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                    <input type="checkbox" id="community-profiles-enabled">
                </div>
                <div class="sub-settings community-profile-options">
                    <div class="option">
                        <label for="community-profiles-show-avatar">Show avatar</label>
                        <input type="checkbox" id="community-profiles-show-avatar">
                    </div>
                    <div class="option">
                        <label for="community-profiles-show-effects">Show nameplate and profile effects</label>
                        <input type="checkbox" id="community-profiles-show-effects">
                    </div>
                    <div class="option">
                        <label for="community-profiles-show-status">Show live lyric output</label>
                        <input type="checkbox" id="community-profiles-show-status">
                    </div>
                    <div class="option">
                        <label for="community-profiles-match-output">Match my dihlyrics Status and Rich Presence formatting</label>
                        <input type="checkbox" id="community-profiles-match-output">
                    </div>
                    <div class="option">
                        <label for="community-profiles-show-song">Show current song</label>
                        <input type="checkbox" id="community-profiles-show-song">
                    </div>
                </div>
                <div class="option community-privacy-note" role="note">
                    Only your Discord user ID and the display fields selected above are shared. Your token never leaves this computer. Smart Privacy also hides the current song here.
                </div>
                <div class="option">
                    <span id="community-profiles-status" class="b-area">Private by default.</span>
                </div>
            </div>
            </div>
        </div>
        <div id="youtube-tab" class="tab-content hid">
            <div class="settings-grid">
            <div class="section-heading">
                <span class="section-heading-title">YouTube & YouTube Music Playback</span>
                <span class="section-heading-description">Track videos with timed transcripts or music tracks with your ordered lyric sources.</span>
            </div>
            <div class="settings">
                <span class="settings-name">YouTube mode</span>
                <div class="option">
                    <label for="youtube-mode-enabled">Use YouTube / YouTube Music extension as playback source</label>
                    <input type="checkbox" id="youtube-mode-enabled">
                </div>
                <div class="option">
                    <span id="youtube-mode-status" class="b-area">Off</span>
                </div>
                <div class="option">
                    <label for="youtube-auto-detection">Automatically switch when YouTube plays</label>
                    <img id="youtube-auto-detection-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                    <input type="checkbox" id="youtube-auto-detection">
                </div>
                <div class="option">
                    <span id="youtube-auto-detection-status" class="b-area">Off</span>
                </div>
                <div class="option">
                    <span class="b-area">Load the bundled extension unpacked, then play YouTube or YouTube Music. YouTube Music searches the enabled sources in your Sources tab and never requests a transcript.</span>
                </div>
            </div>
            <div class="settings">
                <span class="settings-name">Video transcripts</span>
                <div class="option">
                    <span class="b-area">These controls apply only to regular YouTube videos and Shorts. YouTube Music uses the normal music lyric cache and source order.</span>
                </div>
                <div class="option">
                    <label for="youtube-transcript-api-key">TranscriptAPI key:</label>
                    <input type="password" id="youtube-transcript-api-key" class="text-input1 sensitive-input" autocomplete="off" placeholder="Optional fallback API key">
                    <button type="button" class="sensitive-toggle" data-target="youtube-transcript-api-key" data-label="API key">View API key</button>
                </div>
                <div class="option">
                    <label for="youtube-transcript-language">Transcript language:</label>
                    <input type="text" id="youtube-transcript-language" class="text-input1" maxlength="16" value="en" style="width: 80px;">
                </div>
                <div class="option">
                    <label for="youtube-enable-shorts-transcripts">Try Shorts transcript fallback</label>
                    <input type="checkbox" id="youtube-enable-shorts-transcripts">
                </div>
                <div class="option">
                    <span class="b-area">dihlyrics tries local YouTube transcript methods first. The API key is only used when local transcript fetching returns empty.</span>
                </div>
            </div>
            <div class="section-heading">
                <span class="section-heading-title">Video Timing</span>
                <span class="section-heading-description">Save timing fixes for individual YouTube videos without changing your global offset.</span>
            </div>
            <div class="settings">
                <span class="settings-name">General video timing</span>
                <div class="option">
                    <label for="youtube-send-time-offset">YouTube time offset:</label>
                    <input style="width: 70px;" id="youtube-send-time-offset" class="text-input1" type="text" maxlength="6" value="0">
                    <span>ms for all YouTube videos</span>
                </div>
                <div class="option">
                    <span class="b-area">Use this as your main YouTube timing adjustment. Per-video offsets below are added on top.</span>
                </div>
            </div>
            <div class="settings">
                <span class="settings-name">Per-video saved offsets</span>
                <div class="option">
                    <label for="youtube-enable-video-offsets">Enable saved video offsets</label>
                    <input type="checkbox" id="youtube-enable-video-offsets">
                </div>
                <div class="option">
                    <span id="youtube-video-offset-current" class="b-area">No YouTube video detected yet</span>
                </div>
                <div class="option">
                    <label for="youtube-video-offset-value">Offset (ms):</label>
                    <input style="width: 70px;" id="youtube-video-offset-value" class="text-input1" type="text" maxlength="6" value="0">
                    <button id="youtube-save-video-offset" class="button1 action-button">Save offset for current video</button>
                </div>
                <div class="option">
                    <span class="b-area">This is added on top of your normal timing offset only for the matching video and channel.</span>
                </div>
                <div id="youtube-video-offsets-list" class="sources-list"></div>
            </div>
            <div class="section-heading">
                <span class="section-heading-title">Video Privacy</span>
                <span class="section-heading-description">Hide or change Discord status behavior for private videos, channels, or title words.</span>
            </div>
            <div class="settings">
                <span class="settings-name">Video privacy mode</span>
                <div class="option">
                    <label for="youtube-privacy-enabled">Enable video privacy</label>
                    <input type="checkbox" id="youtube-privacy-enabled">
                </div>
                <div class="option">
                    <label for="youtube-privacy-mode">When privacy matches:</label>
                    <select id="youtube-privacy-mode">
                        <option value="private">Show private status text</option>
                        <option value="skip">Send nothing</option>
                    </select>
                </div>
                <div class="option">
                    <label for="youtube-privacy-status-text">Private status text:</label>
                    <input style="width: 220px;" maxlength="128" id="youtube-privacy-status-text" class="text-input1" placeholder="Watching privately">
                </div>
                <div class="option">
                    <label for="youtube-privacy-emoji">Private emoji:</label>
                    <input style="width: 120px;" maxlength="60" id="youtube-privacy-emoji" class="text-input1" placeholder="&#128274; or <:name:id>">
                </div>
            </div>
            <div class="settings">
                <span class="settings-name">Video privacy filters</span>
                <div class="option column-option">
                    <label for="youtube-privacy-blocked-channels">Blocked channels</label>
                    <textarea rows="5" id="youtube-privacy-blocked-channels" class="text-input2 privacy-textarea" placeholder="One channel per line, or comma separated"></textarea>
                </div>
                <div class="option column-option">
                    <label for="youtube-privacy-blocked-words">Blocked words in video title / channel</label>
                    <textarea rows="5" id="youtube-privacy-blocked-words" class="text-input2 privacy-textarea" placeholder="private, unreleased, podcast"></textarea>
                </div>
                <div class="option">
                    <span id="youtube-privacy-preview" class="b-area">No YouTube video detected yet.</span>
                </div>
            </div>
            <div class="section-heading">
                <span class="section-heading-title">Video Rules</span>
                <span class="section-heading-description">Override Discord status behavior for specific YouTube videos.</span>
            </div>
            <div class="settings">
                <span class="settings-name">Per-video rules</span>
                <div class="option">
                    <label for="youtube-video-rules-enabled">Enable per-video rules</label>
                    <input type="checkbox" id="youtube-video-rules-enabled">
                </div>
                <div class="option">
                    <span id="youtube-video-rule-current" class="b-area">No YouTube video detected yet</span>
                </div>
                <div class="option">
                    <label for="youtube-video-rule-action">Action:</label>
                    <select id="youtube-video-rule-action">
                        <option value="normal">Normal</option>
                        <option value="private">Private mode</option>
                        <option value="skip">Skip status updates</option>
                    </select>
                </div>
                <div class="option">
                    <label for="youtube-video-rule-emoji">Custom emoji:</label>
                    <input style="width: 140px;" maxlength="60" id="youtube-video-rule-emoji" class="text-input1" placeholder="Optional">
                </div>
                <div class="option column-option">
                    <label for="youtube-video-rule-template">Custom template for this video</label>
                    <textarea rows="3" id="youtube-video-rule-template" class="text-input2 privacy-textarea" placeholder="Optional, e.g. {lyrics} - {song_name}"></textarea>
                </div>
                <div class="option column-option">
                    <label for="youtube-video-rule-note">Note</label>
                    <textarea rows="2" id="youtube-video-rule-note" class="text-input2 privacy-textarea" placeholder="Optional reminder for yourself"></textarea>
                </div>
                <div class="option">
                    <button id="youtube-save-video-rule" class="button1 action-button">Save rule for current video</button>
                </div>
            </div>
            <div class="settings">
                <span class="settings-name">Saved video rules</span>
                <div class="option">
                    <span class="b-area">Video rules are matched by video title and channel. They use the same status engine as song rules.</span>
                </div>
                <div id="youtube-video-rules-list" class="sources-list"></div>
            </div>
            </div>
        </div>
        <div id="channel-bot-tab" class="tab-content hid">
            <div class="settings-grid channel-bot-grid">
            <div class="section-heading">
                <span class="section-heading-title">Discord Channel Lyrics</span>
                <span class="section-heading-description">Send the current timed lyrics to a Discord channel as individual messages.</span>
            </div>
            <div class="settings">
                <span class="settings-name">Channel bot</span>
                <div class="option">
                    <label for="channel-bot-enabled">Enable Discord channel lyric messages</label>
                    <input type="checkbox" id="channel-bot-enabled">
                </div>
                <div class="option">
                    <label for="channel-bot-show-online">Show the bot as online while enabled</label>
                    <input type="checkbox" id="channel-bot-show-online">
                </div>
                <div class="option">
                    <label for="channel-bot-show-listening">Show the current song as the bot's Listening activity</label>
                    <input type="checkbox" id="channel-bot-show-listening">
                </div>
                <div class="option">
                    <label for="channel-bot-change-avatar">Match the bot avatar to each song's artwork</label>
                    <input type="checkbox" id="channel-bot-change-avatar">
                </div>
                <div class="option">
                    <label for="channel-bot-use-fonts">Use the selected lyric font and font cycling</label>
                    <input type="checkbox" id="channel-bot-use-fonts">
                </div>
                <div class="option">
                    <span id="channel-bot-status" class="b-area">Disabled</span>
                </div>
                <div class="option channel-bot-actions">
                    <button id="channel-bot-check" class="button1 action-button">Check bot and channel</button>
                    <button id="channel-bot-invite" class="button1 action-button">Add bot to server</button>
                    <button id="channel-bot-test" class="button1 action-button">Send test message</button>
                </div>
                <div class="option">
                    <span class="b-area">Fonts follow the Font and Font cycling controls in Status &amp; Emoji, including song, line, custom interval, and randomized rotation. Avatar changes wait 5 seconds after a new song is detected, so rapidly skipped tracks are ignored.</span>
                </div>
            </div>
            <div class="settings">
                <span class="settings-name">Discord bot connection</span>
                <div class="option">
                    <label for="channel-bot-token">Bot token:</label>
                    <input type="password" id="channel-bot-token" class="text-input1 sensitive-input" autocomplete="off" placeholder="Discord bot token">
                    <button type="button" class="sensitive-toggle" data-target="channel-bot-token" data-label="bot token">View bot token</button>
                </div>
                <div class="option">
                    <label for="channel-bot-channel-id">Channel ID:</label>
                    <input type="text" id="channel-bot-channel-id" class="text-input1" inputmode="numeric" autocomplete="off" placeholder="123456789012345678">
                </div>
                <div class="option">
                    <label for="channel-bot-target-user-id">Target user ID:</label>
                    <input type="text" id="channel-bot-target-user-id" class="text-input1" inputmode="numeric" autocomplete="off" placeholder="123456789012345678">
                </div>
                <div class="option">
                    <label for="channel-bot-lyric-offset">Bot lyric offset:</label>
                    <input type="number" id="channel-bot-lyric-offset" class="text-input1" min="-30000" max="30000" step="50" value="0">
                    <span>ms</span>
                </div>
            </div>
            <div class="settings">
                <span class="settings-name">Spotify compatibility credentials</span>
                <div class="option">
                    <button id="channel-bot-use-current-spotify" class="button1 action-button">Use current dihlyrics Spotify login</button>
                </div>
                <div class="option">
                    <label for="channel-bot-spotify-client-id">Spotify client ID:</label>
                    <input type="password" id="channel-bot-spotify-client-id" class="text-input1 sensitive-input" autocomplete="off">
                    <button type="button" class="sensitive-toggle" data-target="channel-bot-spotify-client-id" data-label="Spotify client ID">View client ID</button>
                </div>
                <div class="option">
                    <label for="channel-bot-spotify-client-secret">Spotify client secret:</label>
                    <input type="password" id="channel-bot-spotify-client-secret" class="text-input1 sensitive-input" autocomplete="off">
                    <button type="button" class="sensitive-toggle" data-target="channel-bot-spotify-client-secret" data-label="Spotify client secret">View client secret</button>
                </div>
                <div class="option">
                    <label for="channel-bot-spotify-refresh-token">Spotify refresh token:</label>
                    <input type="password" id="channel-bot-spotify-refresh-token" class="text-input1 sensitive-input" autocomplete="off">
                    <button type="button" class="sensitive-toggle" data-target="channel-bot-spotify-refresh-token" data-label="Spotify refresh token">View refresh token</button>
                </div>
                <div class="option">
                    <span class="b-area">Integrated mode normally reads the playback already running in dihlyrics. These fields keep the packaged bot configuration compatible with your previous standalone setup.</span>
                </div>
            </div>
            <div class="settings">
                <span class="settings-name">Daki hosted mode</span>
                <div class="option">
                    <label for="channel-bot-hosted-consent">I understand that my encrypted bot and Spotify authorization, visible community profile, safe presets, and unified lyric cache will be stored on Daki. Hosting enables my leaderboard profile.</label>
                    <input type="checkbox" id="channel-bot-hosted-consent">
                </div>
                <div class="option channel-bot-actions">
                    <button id="channel-bot-hosted-enroll" class="button1 action-button">Enable or update hosting</button>
                    <button id="channel-bot-hosted-check" class="button1 action-button">Check hosted status</button>
                    <button id="channel-bot-hosted-stop" class="button1 action-button">Stop hosting</button>
                    <button id="channel-bot-hosted-delete" class="button1 action-button">Delete hosted enrollment</button>
                </div>
                <div class="option">
                    <span id="channel-bot-hosted-status" class="b-area">Not enrolled</span>
                </div>
                <div class="option">
                    <span class="b-area">Hosted mode continues Spotify lyric messages after this app closes. After enrollment, Playback Bridge 0.4 can send YouTube, YouTube Music, and sped-up Spotify timing directly to Daki while this app is closed. Keep the browser and extension running for browser playback.</span>
                </div>
            </div>
            <div class="section-heading">
                <span class="section-heading-title">Setup Guide</span>
                <span class="section-heading-description">Create the bot, invite it, and collect each required ID without editing an env file.</span>
            </div>
            <div class="settings channel-bot-guide">
                <span class="settings-name">Discord setup</span>
                <details>
                    <summary>1. Create the bot and get DISCORD_TOKEN</summary>
                    <p>Open the Discord Developer Portal, choose New Application, open Bot, and choose Add Bot. Under Token, reset and copy the bot token into Bot token above. Use a bot token only, never a personal Discord account token, and do not share it.</p>
                    <button type="button" class="button1 channel-bot-open-link" data-url="https://discord.com/developers/applications">Open Discord Developer Portal</button>
                </details>
                <details>
                    <summary>2. Add the bot to a Discord server</summary>
                    <p>Save the token, choose Check bot and channel once the channel ID is filled, then use Add bot to server. Choose a server where you can manage the server. The generated invite requests View Channels, Send Messages, and Embed Links.</p>
                </details>
                <details>
                    <summary>3. Get CHANNEL ID</summary>
                    <p>In Discord, open User Settings, Advanced, and enable Developer Mode. Right-click the channel that should receive lyrics and choose Copy Channel ID.</p>
                </details>
                <details>
                    <summary>4. Get TARGET USER ID</summary>
                    <p>With Developer Mode enabled, right-click the listener's profile and choose Copy User ID. In the integrated version this identifies the owner of the playback; dihlyrics already supplies the live song itself.</p>
                </details>
            </div>
            <div class="settings channel-bot-guide">
                <span class="settings-name">Spotify and playback setup</span>
                <details>
                    <summary>5. Get SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET</summary>
                    <p>Open the Spotify Developer Dashboard, create an app, and copy its client ID and client secret. Add http://127.0.0.1:8999/callback as a redirect URI. You can also use the current dihlyrics Spotify login button above.</p>
                    <button type="button" class="button1 channel-bot-open-link" data-url="https://developer.spotify.com/dashboard">Open Spotify Developer Dashboard</button>
                </details>
                <details>
                    <summary>6. Get SPOTIFY_REFRESH_TOKEN</summary>
                    <p>Complete Spotify authorization in the General tab. After Spotify returns to dihlyrics, use Use current dihlyrics Spotify login to fill the bot compatibility fields.</p>
                </details>
                <details>
                    <summary>7. YouTube, shared cache, and sped-up songs</summary>
                    <p>Load the bundled dihlyrics Bridge extension and enable YouTube playback or automatic detection in the YouTube tab. The channel bot receives the same detected song, lyrics, cache result, precise playback position, and playback speed as the rest of dihlyrics.</p>
                </details>
                <details>
                    <summary>8. Adjust LYRIC_OFFSET_MS</summary>
                    <p>Start at 0. Use a positive value to send lines later and a negative value to send them earlier. This bot-only adjustment is added after dihlyrics' global and per-song timing offsets.</p>
                </details>
            </div>
            </div>
        </div>

        <div id="status-tab" class="tab-content hid">
            <div class="settings-grid status-grid">
            <div class="section-heading">
                <span class="section-heading-title">Status Output</span>
                <span class="section-heading-description">Controls how lyric text and emoji appear in your Discord status.</span>
            </div>
            <div class="settings">
                <span class="settings-name">Status display</span>
                <div class="option">
                    <label for="enable-timestamp">Enable timestamp</label>
                    <input type="checkbox" id="enable-timestamp" checked>
                </div>
                <div class="option">
                    <label for="enable-label">Enable label</label>
                    <input type="checkbox" id="enable-label" checked>
                </div>
                <div class="option">
                    <label for="font-style">
                        Font
                        <img id="font-style-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                        :
                    </label>
                    <select id="font-style">
                        <option value="none">Normal</option>
                        <option value="bold">Bold</option>
                        <option value="italic">Italic</option>
                        <option value="bold_italic">Bold Italic</option>
                        <option value="sans">Sans-serif</option>
                        <option value="sans_bold">Sans-serif Bold</option>
                        <option value="sans_italic">Sans-serif Italic</option>
                        <option value="sans_bold_italic">Sans-serif Bold Italic</option>
                        <option value="double_struck">Double-struck</option>
                        <option value="fraktur">Fraktur</option>
                        <option value="fraktur_bold">Fraktur Bold</option>
                        <option value="script">Script</option>
                        <option value="script_bold">Script Bold</option>
                        <option value="monospace">Monospace</option>
                        <option value="small_caps">Small Caps</option>
                        <option value="moddish">Moddish-inspired (Unicode)</option>
                        <option value="moddish_client">Moddish (client sided)</option>
                        <option value="fullwidth">Fullwidth</option>
                        <option value="circled">Circled</option>
                        <option value="parenthesized">Parenthesized</option>
                        <option value="squared">Squared</option>
                        <option value="underline">Underline</option>
                        <option value="strikethrough">Strikethrough</option>
                    </select>
                </div>
                <div class="option">
                    <span class="fw-500">Preview:</span>
                    <span id="status-preview" class="b-area">[2:17] Song lyrics - La-la-la</span>
                </div>
            </div>
            <div class="settings font-cycle-card">
                <span class="settings-name">Font cycling</span>
                <div class="option">
                    <label for="font-cycle-enabled">Cycle between selected fonts</label>
                    <img id="font-cycle-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                    <input type="checkbox" id="font-cycle-enabled">
                </div>
                <div id="font-cycle-controls" class="sub-settings hid">
                    <div class="option">
                        <label for="font-cycle-mode">Change font:</label>
                        <select id="font-cycle-mode">
                            <option value="song">Every song or video</option>
                            <option value="line">Every lyric line</option>
                            <option value="lines">Every custom number of lines</option>
                        </select>
                    </div>
                    <div id="font-cycle-every-lines-row" class="option hid">
                        <label for="font-cycle-every-lines">Change every:</label>
                        <input style="width: 65px;" id="font-cycle-every-lines" class="text-input1" type="number" min="2" max="999" value="3">
                        <span>lyric lines</span>
                    </div>
                    <div class="option">
                        <label for="font-cycle-randomize">Randomize selected fonts</label>
                        <input type="checkbox" id="font-cycle-randomize">
                    </div>
                    <div class="option column-option">
                        <span>Drag fonts into cycle order and toggle the ones you want included.</span>
                        <div id="font-cycle-list" class="sources-list font-cycle-list"></div>
                    </div>
                    <div class="option">
                        <button id="font-cycle-reset-order" class="button1">Reset font order</button>
                        <span id="font-cycle-status" class="b-area">5 fonts selected.</span>
                    </div>
                </div>
            </div>
            <div class="settings">
                <span class="settings-name">No lyrics behavior</span>
                <div class="option">
                    <label for="no-lyrics-mode">When synced lyrics are missing:</label>
                    <img id="no-lyrics-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                    <select id="no-lyrics-mode">
                        <option value="none">Do nothing</option>
                        <option value="song">Show song title</option>
                        <option value="artistSong">Show artist + song</option>
                        <option value="custom">Show custom fallback</option>
                        <option value="clear">Clear Discord status</option>
                    </select>
                </div>
                <div class="option column-option">
                    <label for="no-lyrics-custom-status">Custom fallback template</label>
                    <textarea rows="3" id="no-lyrics-custom-status" class="text-input2 privacy-textarea" placeholder="Listening to {song_name} - {song_author}"></textarea>
                </div>
                <div class="option">
                    <span id="no-lyrics-preview" class="b-area">No fallback will be sent.</span>
                </div>
            </div>
            <div class="settings">
                <span class="settings-name">Status emojis</span>
                <div class="option">
                    <label for="enable-status-emojis">Use status-based emojis</label>
                    <img id="status-emojis-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                    <input type="checkbox" id="enable-status-emojis">
                </div>
                <div class="option">
                    <label for="status-emoji-playing">Playing:</label>
                    <input style="width: 120px;" maxlength="60" id="status-emoji-playing" class="text-input1" placeholder="&#127926; or <:name:id>">
                </div>
                <div class="option">
                    <label for="status-emoji-paused">Paused:</label>
                    <input style="width: 120px;" maxlength="60" id="status-emoji-paused" class="text-input1" placeholder="&#9208;">
                </div>
                <div class="option">
                    <label for="status-emoji-no-lyrics">No lyrics:</label>
                    <input style="width: 120px;" maxlength="60" id="status-emoji-no-lyrics" class="text-input1" placeholder="&#128269;">
                </div>
                <div class="option">
                    <label for="status-emoji-fallback">Fallback:</label>
                    <input style="width: 120px;" maxlength="60" id="status-emoji-fallback" class="text-input1" placeholder="&#127926;">
                </div>
            </div>
            <div class="settings">
                <span class="settings-name">Album profile colors</span>
                <div class="option">
                    <label for="profile-color-enabled">Color Discord profile from album art</label>
                    <img id="profile-color-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                    <input type="checkbox" id="profile-color-enabled">
                </div>
                <div class="option profile-color-risk-warning" role="note" aria-label="Discord account warning">
                    <strong>Account warning:</strong> Automatic and manual profile-color changes use an unofficial Discord account request. Discord may treat this as suspicious activity, log you out, or take action against your account. Use this feature at your own risk.
                </div>
                <div class="option">
                    <label for="profile-color-song-count">Change after:</label>
                    <input style="width: 76px;" id="profile-color-song-count" class="text-input1" type="number" min="1" max="10000" value="50">
                    <span>qualifying songs</span>
                </div>
                <div class="option">
                    <label for="profile-color-listen-seconds">A song counts after:</label>
                    <input style="width: 76px;" id="profile-color-listen-seconds" class="text-input1" type="number" min="1" max="3600" value="50">
                    <span>active seconds</span>
                </div>
                <div class="option">
                    <label for="profile-color-hue-shift">Accent hue shift:</label>
                    <input style="width: 76px;" id="profile-color-hue-shift" class="text-input1" type="number" min="-360" max="360" value="30">
                    <span>degrees</span>
                </div>
                <div class="option profile-color-preview-row">
                    <span id="profile-color-primary" class="profile-color-swatch" title="Last primary color"></span>
                    <span id="profile-color-accent" class="profile-color-swatch" title="Last accent color"></span>
                    <span id="profile-color-progress" class="b-area">Off</span>
                </div>
                <div class="option">
                    <button id="profile-color-apply-now" class="action-button" type="button">Shift color now</button>
                    <span id="profile-color-apply-status" class="b-area">Uses the album cover of the current music song.</span>
                </div>
                <div class="option">
                    <span class="b-area">Only music songs count. Videos, podcasts, pauses, and plays shorter than your chosen duration are ignored.</span>
                </div>
            </div>
            <div class="settings advanced-status-settings">
                <span class="settings-name">Advanced status</span>
                <div class="option">
                    <label for="enable-advanced-swt">Advanced settings</label>
                    <input type="checkbox" id="enable-advanced-swt">
                </div>
                <div id="advanced-swt" class="sub-settings hid">
                    <div class="option">
                        <label for="custom-emoji">
                            Custom emoji
                            <img id="custom-emoji-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                            :
                        </label>
                        <input style="width: 150px;" maxlength="60" placeholder="&#127926; or <:name:id>" id="custom-emoji" class="text-input1">
                        <select id="custom-emoji-picker" style="width: 130px;">
                            <option value="">Pick emoji...</option>
                        </select>
                    </div>
                    <div class="option">
                        <label for="enable-emoji-rotation">Rotate emoji</label>
                        <img id="emoji-rotation-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                        <input type="checkbox" id="enable-emoji-rotation">
                    </div>
                    <div id="emoji-rotation-swt" class="sub-settings hid">
                        <div class="option">
                            <label for="emoji-rotation-mode">Emoji source:</label>
                            <select id="emoji-rotation-mode">
                                <option value="custom">Chosen emojis</option>
                                <option value="server">One server's emojis</option>
                                <option value="all">All servers' emojis</option>
                            </select>
                        </div>
                        <div class="option" id="emoji-rotation-guild-row">
                            <label for="emoji-rotation-guild">Server:</label>
                            <select id="emoji-rotation-guild"></select>
                        </div>
                        <div class="option">
                            <label for="emoji-rotation-nitro-filter">Emoji type:</label>
                            <select id="emoji-rotation-nitro-filter">
                                <option value="both">Static + animated (both)</option>
                                <option value="nonNitro">Static only (no Nitro needed)</option>
                                <option value="nitro">Animated only (needs Nitro)</option>
                            </select>
                        </div>
                        <div class="option">
                            <label for="emoji-rotation-order">Order:</label>
                            <select id="emoji-rotation-order">
                                <option value="sequential">Sequential (in order)</option>
                                <option value="random">Random (any emoji, any time)</option>
                                <option value="shuffled">Shuffled (random order, no repeats until every emoji is used)</option>
                            </select>
                        </div>
                        <div class="option">
                            <button id="refresh-emoji-list" class="clickable">Refresh emoji list from Discord</button>
                            <span id="emoji-refresh-status" class="b-area"></span>
                        </div>
                        <div class="option">
                            <span id="emoji-pool-count" class="fw-500"></span>
                        </div>
                        <div class="option">
                            <div id="emoji-picker-grid" style="display: flex; flex-wrap: wrap; gap: 4px; max-height: 180px; overflow-y: auto; border: 1px solid rgba(154, 154, 154, 0.3); padding: 6px; border-radius: 4px;"></div>
                        </div>
                    </div>
                    <div class="option">
                        <label for="custom-status">
                            Custom status
                            <img id="custom-status-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                            :
                        </label>
                        <textarea rows="3" cols="40" id="custom-status" class="text-input2"></textarea>
                    </div>
                </div>
            </div>
            <div class="section-heading">
                <span class="section-heading-title">Discord Delivery</span>
                <span class="section-heading-description">Gateway connection and presence flashing behavior for custom status updates.</span>
            </div>
            <div class="settings">
                <span class="settings-name">WebSocket</span>
                <div class="option">
                    <label for="gateway-enabled">Use Discord Gateway WebSocket</label>
                    <input type="checkbox" id="gateway-enabled">
                </div>
                <div class="option">
                    <label for="gateway-presence-status">Presence status:</label>
                    <select id="gateway-presence-status">
                        <option value="online">Online</option>
                        <option value="idle">Idle</option>
                        <option value="dnd">Do Not Disturb</option>
                        <option value="invisible">Invisible</option>
                    </select>
                </div>
                <div class="option">
                    <label for="gateway-min-interval">Min send interval (ms):</label>
                    <input style="width: 70px;" id="gateway-min-interval" class="text-input1" type="text" maxlength="5" value="5000">
                    <img id="gateway-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                </div>
                <div class="option">
                    <span id="gateway-status" class="b-area">Off</span>
                </div>
                <div class="option websocket-divider"></div>
                <div class="option">
                    <label for="status-flash-enabled">Enable status flash</label>
                    <img id="status-flash-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                    <input type="checkbox" id="status-flash-enabled">
                </div>
                <div class="option">
                    <span class="fw-500">Cycle states:</span>
                    <button type="button" class="presence-state-btn" data-state="online">Online</button>
                    <button type="button" class="presence-state-btn" data-state="idle">Idle</button>
                    <button type="button" class="presence-state-btn" data-state="dnd">Do Not Disturb</button>
                    <button type="button" class="presence-state-btn" data-state="invisible">Invisible</button>
                </div>
                <div class="option">
                    <label for="status-flash-interval">Flash interval (ms):</label>
                    <input style="width: 70px;" id="status-flash-interval" class="text-input1" type="text" maxlength="5" value="2000">
                </div>
                <div class="option">
                    <label for="status-flash-restore">Restore to:</label>
                    <select id="status-flash-restore">
                        <option value="">Use gateway setting</option>
                        <option value="online">Online</option>
                        <option value="idle">Idle</option>
                        <option value="dnd">Do Not Disturb</option>
                        <option value="invisible">Invisible</option>
                    </select>
                </div>
            </div>
            <div class="section-heading">
                <span class="section-heading-title">Privacy & Rules</span>
                <span class="section-heading-description">Hide sensitive tracks or override status behavior for specific songs.</span>
            </div>
            <div class="settings">
                <span class="settings-name">Smart privacy mode</span>
                <div class="option">
                    <label for="privacy-enabled">Enable smart privacy</label>
                    <img id="smart-privacy-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                    <input type="checkbox" id="privacy-enabled">
                </div>
                <div class="option">
                    <label for="privacy-mode">When privacy matches:</label>
                    <select id="privacy-mode">
                        <option value="private">Show private status text</option>
                        <option value="skip">Send nothing</option>
                    </select>
                </div>
                <div class="option">
                    <label for="privacy-status-text">Private status text:</label>
                    <input style="width: 220px;" maxlength="128" id="privacy-status-text" class="text-input1" placeholder="Listening privately">
                </div>
                <div class="option">
                    <label for="privacy-emoji">Private emoji:</label>
                    <input style="width: 120px;" maxlength="60" id="privacy-emoji" class="text-input1" placeholder="&#128274; or <:name:id>">
                </div>
                <div class="option">
                    <label for="privacy-hide-explicit">Hide explicit Spotify tracks</label>
                    <input type="checkbox" id="privacy-hide-explicit">
                </div>
                <div class="option">
                    <label for="privacy-hide-podcasts">Hide podcasts / episodes</label>
                    <input type="checkbox" id="privacy-hide-podcasts">
                </div>
            </div>
            <div class="settings">
                <span class="settings-name">Privacy filters</span>
                <div class="option column-option">
                    <label for="privacy-blocked-artists">Blocked artists</label>
                    <textarea rows="5" id="privacy-blocked-artists" class="text-input2 privacy-textarea" placeholder="One artist per line, or comma separated"></textarea>
                </div>
                <div class="option column-option">
                    <label for="privacy-blocked-words">Blocked words in title / artist / album</label>
                    <textarea rows="5" id="privacy-blocked-words" class="text-input2 privacy-textarea" placeholder="private mix, podcast, demo"></textarea>
                </div>
                <div class="option">
                    <span id="privacy-current-preview" class="b-area">No song detected yet.</span>
                </div>
            </div>
            <div class="settings">
                <span class="settings-name">Per-song rules</span>
                <div class="option">
                    <label for="song-rules-enabled">Enable per-song rules</label>
                    <img id="song-rules-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                    <input type="checkbox" id="song-rules-enabled">
                </div>
                <div class="option">
                    <span id="song-rule-current" class="b-area">No song detected yet</span>
                </div>
                <div class="option">
                    <label for="song-rule-action">Action:</label>
                    <select id="song-rule-action">
                        <option value="normal">Normal</option>
                        <option value="private">Private mode</option>
                        <option value="skip">Skip status updates</option>
                    </select>
                </div>
                <div class="option">
                    <label for="song-rule-emoji">Custom emoji:</label>
                    <input style="width: 140px;" maxlength="60" id="song-rule-emoji" class="text-input1" placeholder="Optional">
                </div>
                <div class="option column-option">
                    <label for="song-rule-template">Custom template for this song</label>
                    <textarea rows="3" id="song-rule-template" class="text-input2 privacy-textarea" placeholder="Optional, e.g. {lyrics} - {song_name}"></textarea>
                </div>
                <div class="option column-option">
                    <label for="song-rule-note">Note</label>
                    <textarea rows="2" id="song-rule-note" class="text-input2 privacy-textarea" placeholder="Optional reminder for yourself"></textarea>
                </div>
                <div class="option">
                    <button id="save-current-song-rule" class="button1 action-button">Save rule for current song</button>
                </div>
            </div>
            <div class="settings">
                <span class="settings-name">Saved song rules</span>
                <div class="option">
                    <span class="b-area">Rules are matched by song title and artist. A rule can private-hide a song, skip it, or give it a one-off template/emoji.</span>
                </div>
                <div id="song-rules-list" class="sources-list"></div>
            </div>
            </div>
        </div>
        <div id="rich-presence-tab" class="tab-content hid">
            <div class="settings-grid">
            <div class="section-heading">
                <span class="section-heading-title">Rich Presence Output</span>
                <span class="section-heading-description">Choose where lyrics appear and configure Discord's local Rich Presence connection.</span>
            </div>
            <div class="settings">
                <span class="settings-name">Output mode</span>
                <div class="option">
                    <label for="status-output-mode">Send lyrics through:</label>
                    <select id="status-output-mode">
                        <option value="status">Custom status only</option>
                        <option value="richPresence">Rich Presence only</option>
                        <option value="both">Custom status and Rich Presence</option>
                        <option value="alternate">Alternate by song/video</option>
                    </select>
                    <img id="status-output-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                </div>
                <div class="option">
                    <label for="youtube-video-output-mode">YouTube videos:</label>
                    <select id="youtube-video-output-mode">
                        <option value="follow">Follow lyrics settings</option>
                        <option value="status">Custom status only</option>
                        <option value="richPresence">Rich Presence only</option>
                        <option value="both">Custom status and Rich Presence</option>
                        <option value="alternate">Alternate by song/video</option>
                    </select>
                </div>
            </div>
            <div class="settings">
                <span class="settings-name">Rich Presence display</span>
                <div class="option">
                    <label for="rich-presence-display-mode">Lyric layout:</label>
                    <select id="rich-presence-display-mode">
                        <option value="pair">Focused pair (current / next)</option>
                        <option value="classic">Classic text</option>
                    </select>
                    <img id="rich-presence-display-mode-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                </div>
                <div class="option">
                    <label for="rich-presence-album-art">Show current album/video cover</label>
                    <input type="checkbox" id="rich-presence-album-art">
                </div>
                <div class="option">
                    <label for="rich-presence-merge">Merge lyric lines in Rich Presence</label>
                    <input type="checkbox" id="rich-presence-merge">
                    <img id="rich-presence-merge-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                </div>
                <div id="rich-presence-merge-settings" class="sub-settings hid">
                    <div class="option">
                        <label for="rich-presence-merge-line-count">Lines per activity:</label>
                        <input style="width: 60px;" id="rich-presence-merge-line-count" class="text-input1" type="number" min="2" max="10" value="2">
                    </div>
                </div>
            </div>
            <div id="rich-presence-settings" class="settings hid">
                <span class="settings-name">Discord application</span>
                <div class="option">
                    <label for="rich-presence-application-id">Discord application ID:</label>
                    <input style="width: 190px;" maxlength="22" id="rich-presence-application-id" class="text-input1" placeholder="Required for Rich Presence">
                </div>
                <div class="option">
                    <span id="rich-presence-status" class="b-area">Enter an application ID to enable Rich Presence.</span>
                </div>
            </div>
            <div id="alternate-output-settings" class="settings hid">
                <span class="settings-name">Alternating schedule</span>
                <div class="option">
                    <label for="alternate-starts-with">Start each cycle with:</label>
                    <select id="alternate-starts-with">
                        <option value="status">Custom status</option>
                        <option value="richPresence">Rich Presence</option>
                    </select>
                </div>
                <div class="option">
                    <label for="status-output-song-count">Custom-status songs/videos:</label>
                    <input style="width: 60px;" id="status-output-song-count" class="text-input1" type="number" min="1" max="999" value="5">
                </div>
                <div class="option">
                    <label for="rich-presence-song-count">Rich Presence songs/videos:</label>
                    <input style="width: 60px;" id="rich-presence-song-count" class="text-input1" type="number" min="1" max="999" value="3">
                </div>
                <div class="option">
                    <span id="alternate-output-status" class="b-area">Waiting for playback...</span>
                </div>
            </div>
            </div>
        </div>
        <div id="timings-tab" class="tab-content hid">
            <div class="settings-grid">
            <div class="section-heading">
                <span class="section-heading-title">Sync Timing</span>
                <span class="section-heading-description">Main timing offset, automatic offset, and saved fixes for individual songs.</span>
            </div>
            <div class="settings">
                <span class="settings-name">Timing</span>
                <div class="option">
                    <label for="send-time-offset">Send time offset:</label>
                    <input type="text" id="send-time-offset" class="text-input1" maxlength="5" value="500">
                    <img id="send-time-offset-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                </div>
                <div class="option">
                    <label for="playback-poll-interval">Song detection interval (ms):</label>
                    <input style="width: 60px;" id="playback-poll-interval" class="text-input1" type="text" maxlength="5" value="1000">
                    <img id="playback-poll-interval-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                </div>
                <div class="option">
                    <label for="enable-autooffset">Enable Autooffset:</label>
                    <input type="checkbox" id="enable-autooffset">
                </div>
                <div class="option">
                    <span>Autooffset: Average of</span>
                    <input style="width: 30px;" id="autooffset" class="text-input1" type="text" maxlength="2">
                    <span>requests</span>
                    <img id="autooffset-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15" style="left: 1px;">
                </div>
            </div>
            <div class="settings">
                <span class="settings-name">Per-song saved offsets</span>
                <div class="option">
                    <label for="enable-song-offsets">Enable saved song offsets</label>
                    <img id="song-offsets-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                    <input type="checkbox" id="enable-song-offsets">
                </div>
                <div class="option">
                    <span id="song-offset-current" class="b-area">No song detected yet</span>
                </div>
                <div class="option">
                    <label for="song-offset-value">Offset (ms):</label>
                    <input style="width: 70px;" id="song-offset-value" class="text-input1" type="text" maxlength="6" value="0">
                    <button id="save-current-song-offset" class="button1 action-button">Save offset for current song</button>
                </div>
                <div class="option">
                    <span class="b-area">This is added on top of your normal timing offset only for the matching song.</span>
                </div>
                <div id="song-offsets-list" class="sources-list"></div>
            </div>
            <div class="section-heading">
                <span class="section-heading-title">Send Protection</span>
                <span class="section-heading-description">Basic request pacing and backoff behavior.</span>
            </div>
            <div class="settings">
                <span class="settings-name">Rate limiting</span>
                <div class="option">
                    <label for="enable-rate-limit-mode">Enable rate limit protections:</label>
                    <input type="checkbox" id="enable-rate-limit-mode" checked>
                </div>
                <div class="option">
                    <label for="enable-auto-backoff">Enable auto backoff:</label>
                    <input type="checkbox" id="enable-auto-backoff" checked>
                </div>
                <div class="option">
                    <label for="backoff-duration">
                        Backoff duration (ms):
                        <img id="backoff-duration-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                    </label>
                    <input type="text" id="backoff-duration" class="text-input1" maxlength="6" value="30000">
                </div>
                <div class="option">
                    <label for="min-send-interval">Min send interval (ms):</label>
                    <input type="text" id="min-send-interval" class="text-input1" maxlength="5" value="2500">
                </div>
            </div>
            <div class="section-heading">
                <span class="section-heading-title">Manual Merging</span>
                <span class="section-heading-description">Choose how nearby lyric lines are combined to reduce status updates.</span>
            </div>
            <div class="settings">
                <span class="settings-name">Line merging</span>
                <div class="option">
                    <label for="enable-line-merge">Enable line merging:</label>
                    <input type="checkbox" id="enable-line-merge">
                </div>
                <div class="option">
                    <label for="merge-line-count">Merge line count:</label>
                    <input style="width: 30px;" id="merge-line-count" class="text-input1" type="text" maxlength="1" value="2">
                </div>
                <div class="option">
                    <label for="enable-smart-merge">Smart merging</label>
                    <img id="smart-merge-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                    <input type="checkbox" id="enable-smart-merge">
                </div>
                <div id="smart-merge-swt" class="sub-settings hid">
                    <div class="option">
                        <label for="smart-merge-max-words">Max combined words:</label>
                        <input style="width: 40px;" id="smart-merge-max-words" class="text-input1" type="text" maxlength="3" value="20">
                    </div>
                    <div class="option">
                        <label for="smart-merge-solo-threshold">Solo line word threshold:</label>
                        <input style="width: 40px;" id="smart-merge-solo-threshold" class="text-input1" type="text" maxlength="3" value="10">
                    </div>
                </div>
            </div>
            <div class="settings">
                <span class="settings-name">Repeated lines</span>
                <div class="option">
                    <label for="suppress-repeating-lines">Skip consecutive repeated lyric lines</label>
                    <input type="checkbox" id="suppress-repeating-lines">
                    <img id="suppress-repeating-lines-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                </div>
            </div>
            </div>
        </div>
        <div id="appearance-tab" class="tab-content hid">
            <div class="settings-grid">
            <div class="section-heading">
                <span class="section-heading-title">Terminal Display</span>
                <span class="section-heading-description">Choose what the terminal shows and how the terminal renderer looks.</span>
            </div>
            <div class="settings">
                <span class="settings-name">Terminal</span>
                <div class="option">
                    <label for="terminal-album-art-width">Album art width:</label>
                    <img id="terminal-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                    <input style="width: 55px;" id="terminal-album-art-width" class="text-input1" type="text" maxlength="2" value="28">
                </div>
                <div class="option">
                    <span class="b-area">Drag to reorder. Unchecked sections are hidden from the terminal.</span>
                </div>
                <div id="terminal-sections-list" class="sources-list terminal-sections-list"></div>
                <div class="option">
                    <button id="reset-terminal-sections" class="button1">Reset order</button>
                </div>
                <div class="option">
                    <label for="terminal-refresh-ms">Refresh (ms):</label>
                    <input style="width: 70px;" id="terminal-refresh-ms" class="text-input1" type="text" maxlength="5" value="1000">
                </div>
                <div class="option">
                    <label for="terminal-background-color">Background:</label>
                    <input type="color" id="terminal-background-color" value="#121314">
                    <label for="terminal-text-color">Text:</label>
                    <input type="color" id="terminal-text-color" value="#e8ebf0">
                    <label for="terminal-accent-color">Accent:</label>
                    <input type="color" id="terminal-accent-color" value="#50c882">
                </div>
            </div>
            <div class="settings">
                <span class="settings-name">Terminal presets</span>
                <div class="option">
                    <span class="b-area">Apply a preset to quickly change the terminal theme, layout, and visible information.</span>
                    <img id="terminal-presets-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                </div>
                <div id="terminal-presets-list" class="preset-list"></div>
            </div>
            <div class="section-heading">
                <span class="section-heading-title">Panel Themes</span>
                <span class="section-heading-description">Theme the settings panel and optionally pull accent color from album art.</span>
            </div>
            <div class="settings">
                <span class="settings-name">Panel theme store</span>
                <div class="option">
                    <span class="b-area">Changes the settings panel only. The Now Playing lyrics sidebar keeps its own layout.</span>
                    <img id="panel-themes-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                </div>
                <div id="panel-themes-list" class="preset-list"></div>
            </div>
            <div class="settings">
                <span class="settings-name">Panel font</span>
                <div class="option">
                    <label for="panel-font">Interface font:</label>
                    <select id="panel-font">
                        <option value="moddish" style="font-family: 'Moddish Panel', sans-serif;">Moddish</option>
                        <option value="default">Roboto</option>
                    </select>
                </div>
                <div class="option">
                    <span class="b-area">Changes the dihlyrics settings interface only. Discord output uses the font selected in Status &amp; Emoji.</span>
                </div>
            </div>
            <div class="settings">
                <span class="settings-name">Album adaptive UI</span>
                <div class="option">
                    <label for="panel-album-adaptive">Use album art accent color</label>
                    <img id="album-adaptive-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                    <input type="checkbox" id="panel-album-adaptive">
                </div>
                <div class="option">
                    <label for="panel-album-adaptive-strength">Strength:</label>
                    <input style="width: 60px;" id="panel-album-adaptive-strength" class="text-input1" type="text" maxlength="3" value="70">
                    <span>%</span>
                </div>
                <div class="option">
                    <span id="panel-theme-status" class="b-area">Standard theme active.</span>
                </div>
            </div>
            <div class="settings panel-transparency-settings">
                <span class="settings-name">Panel transparency</span>
                <div class="option">
                    <span class="b-area">Adjust the background strength of Modern and Focus surfaces.</span>
                    <img id="panel-transparency-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                </div>
                <div class="option panel-transparency-option">
                    <label for="panel-settings-transparency">Settings rectangles:</label>
                    <input id="panel-settings-transparency" class="range-slider1 panel-transparency-slider" type="range" min="0" max="90" step="1" value="35">
                    <output id="panel-settings-transparency-value" for="panel-settings-transparency">35%</output>
                </div>
                <div class="option panel-transparency-option">
                    <label for="panel-chrome-transparency">Sidebar, song, and widgets:</label>
                    <input id="panel-chrome-transparency" class="range-slider1 panel-transparency-slider" type="range" min="0" max="90" step="1" value="25">
                    <output id="panel-chrome-transparency-value" for="panel-chrome-transparency">25%</output>
                </div>
                <div class="option">
                    <span class="b-area">0% is solid. Higher values reveal more of the dynamic background.</span>
                </div>
            </div>
            </div>
        </div>
        <div id="sources-tab" class="tab-content hid">
            <div class="settings-grid">
            <div class="section-heading">
                <span class="section-heading-title">Lyrics Lookup</span>
                <span class="section-heading-description">Reorder providers and manage source-specific setup.</span>
            </div>
            <div class="settings">
                <span class="settings-name">Lyric sources</span>
                <div class="option">
                    <span>Drag to reorder. Sources are tried top to bottom - the first one that finds lyrics wins. Unchecked sources are skipped entirely.</span>
                    <img id="sources-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                </div>
                <div id="sources-list" class="sources-list"></div>
            </div>
            <div class="settings">
                <span class="settings-name">Cache library</span>
                <div class="option">
                    <button id="export-cache-library" class="button1 action-button">Export all caches</button>
                    <button id="export-mega-cache" class="button1 action-button">Export compressed caches</button>
                    <button id="import-mega-cache" class="button1 action-button">Import Mega Cache</button>
                    <input id="mega-cache-file" type="file" accept=".br" hidden>
                    <button id="publish-mega-cache" class="button1 action-button">Publish to Mega Cache</button>
                    <a href="https://api.moddest.uk/api/dihlyrics/mega-cache/download" target="_blank" rel="noopener">Download Mega Cache</a>
                    <span id="export-cache-library-status" class="b-area" role="status"></span>
                </div>
            </div>
            <div class="settings lyricsify-browser-beta">
                <span class="settings-name">Lyricsify browser beta</span>
                <div class="option" style="display:flex;flex-wrap:wrap;gap:6px;">
                    <button id="lyricsify-browser-start" class="button1 action-button">Look up current song</button>
                    <button id="lyricsify-browser-cancel" class="button1 action-button">Cancel lookup</button>
                </div>
                <div class="option"><span id="lyricsify-browser-status" class="b-area" role="status" style="white-space:normal;overflow-wrap:anywhere;max-width:100%;height:auto;">Playback Bridge required.</span></div>
            </div>
            <div class="settings lyrics-json-creator">
                <span class="settings-name">LRCLib / YouTube JSON creator</span>
                <div class="option">
                    <span>Convert song caches, YouTube captions, SRT, WebVTT, LRC, or timed-text XML into a dihlyrics song or video cache.</span>
                    <img id="lyrics-json-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                </div>
                <div class="lyrics-json-grid">
                    <label class="lyrics-json-field">
                        <span>Input format</span>
                        <select id="lyrics-json-input-format">
                            <option value="auto">Auto detect</option>
                            <option value="json">JSON / YouTube JSON3</option>
                            <option value="srt">SRT subtitles</option>
                            <option value="vtt">WebVTT captions</option>
                            <option value="lrc">LRC timed lyrics</option>
                            <option value="xml">Timed-text XML / TTML</option>
                        </select>
                    </label>
                    <label class="lyrics-json-field">
                        <span>Output</span>
                        <select id="lyrics-json-output-type">
                            <option value="song">Song cache JSON</option>
                            <option value="youtube">YouTube cache JSON</option>
                        </select>
                    </label>
                    <label class="lyrics-json-field">
                        <span id="lyrics-json-title-label">Song name</span>
                        <input id="lyrics-json-title" class="text-input1" type="text" maxlength="300" placeholder="Song title">
                    </label>
                    <label class="lyrics-json-field">
                        <span id="lyrics-json-artist-label">Artist</span>
                        <input id="lyrics-json-artist" class="text-input1" type="text" maxlength="300" placeholder="Artist name">
                    </label>
                    <label class="lyrics-json-field">
                        <span>Source</span>
                        <input id="lyrics-json-source" class="text-input1" type="text" maxlength="300" value="Manual import" placeholder="LrcLib, YouTube, manual edit...">
                    </label>
                    <label id="lyrics-json-video-id-field" class="lyrics-json-field hid">
                        <span>Video ID (optional)</span>
                        <input id="lyrics-json-video-id" class="text-input1" type="text" maxlength="128" placeholder="dQw4w9WgXcQ">
                    </label>
                </div>
                <div class="option column-option lyrics-json-input-wrap">
                    <label for="lyrics-json-input">Timed lyrics or captions</label>
                    <textarea id="lyrics-json-input" class="text-input2 lyrics-json-input" rows="11" spellcheck="false" placeholder="Paste JSON, SRT, WebVTT, LRC, or timed-text XML here..."></textarea>
                    <label class="lyrics-json-file-label" for="lyrics-json-file">Or load a local timed-lyrics file</label>
                    <input id="lyrics-json-file" type="file" accept=".json,.srt,.vtt,.lrc,.xml,.ttml,.txt,application/json,text/plain">
                </div>
                <div class="option lyrics-json-actions">
                    <button id="lyrics-json-convert" class="button1 action-button">Preview conversion</button>
                    <button id="lyrics-json-download" class="button1 action-button" disabled>Download JSON</button>
                    <button id="lyrics-json-save" class="button1 action-button">Save to dihlyrics cache</button>
                </div>
                <div class="option">
                    <span id="lyrics-json-status" class="b-area">Add metadata and timed lyrics to begin.</span>
                </div>
                <pre id="lyrics-json-preview" class="lyrics-json-preview">Converted JSON will appear here.</pre>
            </div>
            <div class="settings">
                <span class="settings-name">Cache reloads</span>
                <div class="option">
                    <label for="cache-reload-enabled">Recheck cached lyrics after repeated listens</label>
                    <img id="cache-reload-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                    <input type="checkbox" id="cache-reload-enabled">
                </div>
                <div class="option">
                    <label for="cache-reload-listens">Recheck after:</label>
                    <input style="width: 60px;" id="cache-reload-listens" class="text-input1" type="text" maxlength="3" value="5">
                    <span>listens to the same song</span>
                </div>
                <div class="option">
                    <span class="b-area">A listen counts only after the song has actively played for at least one minute.</span>
                </div>
                <div class="option column-option">
                    <label for="cache-reload-exemptions">Exempt songs</label>
                    <textarea rows="5" id="cache-reload-exemptions" class="text-input2 privacy-textarea" placeholder="Song Title - Artist&#10;or Song Title::Artist"></textarea>
                </div>
                <div class="option">
                    <span id="cache-reload-status" class="b-area">Empty cache files always search again.</span>
                </div>
                <div class="option">
                    <button id="research-current-song" class="button1 action-button">Re-search current song now</button>
                    <img id="research-current-song-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                    <span id="research-current-song-status" class="b-area">Searches all enabled lyric sources without waiting for the listen count.</span>
                </div>
                <div id="research-current-song-results" class="lyrics-research-results"></div>
                <div class="option">
                    <button id="undo-cache-overwrite" class="button1 action-button">Undo last cache overwrite</button>
                    <img id="undo-cache-overwrite-help" class="clickable question-mark1" src="https://www.pngall.com/wp-content/uploads/5/Help-Question-Mark-PNG-Free-Download.png" height="15">
                    <span id="undo-cache-overwrite-status" class="b-area">Restores the previous cache for the current song.</span>
                </div>
            </div>
            <div class="settings">
                <span class="settings-name">Musixmatch</span>
                <div class="option">
                    <span>Musixmatch needs a usertoken to fetch lyrics. One is generated and saved automatically the first time Musixmatch is used - there's nothing to enter yourself.</span>
                </div>
                <div class="option">
                    <span id="musixmatch-token-status" class="b-area">No token saved yet</span>
                    <button id="regenerate-musixmatch-token" class="button1">Clear saved token</button>
                </div>
            </div>
            </div>
        </div>
        <div id="equicord-tab" class="tab-content hid">
            <div class="settings-grid">
            <div class="section-heading">
                <span class="section-heading-title">Equicord Integration</span>
                <span class="section-heading-description">Build the included Discord client modification and enable dihlyrics-aware status displays.</span>
            </div>
            <div class="settings help-card">
                <span class="settings-name">What Equicord is</span>
                <div class="option column-option">
                    <p>Equicord is an actively maintained Vencord fork for Discord with a large library of optional plugins. dihlyrics includes its complete source tree so this exact modified build can be inspected, rebuilt, and installed locally.</p>
                    <p>Equicord is a separate open-source project licensed under GPL-3.0. It is not produced or supported by Discord, and client modifications may conflict with Discord's Terms of Service. Installation is optional and performed entirely on this computer.</p>
                    <p><a href="https://docs.equicord.org/getting-started" target="_blank" rel="noopener noreferrer">Official Equicord introduction</a> · <a href="https://github.com/Equicord/Equicord" target="_blank" rel="noopener noreferrer">Official source repository</a></p>
                </div>
            </div>
            <div class="settings help-card">
                <span class="settings-name">What dihlyrics enables</span>
                <div class="option column-option">
                    <ul class="help-list">
                        <li>Full multi-line custom statuses in Discord's server member list.</li>
                        <li>Actual static and animated custom emoji artwork instead of emoji names.</li>
                        <li>dihlyrics Rich Presence details displayed client-side as member-list status text.</li>
                        <li>Full status and Rich Presence text in the bottom-left account panel.</li>
                    </ul>
                    <p>A fresh Equicord install receives the bundled dihlyrics preset, including the current plugin selections, plugin options, and included themes. Account IDs, pinned conversations, logger paths, cloud state, and other owner-specific data are removed from that preset. Existing Equicord installations keep their own settings and only have the modified <code>AccountPanelServerProfile</code> integration enabled.</p>
                </div>
            </div>
            <div class="settings help-card">
                <span class="settings-name">Official source-build process</span>
                <div class="option column-option">
                    <p>Equicord's official process requires Node.js 18 or newer and builds with pnpm. The automated installer follows the documented sequence using the bundled lockfile:</p>
                    <ol class="help-list">
                        <li>Install dependencies with <code>pnpm install --no-frozen-lockfile</code>.</li>
                        <li>Build developer plugins and debugging support with <code>pnpm build --dev</code>.</li>
                        <li>Inject the development build into Discord Stable using Equicord's official installer.</li>
                        <li>Apply the sanitized dihlyrics preset on a fresh install, or preserve and back up an existing Equicord configuration.</li>
                    </ol>
                    <p><a href="https://docs.equicord.org/building-from-source" target="_blank" rel="noopener noreferrer">Official Building from Source documentation</a> · <a href="https://docs.equicord.org/plugins" target="_blank" rel="noopener noreferrer">Official plugin documentation</a></p>
                </div>
            </div>
            <div class="settings equicord-installer-card">
                <span class="settings-name">Build and inject</span>
                <div class="option column-option">
                    <p>Discord closes automatically before injection. The build downloads Node dependencies and Equicord's official platform installer, so an internet connection is required. Fresh installs receive the bundled dihlyrics preset; existing Equicord settings are preserved. Do not run dihlyrics as Administrator on Windows.</p>
                    <button id="equicord-install" class="button1 action-button">Build and inject Equicord</button>
                    <span id="equicord-install-status" class="b-area">Checking bundled source...</span>
                    <pre id="equicord-install-log" class="equicord-install-log">No build has been started.</pre>
                </div>
            </div>
            </div>
        </div>
        <div id="help-tab" class="tab-content hid">
            <div class="settings-grid">
            <div class="section-heading">
                <span class="section-heading-title">Setup Help</span>
                <span class="section-heading-description">Connection choices, account safety notes, and common setup paths.</span>
            </div>
            <div class="settings help-card">
                <span class="settings-name">Start here</span>
                <div class="option column-option">
                    <p>dihlyrics watches what you are playing, finds synced lyrics or transcripts, and sends the current line to Discord as your custom status. Most setup happens in the General tab.</p>
                    <p>For the safest Spotify setup, use the official Spotify app method. Cookie mode and Discord user tokens are sensitive credentials; only use them on your own machine and never paste them into tools you do not trust.</p>
                </div>
            </div>
            <div class="settings help-card">
                <span class="settings-name">Discord token</span>
                <div class="option column-option">
                    <p>The Discord token field is used to update your Discord custom status. It is effectively a login secret for your account, so treat it like a password.</p>
                    <ul class="help-list">
                        <li>Never share it, screenshot it, upload it, or put it in GitHub.</li>
                        <li>Use a guide you trust, and avoid pasting random code into your browser console.</li>
                        <li>If a token is exposed, change your Discord password to invalidate it.</li>
                        <li>Using a user token for self-bot style status updates can violate Discord's Terms of Service. Use at your own risk.</li>
                    </ul>
                    <p>External reference: <a href="https://www.forwardmsg.com/docs/how_to_obtain_discord_client" target="_blank" rel="noopener noreferrer">ForwardMsg token guide</a>. dihlyrics does not fetch your token automatically; paste it manually in General -> Connection and click Check.</p>
                </div>
            </div>
            <div class="settings help-card">
                <span class="settings-name">Spotify app setup</span>
                <div class="option column-option">
                    <p>Recommended for most users. This uses Spotify's OAuth flow instead of copying browser cookies.</p>
                    <ol class="help-list">
                        <li>Go to the Spotify Developer Dashboard and create an app.</li>
                        <li>Copy the Client ID and Client Secret into General -> Connection.</li>
                        <li>Set the Spotify app redirect URI to <code>http://127.0.0.1:8999/callback</code>.</li>
                        <li>Click Authorize Spotify, approve the login, then return to the panel.</li>
                        <li>Set Playback source to Spotify API.</li>
                    </ol>
                </div>
            </div>
            <div class="settings help-card">
                <span class="settings-name">Spotify cookie mode</span>
                <div class="option column-option">
                    <p>Cookie mode uses your own Spotify web session cookie. This can be convenient, but the cookie is also an account credential.</p>
                    <ol class="help-list">
                        <li>Open <code>https://open.spotify.com</code> in your browser and log in.</li>
                        <li>Press F12, or press Ctrl + Alt + I, or right-click the page and choose Inspect.</li>
                        <li>Open the Network tab.</li>
                        <li>Reload the Spotify page and wait for it to finish loading.</li>
                        <li>Click a request to <code>open.spotify.com</code> or a Spotify web player endpoint.</li>
                        <li>In the request details, look under Headers for <code>Cookie:</code>.</li>
                        <li>Inside that cookie text, find <code>sp_dc=</code> and copy only the value after it, stopping before the next semicolon.</li>
                        <li>Paste that value into General -> Connection -> sp_dc cookie.</li>
                    </ol>
                    <p>You can also use Application/Storage -> Cookies -> <code>https://open.spotify.com</code> and copy the <code>sp_dc</code> value directly. Do not paste the whole <code>Cookie:</code> header unless a future version specifically asks for it.</p>
                    <p>After pasting it, click Check. If it verifies, choose Cookie as the Spotify auth method.</p>
                </div>
            </div>
            <div class="settings help-card">
                <span class="settings-name">Browser playback extension</span>
                <div class="option column-option">
                    <p>The bundled extension connects YouTube playback to dihlyrics and keeps Spotify Web lyrics synchronized with browser playback-speed extensions.</p>
                    <ol class="help-list">
                        <li>Open Chrome or Edge Extensions.</li>
                        <li>Enable Developer mode.</li>
                        <li>Choose Load unpacked.</li>
                        <li>Select the <code>youtube-extension</code> folder inside dihlyrics.</li>
                        <li>Enable YouTube mode in the YouTube tab and play a video or Short.</li>
                        <li>For sped-up Spotify, keep Spotify API selected and leave Spotify Web open while listening.</li>
                    </ol>
                    <p>Reload the unpacked extension after dihlyrics updates extension files.</p>
                </div>
            </div>
            <div class="settings help-card">
                <span class="settings-name">Timing, sources, and cache</span>
                <div class="option column-option">
                    <ul class="help-list">
                        <li>If every line is early or late, adjust the main offset in Timings &amp; Merging.</li>
                        <li>If only one song or video is wrong, save a per-song or per-video offset.</li>
                        <li>If lyrics are missing, reorder lyric sources in Sources and enable more providers.</li>
                        <li>Cache reloads can recheck a song after repeated listens, and Undo cache can restore the previous cache if a replacement is worse.</li>
                    </ul>
                </div>
            </div>
            <div class="settings help-card">
                <span class="settings-name">Troubleshooting</span>
                <div class="option column-option">
                    <ul class="help-list">
                        <li>Status not changing: check your Discord token, pause status toggle, Gateway/REST settings, and rate-limit state.</li>
                        <li>Spotify not detected: verify Spotify app credentials or refresh the cookie.</li>
                        <li>Sped-up Spotify lyrics drift: reload the bundled extension and the Spotify Web tab.</li>
                        <li>YouTube not detected: reload the extension, refresh the YouTube tab, and make sure YouTube mode is enabled.</li>
                        <li>Panel settings look confusing: use the Play tutorial button in General and click the question marks beside individual settings.</li>
                        <li>After backend or extension updates, restart dihlyrics and reload the unpacked extension.</li>
                    </ul>
                </div>
            </div>
            </div>
        </div>
        </div>
    </div>
</div>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@100;300;400;500;700;900&display=swap');
        @font-face {
            font-family: "Moddish Panel";
            src: url("/fonts/moddish.ttf") format("truetype");
            font-display: swap;
        }
        html, body {
            margin: 0;
            padding: 0;
            background: rgb(30, 31, 31);
            height: 100%;
            overflow: hidden;
        }
        #menu-UI {
            width: 100vw;
            height: 100vh;
            height: 100dvh;
            background: rgb(30, 31, 31);
            position: fixed;
            top: 0;
            left: 0;
            z-index: 999;
            display: flex;
            flex-direction: column;
            box-sizing: border-box;
            overflow: hidden;
        }
        #menu-UI * {
            color: rgba(204, 204, 204, var(--alpha));
            font-family: Roboto;
            user-select: none;
            box-sizing: border-box;
        }
        #menu-UI button {
            cursor: pointer;
        }
        #menu-UI {
            --accent: rgb(88, 155, 233);
        }
        #menu-UI input[type="checkbox"] {
            appearance: none;
            -webkit-appearance: none;
            width: 32px;
            height: 17px;
            background: rgba(80, 80, 80, var(--alpha));
            border-radius: 20px;
            position: relative;
            cursor: pointer;
            transition: background .15s ease-in-out;
            top: 3px;
            outline: none;
            border: none;
            vertical-align: middle;
        }
        #menu-UI input[type="checkbox"]::before {
            content: "";
            position: absolute;
            top: 2px;
            left: 2px;
            width: 13px;
            height: 13px;
            border-radius: 50%;
            background: rgb(230, 230, 230);
            transition: transform .15s ease-in-out;
            box-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
        }
        #menu-UI input[type="checkbox"]:checked {
            background: var(--accent);
        }
        #menu-UI input[type="checkbox"]:checked::before {
            transform: translateX(15px);
        }
        #menu-UI input[type="checkbox"]:disabled {
            opacity: 0.5;
            cursor: default;
        }
        #menu-UI ::-webkit-scrollbar {
            width: 10px;
        }
        #menu-UI ::-webkit-scrollbar-thumb {
            border-radius: 5px;
            background: rgba(65, 65, 65, var(--alpha));
        }
        #menu-UI ::-webkit-scrollbar-thumb:hover {
            background: rgba(75, 75, 75, var(--alpha));
        }
        #menu-header {
            display: flex;
            align-items: center;
            gap: 36px;
            padding: 0 28px;
            height: 58px;
            flex: 0 0 auto;
            background: rgb(37, 38, 38);
            border-bottom: 1px solid rgba(0, 0, 0, 0.35);
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
        }
        #app-title {
            font-size: 19px;
            font-weight: 700;
            letter-spacing: .2px;
            white-space: nowrap;
        }
        #app-title-accent {
            color: var(--accent);
        }
        #menu-tabs {
            display: flex;
            align-items: stretch;
            gap: 6px;
            height: 100%;
            flex: 1 1 auto;
            min-width: 0;
            overflow-x: auto;
            overflow-y: hidden;
        }
        #active-users-counter {
            flex: 0 0 auto;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 17px;
            font-weight: 800;
            color: rgb(245, 245, 245);
            white-space: nowrap;
            padding: 8px 14px;
            border-radius: 6px;
            background: rgba(255, 255, 255, 0.08);
        }
        #active-users-counter.active-users-error {
            color: rgba(150, 150, 150, var(--alpha));
        }
        #header-experience-picker {
            flex: 0 0 auto;
            display: flex;
            align-items: center;
            gap: 8px;
            min-width: 0;
            padding: 5px 7px 5px 10px;
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 6px;
            background: rgba(255, 255, 255, 0.055);
        }
        #header-experience-picker label {
            color: rgba(205, 205, 205, var(--alpha));
            font-size: 12px;
            font-weight: 600;
            white-space: nowrap;
        }
        #header-settings-experience {
            width: 92px;
            height: 28px;
            padding: 0 25px 0 9px;
            border-color: rgba(255, 255, 255, 0.12);
            border-radius: 4px;
            background-color: rgba(10, 10, 10, 0.32);
            color: rgb(245, 245, 245);
            font-size: 12px;
            font-weight: 700;
        }
        #menu-tabs > .tab-button {
            flex: 0 0 auto;
            height: 34px;
            align-self: center;
            background: transparent;
            color: rgba(180, 180, 180, var(--alpha));
            transition: background .15s ease-in-out, color .15s ease-in-out;
            border: none;
            border-radius: 6px;
            padding: 0 16px;
            font-size: 14px;
            font-weight: 500;
            white-space: nowrap;
        }
        #menu-tabs > .tab-button.dragging {
            opacity: 0.45;
        }
        #menu-tabs > .tab-button.drag-over {
            box-shadow: inset 2px 0 0 var(--accent);
        }
        #menu-tabs > .tab-button:hover {
            background: rgba(255, 255, 255, 0.06);
            color: rgb(230, 230, 230);
        }
        #menu-tabs > .tab-button.cur-tab {
            background: var(--accent) !important;
            color: white;
        }
        #menu-contents {
            flex: 1 1 auto;
            display: flex;
            flex-direction: row;
            align-items: stretch;
            min-height: 0;
        }
        #tab-area {
            flex: 1 1 auto;
            overflow-y: auto;
            padding: 28px;
            min-width: 0;
            overscroll-behavior: contain;
            -webkit-overflow-scrolling: touch;
        }
        .tab-content {
            width: 100%;
        }
        /* Now Playing sidebar */
        #now-playing-sidebar {
            flex: 0 0 300px;
            display: flex;
            flex-direction: column;
            min-height: 0;
            position: relative;
            overflow: hidden;
            border-right: 1px solid rgba(0, 0, 0, 0.35);
            background: rgb(20, 21, 21);
        }
        #classic-community-view {
            position: relative;
            z-index: 2;
            display: flex;
            flex: 0 0 300px;
            width: 300px;
            flex-direction: column;
            min-height: 0;
            padding: 18px 12px 12px;
            overflow: hidden;
            border-left: 1px solid rgba(255, 255, 255, .08);
            background: rgba(16, 17, 18, .86);
            backdrop-filter: blur(18px);
        }
        .classic-community-heading {
            display: flex;
            align-items: center;
            justify-content: space-between;
            flex: 0 0 auto;
            padding: 0 2px 12px;
            font-size: 12px;
        }
        .classic-community-heading > div {
            display: flex;
            align-items: center;
            gap: 7px;
        }
        .classic-community-heading > span {
            color: rgba(180, 185, 191, .55);
            font-size: 10px;
            text-transform: uppercase;
        }
        .classic-community-live-dot {
            width: 7px;
            height: 7px;
            border-radius: 50%;
            background: #54d879;
            box-shadow: 0 0 0 3px rgba(84, 216, 121, .12);
        }
        #classic-community-body {
            flex: 1 1 auto;
            min-height: 0;
            overflow-y: auto;
            overscroll-behavior: contain;
        }
        .settings-v2-page #classic-community-view,
        .settings-v3-page #classic-community-view {
            display: none !important;
        }
        #np-backdrop {
            position: absolute;
            inset: -20px;
            background-size: cover;
            background-position: center;
            filter: blur(38px) saturate(1.4) brightness(0.55);
            transform: scale(1.15);
            transition: background-image .4s ease-in-out;
        }
        #np-backdrop-overlay {
            position: absolute;
            inset: 0;
            background: linear-gradient(180deg, rgba(15, 15, 16, 0.55) 0%, rgba(15, 15, 16, 0.75) 40%, rgb(15, 15, 16) 100%);
        }
        #np-content {
            position: relative;
            flex: 1 1 auto;
            min-height: 0;
            display: flex;
            flex-direction: column;
            padding: 22px 18px;
            box-sizing: border-box;
        }
        #np-empty {
            margin: auto;
            text-align: center;
            font-size: 13px;
            color: rgba(160, 160, 160, var(--alpha));
            max-width: 180px;
        }
        #np-playing {
            display: flex;
            flex-direction: column;
            flex: 1 1 auto;
            min-height: 0;
        }
        #np-playing.hid, #np-empty.hid {
            display: none;
        }
        #np-cover {
            flex-shrink: 0;
            width: 100%;
            aspect-ratio: 1 / 1;
            object-fit: cover;
            border-radius: 8px;
            box-shadow: 0 12px 30px rgba(0, 0, 0, 0.5);
            background: rgba(255, 255, 255, 0.05);
        }
        #np-title {
            flex-shrink: 0;
            margin-top: 16px;
            font-size: 17px;
            font-weight: 700;
            color: white;
            line-height: 1.25;
            max-height: 2.5em;
            overflow: hidden;
            text-overflow: ellipsis;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
        }
        #np-artist {
            flex-shrink: 0;
            margin-top: 4px;
            font-size: 13px;
            color: rgba(190, 190, 190, var(--alpha));
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        #np-progress-row {
            flex-shrink: 0;
            margin-top: 14px;
            display: flex;
            align-items: center;
            gap: 8px;
        }
        #np-time-elapsed, #np-time-total {
            font-size: 10px;
            color: rgba(160, 160, 160, var(--alpha));
            min-width: 28px;
            font-variant-numeric: tabular-nums;
        }
        #np-time-total {
            text-align: right;
        }
        #np-progress-track {
            flex: 1 1 auto;
            height: 3px;
            background: rgba(255, 255, 255, 0.15);
            border-radius: 2px;
            overflow: hidden;
        }
        #np-progress-fill {
            height: 100%;
            width: 0%;
            background: var(--accent);
            border-radius: 2px;
            transition: width .3s linear;
        }
        #np-controls {
            flex-shrink: 0;
            margin-top: 14px;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 18px;
        }
        .np-control-btn {
            background: transparent;
            border: none;
            color: rgba(230, 230, 230, var(--alpha));
            font-size: 15px;
            line-height: 1;
            padding: 4px;
            border-radius: 50%;
            transition: color .15s ease-in-out, transform .1s ease-in-out;
        }
        #np-controls .np-control-btn {
            color: rgba(230, 230, 230, 0.9);
        }
        #np-controls .np-control-btn:hover {
            color: white;
            transform: scale(1.1);
        }
        .np-control-btn:disabled {
            opacity: 0.35;
            cursor: default;
            transform: none;
        }
        .np-control-btn-main {
            font-size: 22px;
        }
        #np-lyrics {
            margin-top: 18px;
            flex: 1 1 auto;
            min-height: 0;
            overflow-y: auto;
            overscroll-behavior: contain;
            -webkit-overflow-scrolling: touch;
            display: flex;
            flex-direction: column;
            gap: 10px;
            mask-image: linear-gradient(180deg, transparent 0, black 16px, black calc(100% - 16px), transparent 100%);
        }
        #np-lyrics .np-lyric-line {
            font-size: 12.5px;
            line-height: 1.4;
            color: rgba(140, 140, 140, 0.9);
            border-left: 2px solid transparent;
            padding-left: 8px;
            transition: color .18s ease-in-out, border-color .18s ease-in-out;
        }
        #np-lyrics .np-lyric-line.np-current {
            color: white;
            font-weight: 700;
            font-size: 13.5px;
            border-left-color: var(--accent);
        }
        .settings-grid {
            display: grid;
            grid-template-columns: minmax(0, 1fr);
            gap: 16px;
            align-items: start;
            width: 100%;
            max-width: none;
            margin: 0;
        }
        .section-heading {
            grid-column: 1;
            display: flex;
            flex-direction: column;
            gap: 3px;
            padding: 8px 2px 0;
            margin: 4px 0 -4px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }
        .section-heading-title {
            color: var(--panel-accent, var(--accent)) !important;
            font-size: 13px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 0;
        }
        .section-heading-description {
            color: rgba(160, 168, 180, var(--alpha)) !important;
            font-size: 12px;
            line-height: 1.35;
            padding-bottom: 7px;
        }
        .general-grid, .status-grid {
            grid-auto-flow: row;
        }
        .section-general-account { order: 0; }
        .connection-settings { order: 1; }
        .playback-settings { order: 2; }
        .dynamic-weather-settings { order: 3; }
        .section-general-app { order: 4; }
        .profile-settings {
            order: 7;
            grid-column: 1;
        }
        .update-settings { order: 5; }
        .process-settings { order: 6; }
        .status-grid {
            grid-template-columns: minmax(0, 1fr);
        }
        .advanced-status-settings {
            grid-row: span 1;
        }
        #menu-UI.layout-modular #tab-area {
            padding: 22px 24px;
        }
        #menu-UI.layout-modular .settings {
            width: 100%;
            min-height: 128px;
            border-radius: 2px;
        }
        #menu-UI.layout-modular .settings-name {
            display: block;
            margin-bottom: 8px;
        }
        #log-window {
            width: 390px;
            height: 250px;
            padding: 4px 0 0 2px;
            margin: 4px 0 0 4px;
            border: solid rgba(105, 105, 105, var(--alpha)) 1px;
            border-radius: 5px;
            background: rgba(55, 55, 55, var(--alpha));
            line-height: 20px;
            font-size: 20px;
            overflow: hidden auto;
        }
        #log-window > span {
            width: 100%;
            margin: 2px 0 0 4px;
            float: left;
        }
        #start {
            background: rgba(127, 191, 63, var(--alpha));
        }
        #stop {
            background: rgba(191, 63, 63, var(--alpha));
        }
        #start:hover {
            background: rgba(142, 206, 78, var(--alpha));
        }
        #stop:hover {
            background: rgba(206, 78, 78, var(--alpha));
        }
        #ss-buttons {
            width: 200px;
            left: 50%;
            transform: translateX(-50%);
            margin-top: 10px;
            position: relative;
            display: flex;
            justify-content: space-between;
        }
        #check-token {
            width: 70px;
            height: 20px;
            background: rgba(105, 105, 105, var(--alpha));
            padding-top: 1px;
            font-size: 13px;
        }
        #check-token:hover {
            background: rgba(115, 115, 115, var(--alpha));
        }
        .sensitive-toggle {
            display: block;
            flex: 0 0 100%;
            width: 100%;
            margin: 0;
            padding: 0;
            border: 0;
            background: transparent;
            color: var(--panel-accent, var(--accent));
            font: inherit;
            font-size: 12px;
            text-align: left;
            cursor: pointer;
        }
        .sensitive-toggle:hover {
            text-decoration: underline;
        }
        .weather-location-search {
            position: relative;
            flex: 1 1 320px;
            width: min(100%, 520px);
            max-width: 520px;
        }
        .weather-location-search #weather-location {
            width: 100%;
        }
        .weather-location-suggestions {
            position: absolute;
            top: calc(100% + 5px);
            left: 0;
            right: 0;
            z-index: 120;
            max-height: 280px;
            overflow-y: auto;
            padding: 5px;
            border: 1px solid rgba(255, 255, 255, .16);
            border-radius: 5px;
            background: rgba(19, 22, 27, .98);
            box-shadow: 0 14px 32px rgba(0, 0, 0, .42);
            backdrop-filter: blur(18px);
        }
        .weather-location-suggestion {
            display: flex;
            width: 100%;
            min-height: 48px;
            padding: 7px 9px;
            border: 0;
            border-radius: 3px;
            background: transparent;
            text-align: left;
            flex-direction: column;
            justify-content: center;
            gap: 2px;
        }
        .weather-location-suggestion:hover,
        .weather-location-suggestion.active {
            background: rgba(88, 155, 233, .2);
        }
        .weather-suggestion-name {
            color: rgba(244, 247, 251, .98) !important;
            font-size: 13px;
            font-weight: 700;
        }
        .weather-suggestion-detail {
            color: rgba(176, 184, 196, .92) !important;
            font-size: 11px;
            line-height: 1.25;
        }
        .weather-suggestion-empty {
            display: block;
            padding: 10px;
            color: rgba(176, 184, 196, .92) !important;
            font-size: 12px;
        }
        #custom-status {
            overflow: hidden auto;
        }
        #send-time-offset {
            width: 70px;
            transition: background .2s ease-in-out;
        }
        #autooffset {
            background: rgba(104, 104, 104, var(--alpha));
            border: none;
            border-radius: 3px;
        }
        #autooffset:focus {
            background: rgba(124, 124, 124, var(--alpha));
        }
        #copy-debug-info {
            width: 130px;
            height: 30px;
            background: rgba(105, 105, 105, var(--alpha));
            padding-top: 1px;
            font-size: 16px;
        }
        #copy-debug-info:hover {
            background: rgba(115, 115, 115, var(--alpha));
        }
        #version {
            width: 400px;
            left: -5px;
            text-align: center;
            position: relative;
            display: inline-block;
        }
        .act {
            display: block;
        }
        .hid {
            display: none;
        }
        .cur-tab {
            background: rgba(110, 111, 111, var(--alpha)) !important;
        }
        .red {
            color: rgba(234, 0, 0, var(--alpha)) !important;
        }
        .orange {
            color: rgba(255, 182, var(--alpha)) !important;
        }
        .blue {
            color: rgba(150, 150, 200, var(--alpha)) !important;
        }
        .green {
            color: rgba(150, 200, 150, var(--alpha)) !important;
        }
        .button1 {
            width: 90px;
            height: 35px;
            font-size: 17px;
            border: none;
            border-radius: 3px;
            position: relative;
            -webkit-transition: background .2s ease-in-out;
            -moz-transition: background .2s ease-in-out;
            transition: background .2s ease-in-out;
            color: black !important;
        }
        .button1:disabled {
            color: black !important;
            opacity: 0.75;
        }
        .danger-action {
            background: rgba(230, 92, 92, var(--alpha));
        }
        .danger-action:hover {
            background: rgba(245, 110, 110, var(--alpha));
        }
        .profile-color-risk-warning {
            display: block;
            margin: 8px 0 10px;
            padding: 9px 11px;
            border: 1px solid rgba(245, 166, 35, 0.72);
            border-left-width: 4px;
            border-radius: 3px;
            background: rgba(88, 57, 10, 0.42);
            color: #ffe1a3 !important;
            line-height: 1.4;
        }
        .profile-color-risk-warning strong {
            color: #ffc65c !important;
        }
        .text-input1 {
            border: solid 1px gray;
            border-radius: 2px;
            background: rgba(58, 58, 58, var(--alpha));
            -webkit-transition: background .2s ease-in-out, color .2s ease-in-out;
            -moz-transition: background .2s ease-in-out, color .2s ease-in-out;
            transition: background .2s ease-in-out, color .2s ease-in-out;
            text-align: center;
            outline: none;
        }
        .text-input1:disabled {
            color: rgba(184, 184, 184, var(--alpha)) !important;
            background: rgba(48, 48, 48, var(--alpha));
        }
        .text-input2 {
            border: solid 1px gray;
            border-radius: 2px;
            background: rgba(58, 58, 58, var(--alpha));
            -webkit-transition: background .2s ease-in-out, color .2s ease-in-out;
            -moz-transition: background .2s ease-in-out, color .2s ease-in-out;
            transition: background .2s ease-in-out, color .2s ease-in-out;
            text-align: left;
            line-height: 15px;
            resize: none;
            outline: none;
        }
        .text-input2:disabled {
        color: rgba(184, 184, 184, var(--alpha)) !important;
            background: rgba(48, 48, 48, var(--alpha));
        }
        .b-area {
            border: solid rgba(105, 105, 105, var(--alpha)) 1px;
            border-radius: 3px;
            padding: 0 20px 0 20px;
            background: rgba(55, 55, 55, var(--alpha));
        }
        .text-input1:focus, .text-input2:focus, #menu-UI select:focus {
            box-shadow: 0 0 0 1px var(--accent);
        }
        #menu-UI select {
            border: solid 1px gray;
            border-radius: 2px;
            background: rgb(58, 58, 58);
            color: rgb(230, 230, 230);
            outline: none;
            padding: 3px 4px;
            font-size: 13px;
        }
        #menu-UI select option {
            background: rgb(58, 58, 58);
            color: rgb(230, 230, 230);
        }
        #menu-UI select:disabled {
            color: rgb(140, 140, 140);
            background: rgb(48, 48, 48);
        }
        #menu-UI input[type="color"] {
            width: 42px;
            height: 26px;
            border: solid 1px gray;
            border-radius: 3px;
            background: rgb(58, 58, 58);
            padding: 2px;
        }
        #refresh-emoji-list {
            background: rgba(105, 105, 105, var(--alpha));
            border: none;
            border-radius: 3px;
            padding: 5px 10px;
            font-size: 13px;
        }
        #refresh-emoji-list:hover {
            background: rgba(115, 115, 115, var(--alpha));
        }
        #refresh-emoji-list:disabled {
            background: rgba(48, 48, 48, var(--alpha));
            color: rgba(150, 150, 150, var(--alpha));
            cursor: default;
        }
        #emoji-refresh-status {
            margin-left: 6px;
            font-size: 13px;
        }
        #emoji-pool-count {
            font-size: 13px;
            color: var(--accent);
            font-weight: 500;
        }
        #emoji-rotation-swt .option label, #emoji-rotation-swt .option {
            color: rgb(220, 220, 220);
        }
        #emoji-picker-grid {
            background: rgba(0, 0, 0, 0.15);
        }
        #emoji-picker-grid img {
            transition: transform .1s ease-in-out, border-color .15s ease-in-out;
        }
        #emoji-picker-grid img:hover {
            transform: scale(1.15);
        }
        .websocket-divider {
            width: calc(100% - 10px);
            height: 1px;
            padding: 0;
            margin-top: 12px;
            background: rgba(90, 90, 90, var(--alpha));
        }
        .presence-state-btn {
            border: 1px solid rgba(105, 105, 105, var(--alpha));
            border-radius: 4px;
            background: rgba(55, 55, 55, var(--alpha));
            color: rgba(230, 230, 230, var(--alpha));
            padding: 4px 9px;
            cursor: pointer;
            transition: background .15s ease-in-out, border-color .15s ease-in-out;
        }
        .presence-state-btn.active {
            background: rgba(60, 120, 85, var(--alpha));
            border-color: rgba(80, 200, 130, var(--alpha));
        }
        .range-slider1 {
            -webkit-appearance: none;
            -moz-appearance: none;
            appearance: none;
            width: 100px;
            height: 10px;
            border-radius: 5px;
            background: rgba(75, 75, 75, var(--alpha));
            -webkit-transition: background .2s ease-in-out;
            -moz-transition: background .2s ease-in-out;
            transition: background .2s ease-in-out;
        }
        .range-slider1:hover {
            background: rgba(80, 80, 80, var(--alpha));
        }
        .range-slider1::-webkit-slider-thumb {
            -webkit-appearance: none;
            width: 20px;
            height: 20px;
            border-radius: 2px;
            background: rgba(90, 90, 90, var(--alpha));
            -webkit-transition: background .2s ease-in-out;
        }
        .range-slider1::-moz-range-thumb {
            -moz-appearance: none;
            width: 25px;
            height: 25px;
            background: rgba(90, 90, 90, var(--alpha));
            -moz-transition: background .2s ease-in-out;
        }
        .range-slider1::-webkit-slider-thumb:hover {
            background: rgba(100, 100, 100, var(--alpha));
        }
        .range-slider1::-moz-range-thumb:hover {
            background: rgba(100, 100, 100, var(--alpha));
        }
        .settings {
            background: rgba(40, 41, 41, 0.9);
            border: 1px solid rgba(255, 255, 255, 0.06);
            border-radius: 10px;
            padding: 18px 20px 22px 20px;
            box-shadow: 0 4px 14px rgba(0, 0, 0, 0.18);
        }
        .settings-name {
            font-size: 17px;
            font-weight: 700;
            border-bottom: 2px solid var(--accent);
            padding-bottom: 6px;
            margin-bottom: 8px;
            display: block;
        }
        .option {
            margin: 6px 0 0 10px;
            display: flex;
            align-items: center;
            gap: 6px;
            flex-wrap: wrap;
        }
        .lyrics-research-results {
            display: flex;
            flex-direction: column;
            gap: 8px;
            width: calc(100% - 10px);
            margin: 10px 0 4px 10px;
        }
        .lyrics-research-results:empty {
            display: none;
        }
        .lyrics-research-result {
            min-width: 0;
            padding: 10px;
            border: 1px solid rgba(125, 125, 125, 0.55);
            border-radius: 5px;
            background: rgba(0, 0, 0, 0.16);
        }
        .lyrics-research-result.selected {
            border-color: var(--accent);
            background: rgba(255, 255, 255, 0.05);
        }
        .lyrics-research-result details {
            width: 100%;
            min-width: 0;
        }
        .lyrics-research-result summary {
            padding: 2px 0 8px;
            cursor: pointer;
            font-weight: 700;
        }
        .lyrics-research-preview {
            width: 100%;
            max-width: 100%;
            max-height: 280px;
            margin: 0 0 10px;
            padding: 10px;
            overflow: auto;
            white-space: pre-wrap;
            overflow-wrap: anywhere;
            user-select: text !important;
            border: 1px solid rgba(125, 125, 125, 0.4);
            border-radius: 4px;
            background: rgba(0, 0, 0, 0.24);
            font-family: Consolas, monospace !important;
            font-size: 12px;
            line-height: 1.45;
        }
        .lyrics-research-result .use-lyrics-result {
            margin-top: 2px;
        }
        .sub-settings {
            margin: 4px 0 4px 10px;
            padding: 6px 0 4px 10px;
            border-left: 2px solid rgba(90, 90, 90, var(--alpha));
        }
        #emoji-rotation-swt {
            border-left: 2px solid var(--accent);
            background: rgba(255, 255, 255, 0.02);
            border-radius: 0 4px 4px 0;
        }
        .sources-list {
            display: flex;
            flex-direction: column;
            gap: 4px;
            margin: 8px 0 4px 10px;
            width: 95%;
        }
        .source-item {
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 6px 8px;
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid rgba(90, 90, 90, var(--alpha));
            border-radius: 4px;
            cursor: grab;
            user-select: none;
        }
        .source-item.dragging {
            opacity: 0.4;
        }
        .source-item.drag-over {
            border-color: var(--accent);
        }
        .source-item .drag-handle {
            opacity: 0.5;
            font-size: 14px;
            line-height: 1;
        }
        .source-item .source-name {
            flex: 1;
        }
        .source-item .source-position {
            opacity: 0.5;
            font-size: 12px;
            min-width: 16px;
            text-align: center;
        }
        .font-cycle-list {
            box-sizing: border-box;
            width: 100%;
            margin-left: 0;
        }
        .font-cycle-item {
            min-height: 34px;
        }
        .font-cycle-item .font-cycle-name {
            flex: 1;
            min-width: 0;
            overflow-wrap: anywhere;
        }
        .font-cycle-item:not(.font-cycle-active) .font-cycle-name {
            opacity: 0.55;
        }
        .font-cycle-item.font-cycle-incompatible {
            opacity: 0.58;
        }
        .font-cycle-item.font-cycle-incompatible .font-cycle-name {
            text-decoration: line-through;
            text-decoration-thickness: 1px;
        }
        .lyrics-json-creator {
            min-width: 0;
        }
        .lyrics-json-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
            gap: 10px 14px;
            margin: 14px 10px 6px;
            width: calc(100% - 20px);
        }
        .lyrics-json-field {
            display: flex;
            flex-direction: column;
            gap: 5px;
            min-width: 0;
        }
        .lyrics-json-field.hid {
            display: none;
        }
        .lyrics-json-field input,
        .lyrics-json-field select {
            box-sizing: border-box;
            width: 100% !important;
            min-width: 0;
        }
        .lyrics-json-input-wrap {
            align-items: stretch;
            width: calc(100% - 20px);
        }
        .lyrics-json-input {
            box-sizing: border-box;
            width: 100%;
            min-height: 190px;
            padding: 10px;
            resize: vertical;
            font-family: Consolas, "Courier New", monospace;
            line-height: 1.4;
        }
        .lyrics-json-file-label {
            margin-top: 4px;
            color: rgba(210, 210, 210, var(--alpha));
        }
        .lyrics-json-actions {
            margin-top: 12px;
        }
        .lyrics-json-preview {
            box-sizing: border-box;
            max-height: 320px;
            width: calc(100% - 20px);
            margin: 10px;
            overflow: auto;
            white-space: pre-wrap;
            overflow-wrap: anywhere;
            border: 1px solid rgba(105, 105, 105, var(--alpha));
            border-radius: 4px;
            background: rgba(0, 0, 0, 0.24);
            color: rgba(225, 225, 225, var(--alpha));
            padding: 12px;
            font: 12px/1.45 Consolas, "Courier New", monospace;
        }
        .preset-list {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
            gap: 10px;
            margin: 10px 0 4px 10px;
            width: 95%;
        }
        .preset-card {
            border: 1px solid rgba(90, 90, 90, var(--alpha));
            border-radius: 4px;
            background: rgba(255, 255, 255, 0.03);
            padding: 10px;
            display: flex;
            flex-direction: column;
            gap: 6px;
        }
        .preset-card.active {
            border-color: var(--accent);
            box-shadow: inset 0 0 0 1px var(--accent);
        }
        .preset-card-title {
            font-weight: 700;
            color: white;
        }
        .preset-card-description {
            font-size: 12px;
            line-height: 1.35;
            color: rgba(170, 170, 170, var(--alpha));
        }
        .preset-card button, .source-item .mini-button {
            width: auto;
            height: 26px;
            font-size: 12px;
            padding: 0 9px;
        }
        .action-button {
            width: auto;
            min-width: 170px;
            padding: 0 12px;
            font-size: 13px;
            white-space: nowrap;
        }
        .profile-item {
            align-items: flex-start;
            flex-wrap: wrap;
            cursor: default;
        }
        .profile-summary {
            flex: 1 0 100%;
            margin-left: 24px;
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
            gap: 4px 12px;
            font-size: 12px;
            color: rgba(170, 170, 170, var(--alpha));
        }
        .profile-summary span {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .community-profile-options {
            margin-top: 4px;
        }
        .community-privacy-note {
            margin-top: 8px;
            padding: 9px 11px;
            border: 1px solid rgba(88, 166, 255, 0.24);
            border-radius: 4px;
            background: rgba(88, 166, 255, 0.07);
            color: rgba(210, 222, 238, var(--alpha));
            font-size: 12px;
            line-height: 1.45;
        }
        .help-card p {
            margin: 4px 0 10px 0;
            line-height: 1.45;
            color: rgba(210, 214, 220, var(--alpha));
        }
        .help-list {
            margin: 6px 0 12px 20px;
            padding: 0;
            line-height: 1.45;
        }
        .help-list li {
            margin: 4px 0;
        }
        .help-card a {
            color: var(--accent) !important;
            text-decoration: underline;
            user-select: text;
        }
        .help-card code {
            user-select: text;
            padding: 1px 4px;
            border-radius: 3px;
            background: rgba(255, 255, 255, 0.08);
            color: rgba(238, 240, 244, var(--alpha));
        }
        .clickable {
            cursor: pointer;
        }
        .question-mark1 {
            bottom: 5px;
            right: 1px;
            margin-right: -2px;
            filter: invert(39%) sepia(0%) saturate(0%) hue-rotate(339deg) brightness(94%) contrast(90%);
            position: relative;
        }
        #tutorial-overlay {
            position: fixed;
            inset: 0;
            z-index: 99999;
            pointer-events: auto;
            color: rgb(236, 240, 244);
            font-family: var(--font), Arial, sans-serif;
        }
        .tutorial-dim {
            position: fixed;
            background: rgba(0, 0, 0, 0.72);
            backdrop-filter: blur(1px);
        }
        #tutorial-highlight {
            position: fixed;
            border: 2px solid var(--accent);
            border-radius: 10px;
            box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.22), 0 0 26px rgba(80, 160, 255, 0.55);
            pointer-events: none;
            transition: left .18s ease, top .18s ease, width .18s ease, height .18s ease;
        }
        #tutorial-card {
            position: fixed;
            width: min(380px, calc(100vw - 34px));
            box-sizing: border-box;
            padding: 16px 17px;
            border-radius: 8px;
            background: rgb(34, 36, 38);
            border: 1px solid rgba(255, 255, 255, 0.14);
            box-shadow: 0 18px 45px rgba(0, 0, 0, 0.5);
            cursor: pointer;
        }
        #tutorial-card h3 {
            margin: 0 0 8px 0;
            font-size: 17px;
            line-height: 1.25;
        }
        #tutorial-card p {
            margin: 0;
            font-size: 13px;
            line-height: 1.45;
            color: rgba(218, 224, 232, 0.94);
        }
        #tutorial-footer {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            margin-top: 14px;
            font-size: 12px;
            color: rgba(178, 186, 196, 0.95);
        }
        #tutorial-actions {
            display: flex;
            gap: 8px;
        }
        #tutorial-actions button {
            padding: 6px 10px;
            border: 1px solid rgba(255, 255, 255, 0.16);
            border-radius: 6px;
            background: rgba(255, 255, 255, 0.08);
            color: rgb(238, 240, 244);
            font-size: 12px;
        }
        #tutorial-actions button:hover {
            background: rgba(255, 255, 255, 0.14);
        }
        .tutorial-highlighted {
            position: relative;
            z-index: 100000;
        }

        .fw-500 {
            font-weight: 500;
        }
        .fw-700 {
            font-weight: 700;
        }
        .modal {
            min-width: 300px;
            min-height: 100px;
            max-width: 700px;
            max-height: 450px;
            width: fit-content;
            height: fit-content;
            background: rgba(50, 51, 51, var(--alpha));
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            border-radius: 7px;
            box-shadow: rgba(30, 30, 30, var(--alpha)) 5px 5px 10px 1px;
            font-size: 14px;
            z-index: 9999;
            position: absolute;
        }
        .modal * {
            user-select: none;
        }
        .modal > .top {
            width: 100%;
            height: 18px;
            background: rgba(60, 60, 60, var(--alpha));
            border-top-left-radius: 7px;
            border-top-right-radius: 7px;
            box-shadow: 0px 1px 0px rgba(31, 31, 31, var(--alpha));
        }
        .modal > .top > .title {
            height: 100%;
            left: 6px;
            bottom: 2px;
            position: relative;
            font-size: 14px;
        }
        .modal > .top > .close {
            width: 18px;
            height: 18px;
            background: rgba(228, 64, 64, var(--alpha));
            border-top-left-radius: 7px;
            border-top-right-radius: 7px;
            float: right;
            cursor: pointer;
        }
        .modal > .top > .close > .closeMark {
            left: 2px;
            top: 1px;
            position: relative;
        }
        .modal > .description {
            padding: 5px 5px 0 5px;
            text-align: center;
        }
        @keyframes light {
            from { filter: invert(39%) sepia(0%) saturate(0%) hue-rotate(339deg) brightness(94%) contrast(90%); }
            to { filter: invert(82%) sepia(7%) saturate(0%) hue-rotate(154deg) brightness(82%) contrast(90%); }
        }
        :root {
            --alpha: .9
        }
        .column-option {
            align-items: flex-start;
            flex-direction: column;
        }
        .privacy-textarea {
            width: min(100%, 520px);
        }
        #menu-UI.theme-standard {
            --accent: var(--panel-accent, rgb(88, 155, 233));
        }
        #menu-UI.theme-discord {
            --accent: var(--panel-accent, #5865f2);
            background: #313338;
        }
        #menu-UI.theme-discord #menu-header {
            align-items: stretch;
            background: #1e1f22;
            border-bottom-color: #111214;
            gap: 18px;
        }
        #menu-UI.theme-discord #app-title {
            display: flex;
            align-items: center;
            min-width: 190px;
            padding: 0 12px;
            background: #2b2d31;
            border-right: 1px solid #1a1b1e;
        }
        #menu-UI.theme-discord #menu-tabs {
            gap: 2px;
            padding: 8px 0;
            align-items: stretch;
        }
        #menu-UI.theme-discord #menu-tabs > .tab-button {
            height: auto;
            border-radius: 4px;
            padding: 0 12px;
            color: #b5bac1;
        }
        #menu-UI.theme-discord #menu-tabs > .tab-button::before {
            content: "#";
            opacity: .55;
            margin-right: 5px;
        }
        #menu-UI.theme-discord #menu-tabs > .tab-button.cur-tab {
            background: #404249 !important;
            color: #f2f3f5;
        }
        #menu-UI.theme-discord #tab-area {
            background: #313338;
        }
        #menu-UI.theme-discord .settings {
            background: rgba(43, 45, 49, 0.88);
            border-color: #1e1f22;
            box-shadow: none;
        }
        #menu-UI.theme-midnight {
            --accent: var(--panel-accent, #7dd3fc);
            background: #080b12;
        }
        #menu-UI.theme-midnight #menu-header,
        #menu-UI.theme-midnight .settings {
            background: #111827;
            border-color: rgba(125, 211, 252, .14);
        }
        .profile-color-preview-row {
            align-items: center;
        }
        .profile-color-swatch {
            display: inline-block;
            width: 22px;
            height: 22px;
            flex: 0 0 22px;
            border: 1px solid rgba(210, 214, 220, 0.55);
            border-radius: 3px;
            background: rgba(255, 255, 255, 0.08);
        }

        .equicord-install-log {
            box-sizing: border-box;
            width: 100%;
            min-height: 130px;
            max-height: 300px;
            margin: 8px 0 0;
            padding: 12px;
            border: 1px solid var(--border-color, rgba(255, 255, 255, 0.16));
            border-radius: 4px;
            background: rgba(0, 0, 0, 0.38);
            color: var(--text-color, #e8ebf0);
            font: 12px/1.45 Consolas, "SFMono-Regular", monospace;
            white-space: pre-wrap;
            overflow: auto;
            overflow-wrap: anywhere;
        }
        #menu-UI.theme-midnight .settings {
            background: rgba(17, 24, 39, .88);
        }
        #menu-UI.theme-midnight #tab-area {
            background: radial-gradient(circle at top left, rgba(56, 189, 248, .08), transparent 34%), #080b12;
        }
        #menu-UI.theme-light {
            --accent: var(--panel-accent, #8bc5ff);
            background: #111214;
        }
        #menu-UI.theme-light::before {
            content: "";
            position: absolute;
            inset: -60px;
            z-index: 0;
            pointer-events: none;
            background-image: var(--album-background-image, none);
            background-size: cover;
            background-position: center;
            filter: blur(52px) saturate(1.5) brightness(.55);
            transform: scale(1.1);
            opacity: .95;
            transition: background-image .4s ease-in-out;
        }
        #menu-UI.theme-light::after {
            content: "";
            position: absolute;
            inset: 0;
            z-index: 0;
            pointer-events: none;
            background: rgba(9, 10, 12, .35);
        }
        #menu-UI.theme-light > #menu-header,
        #menu-UI.theme-light > #menu-contents {
            position: relative;
            z-index: 1;
        }
        #menu-UI.theme-light #menu-header {
            background: rgba(19, 20, 23, .7);
            border-bottom-color: rgba(255, 255, 255, .1);
            backdrop-filter: blur(22px);
        }
        #menu-UI.theme-light #menu-tabs > .tab-button.cur-tab {
            color: rgba(248, 249, 251, .98);
            background: rgba(255, 255, 255, .12) !important;
            box-shadow: inset 0 -2px 0 var(--accent);
        }
        #menu-UI.theme-light #tab-area {
            background: rgba(11, 12, 14, .25);
            backdrop-filter: blur(10px);
        }
        #menu-UI.theme-light .settings {
            background: rgba(20, 21, 24, .5);
            border-color: rgba(255, 255, 255, .12);
            box-shadow: 0 10px 26px rgba(0, 0, 0, .22);
            backdrop-filter: blur(12px);
        }
        #menu-UI.theme-light .section-heading-title {
            color: rgba(248, 250, 252, .98) !important;
            text-shadow: 0 1px 2px rgba(0, 0, 0, .72);
        }
        #menu-UI.theme-light .section-heading-description {
            color: rgba(226, 232, 240, .9) !important;
            text-shadow: 0 1px 2px rgba(0, 0, 0, .72);
        }
        #menu-UI.theme-light .source-item,
        #menu-UI.theme-light .preset-card,
        #menu-UI.theme-light .b-area {
            background: rgba(27, 28, 32, .46);
            border-color: rgba(255, 255, 255, .12);
        }
        #menu-UI.theme-light .text-input1,
        #menu-UI.theme-light .text-input2,
        #menu-UI.theme-light select,
        #menu-UI.theme-light textarea {
            background: rgba(18, 19, 22, .7);
            border-color: rgba(255, 255, 255, .16);
            color: rgba(245, 246, 248, .96);
        }
        #weather-sky {
            display: none;
            position: absolute;
            inset: 0;
            z-index: 0;
            overflow: hidden;
            pointer-events: none;
            background: linear-gradient(180deg, #4f9ee8 0%, #8ac7f2 54%, #d6ebf5 100%);
            transition: background 900ms ease;
        }
        #menu-UI.theme-weather {
            --accent: var(--panel-accent, #d9f2ff);
            background: transparent;
        }
        #menu-UI.theme-weather #weather-sky {
            display: block;
        }
        #menu-UI.theme-weather > #menu-header,
        #menu-UI.theme-weather > #menu-contents {
            position: relative;
            z-index: 2;
        }
        #menu-UI.theme-weather #menu-header {
            background: rgba(16, 25, 37, .56);
            border-bottom-color: rgba(255, 255, 255, .16);
            backdrop-filter: blur(18px) saturate(1.15);
        }
        #menu-UI.theme-weather #tab-area {
            background: rgba(8, 16, 27, .12);
            backdrop-filter: blur(2px);
        }
        #menu-UI.theme-weather .settings {
            background: rgba(18, 27, 39, .54);
            border-color: rgba(255, 255, 255, .18);
            box-shadow: 0 12px 32px rgba(0, 0, 0, .2);
            backdrop-filter: blur(18px) saturate(1.08);
        }
        #menu-UI.theme-weather .section-heading-title {
            color: rgba(248, 250, 252, .98) !important;
            text-shadow: 0 1px 3px rgba(0, 0, 0, .78);
        }
        #menu-UI.theme-weather .section-heading-description {
            color: rgba(232, 238, 245, .92) !important;
            text-shadow: 0 1px 3px rgba(0, 0, 0, .78);
        }
        #menu-UI.theme-weather[data-weather-phase="day"] .section-heading-title,
        #menu-UI.theme-weather[data-weather-phase="sunrise"] .section-heading-title {
            color: rgba(18, 35, 50, .98) !important;
            text-shadow: 0 1px 2px rgba(255, 255, 255, .58);
        }
        #menu-UI.theme-weather[data-weather-phase="day"] .section-heading-description,
        #menu-UI.theme-weather[data-weather-phase="sunrise"] .section-heading-description {
            color: rgba(25, 43, 58, .9) !important;
            text-shadow: 0 1px 2px rgba(255, 255, 255, .58);
        }
        #menu-UI.theme-weather[data-weather-condition="storm"] .section-heading-title,
        #menu-UI.theme-weather[data-weather-condition="storm"] .section-heading-description {
            color: rgba(245, 248, 252, .96) !important;
            text-shadow: 0 1px 3px rgba(0, 0, 0, .82);
        }
        #menu-UI.theme-weather .source-item,
        #menu-UI.theme-weather .preset-card,
        #menu-UI.theme-weather .b-area {
            background: rgba(15, 24, 36, .5);
            border-color: rgba(255, 255, 255, .14);
        }
        #menu-UI.theme-weather .text-input1,
        #menu-UI.theme-weather .text-input2,
        #menu-UI.theme-weather select,
        #menu-UI.theme-weather textarea {
            background: rgba(10, 18, 29, .72);
            border-color: rgba(255, 255, 255, .2);
            color: rgba(250, 252, 255, .98);
        }
        #weather-sky.weather-phase-night {
            background: linear-gradient(180deg, #050b18 0%, #102541 60%, #294560 100%);
        }
        #weather-sky.weather-phase-sunrise {
            background: linear-gradient(180deg, #4c527f 0%, #d78683 48%, #f5c99b 78%, #a9d4e8 100%);
        }
        #weather-sky.weather-phase-sunset {
            background: linear-gradient(180deg, #384d7c 0%, #b45f78 43%, #ef9a68 70%, #273f5e 100%);
        }
        #weather-sky.weather-condition-storm {
            background: linear-gradient(180deg, #182231 0%, #344554 58%, #66737b 100%);
        }
        #weather-sky.weather-condition-fog::after {
            content: "";
            position: absolute;
            inset: 0;
            background: rgba(218, 228, 232, .42);
            backdrop-filter: blur(16px);
        }
        .weather-stars {
            position: absolute;
            inset: 0;
            opacity: 0;
            background-image:
                radial-gradient(circle at 8% 18%, rgba(255,255,255,.9) 0 1px, transparent 1.8px),
                radial-gradient(circle at 22% 8%, rgba(255,255,255,.7) 0 1px, transparent 1.8px),
                radial-gradient(circle at 37% 23%, rgba(255,255,255,.85) 0 1px, transparent 1.8px),
                radial-gradient(circle at 52% 10%, rgba(255,255,255,.8) 0 1px, transparent 1.8px),
                radial-gradient(circle at 69% 21%, rgba(255,255,255,.75) 0 1px, transparent 1.8px),
                radial-gradient(circle at 84% 9%, rgba(255,255,255,.9) 0 1px, transparent 1.8px),
                radial-gradient(circle at 94% 29%, rgba(255,255,255,.75) 0 1px, transparent 1.8px);
            background-size: 310px 210px;
            transition: opacity 700ms ease;
        }
        .weather-phase-night .weather-stars {
            opacity: .85;
        }
        .weather-sun,
        .weather-moon {
            position: absolute;
            top: 10%;
            right: 10%;
            width: 96px;
            height: 96px;
            border-radius: 50%;
            opacity: 0;
            transition: opacity 700ms ease, transform 900ms ease;
        }
        .weather-sun {
            background: #fff4c2;
            box-shadow: 0 0 45px rgba(255, 230, 148, .72), 0 0 110px rgba(255, 211, 112, .45);
        }
        .weather-moon {
            background: #e8edf2;
            box-shadow: 0 0 34px rgba(211, 229, 245, .42);
        }
        .weather-phase-day .weather-sun,
        .weather-phase-sunrise .weather-sun,
        .weather-phase-sunset .weather-sun {
            opacity: .9;
        }
        .weather-phase-sunrise .weather-sun,
        .weather-phase-sunset .weather-sun {
            transform: translateY(150px);
        }
        .weather-phase-night .weather-moon {
            opacity: .86;
        }
        .weather-cloud {
            position: absolute;
            width: 310px;
            height: 82px;
            border-radius: 50px;
            background: rgba(239, 247, 251, .82);
            box-shadow: 82px -34px 0 4px rgba(239, 247, 251, .82), 168px -12px 0 12px rgba(239, 247, 251, .82);
            opacity: var(--weather-cloud-opacity, .4);
            filter: blur(.2px);
            animation: weather-cloud-drift 72s linear infinite;
        }
        .weather-phase-night .weather-cloud,
        .weather-condition-storm .weather-cloud {
            background: rgba(95, 116, 132, .76);
            box-shadow: 82px -34px 0 4px rgba(95, 116, 132, .76), 168px -12px 0 12px rgba(95, 116, 132, .76);
        }
        .weather-cloud-one {
            top: 18%;
            left: -360px;
        }
        .weather-cloud-two {
            top: 39%;
            left: -520px;
            transform: scale(.72);
            animation-duration: 94s;
            animation-delay: -31s;
        }
        .weather-cloud-three {
            top: 67%;
            left: -420px;
            transform: scale(1.15);
            animation-duration: 110s;
            animation-delay: -68s;
        }
        #weather-precipitation,
        .weather-lightning {
            position: absolute;
            inset: 0;
            overflow: hidden;
        }
        .weather-rain-drop {
            position: absolute;
            top: -90px;
            width: 2px;
            height: 74px;
            border-radius: 2px;
            background: rgba(208, 232, 246, .7);
            transform: rotate(10deg);
            animation: weather-rain-fall var(--fall-duration) linear infinite;
            animation-delay: var(--fall-delay);
        }
        .weather-snow-flake {
            position: absolute;
            top: -20px;
            width: var(--flake-size);
            height: var(--flake-size);
            border-radius: 50%;
            background: rgba(249, 253, 255, .9);
            box-shadow: 0 0 6px rgba(255, 255, 255, .45);
            animation: weather-snow-fall var(--fall-duration) linear infinite;
            animation-delay: var(--fall-delay);
        }
        .weather-condition-storm .weather-lightning {
            background: rgba(230, 241, 255, 0);
            animation: weather-lightning-flash 7s steps(1, end) infinite;
        }
        @keyframes weather-cloud-drift {
            from { translate: -20vw 0; }
            to { translate: 150vw 0; }
        }
        @keyframes weather-rain-fall {
            from { translate: 0 -100px; }
            to { translate: -80px 115vh; }
        }
        @keyframes weather-snow-fall {
            0% { translate: 0 -30px; rotate: 0deg; }
            50% { translate: 35px 55vh; }
            100% { translate: -18px 110vh; rotate: 260deg; }
        }
        @keyframes weather-lightning-flash {
            0%, 87%, 91%, 100% { background: rgba(230, 241, 255, 0); }
            88% { background: rgba(230, 241, 255, .52); }
            89% { background: rgba(230, 241, 255, .08); }
            90% { background: rgba(230, 241, 255, .34); }
        }
        @media (prefers-reduced-motion: reduce) {
            .weather-cloud,
            .weather-rain-drop,
            .weather-snow-flake,
            .weather-lightning {
                animation: none !important;
            }
        }
        #menu-UI.theme-retro {
            --accent: var(--panel-accent, #34d399);
            background: #050806;
        }
        #menu-UI.theme-retro *,
        #menu-UI.theme-retro .preset-card-title {
            font-family: Consolas, "Courier New", monospace;
        }
        #menu-UI.theme-retro #menu-header,
        #menu-UI.theme-retro .settings {
            background: #0b120e;
            border-color: rgba(52, 211, 153, .25);
            box-shadow: inset 0 0 0 1px rgba(52, 211, 153, .08);
        }
        #menu-UI.theme-retro .settings {
            background: rgba(11, 18, 14, .88);
        }
        #menu-UI.theme-retro #tab-area {
            background: repeating-linear-gradient(0deg, rgba(52, 211, 153, .025), rgba(52, 211, 153, .025) 1px, transparent 1px, transparent 4px), #050806;
        }
        #menu-UI.theme-retro #now-playing-sidebar * {
            font-family: Roboto;
        }
        #menu-UI.font-moddish *,
        #menu-UI.font-moddish.theme-retro * {
            font-family: "Moddish Panel", Roboto, sans-serif !important;
        }
        @media (max-width: 1200px) {
            #now-playing-sidebar {
                flex-basis: 260px;
            }
            #classic-community-view {
                flex-basis: 260px;
                width: 260px;
            }
            #tab-area {
                padding: 22px;
            }
        }
        @media (max-width: 900px) {
            #now-playing-sidebar {
                flex-basis: 230px;
            }
            #classic-community-view {
                flex-basis: 230px;
                width: 230px;
            }
            #tab-area {
                padding: 18px;
            }
        }
        @media (max-width: 700px) {
            .profile-settings {
                grid-column: span 1;
            }
            .advanced-status-settings {
                grid-row: span 1;
            }
            #menu-contents {
                flex-direction: column;
                overflow-y: auto;
                overscroll-behavior: contain;
            }
            #now-playing-sidebar {
                flex: 0 0 auto;
                width: 100%;
                max-height: 75vh;
                max-height: 75dvh;
                border-right: none;
                border-bottom: 1px solid rgba(0, 0, 0, 0.35);
            }
            #tab-area {
                flex: 1 1 auto;
                overflow: visible;
            }
            #classic-community-view {
                flex: 0 0 auto;
                width: 100%;
                max-height: 52vh;
                max-height: 52dvh;
                border-top: 1px solid rgba(255, 255, 255, .08);
                border-left: 0;
            }
            #np-content {
                padding: 14px 16px;
            }
            #np-cover {
                width: 84px;
                height: 84px;
                flex-shrink: 0;
                margin: 0;
            }
            #np-title {
                margin-top: 0;
                font-size: 15px;
            }
            #np-artist {
                font-size: 12px;
            }
            #np-lyrics {
                margin-top: 12px;
                min-height: 140px;
            }
        }
        .channel-bot-actions {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
        }
        .channel-bot-guide details {
            border-top: 1px solid rgba(255, 255, 255, .09);
            padding: 12px 0;
        }
        .channel-bot-guide details:first-of-type {
            border-top: 0;
        }
        .channel-bot-guide summary {
            cursor: pointer;
            color: rgba(245, 245, 245, .94);
            font-weight: 650;
        }
        .channel-bot-guide p {
            max-width: 900px;
            margin: 9px 0 12px;
            color: rgba(205, 208, 214, .88);
            line-height: 1.55;
        }
        #channel-bot-tab .text-input1 {
            max-width: min(460px, 100%);
        }
    </style>
</div>
`).appendTo(document.body);

function initializeClassicCommunitySidebar() {
    if (document.body.classList.contains("settings-v2-page") || document.body.classList.contains("settings-v3-page")) return;

    $("#classic-community-view").insertAfter("#tab-area");
    window.DihlyricsCommunityWidget?.mount(document.getElementById("classic-community-body"));
}

const SETTINGS_EXPERIENCE_KEY = "dihlyrics.settingsExperience";

if (location.pathname === "/" || location.pathname.endsWith("/index.html")) {
    const savedExperience = localStorage.getItem(SETTINGS_EXPERIENCE_KEY);

    if (savedExperience === "v2") location.replace("/settings-v2.html");
    if (savedExperience === "v3") location.replace("/settings-v3.html");
}
initializeClassicCommunitySidebar();
// HTML and CSS

let menu                    = $("#menu-UI"),
    userTokenInput          = $("#user-token"),
    checkTokenButton        = $("#check-token"),
    spotifyAuthMethod       = $("#spotify-auth-method"),
    spotifyAuthMethodHelp   = $("#spotify-auth-method-help"),
    spotifyAppFields        = $("#spotify-app-fields"),
    spotifyCookieFields     = $("#spotify-cookie-fields"),
    spotifyCookieInput      = $("#spotify-cookie"),
    checkSpotifyCookie      = $("#check-spotify-cookie"),
    spotifyCookieStatus     = $("#spotify-cookie-status"),
    clientIDInput           = $("#client-id"),
    clientSecretInput       = $("#client-secret"),
    customRedirectUriInput  = $("#custom-redirect-uri"),
    useExternalAuthServer   = $("#use-external-auth-server"),
    authorizeButton         = $("#authorize-spotify"),
    enableTimestampCheckbox = $("#enable-timestamp"),
    enableLabelCheckbox     = $("#enable-label"),
    fontStyleSelect         = $("#font-style"),
    fontStyleHelp           = $("#font-style-help"),
    statusPreview           = $("#status-preview"),
    fontCycleEnabled        = $("#font-cycle-enabled"),
    fontCycleHelp           = $("#font-cycle-help"),
    fontCycleControls       = $("#font-cycle-controls"),
    fontCycleMode           = $("#font-cycle-mode"),
    fontCycleEveryLinesRow  = $("#font-cycle-every-lines-row"),
    fontCycleEveryLines     = $("#font-cycle-every-lines"),
    fontCycleRandomize      = $("#font-cycle-randomize"),
    fontCycleList           = $("#font-cycle-list"),
    fontCycleResetOrder     = $("#font-cycle-reset-order"),
    fontCycleStatus         = $("#font-cycle-status"),
    noLyricsMode            = $("#no-lyrics-mode"),
    noLyricsCustomStatus    = $("#no-lyrics-custom-status"),
    noLyricsPreview         = $("#no-lyrics-preview"),
    advancedSWT             = $("#advanced-swt"),
    enableAdvancedSWT       = $("#enable-advanced-swt"),
    customEmojiHelp         = $("#custom-emoji-help"),
    customEmoji             = $("#custom-emoji"),
    customEmojiPicker       = $("#custom-emoji-picker"),
    enableEmojiRotation     = $("#enable-emoji-rotation"),
    emojiRotationHelp       = $("#emoji-rotation-help"),
    emojiRotationSWT        = $("#emoji-rotation-swt"),
    emojiRotationMode       = $("#emoji-rotation-mode"),
    emojiRotationGuildRow   = $("#emoji-rotation-guild-row"),
    emojiRotationGuild      = $("#emoji-rotation-guild"),
    emojiRotationNitroFilter = $("#emoji-rotation-nitro-filter"),
    emojiRotationOrder      = $("#emoji-rotation-order"),
    refreshEmojiListButton  = $("#refresh-emoji-list"),
    emojiRefreshStatus      = $("#emoji-refresh-status"),
    emojiPoolCount          = $("#emoji-pool-count"),
    emojiPickerGrid         = $("#emoji-picker-grid"),
    customStatusHelp        = $("#custom-status-help"),
    customStatus            = $("#custom-status"),
    noLyricsHelp            = $("#no-lyrics-help"),
    sendTimeOffset          = $("#send-time-offset"),
    sendTimeOffsetHelp      = $("#send-time-offset-help"),
    playbackPollInterval    = $("#playback-poll-interval"),
    playbackPollIntervalHelp = $("#playback-poll-interval-help"),
    enableAutooffset        = $("#enable-autooffset"),
    autooffset              = $("#autooffset"),
    autooffsetHelp          = $("#autooffset-help"),
    enableRateLimitMode     = $("#enable-rate-limit-mode"),
    enableAutoBackoff       = $("#enable-auto-backoff"),
    backoffDuration         = $("#backoff-duration"),
    backoffDurationHelp     = $("#backoff-duration-help"),
    minSendInterval         = $("#min-send-interval"),
    enableLineMerge         = $("#enable-line-merge"),
    mergeLineCount          = $("#merge-line-count"),
    enableSmartMerge        = $("#enable-smart-merge"),
    smartMergeHelp          = $("#smart-merge-help"),
    smartMergeSWT           = $("#smart-merge-swt"),
    smartMergeMaxWords      = $("#smart-merge-max-words"),
    smartMergeSoloThreshold = $("#smart-merge-solo-threshold"),
    playbackSourceSelect    = $("#playback-source"),
    playbackSourceHelp      = $("#playback-source-help"),
    playbackSourceStatus    = $("#playback-source-status"),
    weatherSky              = $("#weather-sky"),
    weatherPrecipitation    = $("#weather-precipitation"),
    weatherLocation         = $("#weather-location"),
    weatherLocationSuggestions = $("#weather-location-suggestions"),
    weatherLocationUpdate   = $("#weather-location-update"),
    weatherLocationHelp     = $("#weather-location-help"),
    weatherLocationStatus   = $("#weather-location-status"),
    weatherTemperatureUnit  = $("#weather-temperature-unit"),
    youtubeModeEnabled      = $("#youtube-mode-enabled"),
    youtubeModeStatus       = $("#youtube-mode-status"),
    youtubeAutoDetection    = $("#youtube-auto-detection"),
    youtubeAutoDetectionHelp = $("#youtube-auto-detection-help"),
    youtubeAutoDetectionStatus = $("#youtube-auto-detection-status"),
    youtubeTranscriptApiKey = $("#youtube-transcript-api-key"),
    youtubeTranscriptLanguage = $("#youtube-transcript-language"),
    youtubeEnableShortsTranscripts = $("#youtube-enable-shorts-transcripts"),
    youtubeSendTimeOffset   = $("#youtube-send-time-offset"),
    youtubeEnableVideoOffsets = $("#youtube-enable-video-offsets"),
    youtubeVideoOffsetCurrent = $("#youtube-video-offset-current"),
    youtubeVideoOffsetValue = $("#youtube-video-offset-value"),
    youtubeSaveVideoOffset  = $("#youtube-save-video-offset"),
    youtubeVideoOffsetsList = $("#youtube-video-offsets-list"),
    youtubePrivacyEnabled   = $("#youtube-privacy-enabled"),
    youtubePrivacyMode      = $("#youtube-privacy-mode"),
    youtubePrivacyStatusText = $("#youtube-privacy-status-text"),
    youtubePrivacyEmoji     = $("#youtube-privacy-emoji"),
    youtubePrivacyBlockedChannels = $("#youtube-privacy-blocked-channels"),
    youtubePrivacyBlockedWords = $("#youtube-privacy-blocked-words"),
    youtubePrivacyPreview   = $("#youtube-privacy-preview"),
    youtubeVideoRulesEnabled = $("#youtube-video-rules-enabled"),
    youtubeVideoRuleCurrent = $("#youtube-video-rule-current"),
    youtubeVideoRuleAction  = $("#youtube-video-rule-action"),
    youtubeVideoRuleEmoji   = $("#youtube-video-rule-emoji"),
    youtubeVideoRuleTemplate = $("#youtube-video-rule-template"),
    youtubeVideoRuleNote    = $("#youtube-video-rule-note"),
    youtubeSaveVideoRule    = $("#youtube-save-video-rule"),
    youtubeVideoRulesList   = $("#youtube-video-rules-list"),
    pauseStatusEnabled      = $("#pause-status-enabled"),
    pauseStatusHelp         = $("#pause-status-help"),
    pauseStatusStatus       = $("#pause-status-status"),
    statusOutputMode        = $("#status-output-mode"),
    youtubeVideoOutputMode  = $("#youtube-video-output-mode"),
    statusOutputHelp        = $("#status-output-help"),
    suppressRepeatingLines  = $("#suppress-repeating-lines"),
    suppressRepeatingLinesHelp = $("#suppress-repeating-lines-help"),
    richPresenceSettings    = $("#rich-presence-settings"),
    richPresenceApplicationId = $("#rich-presence-application-id"),
    richPresenceStatus      = $("#rich-presence-status"),
    richPresenceAlbumArt    = $("#rich-presence-album-art"),
    richPresenceDisplayMode = $("#rich-presence-display-mode"),
    richPresenceDisplayModeHelp = $("#rich-presence-display-mode-help"),
    richPresenceMerge       = $("#rich-presence-merge"),
    richPresenceMergeHelp   = $("#rich-presence-merge-help"),
    richPresenceMergeSettings = $("#rich-presence-merge-settings"),
    richPresenceMergeLineCount = $("#rich-presence-merge-line-count"),
    alternateOutputSettings = $("#alternate-output-settings"),
    alternateStartsWith     = $("#alternate-starts-with"),
    statusOutputSongCount   = $("#status-output-song-count"),
    richPresenceSongCount   = $("#rich-presence-song-count"),
    alternateOutputStatus   = $("#alternate-output-status"),
    gatewayEnabled          = $("#gateway-enabled"),
    gatewayPresenceStatus   = $("#gateway-presence-status"),
    gatewayMinInterval      = $("#gateway-min-interval"),
    gatewayHelp             = $("#gateway-help"),
    gatewayStatus           = $("#gateway-status"),
    statusFlashEnabled      = $("#status-flash-enabled"),
    statusFlashHelp         = $("#status-flash-help"),
    statusFlashInterval     = $("#status-flash-interval"),
    statusFlashRestore      = $("#status-flash-restore"),
    terminalAlbumArtWidth   = $("#terminal-album-art-width"),
    terminalHelp            = $("#terminal-help"),
    terminalSectionsList    = $("#terminal-sections-list"),
    resetTerminalSections   = $("#reset-terminal-sections"),
    terminalRefreshMs       = $("#terminal-refresh-ms"),
    terminalBackgroundColor = $("#terminal-background-color"),
    terminalTextColor       = $("#terminal-text-color"),
    terminalAccentColor     = $("#terminal-accent-color"),
    terminalPresetsList     = $("#terminal-presets-list"),
    terminalPresetsHelp     = $("#terminal-presets-help"),
    panelThemesList         = $("#panel-themes-list"),
    panelThemesHelp         = $("#panel-themes-help"),
    panelFont               = $("#panel-font"),
    panelAlbumAdaptive      = $("#panel-album-adaptive"),
    albumAdaptiveHelp       = $("#album-adaptive-help"),
    panelAlbumAdaptiveStrength = $("#panel-album-adaptive-strength"),
    panelThemeStatus        = $("#panel-theme-status"),
    panelTransparencyHelp   = $("#panel-transparency-help"),
    panelSettingsTransparency = $("#panel-settings-transparency"),
    panelSettingsTransparencyValue = $("#panel-settings-transparency-value"),
    panelChromeTransparency = $("#panel-chrome-transparency"),
    panelChromeTransparencyValue = $("#panel-chrome-transparency-value"),
    enableStatusEmojis      = $("#enable-status-emojis"),
    statusEmojisHelp        = $("#status-emojis-help"),
    statusEmojiPlaying      = $("#status-emoji-playing"),
    statusEmojiPaused       = $("#status-emoji-paused"),
    statusEmojiNoLyrics     = $("#status-emoji-no-lyrics"),
    statusEmojiFallback     = $("#status-emoji-fallback"),
    profileColorEnabled     = $("#profile-color-enabled"),
    profileColorHelp        = $("#profile-color-help"),
    profileColorSongCount   = $("#profile-color-song-count"),
    profileColorListenSeconds = $("#profile-color-listen-seconds"),
    profileColorHueShift    = $("#profile-color-hue-shift"),
    profileColorPrimary     = $("#profile-color-primary"),
    profileColorAccent      = $("#profile-color-accent"),
    profileColorProgress    = $("#profile-color-progress"),
    profileColorApplyNow    = $("#profile-color-apply-now"),
    profileColorApplyStatus = $("#profile-color-apply-status"),
    privacyEnabled          = $("#privacy-enabled"),
    smartPrivacyHelp        = $("#smart-privacy-help"),
    privacyMode             = $("#privacy-mode"),
    privacyStatusText       = $("#privacy-status-text"),
    privacyEmoji            = $("#privacy-emoji"),
    privacyHideExplicit     = $("#privacy-hide-explicit"),
    privacyHidePodcasts     = $("#privacy-hide-podcasts"),
    privacyBlockedArtists   = $("#privacy-blocked-artists"),
    privacyBlockedWords     = $("#privacy-blocked-words"),
    privacyCurrentPreview   = $("#privacy-current-preview"),
    songRulesEnabled        = $("#song-rules-enabled"),
    songRulesHelp           = $("#song-rules-help"),
    songRuleCurrent         = $("#song-rule-current"),
    songRuleAction          = $("#song-rule-action"),
    songRuleEmoji           = $("#song-rule-emoji"),
    songRuleTemplate        = $("#song-rule-template"),
    songRuleNote            = $("#song-rule-note"),
    saveCurrentSongRule     = $("#save-current-song-rule"),
    songRulesList           = $("#song-rules-list"),
    enableSongOffsets       = $("#enable-song-offsets"),
    songOffsetsHelp         = $("#song-offsets-help"),
    songOffsetCurrent       = $("#song-offset-current"),
    songOffsetValue         = $("#song-offset-value"),
    saveCurrentSongOffset   = $("#save-current-song-offset"),
    songOffsetsList         = $("#song-offsets-list"),
    profileName             = $("#profile-name"),
    saveProfile             = $("#save-profile"),
    profilesHelp            = $("#profiles-help"),
    activeProfile           = $("#active-profile"),
    profilesList            = $("#profiles-list"),
    communityProfilesEnabled = $("#community-profiles-enabled"),
    communityProfilesHelp   = $("#community-profiles-help"),
    communityProfilesShowAvatar = $("#community-profiles-show-avatar"),
    communityProfilesShowEffects = $("#community-profiles-show-effects"),
    communityProfilesShowStatus = $("#community-profiles-show-status"),
    communityProfilesMatchOutput = $("#community-profiles-match-output"),
    communityProfilesShowSong = $("#community-profiles-show-song"),
    communityProfileOptions = $(".community-profile-options"),
    communityProfilesStatus = $("#community-profiles-status"),
    playTutorial            = $("#play-tutorial"),
    restartLyricStatus      = $("#restart-lyric-status"),
    restartLyricStatusHelp  = $("#restart-lyric-status-help"),
    restartLyricStatusStatus = $("#restart-lyric-status-status"),
    settingsExperience      = $("#settings-experience"),
    headerSettingsExperience = $("#header-settings-experience"),
    githubExportSettings    = $("#github-export-settings"),
    exportGithubZip         = $("#export-github-zip"),
    exportGithubZipHelp     = $("#export-github-zip-help"),
    exportGithubZipStatus   = $("#export-github-zip-status"),
    enableAutoupdate        = $("#enable-autoupdate"),
    openPanelOnLaunch       = $("#open-panel-on-launch"),
    openPanelOnLaunchHelp   = $("#open-panel-on-launch-help"),
    sourcesHelp             = $("#sources-help"),
    sourcesList             = $("#sources-list"),
    lyricsJsonHelp          = $("#lyrics-json-help"),
    lyricsJsonInputFormat   = $("#lyrics-json-input-format"),
    lyricsJsonOutputType    = $("#lyrics-json-output-type"),
    lyricsJsonTitleLabel    = $("#lyrics-json-title-label"),
    lyricsJsonArtistLabel   = $("#lyrics-json-artist-label"),
    lyricsJsonTitle         = $("#lyrics-json-title"),
    lyricsJsonArtist        = $("#lyrics-json-artist"),
    lyricsJsonSource        = $("#lyrics-json-source"),
    lyricsJsonVideoIdField  = $("#lyrics-json-video-id-field"),
    lyricsJsonVideoId       = $("#lyrics-json-video-id"),
    lyricsJsonInput         = $("#lyrics-json-input"),
    lyricsJsonFile          = $("#lyrics-json-file"),
    lyricsJsonConvert       = $("#lyrics-json-convert"),
    lyricsJsonDownload      = $("#lyrics-json-download"),
    lyricsJsonSave          = $("#lyrics-json-save"),
    lyricsJsonStatus        = $("#lyrics-json-status"),
    lyricsJsonPreview       = $("#lyrics-json-preview"),
    cacheReloadEnabled      = $("#cache-reload-enabled"),
    cacheReloadHelp         = $("#cache-reload-help"),
    cacheReloadListens      = $("#cache-reload-listens"),
    cacheReloadExemptions   = $("#cache-reload-exemptions"),
    cacheReloadStatus       = $("#cache-reload-status"),
    researchCurrentSong     = $("#research-current-song"),
    researchCurrentSongHelp = $("#research-current-song-help"),
    researchCurrentSongStatus = $("#research-current-song-status"),
    researchCurrentSongResults = $("#research-current-song-results"),
    undoCacheOverwrite      = $("#undo-cache-overwrite"),
    undoCacheOverwriteHelp  = $("#undo-cache-overwrite-help"),
    undoCacheOverwriteStatus = $("#undo-cache-overwrite-status"),
    musixmatchTokenStatus   = $("#musixmatch-token-status"),
    regenerateMusixmatchToken = $("#regenerate-musixmatch-token");
// Elements

$("#export-cache-library").on("click", async function () {
    const button = $(this);
    const status = $("#export-cache-library-status");
    button.prop("disabled", true);
    status.text("Exporting...");
    try {
        const response = await fetch("/api/cache/export", { cache: "no-store" });
        const library = await response.json();
        if (!response.ok) throw new Error(library.error || "Cache export failed.");
        const url = URL.createObjectURL(new Blob([JSON.stringify(library, null, 2)], { type: "application/json" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = "dihlyrics-cache-library.json";
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        const skipped = library.skippedFiles?.length || 0;
        const count = Object.keys(library.songs).length;
        status.text(`Exported ${count} ${count === 1 ? "cache" : "caches"}.${skipped ? ` ${skipped} unreadable files listed in the export.` : ""}`);
    } catch (error) {
        status.text(error.message || "Cache export failed.");
    } finally {
        button.prop("disabled", false);
    }
});

let lyricsResearchSongKey = "";
$("#export-mega-cache").on("click", () => { window.location.href = "/api/cache/mega-export"; });
$("#import-mega-cache").on("click", () => document.getElementById("mega-cache-file").click());
$("#mega-cache-file").on("change", async function () {
    const file = this.files[0]; if (!file) return;
    if (!confirm("Replace your downloaded Mega Cache archive? Your normal editable song caches will not be changed.")) { this.value = ""; return; }
    try {
        const response = await fetch("/api/cache/mega-import",{method:"POST",headers:{"Content-Type":"application/octet-stream"},body:file});
        const result = await response.json(); if (!response.ok) throw new Error(result.error);
        $("#export-cache-library-status").text(`Imported ${result.songs} archived caches.`);
    } catch(error) { $("#export-cache-library-status").text(error.message); }
    finally { this.value = ""; }
});
$("#publish-mega-cache").on("click", async function () {
    if (!confirm("Publish every local cache publicly? Song names, artists and full lyrics will be downloadable by anyone. No account, settings or listening history is included. Downloaded copies cannot be recalled.")) return;
    const button = $(this); button.prop("disabled",true);
    try {
        const response = await fetch("/api/community-chat/publish-cache",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({consent:true})});
        const result = await response.json(); if (!response.ok) throw new Error(result.error || "Publication failed.");
        $("#export-cache-library-status").text(`Published ${result.added} caches.${result.skipped ? ` Skipped ${result.skipped} empty caches.` : ""}`);
    } catch(error) { $("#export-cache-library-status").text(error.message); }
    finally { button.prop("disabled",false); }
});

function maskSensitiveFields() {
    $(".sensitive-toggle").each(function () {
        const button = $(this);
        const input = document.getElementById(String(button.data("target") || ""));
        const label = String(button.data("label") || "value");

        if (input) input.type = "password";
        button.text(`View ${label}`).attr("aria-pressed", "false");
    });
}

$(document).on("click", ".sensitive-toggle", function () {
    const button = $(this);
    const input = document.getElementById(String(button.data("target") || ""));
    const label = String(button.data("label") || "value");

    if (!input) return;

    const reveal = input.type === "password";
    input.type = reveal ? "text" : "password";
    button.text(`${reveal ? "Hide" : "View"} ${label}`).attr("aria-pressed", String(reveal));
});

window.addEventListener("blur", maskSensitiveFields);
document.addEventListener("visibilitychange", () => {
    if (document.hidden) maskSensitiveFields();
});

const SOURCE_LABELS = {
    MegaCache: "Mega Cache",
    LrcLib:     "LrcLib",
    Spotify:    "Spotify (built-in)",
    QQMusic:    "QQ Music",
    NetEase:    "NetEase",
    Musixmatch: "Musixmatch",
    Genius:     "Genius",
    Kugou:      "Kugou",
    LyricsifyBrowser: "Lyricsify (browser beta)"
};
const SOURCE_ENABLE_KEYS = {
    MegaCache: "enableMegaCache",
    LrcLib:     "enableLrcLib",
    Spotify:    "enableSpotify",
    QQMusic:    "enableQQMusic",
    NetEase:    "enableNetEase",
    Musixmatch: "enableMusixmatch",
    Genius:     "enableGenius",
    Kugou:      "enableKugou",
    LyricsifyBrowser: "enableLyricsifyBrowser"
};
const TERMINAL_SECTION_LABELS = {
    albumArt: "Album cover",
    song: "Song",
    lyrics: "Lyrics",
    sources: "Sources",
    webSocket: "WebSocket",
    rateLimit: "Rate limit",
    debug: "Debug"
};
const TERMINAL_SECTION_ENABLE_KEYS = {
    albumArt: "showAlbumArt",
    song: "showSong",
    lyrics: "showLyrics",
    sources: "showSources",
    webSocket: "showWebSocket",
    rateLimit: "showRateLimit",
    debug: "showDebug"
};
const DEFAULT_TERMINAL_SECTION_ORDER = ["albumArt", "song", "lyrics", "sources", "webSocket", "rateLimit", "debug"];
const TERMINAL_PRESETS = {
    dashboard: {
        name: "Dashboard",
        description: "Album art, song details, lyrics, sources, WebSocket state, and rate-limit info.",
        terminal: {
            preset: "dashboard",
            showAlbumArt: true,
            albumArtWidth: 28,
            showSong: true,
            showLyrics: true,
            showSources: true,
            showWebSocket: true,
            showRateLimit: true,
            showDebug: false,
            sectionOrder: ["albumArt", "song", "lyrics", "sources", "webSocket", "rateLimit", "debug"],
            backgroundColor: "#121314",
            textColor: "#e8ebf0",
            accentColor: "#50c882"
        }
    },
    compact: {
        name: "Compact",
        description: "Small, low-noise view focused on the current song and lyric line.",
        terminal: {
            preset: "compact",
            showAlbumArt: false,
            albumArtWidth: 18,
            showSong: true,
            showLyrics: true,
            showSources: false,
            showWebSocket: false,
            showRateLimit: false,
            showDebug: false,
            sectionOrder: ["song", "lyrics", "albumArt", "sources", "webSocket", "rateLimit", "debug"],
            backgroundColor: "#0f1115",
            textColor: "#f0f3f7",
            accentColor: "#61a8ff"
        }
    },
    karaoke: {
        name: "Karaoke",
        description: "Big album cover energy with lyrics near the top and less operational detail.",
        terminal: {
            preset: "karaoke",
            showAlbumArt: true,
            albumArtWidth: 36,
            showSong: true,
            showLyrics: true,
            showSources: false,
            showWebSocket: false,
            showRateLimit: false,
            showDebug: false,
            sectionOrder: ["albumArt", "lyrics", "song", "sources", "webSocket", "rateLimit", "debug"],
            backgroundColor: "#090909",
            textColor: "#f7f2ec",
            accentColor: "#f48fb1"
        }
    },
    ops: {
        name: "Ops",
        description: "Practical view for tuning sends, gateway behavior, and source routing.",
        terminal: {
            preset: "ops",
            showAlbumArt: false,
            albumArtWidth: 16,
            showSong: true,
            showLyrics: true,
            showSources: true,
            showWebSocket: true,
            showRateLimit: true,
            showDebug: true,
            sectionOrder: ["song", "lyrics", "webSocket", "rateLimit", "sources", "debug", "albumArt"],
            backgroundColor: "#151617",
            textColor: "#d7dde5",
            accentColor: "#f2b84b"
        }
    }
};
const PANEL_THEMES = {
    standard: {
        name: "Standard",
        description: "The original dihlyrics panel look.",
        accent: "#589be9"
    },
    discord: {
        name: "Discord Server",
        description: "A Discord-inspired settings layout where tabs feel like channels.",
        accent: "#5865f2"
    },
    midnight: {
        name: "Midnight",
        description: "A cooler, deeper dashboard look with a soft blue accent.",
        accent: "#7dd3fc"
    },
    light: {
        name: "Dynamic Album",
        description: "Extends the current album artwork across the full settings panel.",
        accent: "#8bc5ff"
    },
    weather: {
        name: "Dynamic Weather",
        description: "Mirrors the sky and current weather at your saved location.",
        accent: "#d9f2ff"
    },
    retro: {
        name: "Retro Terminal",
        description: "Monospace, green-accented, and a little old-school.",
        accent: "#34d399"
    }
};
const PANEL_LAYOUTS = {
    modular: {
        name: "Modular",
        description: "Full-width rectangular cards stacked from top to bottom."
    }
};
const PROFILE_KEYS = ["credentials", "view", "timings", "sources", "playback", "youtube", "gateway", "statusFlash", "statusEmojis", "profileColor", "statusOutput", "pauseStatus", "noLyricsBehavior", "terminal", "songOffsets", "privacy", "songRules", "panelTheme"];
// Sources

let settings = {
    credentials: {
        token: "",
        cookies: "",
        clientID: "",
        clientSecret: "",
        useExternalAuthServer: false,
        uuid: "",
        customRedirectUri: "",
        musixmatchToken: "",
        spotifyAuthMethod: "app",
        spotifyCookie: ""
    },
    view: {
        timestamp: true,
        label: true,
        advanced: {
            enabled: false,
            customEmoji: "🎶",
            customStatus: "[{timestamp}] Song lyrics - {lyrics}",
            fontStyle: "none",
            fontCycle: {
                enabled: false,
                mode: "song",
                everyLines: 3,
                randomize: false,
                order: [],
                enabledStyles: ["none", "bold", "italic", "script", "monospace"]
            },
            emojiRotation: {
                enabled: false,
                mode: "custom",
                customEmojis: [],
                guildId: "",
                nitroFilter: "both",
                order: "sequential"
            }
        }
    },
    timings: {
        sendTimeOffset: 500,
        playbackPollInterval: 1000,
        enableAutooffset: true,
        autooffset: 3,
        rateLimit: {
            enabled: true,
            autoBackoff: true,
            backoffDurationMs: 30000,
            minSendInterval: 2500,
            mergeLines: false,
            mergeLineCount: 2,
            smartMerge: {
                enabled: false,
                maxCombinedWords: 20,
                soloWordThreshold: 10
            }
        }
    },
    update: {
        enableAutoupdate: true,
        userConfigured: false
    },
    runtime: {
        automaticUpdatesBlocked: false
    },
    youtube: {
        autoDetection: false,
        transcriptApiKey: "",
        transcriptLanguage: "en",
        sendTimeOffset: 0,
        enableShortsTranscripts: true
    },
    channelBot: {
        enabled: false,
        showOnline: true,
        showListeningActivity: true,
        changeAvatar: true,
        useFonts: true,
        botToken: "",
        channelId: "",
        targetUserId: "",
        lyricOffsetMs: 0,
        spotifyClientId: "",
        spotifyClientSecret: "",
        spotifyRefreshToken: "",
        hostedEnabled: false,
        hostedId: "",
        hostedManagementToken: ""
    },
    sources: {
        enableMegaCache: true,
        enableSpotify: true,
        enableLrcLib: true,
        enableQQMusic: true,
        enableNetEase: true,
        enableGenius: false,
        enableKugou: false,
        enableMusixmatch: false,
        order: ["MegaCache", "LrcLib", "Spotify", "QQMusic", "NetEase", "Musixmatch", "Genius", "Kugou"],
        cacheReload: {
            enabled: false,
            listensBeforeReload: 5,
            exemptions: "",
            listenCounts: {}
        }
    },
    playback: {
        source: "spotify"
    },
    gateway: {
        enabled: false,
        presenceStatus: "online",
        minIntervalMs: 5000
    },
    statusFlash: {
        enabled: false,
        states: ["online", "idle", "dnd"],
        intervalMs: 2000,
        restoreStatus: ""
    },
    statusEmojis: {
        enabled: false,
        playing: "\uD83C\uDFB6",
        paused: "\u23F8",
        noLyrics: "\uD83D\uDD0D",
        fallback: "\uD83C\uDFB6"
    },
    profileColor: {
        enabled: false,
        songsPerShift: 50,
        qualifyingListenSeconds: 50,
        accentHueShift: 30,
        qualifyingSongs: 0,
        lastPrimaryColor: null,
        lastAccentColor: null,
        lastAppliedAt: null
    },
    statusOutput: {
        mode: "status",
        youtubeVideoMode: "follow",
        suppressRepeatingLines: true,
        richPresenceApplicationId: "",
        richPresenceDisplayMode: "pair",
        richPresenceMerge: false,
        richPresenceMergeLineCount: 2,
        richPresenceAlbumArt: true,
        statusSongCount: 5,
        richPresenceSongCount: 3,
        alternateStartsWith: "status"
    },
    pauseStatus: {
        enabled: false
    },
    noLyricsBehavior: {
        mode: "none",
        customStatus: "Listening to {song_name} - {song_author}",
        clearWhenSongChanges: false
    },
    terminal: {
        preset: "dashboard",
        refreshMs: 1000,
        showAlbumArt: true,
        albumArtWidth: 28,
        showSong: true,
        showLyrics: true,
        showSources: true,
        showWebSocket: true,
        showRateLimit: true,
        showDebug: false,
        sectionOrder: ["albumArt", "song", "lyrics", "sources", "webSocket", "rateLimit", "debug"],
        backgroundColor: "#121314",
        textColor: "#e8ebf0",
        accentColor: "#50c882"
    },
    songOffsets: {
        enabled: false,
        entries: []
    },
    privacy: {
        enabled: false,
        privateStatusText: "Listening privately",
        privateEmoji: "\uD83D\uDD12",
        hideExplicit: false,
        hidePodcasts: true,
        blockedArtists: "",
        blockedWords: "",
        mode: "private"
    },
    songRules: {
        enabled: false,
        entries: []
    },
    panelTheme: {
        theme: "standard",
        layout: "modular",
        font: "default",
        albumAdaptive: false,
        albumAdaptiveStrength: 70,
        settingsTransparency: 35,
        chromeTransparency: 25,
        weather: {
            location: "",
            displayName: "",
            latitude: null,
            longitude: null,
            timezone: "",
            temperatureUnit: "celsius"
        }
    },
    profiles: {
        active: "",
        items: []
    },
    onboarding: {
        tutorialComplete: false
    },
    app: {
        openPanelOnLaunch: true
    },
    communityProfiles: {
        enabled: true,
        showAvatar: true,
        showStatus: true,
        showCurrentSong: true,
        showProfileEffects: true,
        mirrorOutputSettings: true
    }
}
// Settings

let settingsLoaded = false;
// Misc, in-session variables

const TAB_ORDER_KEY = "dihlyrics.tabOrder";

function tabIdFromButton(button) {
    return button.id.replace(/-button$/, "");
}

function applySavedTabOrder() {
    let saved = [];

    try {
        saved = JSON.parse(localStorage.getItem(TAB_ORDER_KEY) || "[]");
    } catch {
        saved = [];
    }

    if (!Array.isArray(saved) || !saved.length) return;

    const tabs = $("#menu-tabs");
    const buttonsById = {};
    const defaultOrder = [];

    $(".tab-button").each((_, button) => {
        buttonsById[button.id] = button;
        defaultOrder.push(button.id);
    });

    const migratedOrder = saved.filter((id) => buttonsById[id]);

    defaultOrder.forEach((id, defaultIndex) => {
        if (migratedOrder.includes(id)) return;

        const predecessor = defaultOrder.slice(0, defaultIndex).reverse().find((candidate) => migratedOrder.includes(candidate));
        const successor = defaultOrder.slice(defaultIndex + 1).find((candidate) => migratedOrder.includes(candidate));

        if (predecessor) {
            migratedOrder.splice(migratedOrder.indexOf(predecessor) + 1, 0, id);
        } else if (successor) {
            migratedOrder.splice(migratedOrder.indexOf(successor), 0, id);
        } else {
            migratedOrder.push(id);
        }
    });

    migratedOrder.forEach((id) => {
        if (buttonsById[id]) tabs.append(buttonsById[id]);
    });
}

function saveTabOrder() {
    const order = $(".tab-button").map((_, button) => button.id).get();
    localStorage.setItem(TAB_ORDER_KEY, JSON.stringify(order));
}

function activateTab(tabId) {
    $(".tab-button").each((_, button) => {
        $(button).toggleClass("cur-tab", tabIdFromButton(button) === tabId);
    });

    $(".tab-content").each((_, content) => {
        const current = $(content);
        const active = content.id === tabId;

        current.toggleClass("act", active);
        current.toggleClass("hid", !active);
    });
}

function getDragAfterTab(container, x) {
    const buttons = [...container.querySelectorAll(".tab-button:not(.dragging)")];

    return buttons.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = x - box.left - box.width / 2;

        if (offset < 0 && offset > closest.offset) return { offset, element: child };

        return closest;
    }, { offset: Number.NEGATIVE_INFINITY, element: null }).element;
}

applySavedTabOrder();

$(".tab-button").each((_, tab) => {
    const button = $(tab);

    tab.draggable = true;
    button.attr("title", "Drag to reorder");

    button.click(() => activateTab(tabIdFromButton(tab)));

    button.on("dragstart", (e) => {
        tab.classList.add("dragging");
        e.originalEvent.dataTransfer.effectAllowed = "move";
        e.originalEvent.dataTransfer.setData("text/plain", tab.id);
    });

    button.on("dragend", () => {
        tab.classList.remove("dragging");
        $(".tab-button").removeClass("drag-over");
        saveTabOrder();
    });
});

$("#menu-tabs").on("dragover", (e) => {
    e.preventDefault();

    const container = e.currentTarget;
    const dragging = container.querySelector(".tab-button.dragging");
    if (!dragging) return;

    const after = getDragAfterTab(container, e.originalEvent.clientX);
    $(".tab-button").removeClass("drag-over");

    if (after == null) {
        container.appendChild(dragging);
    } else {
        after.classList.add("drag-over");
        container.insertBefore(dragging, after);
    }
});

activateTab(tabIdFromButton($(".tab-button").first()[0]));

const ACTIVE_USERS_URL = "https://api.moddest.uk/api/dihlyrics/active-users";

async function refreshActiveUsersCounter() {
    const counter = $("#active-users-counter");

    try {
        const response = await fetch(ACTIVE_USERS_URL, { cache: "no-store" });
        const data = await response.json();
        const count = Number(data.activeUsers);

        counter.text(`Active users: ${Number.isFinite(count) ? count : "--"}`);
        counter.removeClass("active-users-error");
    } catch {
        counter.text("Active users: --");
        counter.addClass("active-users-error");
    }
}

void refreshActiveUsersCounter();
setInterval(() => {
    void refreshActiveUsersCounter();
}, 60_000);

let equicordInstallRunning = false;

async function refreshEquicordInstaller() {
    const button = $("#equicord-install");
    const status = $("#equicord-install-status");
    const log = $("#equicord-install-log");

    try {
        const response = await fetch("/api/equicord/status", { cache: "no-store" });
        const data = await response.json();

        equicordInstallRunning = !!data.running;
        button.prop("disabled", equicordInstallRunning || !data.sourceBundled || !data.pluginBundled || !data.presetBundled);
        button.text(equicordInstallRunning ? "Building Equicord..." : "Build and inject Equicord");

        if (!data.sourceBundled) {
            status.text("The bundled Equicord source is missing.");
        } else if (!data.pluginBundled) {
            status.text("The modified dihlyrics plugin is missing from the bundle.");
        } else if (!data.presetBundled) {
            status.text("The bundled dihlyrics Equicord preset is missing.");
        } else {
            status.text(data.message || "Ready to build the bundled Equicord source.");
        }

        const lines = Array.isArray(data.logs) ? data.logs : [];
        log.text(lines.length ? lines.join("\n") : "No build has been started.");
        if (data.running) log.scrollTop(log[0].scrollHeight);
    } catch {
        equicordInstallRunning = false;
        button.prop("disabled", true);
        status.text("Could not reach the local Equicord installer service. Restart dihlyrics.");
    }
}

$("#equicord-install").click(async () => {
    if (equicordInstallRunning) return;

    const approved = window.confirm(
        "Build and inject the bundled Equicord development build into Discord Stable?\n\n" +
        "Discord will close automatically before injection. This modifies your local Discord installation and downloads build dependencies. Fresh installs receive the bundled dihlyrics preset; existing Equicord settings are preserved and backed up."
    );
    if (!approved) return;

    $("#equicord-install").prop("disabled", true).text("Starting build...");
    $("#equicord-install-status").text("Starting the Equicord build...");

    try {
        const response = await fetch("/api/equicord/install", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: "{}"
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not start the Equicord build.");
    } catch (error) {
        $("#equicord-install-status").text(error.message || "Could not start the Equicord build.");
    }

    await refreshEquicordInstaller();
});

$("#equicord-tab-button").click(() => void refreshEquicordInstaller());
void refreshEquicordInstaller();
setInterval(() => {
    if (equicordInstallRunning || $("#equicord-tab").hasClass("act")) void refreshEquicordInstaller();
}, 1500);

let tutorialIndex = 0;
let tutorialActive = false;
let tutorialResizeHandler = null;
const tutorialSteps = [
    {
        tab: "settings-tab",
        target: "#menu-tabs",
        title: "Welcome to dihlyrics",
        body: "The tabs organize every part of playback, Discord output, timing, visuals, sources, YouTube, Equicord, and help. Drag the tabs into any order you prefer. The top-right counter shows how many dihlyrics clients are currently active, and you can click anywhere outside this card to continue."
    },
    {
        tab: "settings-tab",
        target: "#user-token",
        closest: ".settings",
        title: "Connect Your Accounts",
        body: "Add your Discord token, then choose Spotify app authorization or an sp_dc cookie when Spotify API playback needs it. Credentials and your weather location stay masked as password dots; reveal them only when you need to verify a value. The Help tab contains the full setup instructions and safety notes."
    },
    {
        tab: "settings-tab",
        target: "#playback-source",
        closest: ".settings",
        title: "Choose a Playback Source",
        body: "Spotify API provides the richest music data and controls. Spotify Discord Connection reads your linked Spotify account without Spotify credentials, Discord presence reads the activity already visible on your profile, and the browser extension handles YouTube videos, Shorts, and YouTube Music. Videos use transcripts; YouTube Music uses your ordered music lyric sources. Only one source is active, and Spotify rate limits can temporarily fall back to Discord presence."
    },
    {
        tab: "settings-tab",
        target: "#now-playing-sidebar",
        title: "Use the Now Playing Sidebar",
        body: "The sidebar follows the active source with artwork, title, artist or channel, progress, playback controls, and synced lyrics or video transcripts. YouTube Music appears as music with its square artwork and normal lyric sources. Seeking backward immediately recalculates the current line, while pause and playback-rate changes keep progress synchronized."
    },
    {
        tab: "settings-tab",
        target: "#save-profile",
        closest: ".settings",
        title: "Manage the App and Profiles",
        body: "Profiles save complete setups and summarize their playback, sources, themes, offsets, Gateway, privacy, and YouTube choices before you apply them. General also controls panel launch, pausing Discord updates while playback keeps tracking, restarting dihlyrics, GitHub-ready owner exports, and automatic release updates."
    },
    {
        tab: "settings-tab",
        target: "#weather-location",
        closest: ".settings",
        title: "Set Up Dynamic Weather",
        body: "Search for a location, select the matching suggestion, and choose Celsius or Fahrenheit. Your saved location stays hidden by default. The Dynamic Weather panel theme can then mirror local daylight, sunset, clouds, rain, snow, fog, and thunderstorms."
    },
    {
        tab: "youtube-tab",
        target: "#youtube-mode-enabled",
        closest: ".settings",
        title: "Connect YouTube",
        body: "Load the bundled Chrome or Edge extension, then enable YouTube manually or use automatic detection. Auto detection switches to an active video, keeps Spotify prioritized if both are playing, and restores your previous music source after YouTube has been inactive for 10 seconds."
    },
    {
        tab: "youtube-tab",
        target: "#youtube-transcript-language",
        closest: ".settings",
        title: "Transcripts, Shorts, and Video Rules",
        body: "The extension and local backend fetch timed captions for standard videos and optionally YouTube Shorts. This tab also has a general video offset, saved per-video offsets, video privacy filters, and one-off video rules for private text, skipped updates, custom emoji, or custom templates."
    },
    {
        tab: "status-tab",
        target: "#font-style",
        closest: ".settings",
        title: "Build the Main Discord Status",
        body: "Choose timestamps, labels, and Unicode text styles while the preview shows the result. Pause behavior can keep, clear, or replace a lyric when playback stops, and No lyrics behavior decides whether missing synced lyrics show the song, artist, custom fallback text, nothing, or a cleared status."
    },
    {
        tab: "status-tab",
        target: "#enable-status-emojis",
        closest: ".settings",
        title: "Customize Emoji and Templates",
        body: "Assign different emoji for playing, paused, no-lyrics, and fallback states. Advanced status adds custom templates and can rotate chosen emoji, one server's emoji, or every available server emoji in sequential, random, or no-repeat shuffled order. Question marks explain individual template and emoji controls."
    },
    {
        tab: "status-tab",
        target: "#gateway-enabled",
        closest: ".settings",
        title: "WebSocket and Status Flash",
        body: "Gateway sends Discord presence updates over its real-time WebSocket and keeps only the newest queued lyric when updates arrive quickly. It does not remove Discord's own presence limits, so REST pacing and backoff remain useful when Gateway is off. Status flash can cycle selected online states and restore your chosen presence afterward."
    },
    {
        tab: "status-tab",
        target: "#privacy-enabled",
        closest: ".settings",
        title: "Privacy and Per-Song Rules",
        body: "Smart privacy can replace or suppress tracks using artist, title, explicit-content, and podcast filters. Per-song rules override normal behavior for one matching title and artist, letting you mark it private, skip it, or assign a custom template and emoji without changing the rest of your setup."
    },
    {
        tab: "rich-presence-tab",
        target: "#status-output-mode",
        closest: ".settings",
        title: "Choose a Rich Presence Output",
        body: "Lyrics can use custom status, Rich Presence, both together, or alternating song and video blocks. Rich Presence supports independent line merging and album or video artwork, and requires a Discord application ID. Alternating mode lets you choose how many items each output handles before switching."
    },
    {
        tab: "timings-tab",
        target: "#send-time-offset",
        closest: ".settings",
        title: "Tune Lyric Timing",
        body: "Use the main offset when every song is consistently early or late. Autooffset can refine the shared timing, and saved per-song offsets add a separate correction for individual tracks. YouTube keeps its own general and per-video timing controls in the YouTube tab."
    },
    {
        tab: "timings-tab",
        target: "#enable-line-merge",
        closest: ".settings",
        title: "Control Sending and Merging",
        body: "Rate-limit protection spaces REST updates and backs off after Discord returns a limit. Manual or smart merging combines nearby lyric lines, while Skip consecutive repeated lyric lines avoids sending the same standalone line again when nothing visible would change."
    },
    {
        tab: "sources-tab",
        target: "#sources-list",
        closest: ".settings",
        title: "Order Lyric Sources",
        body: "Drag providers into priority order and toggle any source on or off. dihlyrics checks from top to bottom and uses the first enabled provider that returns synchronized lyrics, so source order directly controls which version wins."
    },
    {
        tab: "sources-tab",
        target: "#cache-reload-enabled",
        closest: ".settings",
        title: "Refresh and Protect Cached Lyrics",
        body: "Cache reloads search for a better lyric file after the configured number of qualifying listens; a song only counts after more than one minute. Empty caches always search. Exemptions protect hand-edited or unavailable lyrics, and Undo cache restores the previous file after an unwanted replacement."
    },
    {
        tab: "appearance-tab",
        target: "#terminal-presets-list",
        closest: ".settings",
        title: "Design the Terminal",
        body: "Apply Dashboard, Compact, Karaoke, or Ops presets, or build a custom terminal. Album art, information sections, debug visibility, colors, refresh speed, and section order are all configurable, and the display refreshes in place instead of filling the terminal with repeated frames."
    },
    {
        tab: "appearance-tab",
        target: "#panel-themes-list",
        closest: ".settings",
        title: "Theme the Settings Panel",
        body: "Standard, Discord Server, Midnight, Dynamic Album, Dynamic Weather, and Retro Terminal change the full settings experience without disturbing the lyrics sidebar. Album adaptive color can pull an accent from the current artwork, and every theme keeps your draggable tab order."
    },
    {
        tab: "equicord-tab",
        target: "#equicord-install",
        closest: ".settings",
        title: "Optional Equicord Integration",
        body: "The complete Equicord source and plugin library are bundled locally. Build and inject installs a development build and enables the modified dihlyrics status plugin, which expands member-list and account-panel status text, renders custom emoji artwork, and can show dihlyrics Rich Presence as client-side status text. Close Discord before running it."
    },
    {
        tab: "help-tab",
        target: "#help-tab .help-card:first .settings-name",
        title: "Help Is Always Nearby",
        body: "Help covers Discord token safety, Spotify app and cookie setup, the browser extension, timing, sources, cache, and troubleshooting. Question marks beside newer controls explain the finer details. Play tutorial in General restarts this walkthrough whenever you need a refresher."
    }
];

function ensureTutorialOverlay() {
    let overlay = $("#tutorial-overlay");

    if (overlay.length) return overlay;

    overlay = $(`
        <div id="tutorial-overlay">
            <div id="tutorial-dim-top" class="tutorial-dim"></div>
            <div id="tutorial-dim-left" class="tutorial-dim"></div>
            <div id="tutorial-dim-right" class="tutorial-dim"></div>
            <div id="tutorial-dim-bottom" class="tutorial-dim"></div>
            <div id="tutorial-highlight"></div>
            <div id="tutorial-card">
                <h3></h3>
                <p></p>
                <div id="tutorial-footer">
                    <span id="tutorial-count"></span>
                    <div id="tutorial-actions">
                        <button id="tutorial-skip" type="button">Skip</button>
                        <button id="tutorial-next" type="button">Next</button>
                    </div>
                </div>
            </div>
        </div>
    `);

    overlay.on("click", () => nextTutorialStep());
    overlay.find("#tutorial-card, #tutorial-skip, #tutorial-next").on("click", (e) => e.stopPropagation());
    overlay.find("#tutorial-skip").on("click", () => finishTutorial(true));
    overlay.find("#tutorial-next").on("click", () => nextTutorialStep());
    overlay.appendTo(document.body);

    return overlay;
}

function getTutorialTarget(step) {
    let target = $(step.target).filter(":visible").first();

    if (target.length && step.closest) {
        const closest = target.closest(step.closest);
        if (closest.length) target = closest;
    }

    return target.length ? target : $("#menu-UI");
}

function positionTutorialCard(card, rect) {
    const margin = 16;
    const cardWidth = card.outerWidth();
    const cardHeight = card.outerHeight();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const candidates = [
        { left: rect.right + margin, top: rect.top },
        { left: rect.left - cardWidth - margin, top: rect.top },
        { left: rect.left, top: rect.bottom + margin },
        { left: rect.left, top: rect.top - cardHeight - margin }
    ];
    const chosen = candidates.find((candidate) => (
        candidate.left >= margin &&
        candidate.top >= margin &&
        candidate.left + cardWidth <= viewportWidth - margin &&
        candidate.top + cardHeight <= viewportHeight - margin
    )) || {
        left: Math.min(Math.max(margin, rect.left), viewportWidth - cardWidth - margin),
        top: rect.bottom + margin < viewportHeight - cardHeight - margin
            ? rect.bottom + margin
            : Math.max(margin, rect.top - cardHeight - margin)
    };

    card.css({
        left: Math.round(Math.max(margin, Math.min(chosen.left, viewportWidth - cardWidth - margin))),
        top: Math.round(Math.max(margin, Math.min(chosen.top, viewportHeight - cardHeight - margin))),
        visibility: "visible"
    });
}

function renderTutorialStep() {
    if (!tutorialActive) return;

    const step = tutorialSteps[tutorialIndex];
    if (!step) return finishTutorial();

    activateTab(step.tab);

    setTimeout(() => {
        const overlay = ensureTutorialOverlay();
        const target = getTutorialTarget(step);

        target[0].scrollIntoView({ block: "center", inline: "nearest", behavior: "auto" });

        setTimeout(() => {
            const rect = target[0].getBoundingClientRect();
            const padding = 8;
            const left = Math.max(8, rect.left - padding);
            const top = Math.max(8, rect.top - padding);
            const right = Math.min(window.innerWidth - 8, rect.right + padding);
            const bottom = Math.min(window.innerHeight - 8, rect.bottom + padding);
            const width = Math.max(24, right - left);
            const height = Math.max(24, bottom - top);
            const highlightRect = { left, top, right, bottom, width, height };

            overlay.find("#tutorial-dim-top").css({ left: 0, top: 0, width: "100vw", height: top });
            overlay.find("#tutorial-dim-left").css({ left: 0, top, width: left, height });
            overlay.find("#tutorial-dim-right").css({ left: right, top, width: Math.max(0, window.innerWidth - right), height });
            overlay.find("#tutorial-dim-bottom").css({ left: 0, top: bottom, width: "100vw", height: Math.max(0, window.innerHeight - bottom) });
            overlay.find("#tutorial-highlight").css({ left, top, width, height });
            overlay.find("h3").text(step.title);
            overlay.find("p").text(step.body);
            overlay.find("#tutorial-count").text(`${tutorialIndex + 1} / ${tutorialSteps.length} - click anywhere to continue`);
            overlay.find("#tutorial-next").text(tutorialIndex === tutorialSteps.length - 1 ? "Finish" : "Next");
            overlay.find("#tutorial-card").css("visibility", "hidden");
            positionTutorialCard(overlay.find("#tutorial-card"), highlightRect);
        }, 40);
    }, 40);
}

function startTutorial(force = false) {
    if (!force && settings.onboarding?.tutorialComplete) return;

    tutorialIndex = 0;
    tutorialActive = true;
    ensureTutorialOverlay().show();
    tutorialResizeHandler = () => renderTutorialStep();
    $(window).on("resize", tutorialResizeHandler);
    renderTutorialStep();
}

function nextTutorialStep() {
    if (!tutorialActive) return;

    tutorialIndex++;
    if (tutorialIndex >= tutorialSteps.length) return finishTutorial();

    renderTutorialStep();
}

function finishTutorial(skipped = false) {
    tutorialActive = false;
    if (!settings.onboarding) settings.onboarding = {};
    settings.onboarding.tutorialComplete = true;
    $("#tutorial-overlay").hide();

    if (tutorialResizeHandler) {
        $(window).off("resize", tutorialResizeHandler);
        tutorialResizeHandler = null;
    }

    // Persist immediately so closing the panel right after Finish/Skip cannot make
    // the tutorial return on the next launch or in another browser.
    clearTimeout(saveSettingsTimeout);
    saveSettings(true);
}

playTutorial.on("click", () => startTutorial(true));
spotifyAuthMethod.on("change", () => {
    const method = spotifyAuthMethod.val();
    settings.credentials.spotifyAuthMethod = method;
    saveSettings();

    if (method === "cookie") {
        spotifyCookieFields.removeClass("hid").addClass("act");
        spotifyAppFields.removeClass("act").addClass("hid");
    } else {
        spotifyCookieFields.removeClass("act").addClass("hid");
        spotifyAppFields.removeClass("hid").addClass("act");
    }
});
spotifyAuthMethodHelp.click(() => {
    modal("Help", `
    Two ways to let dihlyrics read your Spotify playback:<br><br>
    <strong>App (Client ID/Secret)</strong> - the original method. Register a free app in the Spotify Developer Dashboard, set a redirect URI, and authorize it. More setup, but it's Spotify's actual documented flow.<br><br>
    <strong>Cookie (sp_dc)</strong> - no app registration. Uses the <code>sp_dc</code> cookie from a logged-in open.spotify.com browser session instead. To get it: open open.spotify.com in a browser and make sure you're logged in, open DevTools (F12) → Application/Storage tab → Cookies → open.spotify.com, and copy the value of the cookie named <code>sp_dc</code>. Paste just the value here, not the whole cookie string.<br><br>
    This uses an internal Spotify endpoint rather than a documented public API, same category as a few other tricks already used in this app (Musixmatch's token, for instance). It can break if Spotify changes that endpoint, and the cookie itself expires periodically and needs replacing when it does - the status next to the field will tell you if it's no longer working.
    `);
});
spotifyCookieInput.on("change", () => {
    settings.credentials.spotifyCookie = spotifyCookieInput.val().trim();
    saveSettings();
    spotifyCookieStatus.text("Not checked yet").css("color", "inherit");
});
checkSpotifyCookie.click(() => {
    checkSpotifyCookie.text("Checking...");
    spotifyCookieStatus.text("Checking...").css("color", "inherit");

    $.ajax({
        url: "/api/spotify/check-cookie",
        method: "POST",
        contentType: "application/json",
        success: (res) => {
            checkSpotifyCookie.text("Check");

            if (res.ok) {
                const expiresIn = Math.round((res.expiresAt - Date.now()) / 60000);
                spotifyCookieStatus.text(`Working - token valid for about ${expiresIn} more minutes.`).css("color", "rgba(0, 200, 0, var(--alpha))");
            } else {
                spotifyCookieStatus.text(res.error || "Cookie check failed.").css("color", "rgba(200, 0, 0, var(--alpha))");
            }
        },
        error: (xhr) => {
            checkSpotifyCookie.text("Check");
            spotifyCookieStatus.text((xhr.responseJSON && xhr.responseJSON.error) || "Request failed.").css("color", "rgba(200, 0, 0, var(--alpha))");
        }
    });
});
function normalizeDiscordToken(value) {
    let token = String(value || "").trim();
    const quotePairs = [
        ["\"", "\""],
        ["'", "'"],
        ["\u201c", "\u201d"],
        ["\u2018", "\u2019"]
    ];

    for (const [opening, closing] of quotePairs) {
        if (token.startsWith(opening) && token.endsWith(closing) && token.length >= 2) {
            token = token.slice(opening.length, token.length - closing.length).trim();
            break;
        }
    }

    return token;
}
userTokenInput.change(() => {
    settings.credentials.token = normalizeDiscordToken(userTokenInput.val());
    userTokenInput.val(settings.credentials.token);
    saveSettings();
});
checkTokenButton.click(() => {
    checkTokenButton.text("Checking...");

    settings.credentials.token = normalizeDiscordToken(settings.credentials.token);
    userTokenInput.val(settings.credentials.token);
    let valid = checkToken(settings.credentials.token);

    checkTokenButton.text("Check");

    if(!valid) return modal("Token check", "Token is invalid.", { descriptionTextColor: "rgba(200, 0, 0, var(--alpha))" });
    modal("Token check", "Token is valid.", { descriptionTextColor: "rgba(0, 200, 0, var(--alpha))" });
});
clientIDInput.change(() => {
    settings.credentials.clientID = clientIDInput.val();
    saveSettings();
});
clientSecretInput.change(() => {
    settings.credentials.clientSecret = clientSecretInput.val();
    saveSettings();
});
customRedirectUriInput.change(() => {
    settings.credentials.customRedirectUri = customRedirectUriInput.val();
    saveSettings();
});
authorizeButton.click(() => {
    const clientId = settings.credentials.clientID;
    const redirectUri = settings.credentials.customRedirectUri;
    if (settings.credentials.useExternalAuthServer) {
        window.open("https://rocky-quintessential-island.glitch.me/login/" + settings.credentials.uuid, "_blank")
    } else {
        window.open(`https://accounts.spotify.com/authorize?client_id=${clientId}&response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent("user-read-playback-state user-read-currently-playing user-modify-playback-state")}`, '_blank');
    }
});
useExternalAuthServer.click(() => {
    settings.credentials.useExternalAuthServer = useExternalAuthServer.prop("checked");
    saveSettings();
})
enableTimestampCheckbox.click(() => {
    settings.view.timestamp = enableTimestampCheckbox.prop("checked");
    saveSettings();

    statusPreview.text(getStatusString("La-la-la", 137000));
});
enableLabelCheckbox.click(() => {
    settings.view.label = enableLabelCheckbox.prop("checked");
    saveSettings();

    statusPreview.text(getStatusString("La-la-la", 137000));
});
fontStyleSelect.on("change", () => {
    settings.view.advanced.fontStyle = fontStyleSelect.val();
    saveSettings();

    statusPreview.text(getStatusString("La-la-la", 137000));
});
fontCycleEnabled.on("change", () => {
    normalizeFontCycleSettings();
    settings.view.advanced.fontCycle.enabled = fontCycleEnabled.prop("checked");
    syncFontCycleControls();
    saveSettings();
});
fontCycleMode.on("change", () => {
    settings.view.advanced.fontCycle.mode = fontCycleMode.val();
    syncFontCycleControls();
    saveSettings();
});
fontCycleEveryLines.on("input", () => {
    const value = Math.round(Number(fontCycleEveryLines.val()));
    const valid = Number.isFinite(value) && value >= 2 && value <= 999;
    fontCycleEveryLines.css("color", valid ? "inherit" : "rgba(220, 90, 90, var(--alpha))");
    if (!valid) return;

    settings.view.advanced.fontCycle.everyLines = value;
    saveSettings();
});
fontCycleRandomize.on("change", () => {
    settings.view.advanced.fontCycle.randomize = fontCycleRandomize.prop("checked");
    syncFontCycleControls();
    saveSettings();
});
fontCycleResetOrder.on("click", () => {
    settings.view.advanced.fontCycle.order = [...FONT_STYLE_ORDER];
    renderFontCycleList();
    saveSettings();
});
fontCycleHelp.click(() => modal("Font cycling", `
    Font cycling changes the Unicode text style automatically using the enabled fonts. Drag rows to set the sequential order and switch off any fonts you do not want.<br><br>
    <strong>Randomize selected fonts</strong> chooses a random enabled font at each change and avoids using the same font twice in a row. The chosen font remains stable for that song or lyric line.<br><br>
    <strong>Every song or video</strong> advances once when playback changes to a different item. Pausing, seeking, refreshing lyrics, or restarting a line does not advance it.<br><br>
    <strong>Every lyric line</strong> uses the next font for every timed line. <strong>Every custom number of lines</strong> keeps one font for the chosen number of lines before advancing. Merged output uses the font assigned to the first line in that group.<br><br>
    Fonts that expand each letter into multiple Discord text units are temporarily paused whenever merging is active in Custom Status or Rich Presence. This keeps the complete merged group inside Discord's text limits. Your selected fonts and order return automatically when merging is switched off.<br><br>
    The regular Font selector is used whenever cycling is off. If cycling has no compatible selected fonts, dihlyrics safely falls back to Normal.
`));
function parseNoLyricsTemplate(template) {
    const songName = latestNowPlaying?.songName || "Song Title";
    const songAuthor = latestNowPlaying?.songAuthor || "Artist";
    const albumName = latestNowPlaying?.albumName || "Album";

    return String(template || "")
        .replace(/\{song_name\}/g, songName)
        .replace(/\{song_author\}/g, songAuthor)
        .replace(/\{artist\}/g, songAuthor)
        .replace(/\{album\}/g, albumName)
        .replace(/\{lyrics\}/g, "")
        .trim();
}
function getNoLyricsPreviewText() {
    const mode = settings.noLyricsBehavior?.mode || "none";
    const songName = latestNowPlaying?.songName || "Song Title";
    const songAuthor = latestNowPlaying?.songAuthor || "Artist";

    if (mode === "none") return "No fallback will be sent.";
    if (mode === "clear") return "Discord status will be cleared when synced lyrics are missing.";
    if (mode === "song") return songName;
    if (mode === "artistSong") return `${songAuthor} - ${songName}`;
    if (mode === "custom") return parseNoLyricsTemplate(settings.noLyricsBehavior.customStatus);

    return "No fallback will be sent.";
}
function syncNoLyricsBehaviorControls() {
    if (!settings.noLyricsBehavior) {
        settings.noLyricsBehavior = {
            mode: "none",
            customStatus: "Listening to {song_name} - {song_author}",
            clearWhenSongChanges: false
        };
    }

    noLyricsMode.val(settings.noLyricsBehavior.mode || "none");
    noLyricsCustomStatus.val(settings.noLyricsBehavior.customStatus || "Listening to {song_name} - {song_author}");
    noLyricsPreview.text(getNoLyricsPreviewText());
}
function updateNoLyricsBehavior(key, value) {
    settings.noLyricsBehavior[key] = value;
    noLyricsPreview.text(getNoLyricsPreviewText());
    saveSettings();
}
noLyricsMode.on("change", () => updateNoLyricsBehavior("mode", noLyricsMode.val()));
noLyricsCustomStatus.on("input", () => updateNoLyricsBehavior("customStatus", noLyricsCustomStatus.val()));
fontStyleHelp.click(() => {
    modal("Help", `
    Discord's custom status is plain text - there's no real font picker to hook into. What this does instead is remap your letters onto a different Unicode block that <em>looks</em> like a different typeface (the same trick "fancy text" generators use). It applies to whatever gets sent, whether Advanced status is on or not.<br><br>
    It only remaps A-Z, a-z, and sometimes 0-9 - punctuation, spaces, and non-Latin lyrics pass through unchanged. Underline/strikethrough add a combining mark after each character instead of swapping the glyph. Some Discord themes/fonts render certain styles (script, fraktur) better than others - if it looks like tofu boxes, try a different style.<br><br>
    When an active output uses line merging, fonts that expand Discord's measured text length are temporarily unavailable and Normal is used instead. This prevents merged lyrics from being cut off. The configured font is kept and becomes available again when merging is off.
    `);
});
enableAdvancedSWT.click(() => {
    let state = enableAdvancedSWT.prop("checked");

    settings.view.advanced.enabled = state;
    saveSettings();

    advancedSWT
        .toggleClass("hid")
        .toggleClass("act");
    enableTimestampCheckbox.prop("disabled", state);
    enableLabelCheckbox.prop("disabled", state);
});
customEmojiHelp.click(() => {
    modal("Help", `
    <strong>Custom emoji</strong> option allows you to add an emoji before your status.<br>
    You can use either:<br>
    - A <strong>unicode emoji</strong>, e.g. 🎶. You can get one <a style="color: rgba(154, 154, 154, var(--alpha));" href="https://www.piliapp.com/emoji/list/">here</a>.<br>
    - A <strong>custom Discord emoji</strong>, by pasting its code in the form <code>&lt;:name:id&gt;</code> (static) or <code>&lt;a:name:id&gt;</code> (animated).<br>
    To get that code, go into any Discord chat, type a backslash immediately before the emoji (e.g. <code>\\:catjam:</code>) and send the message - Discord will show you the raw code instead of rendering the emoji. Copy that whole code into this field.<br>
    <strong>Important:</strong> once set, the emoji is visible to everyone viewing your status - no one needs Nitro to see it. The Nitro requirement is only on the account setting the status: without Nitro you can only use <strong>static</strong> custom emojis from a server you're a member of; <strong>animated</strong> emojis or emojis from servers you're not in require an active Nitro subscription on this account, or Discord will silently drop the emoji from your status.
    `);
});
customEmoji.on("input", (e) => {
    e.preventDefault();
    let value = customEmoji.val();

    settings.view.advanced.customEmoji = value;
    saveSettings();
});

// Emoji rotation
let emojiCacheData = { guilds: [], emojisByGuild: {}, fetchedAt: 0 };
const EMOJI_CACHE_POLL_INTERVAL_MS = 60 * 1000;

function emojiCode(emoji) {
    return `<${emoji.animated ? "a" : ""}:${emoji.name}:${emoji.id}>`;
}

function emojiImageUrl(emoji) {
    return `https://cdn.discordapp.com/emojis/${emoji.id}.${emoji.animated ? "gif" : "png"}?size=32`;
}

function allKnownEmojis() {
    let list = [];

    for (const guildId of Object.keys(emojiCacheData.emojisByGuild)) {
        for (const emoji of emojiCacheData.emojisByGuild[guildId]) {
            list.push(emoji);
        }
    }

    return list;
}

function matchesNitroFilter(emoji, filter) {
    if (filter === "both") return true;
    if (filter === "nitro") return emoji.animated;
    return !emoji.animated;
}

function currentPool() {
    const rotation = settings.view.advanced.emojiRotation;

    if (rotation.mode === "custom") {
        return (rotation.customEmojis || []).filter(Boolean);
    }

    if (rotation.mode === "server") {
        const emojis = emojiCacheData.emojisByGuild[rotation.guildId] || [];
        return emojis.filter((e) => matchesNitroFilter(e, rotation.nitroFilter)).map(emojiCode);
    }

    // all
    return allKnownEmojis()
        .filter((e) => matchesNitroFilter(e, rotation.nitroFilter))
        .map(emojiCode);
}

function renderGuildDropdown() {
    const rotation = settings.view.advanced.emojiRotation;

    emojiRotationGuild.empty();

    if (!emojiCacheData.guilds.length) {
        emojiRotationGuild.append(`<option value="">No servers loaded - click Refresh</option>`);
        return;
    }

    for (const guild of emojiCacheData.guilds) {
        emojiRotationGuild.append(`<option value="${guild.id}">${$("<div>").text(guild.name).html()}</option>`);
    }

    if (rotation.guildId) emojiRotationGuild.val(rotation.guildId);
}

function renderEmojiPickerGrid() {
    const rotation = settings.view.advanced.emojiRotation;

    emojiPickerGrid.empty();
    emojiRotationGuildRow.toggleClass("hid", rotation.mode !== "server");

    if (rotation.mode === "custom") {
        const known = allKnownEmojis();

        if (!known.length) {
            emojiPickerGrid.append(`<span class="b-area">No emojis loaded yet - click "Refresh emoji list" below.</span>`);
        }

        for (const emoji of known) {
            const code = emojiCode(emoji);
            const selected = (rotation.customEmojis || []).includes(code);

            const el = $(`<img src="${emojiImageUrl(emoji)}" title=":${emoji.name}:" class="clickable" style="width: 28px; height: 28px; border-radius: 4px; padding: 2px; box-sizing: content-box; border: 2px solid ${selected ? "rgba(88, 170, 88, var(--alpha))" : "transparent"};">`);

            el.click(() => {
                const list = rotation.customEmojis || [];
                const idx = list.indexOf(code);

                if (idx === -1) list.push(code);
                else list.splice(idx, 1);

                rotation.customEmojis = list;
                saveSettings();
                renderEmojiPickerGrid();
                updateEmojiPoolCount();
            });

            emojiPickerGrid.append(el);
        }
    } else {
        // server / all: read-only preview of what's currently in the pool
        const emojis = rotation.mode === "server"
            ? (emojiCacheData.emojisByGuild[rotation.guildId] || [])
            : allKnownEmojis();

        const filtered = emojis.filter((e) => matchesNitroFilter(e, rotation.nitroFilter));

        if (!filtered.length) {
            emojiPickerGrid.append(`<span class="b-area">No matching emojis found. Try refreshing or changing the filter.</span>`);
        }

        for (const emoji of filtered) {
            emojiPickerGrid.append(`<img src="${emojiImageUrl(emoji)}" title=":${emoji.name}:" style="width: 28px; height: 28px; border-radius: 4px;">`);
        }
    }
}

function updateEmojiPoolCount() {
    const count = currentPool().length;
    emojiPoolCount.text(`${count} emoji${count === 1 ? "" : "s"} currently in rotation`);
}

const curatedUnicodeEmojis = ["🎶", "🎵", "🎧", "🎤", "🎸", "🎹", "🥁", "🔥", "✨", "💫", "🌙", "⭐", "💜", "🖤", "🤍", "😌", "😴", "🥀", "👑", "📀"];

function renderCustomEmojiPicker() {
    customEmojiPicker.empty();
    customEmojiPicker.append(`<option value="">Pick emoji...</option>`);

    const unicodeGroup = $(`<optgroup label="Unicode"></optgroup>`);
    for (const emoji of curatedUnicodeEmojis) {
        unicodeGroup.append(`<option value="${emoji}">${emoji}</option>`);
    }
    customEmojiPicker.append(unicodeGroup);

    const known = allKnownEmojis();

    if (known.length) {
        const serverGroup = $(`<optgroup label="Server emojis"></optgroup>`);
        for (const emoji of known) {
            serverGroup.append(`<option value="${emojiCode(emoji)}">${emoji.animated ? "▶ " : ""}:${emoji.name}:</option>`);
        }
        customEmojiPicker.append(serverGroup);
    }
}

function applyEmojiCacheData(data, force = false) {
    if (!data || !Array.isArray(data.guilds) || !data.emojisByGuild) return false;

    const currentFetchedAt = Number(emojiCacheData.fetchedAt) || 0;
    const nextFetchedAt = Number(data.fetchedAt) || 0;

    if (!force && nextFetchedAt <= currentFetchedAt) return false;

    emojiCacheData = data;
    renderGuildDropdown();
    renderEmojiPickerGrid();
    renderCustomEmojiPicker();
    updateEmojiPoolCount();
    return true;
}

function loadEmojiCache() {
    $.get("/api/emojis")
        .done((data) => {
            if (applyEmojiCacheData(data)) {
                emojiRefreshStatus.text(`Automatically updated ${data.guilds.length} servers.`);
            }
        })
        .fail(() => {});
}

setInterval(loadEmojiCache, EMOJI_CACHE_POLL_INTERVAL_MS);

customEmojiPicker.on("change", () => {
    const value = customEmojiPicker.val();

    if (!value) return;

    customEmoji.val(value);
    settings.view.advanced.customEmoji = value;
    saveSettings();
    customEmojiPicker.val("");
});

enableEmojiRotation.click(() => {
    const state = enableEmojiRotation.prop("checked");

    settings.view.advanced.emojiRotation.enabled = state;
    saveSettings();

    emojiRotationSWT
        .toggleClass("hid")
        .toggleClass("act");
});
emojiRotationHelp.click(() => {
    modal("Help", `
    <strong>Rotate emoji</strong> cycles through a pool of emojis instead of always using the same one - a new emoji is picked each time your status line updates.<br><br>
    <strong>Emoji source:</strong><br>
    - <strong>Chosen emojis</strong>: click emojis below to build your own rotation list.<br>
    - <strong>One server's emojis</strong>: rotate through every emoji in a single server you pick.<br>
    - <strong>All servers' emojis</strong>: rotate through every emoji across every server you're in.<br><br>
    <strong>Emoji type</strong> filters the pool by whether the emoji is animated. Animated emojis (and any custom emoji from a server your Nitro-less account isn't a member of) will silently fail to apply without an active Nitro subscription on this account - use "Static only" if you don't have Nitro.<br><br>
    <strong>Order</strong> controls how the next emoji is picked:<br>
    - <strong>Sequential</strong>: goes through the pool in a fixed order, looping back to the start.<br>
    - <strong>Random</strong>: picks any emoji at random each time - some may repeat back-to-back, some may not show up for a while.<br>
    - <strong>Shuffled</strong>: randomizes the order once, then goes through every emoji exactly once before reshuffling - unpredictable but fair.<br><br>
    Click <strong>Refresh emoji list from Discord</strong> to (re)load the servers and emojis available to this account. This can take a few seconds if the account is in many servers.
    `);
});
emojiRotationMode.on("change", () => {
    settings.view.advanced.emojiRotation.mode = emojiRotationMode.val();
    saveSettings();
    renderEmojiPickerGrid();
    updateEmojiPoolCount();
});
emojiRotationGuild.on("change", () => {
    settings.view.advanced.emojiRotation.guildId = emojiRotationGuild.val();
    saveSettings();
    renderEmojiPickerGrid();
    updateEmojiPoolCount();
});
emojiRotationNitroFilter.on("change", () => {
    settings.view.advanced.emojiRotation.nitroFilter = emojiRotationNitroFilter.val();
    saveSettings();
    renderEmojiPickerGrid();
    updateEmojiPoolCount();
});
emojiRotationOrder.on("change", () => {
    settings.view.advanced.emojiRotation.order = emojiRotationOrder.val();
    saveSettings();
});
refreshEmojiListButton.click(() => {
    emojiRefreshStatus.text("Refreshing...");
    refreshEmojiListButton.prop("disabled", true);

    $.post("/api/emojis/refresh")
        .done((data) => {
            applyEmojiCacheData(data, true);
            emojiRefreshStatus.text(`Loaded ${data.guilds.length} servers.`);
        })
        .fail((xhr) => {
            const message = (xhr.responseJSON && xhr.responseJSON.error) || "Failed to refresh - check your token is set.";
            emojiRefreshStatus.text(message);
        })
        .always(() => {
            refreshEmojiListButton.prop("disabled", false);
        });
});
// Emoji rotation

customStatusHelp.click(() => {
    modal("Help", `
    <strong>Custom status</strong> option allows you to customise your status as you want.<br>
    To display text such as lyrics or timestamp you need to put it in {} brackets.<br>List of all variables you can use (upper/lower attribute means uppercased/lowercased text):<br>

    {lyrics}, {lyrics_upper}, {lyrics_lower}, {lyrics_letters_only}, {lyrics_upper_letters_only}, {lyrics_lower_letters_only} - These variables contains current synchronized lyrics. <strong>letters_only</strong> attribute means there's no punctuations like dots and commas.<br>
    {song_name}, {song_name_upper}, {song_name_lower}, {song_name_cropped}, {song_name_upper_cropped}, {song_name_lower_cropped} - These variables contain current song name. <strong>cropped</strong> attribute means only song name without any other text.<br>
    {song_author}, {song_author_upper}, {song_author_lower} - These variables contains song author.<br><br>
    <strong>Note: dihlyrics automatically crops your status if it is too long because Discord does not allow statuses over 128 characters.</strong>
    `);
});
customStatus.on("input", (e) => {
    e.preventDefault();
    let value = customStatus.val();

    settings.view.advanced.customStatus = value;
    saveSettings();
});
sendTimeOffset.on("input", (e) => {
    e.preventDefault();
    const rawValue = String(sendTimeOffset.val()).trim();
    const value = Number(rawValue);

    if (!/^-?\d+$/.test(rawValue) || value < -9999 || value > 9999) {
        sendTimeOffset.css("color", "rgba(200, 0, 0, var(--alpha))");
        $("#send-time-offset-help").css({ animation: "light 2s infinite alternate" });

        return;
    } else {
        sendTimeOffset.css("color", "inherit");
        $("#send-time-offset-help").css({ animation: "" });
    }

    settings.timings.sendTimeOffset = value;
    saveSettings();
});
sendTimeOffsetHelp.click(() => modal("Help", `
Offset makes status changes appear before the lyrics have changed to make them look more synchronized.<br>
You can change it to your preference.<br>
If you don't have Spotify Premium you can set it to -200 because NetEase Music and QQMusic lyrics can appear faster than the actual song's words, but still it may be song-dependent.<br>
The offset time is defined in milliseconds. The default value is 500.<br><br>
This manual offset is always applied. If Autooffset or a per-song offset is enabled, those are added on top of this value.
`));
playbackPollInterval.on("input", (e) => {
    e.preventDefault();
    let value = +playbackPollInterval.val();

    if (isNaN(value) || value < 250) {
        playbackPollInterval.css("color", "rgba(200, 0, 0, var(--alpha))");
        return;
    }

    playbackPollInterval.css("color", "inherit");
    settings.timings.playbackPollInterval = value;
    saveSettings();
});
playbackPollIntervalHelp.click(() => modal("Help", `
    Controls how often dihlyrics checks the active playback source for a new song or video. It is separate from how often the Discord status itself updates.<br><br>
    Lower values detect changes faster but make more requests. The minimum is 250ms for every source, including Spotify.<br><br>
    Default is 1000ms. Spotify intervals below 2000ms are allowed, but aggressive polling can trigger a long Spotify API cooldown. If detection suddenly stops and the log reports HTTP 429, increase this interval and wait for Spotify's requested backoff to expire.
`));
function updatePauseStatusLabel() {
    const paused = !!settings.pauseStatus.enabled;
    pauseStatusStatus
        .text(paused ? "Paused - playback and lyrics still update, but Discord status sends are stopped." : "Active - Discord status updates are allowed.")
        .css("color", paused ? "rgba(220, 180, 80, var(--alpha))" : "inherit");
}
pauseStatusEnabled.on("change", () => {
    settings.pauseStatus.enabled = pauseStatusEnabled.prop("checked");
    updatePauseStatusLabel();
    saveSettings();
});
enableAutooffset.click(() => {
    let state = enableAutooffset.prop("checked");

    settings.timings.enableAutooffset = state;
    saveSettings();
})
autooffset.on("input", (e) => {
    e.preventDefault();
    let value = +autooffset.val();

    if(isNaN(value)) {
        autooffset.css("color", "rgba(200, 0, 0, var(--alpha))");

        return;
    } else {
        autooffset.css("color", "inherit");
    }

    settings.timings.autooffset = value;
    saveSettings();
});
autooffsetHelp.click(() => modal("Help", `
Autooffset calculates an extra correction from recent status request timing. It is added on top of the manual Send time offset instead of replacing it.<br><br>
The number controls how many recent requests are averaged. Set it to <strong>0</strong> to apply no automatic correction while keeping the main Autooffset toggle unchanged.
`));
enableRateLimitMode.click(() => {
    settings.timings.rateLimit.enabled = enableRateLimitMode.prop("checked");
    syncAdaptiveRateLimitControls();
    syncMergeControls();
    saveSettings();
});
enableAutoBackoff.click(() => {
    settings.timings.rateLimit.autoBackoff = enableAutoBackoff.prop("checked");
    saveSettings();
});
backoffDuration.on("input", (e) => {
    e.preventDefault();
    let value = +backoffDuration.val();

    if (isNaN(value) || value < 0) {
        backoffDuration.css("color", "rgba(200, 0, 0, var(--alpha))");
        return;
    }

    backoffDuration.css("color", "inherit");
    settings.timings.rateLimit.backoffDurationMs = value;
    saveSettings();
});
backoffDurationHelp.click(() => {
    modal("Help", `
    When Discord returns a "you're rate limited" response, it always tells you the minimum time you have to wait before trying again - that minimum is always respected no matter what. This setting is a floor on top of it: if you'd rather pause longer than the bare minimum Discord asks for, set it here. Whichever is longer - Discord's minimum or this value - is what actually gets used.
    `);
});
minSendInterval.on("input", (e) => {
    e.preventDefault();
    let value = +minSendInterval.val();

    if (isNaN(value)) {
        minSendInterval.css("color", "rgba(200, 0, 0, var(--alpha))");
        return;
    }

    minSendInterval.css("color", "inherit");
    settings.timings.rateLimit.minSendInterval = value;
    saveSettings();
});
function syncMergeControls() {
    const smartEnabled = !!settings.timings.rateLimit.smartMerge.enabled;

    enableLineMerge.prop("disabled", smartEnabled);
    mergeLineCount.prop("disabled", smartEnabled);
    smartMergeSWT.toggleClass("hid", !smartEnabled).toggleClass("act", smartEnabled);
    syncFontCycleControls();
}
enableLineMerge.click(() => {
    settings.timings.rateLimit.mergeLines = enableLineMerge.prop("checked");
    syncMergeControls();
    saveSettings();
});
mergeLineCount.on("input", (e) => {
    e.preventDefault();
    let value = +mergeLineCount.val();

    if (isNaN(value) || value < 1) {
        mergeLineCount.css("color", "rgba(200, 0, 0, var(--alpha))");
        return;
    }

    mergeLineCount.css("color", "inherit");
    settings.timings.rateLimit.mergeLineCount = value;
    syncMergeControls();
    saveSettings();
});
enableSmartMerge.click(() => {
    const state = enableSmartMerge.prop("checked");

    settings.timings.rateLimit.smartMerge.enabled = state;
    saveSettings();

    syncMergeControls();
});
smartMergeHelp.click(() => {
    modal("Help", `
    <strong>Smart merging</strong> is an alternative to the fixed "Merge line count" above - instead of always combining a set number of lines, it decides how many lines to combine based on how long they are. While it's on, it replaces the fixed merge count entirely.<br><br>
    <strong>Max combined words:</strong> consecutive short lines keep getting added to the same status update as long as the running total stays at or under this many words.<br><br>
    <strong>Solo line word threshold:</strong> any single line longer than this many words is always sent on its own, never combined with neighboring lines - even if it would technically fit under the max above.<br><br>
    Example with the defaults (20 / 10): three short lines totaling 18 words get merged into one status. A 14-word line right after gets sent alone, since it's over the solo threshold.
    `);
});
smartMergeMaxWords.on("input", (e) => {
    e.preventDefault();
    let value = +smartMergeMaxWords.val();

    if (isNaN(value) || value < 1) {
        smartMergeMaxWords.css("color", "rgba(200, 0, 0, var(--alpha))");
        return;
    }

    smartMergeMaxWords.css("color", "inherit");
    settings.timings.rateLimit.smartMerge.maxCombinedWords = value;
    saveSettings();
});
smartMergeSoloThreshold.on("input", (e) => {
    e.preventDefault();
    let value = +smartMergeSoloThreshold.val();

    if (isNaN(value) || value < 1) {
        smartMergeSoloThreshold.css("color", "rgba(200, 0, 0, var(--alpha))");
        return;
    }

    smartMergeSoloThreshold.css("color", "inherit");
    settings.timings.rateLimit.smartMerge.soloWordThreshold = value;
    saveSettings();
});
function updatePlaybackSourceStatus() {
    if (settings.playback.source === "spotifyDiscord") {
        playbackSourceStatus.text("Uses the Spotify account linked under Discord Connections. It requires your Discord token, but does not use Spotify cookies, Client ID, Client Secret, or Spotify authorization.");
    } else if (settings.playback.source === "discordPresence") {
        playbackSourceStatus.text("Reads your \"Listening to Spotify\" activity from your Discord desktop sessions. No Spotify app/OAuth is needed, but Discord must be detecting Spotify and allowed to display it as your activity.");
    } else if (settings.playback.source === "youtube") {
        playbackSourceStatus.text("Reads YouTube or YouTube Music from the bundled browser extension. Videos use timed transcripts; YouTube Music searches your configured music lyric sources.");
    } else {
        playbackSourceStatus.text("Polls the Spotify Web API directly. Needs the Spotify app credentials in the Connection section above.");
    }
}
function playbackSourceLabel(source) {
    if (source === "spotifyDiscord") return "Spotify Discord Connection";
    if (source === "discordPresence") return "Discord presence";
    if (source === "youtube") return "YouTube / YouTube Music extension";

    return "Spotify API";
}
let lastNonYouTubePlaybackSource = "spotify";
function syncYouTubeModeControls() {
    const enabled = settings.playback.source === "youtube";

    youtubeModeEnabled.prop("checked", enabled);
    const musicActive = String(latestNowPlaying?.contentType || "").toLowerCase() === "youtubemusic";
    youtubeModeStatus.text(enabled
        ? (musicActive
            ? "On - YouTube Music is driving playback and lyrics are coming from your configured music sources."
            : "On - YouTube or YouTube Music can drive the sidebar, timing, and Discord status.")
        : `Off - playback is currently using ${playbackSourceLabel(settings.playback.source)}.`);
}
function syncYouTubeAutoDetectionControls(np = latestNowPlaying) {
    const enabled = !!settings.youtube?.autoDetection;

    youtubeAutoDetection.prop("checked", enabled);

    if (!enabled) {
        youtubeAutoDetectionStatus.text("Off - playback follows the manually selected source.");
    } else if (settings.playback.source === "youtube") {
        youtubeAutoDetectionStatus.text("Enabled, but manual YouTube mode is already selected and will remain active.");
    } else if (["youtube", "youtubeMusic"].includes(np?.playbackSource)) {
        youtubeAutoDetectionStatus.text(`Active - ${np?.playbackSource === "youtubeMusic" ? "YouTube Music" : "YouTube"} is temporarily driving playback because the selected music source is not playing.`);
    } else {
        youtubeAutoDetectionStatus.text(`Watching for YouTube - ${playbackSourceLabel(settings.playback.source)} stays prioritized and will be restored after YouTube stops for 10 seconds.`);
    }
}
function setPlaybackSource(source, persist = true) {
    const normalizedSource = ["spotify", "spotifyDiscord", "discordPresence", "youtube"].includes(source)
        ? source
        : "spotify";

    if (normalizedSource !== "youtube") {
        lastNonYouTubePlaybackSource = normalizedSource;
    }

    settings.playback.source = normalizedSource;
    playbackSourceSelect.val(normalizedSource);
    updatePlaybackSourceStatus();
    syncYouTubeModeControls();
    syncYouTubeAutoDetectionControls();

    if (persist) saveSettings();
}
playbackSourceSelect.on("change", () => {
    setPlaybackSource(playbackSourceSelect.val());
});
youtubeModeEnabled.on("change", () => {
    setPlaybackSource(youtubeModeEnabled.prop("checked")
        ? "youtube"
        : lastNonYouTubePlaybackSource);
});
youtubeAutoDetection.on("change", () => {
    if (!settings.youtube) settings.youtube = { autoDetection: false, transcriptApiKey: "", transcriptLanguage: "en", sendTimeOffset: 0, enableShortsTranscripts: true };
    settings.youtube.autoDetection = youtubeAutoDetection.prop("checked");
    syncYouTubeAutoDetectionControls();
    saveSettings();
});
youtubeAutoDetectionHelp.click(() => modal("Automatic YouTube detection", `
    When enabled, dihlyrics watches the bundled YouTube extension while continuing to monitor your selected music source.<br><br>
    If YouTube or YouTube Music is actively playing and the selected Spotify or Discord music source is not playing, the extension temporarily drives the sidebar, timing, playback controls, terminal, and Discord status. If both are playing, the selected music source always wins.<br><br>
    Regular YouTube uses transcripts when available. YouTube Music skips transcript fetching and uses the ordered lyric sources from the Sources tab.<br><br>
    After YouTube has not been playing for 10 seconds, dihlyrics restores the source selected in General. This does not overwrite that saved selection. If manual YouTube mode was already selected, it remains selected.
`));
youtubeTranscriptApiKey.on("change", () => {
    if (!settings.youtube) settings.youtube = { autoDetection: false, transcriptApiKey: "", transcriptLanguage: "en", sendTimeOffset: 0, enableShortsTranscripts: true };
    settings.youtube.transcriptApiKey = youtubeTranscriptApiKey.val().trim();
    saveSettings();
});
youtubeTranscriptLanguage.on("change", () => {
    if (!settings.youtube) settings.youtube = { autoDetection: false, transcriptApiKey: "", transcriptLanguage: "en", sendTimeOffset: 0, enableShortsTranscripts: true };
    settings.youtube.transcriptLanguage = youtubeTranscriptLanguage.val().trim() || "en";
    saveSettings();
});
youtubeEnableShortsTranscripts.on("change", () => {
    if (!settings.youtube) settings.youtube = { autoDetection: false, transcriptApiKey: "", transcriptLanguage: "en", sendTimeOffset: 0, enableShortsTranscripts: true };
    settings.youtube.enableShortsTranscripts = youtubeEnableShortsTranscripts.prop("checked");
    saveSettings();
});
youtubeSendTimeOffset.on("input", (e) => {
    e.preventDefault();
    const value = +youtubeSendTimeOffset.val();

    if (isNaN(value)) {
        youtubeSendTimeOffset.css("color", "rgba(200, 0, 0, var(--alpha))");
        return;
    }

    youtubeSendTimeOffset.css("color", "inherit");
    if (!settings.youtube) settings.youtube = { autoDetection: false, transcriptApiKey: "", transcriptLanguage: "en", sendTimeOffset: 0, enableShortsTranscripts: true };
    settings.youtube.sendTimeOffset = value;
    saveSettings();
});
playbackSourceHelp.click(() => {
    modal("Help", `
    Controls where dihlyrics gets "what song is playing right now" from.<br><br>
    <strong>Spotify API</strong> (default) - polls Spotify directly using the app credentials you set up in the Connection section. Most accurate and lowest latency.<br><br>
    <strong>Spotify Discord Connection</strong> - polls Spotify using the Spotify account already linked under Discord Connections. Only your Discord token is required; Spotify cookies, Client ID, Client Secret, and Spotify authorization are ignored. This relies on a private Discord connection endpoint and may need maintenance if Discord changes it.<br><br>
    <strong>Discord presence</strong> - instead of talking to Spotify directly, this reads the "Listening to Spotify" activity from your Discord desktop sessions over a read-only connection. No Spotify app is needed. Discord must be open, connected to Spotify, and allowed to display Spotify as your activity. Discord's activity can lag a few seconds, and pausing may make the activity disappear instead of producing a clean paused state.<br><br>
    <strong>YouTube / YouTube Music extension</strong> - reads the active video's or track's URL, timestamp, title, creator/artist, duration, artwork, and play/pause state. Regular YouTube uses timed transcripts; YouTube Music uses your normal music lyric sources. Install it with Chrome/Edge's Load unpacked button from the <code>youtube-extension</code> folder.<br><br>
    This only changes where song/timing info comes from - it doesn't affect which lyric sources are used, and it doesn't touch how your status gets sent (that's still the normal REST call either way).
    `);
});
pauseStatusHelp.click(() => modal("Help", `
    Stops dihlyrics from sending new Discord custom status updates while leaving playback tracking, lyric fetching, the terminal, and the panel running.<br><br>
    Use this when you want to temporarily keep your current Discord status without fully closing the app. Turning it off resumes normal status sends on the next lyric update.
`));
restartLyricStatusHelp.click(() => modal("Help", `
    Sends a restart request to the local app. It closes running <code>node.exe</code> processes and opens a fresh dihlyrics terminal with the saved settings.<br><br>
    This is useful after changing settings that need a clean background connection, like Gateway/WebSocket behavior or source setup. Save happens automatically before restart requests through the panel.
`));
settingsExperience.val(localStorage.getItem(SETTINGS_EXPERIENCE_KEY) || "classic");
headerSettingsExperience.val(settingsExperience.val());
function changeSettingsExperience(experience) {
    const destination = experience === "v2"
        ? "/settings-v2.html"
        : (experience === "v3" ? "/settings-v3.html" : "/");

    localStorage.setItem(SETTINGS_EXPERIENCE_KEY, experience);
    if (location.pathname !== destination) location.href = destination;
}
settingsExperience.on("change", () => {
    const experience = String(settingsExperience.val() || "classic");
    headerSettingsExperience.val(experience);
    changeSettingsExperience(experience);
});
headerSettingsExperience.on("change", () => {
    const experience = String(headerSettingsExperience.val() || "classic");
    settingsExperience.val(experience);
    changeSettingsExperience(experience);
});
profilesHelp.click(() => modal("Help", `
    Profiles save a snapshot of your current settings so you can switch between setups without rebuilding everything by hand.<br><br>
    A profile includes connection choices, status formatting, source order, Gateway settings, terminal/panel appearance, privacy/rules, song offsets, and cache reload settings. The profile list shows a summary of what each saved setup contains.
`));
communityProfilesHelp.click(() => modal("Community profiles", `
    Adds your profile to the community list shown in the Modern layout. Community sharing is enabled by default, and you can turn it off here at any time. Other dihlyrics users can see the display fields you enable and open a Discord-inspired profile preview.<br><br>
    The client resolves your profile locally, then uploads only your Discord user ID, selected public display fields, and current dihlyrics output. <strong>Your Discord token is never included.</strong><br><br>
    Community lyrics come directly from dihlyrics' local lyric timeline, not from your Discord custom status or activity. Discord is only used for song detection when <strong>Discord Presence</strong> is your selected playback source.<br><br>
    <strong>Match my dihlyrics Status and Rich Presence formatting</strong> makes the community lyric use your active output route, font, templates, regular/smart merging, and Rich Presence pair or merge settings. Turn it off to show every current lyric line individually, even when Rich Presence merging is enabled.<br><br>
    Smart Privacy takes priority and removes the song from community updates while a private rule is active. Turning sharing off removes your profile from the list; the host also expires clients that stop sending heartbeats.
`));

function syncCommunityProfileControls() {
    const enabled = !!settings.communityProfiles.enabled;
    communityProfileOptions.find("input").prop("disabled", !enabled);
    communityProfilesStatus.text(enabled
        ? "Sharing is on. Lyrics update live, with a short polling fallback if the stream reconnects."
        : "Private. Your profile is not being published.");
}

communityProfilesEnabled.on("change", () => {
    settings.communityProfiles.enabled = communityProfilesEnabled.prop("checked");
    syncCommunityProfileControls();
    saveSettings(true);
});
communityProfilesShowAvatar.on("change", () => {
    settings.communityProfiles.showAvatar = communityProfilesShowAvatar.prop("checked");
    saveSettings(true);
});
communityProfilesShowEffects.on("change", () => {
    settings.communityProfiles.showProfileEffects = communityProfilesShowEffects.prop("checked");
    saveSettings(true);
});
communityProfilesShowStatus.on("change", () => {
    settings.communityProfiles.showStatus = communityProfilesShowStatus.prop("checked");
    saveSettings(true);
});
communityProfilesMatchOutput.on("change", () => {
    settings.communityProfiles.mirrorOutputSettings = communityProfilesMatchOutput.prop("checked");
    saveSettings(true);
});
communityProfilesShowSong.on("change", () => {
    settings.communityProfiles.showCurrentSong = communityProfilesShowSong.prop("checked");
    saveSettings(true);
});
noLyricsHelp.click(() => modal("Help", `
    Controls what dihlyrics does when a song is detected but no synced lyric lines are available.<br><br>
    <strong>Do nothing</strong> leaves Discord alone. <strong>Show song title</strong> or <strong>Show artist + song</strong> sends a simple fallback. <strong>Custom fallback</strong> lets you use variables like <code>{song_name}</code>, <code>{song_author}</code>, and <code>{album}</code>. <strong>Clear Discord status</strong> removes your custom status instead.
`));
statusEmojisHelp.click(() => modal("Help", `
    Lets dihlyrics choose the status emoji based on playback state instead of always using one emoji.<br><br>
    <strong>Playing</strong> is used for normal lyric updates, <strong>Paused</strong> is used when playback is paused, <strong>No lyrics</strong> is used for fallback/no-lyrics behavior, and <strong>Fallback</strong> is used when nothing more specific applies. You can use Unicode emoji or Discord custom emoji codes.
`));
profileColorHelp.click(() => modal("Album profile colors", `
    Uses the current song's album cover to create a primary and accent color for your Discord profile theme.<br><br>
    A song counts only after your chosen number of <strong>active playback seconds</strong>. Paused time and quickly skipped tracks do not count, and YouTube videos, Shorts, podcasts, and episodes are always excluded. The counter is saved across dihlyrics restarts.<br><br>
    <strong>Change after</strong> controls how many qualifying songs pass between updates; the default is 50. The qualifying duration also defaults to 50 seconds, but both settings can be lowered. <strong>Accent hue shift</strong> controls how different the secondary color is from the album's main color.<br><br>
    <strong>Shift color now</strong> immediately uses the current music song's album art without waiting for either counter. A successful manual shift resets the automatic song counter.<br><br>
    Discord profile themes generally require full Nitro. If Discord rejects the update, lyric delivery continues normally and the next qualifying song retries the color change.
`));
statusFlashHelp.click(() => modal("Help", `
    Cycles your Discord presence state while keeping the same lyric text. For example, it can rotate between online, idle, and do-not-disturb on an interval.<br><br>
    Gateway/WebSocket mode must be enabled for this to work. Keep the interval reasonable; Discord presence changes can take a few seconds to show to other users.
`));
smartPrivacyHelp.click(() => modal("Help", `
    Automatically hides or changes your status for tracks you do not want shown publicly.<br><br>
    It can react to explicit Spotify tracks, podcasts/episodes, blocked artists, or blocked words. When a match happens, dihlyrics can either show your private status text or skip sending status updates for that song.
`));
songRulesHelp.click(() => modal("Help", `
    Per-song rules are overrides for specific song title and artist matches.<br><br>
    Use them when one track needs special behavior: normal updates, private mode, skip status updates, a one-off emoji, or a custom template. These rules are checked before the general status behavior so specific songs can be handled differently.
`));
songOffsetsHelp.click(() => modal("Help", `
    Saves timing fixes for individual songs. The saved offset is added on top of your regular Send time offset only when that exact song and artist are playing.<br><br>
    This is useful when one song's lyric source is consistently early or late, but your normal global offset works for everything else.
`));
terminalHelp.click(() => modal("Help", `
    Controls what the terminal renderer shows while dihlyrics is running.<br><br>
    You can resize album art, reorder/hide terminal sections, change refresh speed, and pick terminal colors. The terminal settings only affect the launcher window, not your Discord status or the browser panel.
`));
terminalPresetsHelp.click(() => modal("Help", `
    Presets quickly apply a full terminal layout: visible sections, section order, album art size, refresh rate, and colors.<br><br>
    Changing any terminal setting by hand turns the preset into a custom setup, so you can use presets as a starting point and then tweak them.
`));
panelThemesHelp.click(() => modal("Help", `
    Changes the look of the settings panel while keeping the same controls and draggable tabs.<br><br>
    Themes are visual only. They do not affect the Now Playing lyrics sidebar layout, Discord status text, terminal output, or cache/source behavior.
`));
albumAdaptiveHelp.click(() => modal("Help", `
    Pulls an accent color from the current album cover and applies it to the settings panel theme.<br><br>
    Strength controls how strongly the album color affects the panel accent. If the cover cannot be read by the browser, dihlyrics falls back to the selected panel theme color.
`));
cacheReloadHelp.click(() => modal("Help", `
    Rechecks cached lyrics after you have listened to the same song a set number of times. A listen is recorded only after at least one minute of active playback; quickly skipped songs do not count. This can replace stale or low-quality cached lyrics if a better source result becomes available later.<br><br>
    Exempt songs are protected from normal rechecks, which is useful for hand-edited cache files or songs where the old cache is better than what sources currently return. Empty cache files always search again, even if the song is exempt.
`));
researchCurrentSongHelp.click(() => modal("Manual lyric re-search", `
    Searches every enabled lyric source for the song that is playing now, without waiting for the configured listen count.<br><br>
    Every usable result is shown separately. Expand a source to preview its timed lyrics, then choose which result to save. Searching alone never changes the cache. When you select a result, the previous cache is backed up and the live lyrics update immediately. If the current song is exempt, dihlyrics asks for confirmation before searching.
`));
undoCacheOverwriteHelp.click(() => modal("Help", `
    Before dihlyrics overwrites a cache file, it saves the previous version as a backup beside it.<br><br>
    If a cache reload replaces lyrics you wanted to keep, click this while that song is current. It restores the previous cache file and updates the current lyrics state immediately.
`));
function updateGatewayStatus(runtime) {
    if (!settings.gateway.enabled) {
        gatewayStatus.text("Off").css("color", "inherit");
        return;
    }

    if (!runtime) {
        gatewayStatus.text("Enabled - restart dihlyrics if it does not connect.").css("color", "rgba(220, 180, 80, var(--alpha))");
        return;
    }

    if (runtime.connected) {
        const queueText = runtime.pendingStatus
            ? ` - latest update queued (${Math.max(0, Number(runtime.nextSendInMs) || 0)}ms)`
            : "";

        gatewayStatus.text(`Connected - ${runtime.recentSends || 0}/5 sends in the last 20s${queueText}`).css("color", "rgba(0, 200, 0, var(--alpha))");
    } else if (runtime.reconnecting) {
        gatewayStatus.text("Reconnecting...").css("color", "rgba(220, 180, 80, var(--alpha))");
    } else {
        gatewayStatus.text("Disconnected").css("color", "rgba(200, 0, 0, var(--alpha))");
    }
}
function syncStatusOutputControls() {
    const mode = settings.statusOutput.mode || "status";
    const videoMode = settings.statusOutput.youtubeVideoMode || "follow";
    const modes = [mode, videoMode];
    const usesRichPresence = modes.some(value => ["richPresence", "both", "alternate"].includes(value));
    const usesAlternate = modes.includes("alternate");
    const applicationId = String(settings.statusOutput.richPresenceApplicationId || "").trim();
    const pairMode = ["pair", "wheel"].includes(settings.statusOutput.richPresenceDisplayMode || "pair");

    richPresenceSettings.toggleClass("hid", !usesRichPresence).toggleClass("act", usesRichPresence);
    alternateOutputSettings.toggleClass("hid", !usesAlternate).toggleClass("act", usesAlternate);
    richPresenceMerge.prop("disabled", pairMode);
    richPresenceMergeSettings
        .toggleClass("hid", pairMode || !settings.statusOutput.richPresenceMerge)
        .toggleClass("act", !pairMode && !!settings.statusOutput.richPresenceMerge);

    if (!usesRichPresence) {
        richPresenceStatus.text("Rich Presence is not selected.").css("color", "inherit");
    } else if (!/^\d{16,22}$/.test(applicationId)) {
        richPresenceStatus.text("Enter a valid Discord application ID. Custom status will be used as a fallback until then.").css("color", "rgba(220, 180, 80, var(--alpha))");
    } else {
        richPresenceStatus.text("Configured. Discord desktop will connect when the next lyric is ready.").css("color", "rgba(0, 200, 0, var(--alpha))");
    }
    syncFontCycleControls();
}
function updateAlternateOutputStatus(runtime) {
    if (![settings.statusOutput.mode, settings.statusOutput.youtubeVideoMode].includes("alternate")) return;
    if (runtime?.outputMode && runtime.outputMode !== "alternate") {
        alternateOutputStatus.text("Current playback uses a fixed output mode.").css("color", "inherit");
        return;
    }

    if (!runtime || !runtime.outputRoute) {
        alternateOutputStatus.text("Waiting for playback...").css("color", "inherit");
        return;
    }

    const routeLabel = runtime.outputRoute === "richPresence" ? "Rich Presence" : "Custom status";
    const position = Math.max(1, Number(runtime.outputBlockPosition) || 1);
    const blockSize = Math.max(1, Number(runtime.outputBlockSize) || 1);
    const listened = Math.max(0, Number(runtime.outputSongListenSeconds) || 0);
    const progress = runtime.outputSongQualified
        ? "qualified; switches/counts when the next song begins"
        : `${Math.min(60, listened)}/60 seconds heard`;

    alternateOutputStatus
        .text(`${routeLabel} ${position}/${blockSize} - ${progress}`)
        .css("color", runtime.outputSongQualified ? "rgba(0, 200, 0, var(--alpha))" : "inherit");
}
statusOutputMode.on("change", () => {
    settings.statusOutput.mode = statusOutputMode.val();
    syncStatusOutputControls();
    saveSettings();
});
youtubeVideoOutputMode.on("change", () => {
    settings.statusOutput.youtubeVideoMode = youtubeVideoOutputMode.val();
    syncStatusOutputControls();
    saveSettings();
});
suppressRepeatingLines.on("change", () => {
    settings.statusOutput.suppressRepeatingLines = suppressRepeatingLines.prop("checked");
    saveSettings();
});
richPresenceApplicationId.on("input", () => {
    settings.statusOutput.richPresenceApplicationId = richPresenceApplicationId.val().trim();
    syncStatusOutputControls();
    saveSettings();
});
richPresenceAlbumArt.on("change", () => {
    settings.statusOutput.richPresenceAlbumArt = richPresenceAlbumArt.prop("checked");
    saveSettings();
});
richPresenceDisplayMode.on("change", () => {
    settings.statusOutput.richPresenceDisplayMode = richPresenceDisplayMode.val();
    syncStatusOutputControls();
    saveSettings();
});
richPresenceDisplayModeHelp.click(() => modal("Rich Presence lyric layout", `
    <strong>Focused pair</strong> displays the current lyric in bold with the upcoming lyric beneath it. Pairs advance as complete, non-overlapping groups (lines 1 + 2, then 3 + 4), reducing unnecessary Rich Presence updates. On the final unpaired lyric, it shows the previous line above the bold current line so two lyric rows remain visible.<br><br>
    <strong>Classic text</strong> keeps the original Rich Presence layout and allows consecutive lines to be merged.
`));
richPresenceMerge.on("change", () => {
    settings.statusOutput.richPresenceMerge = richPresenceMerge.prop("checked");
    syncStatusOutputControls();
    saveSettings();
});
richPresenceMergeLineCount.on("input", () => {
    const value = Number(richPresenceMergeLineCount.val());

    if (!Number.isInteger(value) || value < 2 || value > 10) {
        richPresenceMergeLineCount.css("color", "rgba(200, 0, 0, var(--alpha))");
        return;
    }

    richPresenceMergeLineCount.css("color", "inherit");
    settings.statusOutput.richPresenceMergeLineCount = value;
    syncStatusOutputControls();
    saveSettings();
});
richPresenceMergeHelp.click(() => modal("Rich Presence merging", `
    Classic layout only. This merges consecutive lyrics in Rich Presence. The regular and smart merging controls in Timings & Merging continue to control custom status independently.<br><br>
    Each merged group is consumed in full before the next group begins, so lines do not slide from one Rich Presence update into the next. In <strong>Both</strong> mode, each output keeps its own line history, so enabling this will not make custom status skip lines. Repeated lines remain visible inside merged Rich Presence activities.
`));
alternateStartsWith.on("change", () => {
    settings.statusOutput.alternateStartsWith = alternateStartsWith.val();
    saveSettings();
});
function bindPositiveSongCount(input, key) {
    input.on("input", () => {
        const value = Number(input.val());

        if (!Number.isInteger(value) || value < 1 || value > 999) {
            input.css("color", "rgba(200, 0, 0, var(--alpha))");
            return;
        }

        input.css("color", "inherit");
        settings.statusOutput[key] = value;
        saveSettings();
    });
}
bindPositiveSongCount(statusOutputSongCount, "statusSongCount");
bindPositiveSongCount(richPresenceSongCount, "richPresenceSongCount");
statusOutputHelp.click(() => modal("Status and Rich Presence", `
    <strong>Custom status only</strong> uses the existing REST or Gateway status sender.<br><br>
    <strong>Rich Presence only</strong> shows lyrics as a Discord activity through the local desktop client, without consuming custom-status REST requests.<br><br>
    <strong>Both</strong> keeps the custom status and Rich Presence synchronized. <strong>Alternate</strong> routes complete songs or videos in configurable blocks, such as five through custom status and then three through Rich Presence.<br><br>
    Rich Presence needs a Discord application ID. Create an application in the Discord Developer Portal, copy its Application ID, and paste it here. The ID is public configuration, not a secret. Discord's desktop app must be running. The application name becomes the activity name; the lyric, song, artist, and progress remain dynamic.
`));
suppressRepeatingLinesHelp.click(() => modal("Repeated lyric lines", `
    When line merging is off, consecutive timestamped lines with exactly the same visible lyric are sent only once. This saves requests because the status would otherwise look unchanged.<br><br>
    Regular merging and smart merging preserve repeated lines so a combined multi-line status can still show every repetition.
`));
gatewayEnabled.click(() => {
    settings.gateway.enabled = gatewayEnabled.prop("checked");
    saveSettings();
    updateGatewayStatus(null);
    syncAdaptiveRateLimitControls();
});
gatewayPresenceStatus.on("change", () => {
    settings.gateway.presenceStatus = gatewayPresenceStatus.val();
    saveSettings();
});
gatewayMinInterval.on("input", (e) => {
    e.preventDefault();
    let value = +gatewayMinInterval.val();

    if (isNaN(value) || value < 0) {
        gatewayMinInterval.css("color", "rgba(200, 0, 0, var(--alpha))");
        return;
    }

    gatewayMinInterval.css("color", "inherit");
    settings.gateway.minIntervalMs = value;
    saveSettings();
});
gatewayHelp.click(() => {
    modal("Gateway WebSocket", `
    When enabled, dihlyrics opens a Discord Gateway WebSocket and sends custom status updates over that connection. While Discord's presence limit is full, the newest lyric is held in a latest-wins queue and sent as soon as a slot opens. Waiting updates stay on Gateway instead of falling back to REST.<br><br>
    <strong>Min send interval</strong> is an extra local floor between Gateway status sends. Discord still limits presence updates to 5 per 20 seconds, so setting this to 0 removes only dihlyrics' extra delay, not Discord's limit.<br><br>
    <strong>Status flash</strong> keeps the current dihlyrics status text and cycles your presence state through the selected presets while playback is active. It shares the Gateway allowance and gives queued lyrics priority. The restore option is applied when playback stops.<br><br>
    REST is used only when Gateway is disabled or cannot be used, not simply because the next Gateway send is waiting.<br><br>
    Changing this setting saves immediately. Restart dihlyrics after toggling the WebSocket on or off so the background connection starts cleanly.
    `);
});
function updateStatusFlashButtons() {
    const states = Array.isArray(settings.statusFlash.states) && settings.statusFlash.states.length
        ? settings.statusFlash.states
        : ["online", "idle", "dnd"];

    $(".presence-state-btn").each((_, button) => {
        const btn = $(button);
        btn.toggleClass("active", states.includes(btn.data("state")));
    });
}
statusFlashEnabled.click(() => {
    settings.statusFlash.enabled = statusFlashEnabled.prop("checked");
    saveSettings();
});
statusFlashInterval.on("input", (e) => {
    e.preventDefault();
    let value = +statusFlashInterval.val();

    if (isNaN(value) || value < 300) {
        statusFlashInterval.css("color", "rgba(200, 0, 0, var(--alpha))");
        return;
    }

    statusFlashInterval.css("color", "inherit");
    settings.statusFlash.intervalMs = value;
    saveSettings();
});
statusFlashRestore.on("change", () => {
    settings.statusFlash.restoreStatus = statusFlashRestore.val() || "";
    saveSettings();
});
$(".presence-state-btn").click((e) => {
    const state = $(e.currentTarget).data("state");
    const states = Array.isArray(settings.statusFlash.states) ? [...settings.statusFlash.states] : ["online", "idle", "dnd"];
    const index = states.indexOf(state);

    if (index === -1) {
        states.push(state);
    } else {
        if (states.length <= 1) return modal("Status flash", "At least one cycle state must stay selected.", { descriptionTextColor: "rgba(200, 0, 0, var(--alpha))" });
        states.splice(index, 1);
    }

    const order = ["online", "idle", "dnd", "invisible"];
    settings.statusFlash.states = order.filter((candidate) => states.includes(candidate));
    updateStatusFlashButtons();
    saveSettings();
});
function renderTerminalSectionsList() {
    terminalSectionsList.empty();

    if (!Array.isArray(settings.terminal.sectionOrder)) settings.terminal.sectionOrder = [...DEFAULT_TERMINAL_SECTION_ORDER];

    for (const section of DEFAULT_TERMINAL_SECTION_ORDER) {
        if (!settings.terminal.sectionOrder.includes(section)) settings.terminal.sectionOrder.push(section);
    }

    settings.terminal.sectionOrder = settings.terminal.sectionOrder.filter((section) => TERMINAL_SECTION_LABELS[section]);

    settings.terminal.sectionOrder.forEach((section, i) => {
        const enableKey = TERMINAL_SECTION_ENABLE_KEYS[section];
        const row = $(`
        <div class="source-item" draggable="true" data-section="${section}">
            <span class="drag-handle">::</span>
            <span class="source-position">${i + 1}</span>
            <input type="checkbox" class="terminal-section-enable-checkbox" ${settings.terminal[enableKey] ? "checked" : ""}>
            <span class="source-name">${TERMINAL_SECTION_LABELS[section]}</span>
        </div>
        `);

        row.find(".terminal-section-enable-checkbox").on("change", (e) => {
            settings.terminal[enableKey] = $(e.target).prop("checked");
            settings.terminal.preset = "custom";
            saveSettings();
            renderTerminalPresets();
        });

        row.on("dragstart", (e) => {
            e.originalEvent.dataTransfer.effectAllowed = "move";
            e.originalEvent.dataTransfer.setData("text/plain", section);
            row.addClass("dragging");
        });
        row.on("dragend", () => {
            row.removeClass("dragging");
            $(".terminal-sections-list .source-item").removeClass("drag-over");
        });
        row.on("dragover", (e) => {
            e.preventDefault();
            row.addClass("drag-over");
        });
        row.on("dragleave", () => row.removeClass("drag-over"));
        row.on("drop", (e) => {
            e.preventDefault();
            row.removeClass("drag-over");

            const draggedSection = e.originalEvent.dataTransfer.getData("text/plain");
            if (!draggedSection || draggedSection === section) return;

            const order = settings.terminal.sectionOrder;
            const fromIndex = order.indexOf(draggedSection);
            const toIndex = order.indexOf(section);
            if (fromIndex === -1 || toIndex === -1) return;

            order.splice(fromIndex, 1);
            order.splice(toIndex, 0, draggedSection);

            settings.terminal.preset = "custom";
            saveSettings();
            renderTerminalSectionsList();
            renderTerminalPresets();
        });

        terminalSectionsList.append(row);
    });
}
function bindTerminalNumber(el, key, min, max) {
    el.on("input", (e) => {
        e.preventDefault();
        let value = +el.val();

        if (isNaN(value) || value < min || value > max) {
            el.css("color", "rgba(200, 0, 0, var(--alpha))");
            return;
        }

        el.css("color", "inherit");
        settings.terminal[key] = value;
        settings.terminal.preset = "custom";
        saveSettings();
        renderTerminalPresets();
    });
}
function bindTerminalColor(el, key) {
    el.on("input", () => {
        settings.terminal[key] = el.val();
        settings.terminal.preset = "custom";
        saveSettings();
        renderTerminalPresets();
    });
}
function syncTerminalControls() {
    terminalAlbumArtWidth.val(settings.terminal.albumArtWidth != null ? settings.terminal.albumArtWidth : 28);
    terminalRefreshMs.val(settings.terminal.refreshMs != null ? settings.terminal.refreshMs : 1000);
    terminalBackgroundColor.val(settings.terminal.backgroundColor || "#121314");
    terminalTextColor.val(settings.terminal.textColor || "#e8ebf0");
    terminalAccentColor.val(settings.terminal.accentColor || "#50c882");
    renderTerminalSectionsList();
    renderTerminalPresets();
}
function renderTerminalPresets() {
    terminalPresetsList.empty();

    Object.keys(TERMINAL_PRESETS).forEach((id) => {
        const preset = TERMINAL_PRESETS[id];
        const card = $(`
        <div class="preset-card ${settings.terminal.preset === id ? "active" : ""}">
            <span class="preset-card-title">${preset.name}</span>
            <span class="preset-card-description">${preset.description}</span>
            <button class="button1 action-button">Apply terminal preset</button>
        </div>
        `);

        card.find("button").click(() => {
            settings.terminal = $.extend(true, settings.terminal, preset.terminal);
            saveSettings();
            syncTerminalControls();
        });

        terminalPresetsList.append(card);
    });
}
resetTerminalSections.click(() => {
    settings.terminal.sectionOrder = [...DEFAULT_TERMINAL_SECTION_ORDER];
    settings.terminal.preset = "custom";
    saveSettings();
    renderTerminalSectionsList();
    renderTerminalPresets();
});
bindTerminalNumber(terminalAlbumArtWidth, "albumArtWidth", 8, 64);
bindTerminalNumber(terminalRefreshMs, "refreshMs", 250, 10000);
bindTerminalColor(terminalBackgroundColor, "backgroundColor");
bindTerminalColor(terminalTextColor, "textColor");
bindTerminalColor(terminalAccentColor, "accentColor");
let weatherRefreshTimer = null;
let weatherFetchPromise = null;
let lastWeatherFetchAt = 0;
let lastWeatherEffect = "";
function ensureWeatherSettings() {
    if (!settings.panelTheme.weather) {
        settings.panelTheme.weather = {
            location: "",
            displayName: "",
            latitude: null,
            longitude: null,
            timezone: "",
            temperatureUnit: "celsius"
        };
    }

    if (!["celsius", "fahrenheit"].includes(settings.panelTheme.weather.temperatureUnit)) {
        settings.panelTheme.weather.temperatureUnit = "celsius";
    }

    return settings.panelTheme.weather;
}
function weatherCondition(code, current) {
    if (code >= 95) return { effect: "storm", label: "Thunderstorm" };
    if ((code >= 71 && code <= 77) || code === 85 || code === 86 || Number(current.snowfall) > 0) {
        return { effect: "snow", label: "Snow" };
    }
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || Number(current.rain) > 0 || Number(current.showers) > 0) {
        return { effect: "rain", label: "Rain" };
    }
    if (code === 45 || code === 48) return { effect: "fog", label: "Fog" };
    if (code >= 1 && code <= 3) return { effect: "cloudy", label: code === 3 ? "Overcast" : "Cloudy" };

    return { effect: "clear", label: "Clear" };
}
function weatherPhase(currentTime, sunrise, sunset, isDay) {
    const time = Number(currentTime) * 1000;
    const sunriseTime = Number(sunrise) * 1000;
    const sunsetTime = Number(sunset) * 1000;
    const transitionWindow = 45 * 60 * 1000;

    if (Number.isFinite(time) && Number.isFinite(sunriseTime) && Math.abs(time - sunriseTime) <= transitionWindow) return "sunrise";
    if (Number.isFinite(time) && Number.isFinite(sunsetTime) && Math.abs(time - sunsetTime) <= transitionWindow) return "sunset";

    return Number(isDay) === 1 ? "day" : "night";
}
function buildWeatherParticles(effect) {
    if (lastWeatherEffect === effect) return;

    lastWeatherEffect = effect;
    weatherPrecipitation.empty();

    const particleType = effect === "snow" ? "snow" : (effect === "rain" || effect === "storm" ? "rain" : "");
    if (!particleType) return;

    const count = particleType === "snow" ? 54 : 78;
    const fragment = document.createDocumentFragment();

    for (let index = 0; index < count; index++) {
        const particle = document.createElement("span");
        const left = ((index * 37) % 101) + ((index % 4) * .17);
        const duration = particleType === "snow"
            ? 6 + ((index * 19) % 80) / 10
            : .65 + ((index * 13) % 55) / 100;
        const delay = -((index * 29) % 120) / 10;

        particle.className = particleType === "snow" ? "weather-snow-flake" : "weather-rain-drop";
        particle.style.left = `${left}%`;
        particle.style.setProperty("--fall-duration", `${duration}s`);
        particle.style.setProperty("--fall-delay", `${delay}s`);
        if (particleType === "snow") particle.style.setProperty("--flake-size", `${4 + ((index * 7) % 7)}px`);
        fragment.appendChild(particle);
    }

    weatherPrecipitation[0].appendChild(fragment);
}
function applyWeatherVisual(payload) {
    const current = payload.current || {};
    const daily = payload.daily || {};
    const code = Number(current.weather_code) || 0;
    const condition = weatherCondition(code, current);
    const phase = weatherPhase(current.time, daily.sunrise?.[0], daily.sunset?.[0], current.is_day);
    const cloudCover = Math.max(0, Math.min(100, Number(current.cloud_cover) || 0));
    const cloudOpacity = Math.max(.08, Math.min(.92, .12 + (cloudCover / 115)));

    weatherSky
        .removeClass("weather-phase-day weather-phase-night weather-phase-sunrise weather-phase-sunset weather-condition-clear weather-condition-cloudy weather-condition-rain weather-condition-snow weather-condition-fog weather-condition-storm")
        .addClass(`weather-phase-${phase} weather-condition-${condition.effect}`)
        .css("--weather-cloud-opacity", cloudOpacity);
    menu.attr("data-weather-phase", phase).attr("data-weather-condition", condition.effect);
    buildWeatherParticles(condition.effect);

    const weather = ensureWeatherSettings();
    const temperature = Number(current.temperature_2m);
    const temperatureUnit = payload.current_units?.temperature_2m || "";
    const temperatureText = Number.isFinite(temperature) ? `, ${Math.round(temperature)}${temperatureUnit}` : "";
    weatherLocationStatus
        .text(`Current weather: ${condition.label}${temperatureText}. Updated now.`)
        .css("color", "inherit");
}
async function refreshDynamicWeather(force = false) {
    const weather = ensureWeatherSettings();
    const hasCoordinates = weather.latitude !== null
        && weather.latitude !== ""
        && weather.longitude !== null
        && weather.longitude !== "";
    const latitude = Number(weather.latitude);
    const longitude = Number(weather.longitude);

    if (!hasCoordinates || !Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        const localHour = new Date().getHours();
        const fallbackPhase = localHour >= 6 && localHour < 18 ? "day" : "night";

        weatherSky
            .removeClass("weather-phase-day weather-phase-night weather-phase-sunrise weather-phase-sunset weather-condition-clear weather-condition-cloudy weather-condition-rain weather-condition-snow weather-condition-fog weather-condition-storm")
            .addClass(`weather-phase-${fallbackPhase} weather-condition-clear`)
            .css("--weather-cloud-opacity", .16);
        menu.attr("data-weather-phase", fallbackPhase).attr("data-weather-condition", "clear");
        buildWeatherParticles("clear");
        weatherLocationStatus.text("Set a location to use the Dynamic Weather panel theme.").css("color", "inherit");
        return false;
    }
    if (!force && Date.now() - lastWeatherFetchAt < 10 * 60 * 1000) return true;
    if (weatherFetchPromise) return weatherFetchPromise;

    weatherFetchPromise = (async () => {
        try {
            const query = new URLSearchParams({
                latitude: String(latitude),
                longitude: String(longitude),
                current: "temperature_2m,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,wind_speed_10m",
                daily: "sunrise,sunset",
                timezone: "auto",
                timeformat: "unixtime",
                temperature_unit: weather.temperatureUnit === "fahrenheit" ? "fahrenheit" : "celsius",
                forecast_days: "1"
            });
            const response = await fetch(`https://api.open-meteo.com/v1/forecast?${query}`);

            if (!response.ok) throw new Error(`Weather service returned HTTP ${response.status}`);

            const payload = await response.json();
            lastWeatherFetchAt = Date.now();
            applyWeatherVisual(payload);

            return true;
        } catch (error) {
            weatherLocationStatus
                .text(`Could not update weather: ${error.message || error}`)
                .css("color", "rgba(255, 150, 150, var(--alpha))");
            return false;
        } finally {
            weatherFetchPromise = null;
        }
    })();

    return weatherFetchPromise;
}
function scheduleWeatherRefresh() {
    if (weatherRefreshTimer) clearInterval(weatherRefreshTimer);
    weatherRefreshTimer = null;

    if ((settings.panelTheme.theme || "standard") !== "weather") return;

    void refreshDynamicWeather();
    weatherRefreshTimer = setInterval(() => void refreshDynamicWeather(true), 15 * 60 * 1000);
}
let weatherSearchTimer = null;
let weatherSearchController = null;
let weatherSuggestions = [];
let weatherActiveSuggestion = -1;
function weatherSuggestionParts(result) {
    const primary = String(result.name || result.postcodes?.[0] || "Unknown location");
    const details = [result.admin1, result.admin2, result.country, result.postcodes?.[0]]
        .filter(Boolean)
        .filter((value, index, list) => list.indexOf(value) === index && value !== primary);

    return { primary, secondary: details.join(", ") };
}
function closeWeatherSuggestions() {
    weatherLocationSuggestions.empty().addClass("hid");
    weatherLocation.attr("aria-expanded", "false").removeAttr("aria-activedescendant");
    weatherActiveSuggestion = -1;
}
function setActiveWeatherSuggestion(index) {
    if (!weatherSuggestions.length) return;

    weatherActiveSuggestion = (index + weatherSuggestions.length) % weatherSuggestions.length;
    const options = weatherLocationSuggestions.find(".weather-location-suggestion");

    options.removeClass("active").attr("aria-selected", "false");
    const active = options.eq(weatherActiveSuggestion);
    active.addClass("active").attr("aria-selected", "true");
    weatherLocation.attr("aria-activedescendant", active.attr("id"));
    active[0]?.scrollIntoView({ block: "nearest" });
}
function renderWeatherSuggestions(results, emptyMessage = "No matching locations found.") {
    weatherSuggestions = Array.isArray(results) ? results : [];
    weatherLocationSuggestions.empty().removeClass("hid");
    weatherLocation.attr("aria-expanded", "true");
    weatherActiveSuggestion = -1;

    if (!weatherSuggestions.length) {
        weatherLocationSuggestions.append($("<span>").addClass("weather-suggestion-empty").text(emptyMessage));
        return;
    }

    weatherSuggestions.forEach((result, index) => {
        const parts = weatherSuggestionParts(result);
        const option = $("<button>", {
            type: "button",
            id: `weather-location-option-${index}`,
            class: "weather-location-suggestion",
            role: "option",
            "aria-selected": "false"
        });

        option.append($("<span>").addClass("weather-suggestion-name").text(parts.primary));
        if (parts.secondary) option.append($("<span>").addClass("weather-suggestion-detail").text(parts.secondary));
        option.on("mousedown", (event) => event.preventDefault());
        option.on("click", () => void selectWeatherSuggestion(index));
        weatherLocationSuggestions.append(option);
    });
}
async function fetchWeatherSuggestions(location, count = 7, signal) {
    const query = new URLSearchParams({ name: location, count: String(count), language: "en", format: "json" });
    const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${query}`, { signal });

    if (!response.ok) throw new Error(`Location service returned HTTP ${response.status}`);

    const payload = await response.json();
    return Array.isArray(payload.results) ? payload.results : [];
}
async function saveWeatherSuggestion(result) {
    if (!result || !Number.isFinite(Number(result.latitude)) || !Number.isFinite(Number(result.longitude))) {
        weatherLocationStatus.text("That location did not include usable coordinates.").css("color", "rgba(255, 150, 150, var(--alpha))");
        return;
    }

    const parts = weatherSuggestionParts(result);
    const displayName = [parts.primary, parts.secondary].filter(Boolean).join(", ");

    settings.panelTheme.weather = {
        location: displayName,
        displayName,
        latitude: Number(result.latitude),
        longitude: Number(result.longitude),
        timezone: String(result.timezone || ""),
        temperatureUnit: ensureWeatherSettings().temperatureUnit
    };
    weatherLocation.val(displayName);
    closeWeatherSuggestions();
    lastWeatherFetchAt = 0;
    saveSettings();
    weatherLocationStatus.text("Location saved. Loading current weather...").css("color", "inherit");
    await refreshDynamicWeather(true);
}
async function selectWeatherSuggestion(index) {
    const result = weatherSuggestions[index];
    if (!result) return;

    await saveWeatherSuggestion(result);
}
async function searchWeatherLocations() {
    const location = String(weatherLocation.val() || "").trim();

    if (location.length < 2) {
        weatherSuggestions = [];
        closeWeatherSuggestions();
        return;
    }

    weatherSearchController?.abort();
    weatherSearchController = new AbortController();
    renderWeatherSuggestions([], "Searching...");

    try {
        const results = await fetchWeatherSuggestions(location, 7, weatherSearchController.signal);
        renderWeatherSuggestions(results);
    } catch (error) {
        if (error.name === "AbortError") return;
        renderWeatherSuggestions([], "Location suggestions are temporarily unavailable.");
    }
}
async function updateWeatherLocation() {
    const location = String(weatherLocation.val() || "").trim();

    if (location.length < 2) {
        weatherLocationStatus.text("Enter a city, region, country, or postal code.").css("color", "rgba(255, 150, 150, var(--alpha))");
        return;
    }

    weatherLocationUpdate.prop("disabled", true).text("Finding location...");
    weatherLocationStatus.text("Finding location...").css("color", "inherit");

    try {
        const results = await fetchWeatherSuggestions(location, 1);
        if (!results.length) throw new Error("No matching location was found");
        await saveWeatherSuggestion(results[0]);
    } catch (error) {
        weatherLocationStatus
            .text(`Could not save location: ${error.message || error}`)
            .css("color", "rgba(255, 150, 150, var(--alpha))");
    } finally {
        weatherLocationUpdate.prop("disabled", false).text("Update weather");
    }
}
weatherLocationUpdate.on("click", () => void updateWeatherLocation());
weatherTemperatureUnit.on("change", () => {
    const weather = ensureWeatherSettings();

    weather.temperatureUnit = weatherTemperatureUnit.val() === "fahrenheit" ? "fahrenheit" : "celsius";
    lastWeatherFetchAt = 0;
    saveSettings();
    void refreshDynamicWeather(true);
});
weatherLocation.on("input", () => {
    clearTimeout(weatherSearchTimer);
    weatherSearchTimer = setTimeout(() => void searchWeatherLocations(), 280);
});
weatherLocation.on("keydown", (event) => {
    if (event.key === "ArrowDown" && weatherSuggestions.length) {
        event.preventDefault();
        setActiveWeatherSuggestion(weatherActiveSuggestion + 1);
    } else if (event.key === "ArrowUp" && weatherSuggestions.length) {
        event.preventDefault();
        setActiveWeatherSuggestion(weatherActiveSuggestion <= 0 ? weatherSuggestions.length - 1 : weatherActiveSuggestion - 1);
    } else if (event.key === "Enter") {
        event.preventDefault();
        if (weatherSuggestions.length) {
            void selectWeatherSuggestion(weatherActiveSuggestion >= 0 ? weatherActiveSuggestion : 0);
        } else {
            void updateWeatherLocation();
        }
    } else if (event.key === "Escape") {
        closeWeatherSuggestions();
    }
});
weatherLocation.on("focus", () => {
    if (weatherSuggestions.length) renderWeatherSuggestions(weatherSuggestions);
});
weatherLocation.on("blur", () => setTimeout(closeWeatherSuggestions, 120));
$(document).on("click", (event) => {
    if (!$(event.target).closest(".weather-location-search").length) closeWeatherSuggestions();
});
weatherLocationHelp.click(() => modal("Dynamic Weather", `
    Start typing a city, state or region, country, or postal code, then select the correct match from the suggestion list. Use the arrow keys and Enter if you prefer the keyboard. dihlyrics saves the selected coordinates and uses them only to request current conditions from Open-Meteo while the settings panel is open.<br><br>
    Temperature can be displayed in Celsius or Fahrenheit. Changing the unit refreshes the current conditions immediately and is saved with profiles.<br><br>
    Select <strong>Dynamic Weather</strong> in Appearance → Panel theme store to mirror local daylight, sunrise, sunset, night, cloud cover, rain, snow, fog, and thunderstorms behind the settings cards. The lyrics sidebar keeps its normal layout.
`));
function applyPanelFont() {
    const font = settings.panelTheme.font === "moddish" ? "moddish" : "default";
    settings.panelTheme.font = font;
    panelFont.val(font);
    menu.toggleClass("font-moddish", font === "moddish");
}
function applyPanelTheme() {
    const id = settings.panelTheme.theme || "standard";
    const theme = PANEL_THEMES[id] || PANEL_THEMES.standard;

    menu.removeClass(Object.keys(PANEL_THEMES).map((key) => `theme-${key}`).join(" "));
    menu.addClass(`theme-${id}`);
    setPanelAlbumBackground(latestNowPlaying?.albumArtUrl || "");
    menu.css("--panel-accent", settings.panelTheme.albumAdaptive ? (menu.css("--album-accent") || theme.accent) : theme.accent);
    applyPanelTransparency();
    applyPanelFont();
    panelThemeStatus.text(`${theme.name} theme active${settings.panelTheme.albumAdaptive ? " with album adaptive accent" : ""}.`);
    scheduleWeatherRefresh();
    renderPanelThemes();
}
function setPanelAlbumBackground(url) {
    const image = String(url || "").trim();

    menu.css("--album-background-image", image ? `url(${JSON.stringify(image)})` : "none");
}
function applyPanelLayout() {
    settings.panelTheme.layout = "modular";

    menu.removeClass("layout-balanced layout-compact layout-wide layout-focus layout-dense layout-modular");
    menu.addClass("layout-modular");
}
function renderPanelThemes() {
    panelThemesList.empty();

    Object.keys(PANEL_THEMES).forEach((id) => {
        const theme = PANEL_THEMES[id];
        const card = $(`
        <div class="preset-card ${settings.panelTheme.theme === id ? "active" : ""}">
            <span class="preset-card-title">${theme.name}</span>
            <span class="preset-card-description">${theme.description}</span>
            <button class="button1 action-button">Apply panel theme</button>
        </div>
        `);

        card.find("button").click(() => {
            settings.panelTheme.theme = id;
            saveSettings();
            applyPanelTheme();
        });

        panelThemesList.append(card);
    });
}
function bindPanelThemeNumber(el, key, min, max) {
    el.on("input", () => {
        let value = +el.val();
        if (isNaN(value) || value < min || value > max) {
            el.css("color", "rgba(200, 0, 0, var(--alpha))");
            return;
        }

        el.css("color", "inherit");
        settings.panelTheme[key] = value;
        saveSettings();
        updateAlbumAdaptiveAccent();
    });
}
function clampPanelTransparency(value, fallback) {
    const number = Number(value);

    return Number.isFinite(number) ? Math.max(0, Math.min(90, Math.round(number))) : fallback;
}
function applyPanelTransparency() {
    const settingsValue = clampPanelTransparency(settings.panelTheme.settingsTransparency, 35);
    const chromeValue = clampPanelTransparency(settings.panelTheme.chromeTransparency, 25);

    settings.panelTheme.settingsTransparency = settingsValue;
    settings.panelTheme.chromeTransparency = chromeValue;
    panelSettingsTransparency.val(settingsValue);
    panelChromeTransparency.val(chromeValue);
    panelSettingsTransparencyValue.text(settingsValue + "%");
    panelChromeTransparencyValue.text(chromeValue + "%");
    menu.css("--v2-settings-alpha", ((100 - settingsValue) / 100).toFixed(2));
    menu.css("--v2-chrome-alpha", ((100 - chromeValue) / 100).toFixed(2));
}
function bindPanelTransparency(el, output, key, fallback) {
    el.on("input", () => {
        settings.panelTheme[key] = clampPanelTransparency(el.val(), fallback);
        output.text(settings.panelTheme[key] + "%");
        applyPanelTransparency();
    });
    el.on("change", saveSettings);
}
panelFont.on("change", () => {
    settings.panelTheme.font = panelFont.val() === "moddish" ? "moddish" : "default";
    applyPanelFont();
    saveSettings();
});
panelAlbumAdaptive.on("change", () => {
    settings.panelTheme.albumAdaptive = panelAlbumAdaptive.prop("checked");
    saveSettings();
    updateAlbumAdaptiveAccent();
    applyPanelTheme();
});
bindPanelThemeNumber(panelAlbumAdaptiveStrength, "albumAdaptiveStrength", 0, 100);
bindPanelTransparency(panelSettingsTransparency, panelSettingsTransparencyValue, "settingsTransparency", 35);
bindPanelTransparency(panelChromeTransparency, panelChromeTransparencyValue, "chromeTransparency", 25);
panelTransparencyHelp.click(() => modal("Panel transparency", `
    <strong>Settings rectangles</strong> controls the main cards that hold settings and controls.<br><br>
    <strong>Sidebar, song, and widgets</strong> controls the navigation sidebar, the Now Playing header, the live widget rail, and its widgets.<br><br>
    Set a value to 0% for a solid background. Higher values reveal more of Dynamic Album or Dynamic Weather. The maximum is limited to 90% so text and controls remain usable.
`));
function syncPanelThemeControls() {
    settings.panelTheme.layout = "modular";
    const weather = ensureWeatherSettings();

    panelAlbumAdaptive.prop("checked", !!settings.panelTheme.albumAdaptive);
    applyPanelFont();
    panelAlbumAdaptiveStrength.val(settings.panelTheme.albumAdaptiveStrength != null ? settings.panelTheme.albumAdaptiveStrength : 70);
    applyPanelTransparency();
    weatherLocation.val(weather.location || "");
    weatherTemperatureUnit.val(weather.temperatureUnit === "fahrenheit" ? "fahrenheit" : "celsius");
    if (
        weather.displayName
        && weather.latitude !== null
        && weather.latitude !== ""
        && weather.longitude !== null
        && weather.longitude !== ""
        && Number.isFinite(Number(weather.latitude))
        && Number.isFinite(Number(weather.longitude))
    ) {
        weatherLocationStatus.text("Location saved.").css("color", "inherit");
    }
    applyPanelLayout();
    applyPanelTheme();
}
function updateAlbumAdaptiveAccent() {
    if (!settings.panelTheme.albumAdaptive || !latestNowPlaying?.albumArtUrl) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
        try {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            canvas.width = 1;
            canvas.height = 1;
            ctx.drawImage(img, 0, 0, 1, 1);
            const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
            const strength = Math.max(0, Math.min(100, Number(settings.panelTheme.albumAdaptiveStrength) || 70)) / 100;
            const mix = (value) => Math.round((value * strength) + (88 * (1 - strength)));
            const color = `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
            menu.css("--album-accent", color);
            menu.css("--panel-accent", color);
            panelThemeStatus.text(`${PANEL_THEMES[settings.panelTheme.theme || "standard"]?.name || "Standard"} theme active with album adaptive accent.`);
        } catch {
            applyPanelTheme();
        }
    };
    img.onerror = () => applyPanelTheme();
    img.src = latestNowPlaying.albumArtUrl;
}
function bindStatusEmojiInput(el, key) {
    el.on("input", () => {
        settings.statusEmojis[key] = el.val();
        saveSettings();
    });
}
enableStatusEmojis.click(() => {
    settings.statusEmojis.enabled = enableStatusEmojis.prop("checked");
    saveSettings();
});
bindStatusEmojiInput(statusEmojiPlaying, "playing");
bindStatusEmojiInput(statusEmojiPaused, "paused");
bindStatusEmojiInput(statusEmojiNoLyrics, "noLyrics");
bindStatusEmojiInput(statusEmojiFallback, "fallback");
function profileColorHex(value) {
    if (value == null || value === "") return "";

    const number = Number(value);

    return Number.isFinite(number) && number >= 0
        ? `#${Math.round(number).toString(16).padStart(6, "0").slice(-6)}`
        : "";
}
function updateProfileColorStatus(runtime) {
    if (!settings.profileColor) return;

    const data = runtime || settings.profileColor;
    const count = Math.max(0, Number(data.qualifyingSongs ?? settings.profileColor.qualifyingSongs) || 0);
    const target = Math.max(1, Number(data.songsPerShift ?? settings.profileColor.songsPerShift) || 50);
    const primary = profileColorHex(data.primaryColor ?? data.lastPrimaryColor ?? settings.profileColor.lastPrimaryColor);
    const accent = profileColorHex(data.accentColor ?? data.lastAccentColor ?? settings.profileColor.lastAccentColor);

    settings.profileColor.qualifyingSongs = count;
    if (data.lastAppliedAt != null) settings.profileColor.lastAppliedAt = data.lastAppliedAt;
    if (data.primaryColor != null) settings.profileColor.lastPrimaryColor = data.primaryColor;
    if (data.accentColor != null) settings.profileColor.lastAccentColor = data.accentColor;

    profileColorPrimary.css("background", primary || "rgba(255, 255, 255, 0.08)").attr("title", primary ? `Last primary color: ${primary}` : "No profile color applied yet");
    profileColorAccent.css("background", accent || "rgba(255, 255, 255, 0.08)").attr("title", accent ? `Last accent color: ${accent}` : "No profile color applied yet");

    const fallback = settings.profileColor.enabled
        ? `${count} / ${target} qualifying songs.`
        : "Off";
    profileColorProgress.text(data.status || fallback);
}
profileColorEnabled.on("change", () => {
    settings.profileColor.enabled = profileColorEnabled.prop("checked");
    updateProfileColorStatus();
    saveSettings();
});
profileColorSongCount.on("input", () => {
    const value = Math.round(Number(profileColorSongCount.val()));

    if (!Number.isFinite(value) || value < 1 || value > 10000) {
        profileColorSongCount.css("color", "rgba(200, 0, 0, var(--alpha))");
        return;
    }

    profileColorSongCount.css("color", "inherit");
    settings.profileColor.songsPerShift = value;
    settings.profileColor.qualifyingSongs = Math.min(value, Math.max(0, Number(settings.profileColor.qualifyingSongs) || 0));
    updateProfileColorStatus();
    saveSettings();
});
profileColorListenSeconds.on("input", () => {
    const value = Math.round(Number(profileColorListenSeconds.val()));

    if (!Number.isFinite(value) || value < 1 || value > 3600) {
        profileColorListenSeconds.css("color", "rgba(200, 0, 0, var(--alpha))");
        return;
    }

    profileColorListenSeconds.css("color", "inherit");
    settings.profileColor.qualifyingListenSeconds = value;
    saveSettings();
});
profileColorHueShift.on("input", () => {
    const value = Number(profileColorHueShift.val());

    if (!Number.isFinite(value) || value < -360 || value > 360) {
        profileColorHueShift.css("color", "rgba(200, 0, 0, var(--alpha))");
        return;
    }

    profileColorHueShift.css("color", "inherit");
    settings.profileColor.accentHueShift = value;
    saveSettings();
});
profileColorApplyNow.on("click", () => {
    profileColorApplyNow.prop("disabled", true);
    profileColorApplyStatus.text("Reading current album artwork...");

    $.ajax({
        url: "/api/profile-color/apply",
        method: "POST",
        contentType: "application/json",
        success: (response) => {
            profileColorApplyStatus.text(response.status || "Profile colors updated.");
        },
        error: (xhr) => {
            const message = xhr.responseJSON?.error || "Profile colors could not be updated.";
            profileColorApplyStatus.text(message);
        },
        complete: () => profileColorApplyNow.prop("disabled", false)
    });
});
function splitPrivacyList(value) {
    return String(value || "")
        .split(/[,\n]/g)
        .map((item) => item.trim().toLowerCase())
        .filter(Boolean);
}
function getPrivacyPreview(np) {
    if (!np || !np.songName) return "No song detected yet.";
    if (isYouTubeNowPlaying()) return "Current playback is a YouTube video. Use the YouTube tab for video privacy.";

    const artists = splitPrivacyList(settings.privacy.blockedArtists);
    const words = splitPrivacyList(settings.privacy.blockedWords);
    const haystack = `${np.songName} ${np.songAuthor || ""} ${np.albumName || ""}`.toLowerCase();
    let reason = "";

    if (settings.privacy.hideExplicit && np.explicit) reason = "explicit track";
    else if (settings.privacy.hidePodcasts && ["episode", "show", "podcast"].includes(String(np.contentType || "").toLowerCase())) reason = "podcast/episode";
    else if (artists.some((artist) => String(np.songAuthor || "").toLowerCase().includes(artist))) reason = "blocked artist";
    else if (words.some((word) => haystack.includes(word))) reason = "blocked word";

    if (!settings.privacy.enabled) return `Privacy off - ${np.songName}`;
    if (!reason) return `No privacy match - ${np.songName}`;

    return `${settings.privacy.mode === "skip" ? "Skipping" : "Private status"} because of ${reason}.`;
}
function syncPrivacyControls() {
    privacyEnabled.prop("checked", !!settings.privacy.enabled);
    privacyMode.val(settings.privacy.mode || "private");
    privacyStatusText.val(settings.privacy.privateStatusText || "Listening privately");
    privacyEmoji.val(settings.privacy.privateEmoji || "\uD83D\uDD12");
    privacyHideExplicit.prop("checked", !!settings.privacy.hideExplicit);
    privacyHidePodcasts.prop("checked", !!settings.privacy.hidePodcasts);
    privacyBlockedArtists.val(settings.privacy.blockedArtists || "");
    privacyBlockedWords.val(settings.privacy.blockedWords || "");
    privacyCurrentPreview.text(getPrivacyPreview(latestNowPlaying));
    syncYouTubePrivacyControls();
}
function bindPrivacyCheckbox(el, key) {
    el.on("change", () => {
        settings.privacy[key] = el.prop("checked");
        privacyCurrentPreview.text(getPrivacyPreview(latestNowPlaying));
        syncYouTubePrivacyControls();
        saveSettings();
    });
}
function bindPrivacyInput(el, key) {
    el.on("input", () => {
        settings.privacy[key] = el.val();
        privacyCurrentPreview.text(getPrivacyPreview(latestNowPlaying));
        syncYouTubePrivacyControls();
        saveSettings();
    });
}
bindPrivacyCheckbox(privacyEnabled, "enabled");
bindPrivacyCheckbox(privacyHideExplicit, "hideExplicit");
bindPrivacyCheckbox(privacyHidePodcasts, "hidePodcasts");
bindPrivacyInput(privacyStatusText, "privateStatusText");
bindPrivacyInput(privacyEmoji, "privateEmoji");
bindPrivacyInput(privacyBlockedArtists, "blockedArtists");
bindPrivacyInput(privacyBlockedWords, "blockedWords");
privacyMode.on("change", () => {
    settings.privacy.mode = privacyMode.val();
    privacyCurrentPreview.text(getPrivacyPreview(latestNowPlaying));
    syncYouTubePrivacyControls();
    saveSettings();
});
function isYouTubeNowPlaying() {
    const contentType = String(latestNowPlaying?.contentType || "").toLowerCase();

    return contentType ? contentType === "youtube" : settings.playback.source === "youtube";
}
function currentYouTubeVideoEntry() {
    if (!latestNowPlaying || !latestNowPlaying.songName || !isYouTubeNowPlaying()) return null;

    const key = latestNowPlaying.songOffsetKey || songOffsetKey(latestNowPlaying.songName, latestNowPlaying.songAuthor);

    return {
        key,
        songName: latestNowPlaying.songName,
        artist: latestNowPlaying.songAuthor || "",
        offsetMs: 0,
        mediaType: "youtube"
    };
}
function getYouTubePrivacyPreview(np) {
    if (!np || !np.songName || !isYouTubeNowPlaying()) return "No YouTube video detected yet.";

    const channels = splitPrivacyList(settings.privacy.blockedArtists);
    const words = splitPrivacyList(settings.privacy.blockedWords);
    const channel = String(np.songAuthor || "").toLowerCase();
    const haystack = `${np.songName} ${np.songAuthor || ""}`.toLowerCase();
    let reason = "";

    if (channels.some((blocked) => channel.includes(blocked))) reason = "blocked channel";
    else if (words.some((word) => haystack.includes(word))) reason = "blocked word";

    if (!settings.privacy.enabled) return `Video privacy off - ${np.songName}`;
    if (!reason) return `No video privacy match - ${np.songName}`;

    return `${settings.privacy.mode === "skip" ? "Skipping" : "Private video status"} because of ${reason}.`;
}
function syncYouTubePrivacyControls() {
    youtubePrivacyEnabled.prop("checked", !!settings.privacy.enabled);
    youtubePrivacyMode.val(settings.privacy.mode || "private");
    youtubePrivacyStatusText.val(settings.privacy.privateStatusText || "Listening privately");
    youtubePrivacyEmoji.val(settings.privacy.privateEmoji || "\uD83D\uDD12");
    youtubePrivacyBlockedChannels.val(settings.privacy.blockedArtists || "");
    youtubePrivacyBlockedWords.val(settings.privacy.blockedWords || "");
    youtubePrivacyPreview.text(getYouTubePrivacyPreview(latestNowPlaying));
}
function bindYouTubePrivacyCheckbox(el, key) {
    el.on("change", () => {
        settings.privacy[key] = el.prop("checked");
        syncPrivacyControls();
        saveSettings();
    });
}
function bindYouTubePrivacyInput(el, key) {
    el.on("input", () => {
        settings.privacy[key] = el.val();
        syncPrivacyControls();
        saveSettings();
    });
}
bindYouTubePrivacyCheckbox(youtubePrivacyEnabled, "enabled");
bindYouTubePrivacyInput(youtubePrivacyStatusText, "privateStatusText");
bindYouTubePrivacyInput(youtubePrivacyEmoji, "privateEmoji");
bindYouTubePrivacyInput(youtubePrivacyBlockedChannels, "blockedArtists");
bindYouTubePrivacyInput(youtubePrivacyBlockedWords, "blockedWords");
youtubePrivacyMode.on("change", () => {
    settings.privacy.mode = youtubePrivacyMode.val();
    syncPrivacyControls();
    saveSettings();
});
function songOffsetKey(songName, artist) {
    return `${songName || ""}::${artist || ""}`.trim().toLowerCase();
}
function currentSongRuleEntry() {
    const base = currentSongOffsetEntry();
    if (!base) return null;

    return {
        key: base.key,
        songName: base.songName,
        artist: base.artist,
        action: "normal",
        customTemplate: "",
        customEmoji: "",
        note: ""
    };
}
function renderSongRules() {
    songRulesList.empty();
    const entries = (Array.isArray(settings.songRules.entries) ? settings.songRules.entries : [])
        .filter((entry) => entry.mediaType !== "youtube");

    if (!entries.length) {
        songRulesList.append(`<span class="b-area">No saved song rules yet.</span>`);
        return;
    }

    entries.forEach((entry, i) => {
        const detail = [
            `Action: ${entry.action || "normal"}`,
            entry.customEmoji ? `Emoji: ${entry.customEmoji}` : "",
            entry.customTemplate ? `Template: ${entry.customTemplate}` : "",
            entry.note ? `Note: ${entry.note}` : ""
        ].filter(Boolean).join(" | ");
        const row = $(`
        <div class="source-item profile-item" data-rule-key="${$("<div>").text(entry.key).html()}">
            <span class="source-position">${i + 1}</span>
            <span class="source-name">${$("<div>").text(`${entry.songName} - ${entry.artist || "Unknown artist"}`).html()}</span>
            <button class="button1 mini-button song-rule-load">Load rule</button>
            <button class="button1 mini-button song-rule-delete">Delete rule</button>
            <div class="profile-summary"><span>${$("<div>").text(detail || "Normal").html()}</span></div>
        </div>
        `);

        row.find(".song-rule-load").click(() => {
            songRuleCurrent.text(`${entry.songName} - ${entry.artist || "Unknown artist"}`);
            songRuleAction.val(entry.action || "normal");
            songRuleEmoji.val(entry.customEmoji || "");
            songRuleTemplate.val(entry.customTemplate || "");
            songRuleNote.val(entry.note || "");
        });

        row.find(".song-rule-delete").click(() => {
            settings.songRules.entries = (settings.songRules.entries || []).filter((candidate) => candidate.key !== entry.key || candidate.mediaType === "youtube");
            saveSettings();
            renderSongRules();
            updateSongRuleCurrent();
        });

        songRulesList.append(row);
    });
}
function updateSongRuleCurrent() {
    const current = currentSongRuleEntry();

    if (!current) {
        songRuleCurrent.text("No song detected yet");
        return;
    }

    const existing = (settings.songRules.entries || []).find((entry) => entry.key === current.key);
    songRuleCurrent.text(`${current.songName} - ${current.artist || "Unknown artist"}${existing ? ` (${existing.action || "normal"} rule saved)` : ""}`);

    if (existing) {
        songRuleAction.val(existing.action || "normal");
        songRuleEmoji.val(existing.customEmoji || "");
        songRuleTemplate.val(existing.customTemplate || "");
        songRuleNote.val(existing.note || "");
    }
}
songRulesEnabled.on("change", () => {
    settings.songRules.enabled = songRulesEnabled.prop("checked");
    youtubeVideoRulesEnabled.prop("checked", settings.songRules.enabled);
    saveSettings();
});
saveCurrentSongRule.click(() => {
    const current = currentSongRuleEntry();
    if (!current) return modal("Song rules", "No current song is available yet.", { descriptionTextColor: "rgba(200, 0, 0, var(--alpha))" });

    const entries = Array.isArray(settings.songRules.entries) ? settings.songRules.entries : [];
    const existing = entries.find((entry) => entry.key === current.key);
    const next = {
        ...current,
        action: songRuleAction.val() || "normal",
        customEmoji: String(songRuleEmoji.val() || "").trim(),
        customTemplate: String(songRuleTemplate.val() || "").trim(),
        note: String(songRuleNote.val() || "").trim()
    };

    if (existing) Object.assign(existing, next);
    else entries.push(next);

    settings.songRules.entries = entries;
    saveSettings();
    renderSongRules();
    updateSongRuleCurrent();
});
function currentYouTubeVideoRuleEntry() {
    const base = currentYouTubeVideoEntry();
    if (!base) return null;

    return {
        key: base.key,
        songName: base.songName,
        artist: base.artist,
        mediaType: "youtube",
        action: "normal",
        customTemplate: "",
        customEmoji: "",
        note: ""
    };
}
function renderYouTubeVideoRules() {
    youtubeVideoRulesList.empty();
    const entries = (Array.isArray(settings.songRules.entries) ? settings.songRules.entries : [])
        .filter((entry) => entry.mediaType === "youtube");

    if (!entries.length) {
        youtubeVideoRulesList.append(`<span class="b-area">No saved video rules yet.</span>`);
        return;
    }

    entries.forEach((entry, i) => {
        const detail = [
            `Action: ${entry.action || "normal"}`,
            entry.customEmoji ? `Emoji: ${entry.customEmoji}` : "",
            entry.customTemplate ? `Template: ${entry.customTemplate}` : "",
            entry.note ? `Note: ${entry.note}` : ""
        ].filter(Boolean).join(" | ");
        const row = $(`
        <div class="source-item profile-item" data-rule-key="${$("<div>").text(entry.key).html()}">
            <span class="source-position">${i + 1}</span>
            <span class="source-name">${$("<div>").text(`${entry.songName} - ${entry.artist || "Unknown channel"}`).html()}</span>
            <button class="button1 mini-button youtube-video-rule-load">Load rule</button>
            <button class="button1 mini-button youtube-video-rule-delete">Delete rule</button>
            <div class="profile-summary"><span>${$("<div>").text(detail || "Normal").html()}</span></div>
        </div>
        `);

        row.find(".youtube-video-rule-load").click(() => {
            youtubeVideoRuleCurrent.text(`${entry.songName} - ${entry.artist || "Unknown channel"}`);
            youtubeVideoRuleAction.val(entry.action || "normal");
            youtubeVideoRuleEmoji.val(entry.customEmoji || "");
            youtubeVideoRuleTemplate.val(entry.customTemplate || "");
            youtubeVideoRuleNote.val(entry.note || "");
        });

        row.find(".youtube-video-rule-delete").click(() => {
            settings.songRules.entries = (settings.songRules.entries || []).filter((candidate) => candidate.key !== entry.key || candidate.mediaType !== "youtube");
            saveSettings();
            renderYouTubeVideoRules();
            updateYouTubeVideoRuleCurrent();
        });

        youtubeVideoRulesList.append(row);
    });
}
function updateYouTubeVideoRuleCurrent() {
    const current = currentYouTubeVideoRuleEntry();

    if (!current) {
        youtubeVideoRuleCurrent.text("No YouTube video detected yet");
        return;
    }

    const existing = (settings.songRules.entries || []).find((entry) => entry.key === current.key && entry.mediaType === "youtube");
    youtubeVideoRuleCurrent.text(`${current.songName} - ${current.artist || "Unknown channel"}${existing ? ` (${existing.action || "normal"} rule saved)` : ""}`);

    if (existing) {
        youtubeVideoRuleAction.val(existing.action || "normal");
        youtubeVideoRuleEmoji.val(existing.customEmoji || "");
        youtubeVideoRuleTemplate.val(existing.customTemplate || "");
        youtubeVideoRuleNote.val(existing.note || "");
    }
}
youtubeVideoRulesEnabled.on("change", () => {
    settings.songRules.enabled = youtubeVideoRulesEnabled.prop("checked");
    songRulesEnabled.prop("checked", settings.songRules.enabled);
    saveSettings();
});
youtubeSaveVideoRule.on("click", () => {
    const current = currentYouTubeVideoRuleEntry();
    if (!current) return modal("Video rules", "No current YouTube video is available yet.", { descriptionTextColor: "rgba(200, 0, 0, var(--alpha))" });

    const entries = Array.isArray(settings.songRules.entries) ? settings.songRules.entries : [];
    const existing = entries.find((entry) => entry.key === current.key && entry.mediaType === "youtube");
    const next = {
        ...current,
        action: youtubeVideoRuleAction.val() || "normal",
        customEmoji: String(youtubeVideoRuleEmoji.val() || "").trim(),
        customTemplate: String(youtubeVideoRuleTemplate.val() || "").trim(),
        note: String(youtubeVideoRuleNote.val() || "").trim()
    };

    if (existing) Object.assign(existing, next);
    else entries.push(next);

    settings.songRules.entries = entries;
    saveSettings();
    renderYouTubeVideoRules();
    updateYouTubeVideoRuleCurrent();
});
function currentSongOffsetEntry() {
    if (!latestNowPlaying || !latestNowPlaying.songName || isYouTubeNowPlaying()) return null;

    const key = latestNowPlaying.songOffsetKey || songOffsetKey(latestNowPlaying.songName, latestNowPlaying.songAuthor);

    return {
        key,
        songName: latestNowPlaying.songName,
        artist: latestNowPlaying.songAuthor || "",
        offsetMs: 0
    };
}
function renderSongOffsets() {
    songOffsetsList.empty();
    const entries = (Array.isArray(settings.songOffsets.entries) ? settings.songOffsets.entries : [])
        .filter((entry) => entry.mediaType !== "youtube");

    if (!entries.length) {
        songOffsetsList.append(`<span class="b-area">No saved song offsets yet.</span>`);
        return;
    }

    entries.forEach((entry, i) => {
        const row = $(`
        <div class="source-item" data-offset-key="${$("<div>").text(entry.key).html()}">
            <span class="source-position">${i + 1}</span>
            <span class="source-name">${$("<div>").text(`${entry.songName} - ${entry.artist || "Unknown artist"}`).html()}</span>
            <input style="width: 70px;" class="text-input1 song-offset-row-value" type="text" maxlength="6" value="${Number(entry.offsetMs) || 0}">
            <button class="button1 mini-button song-offset-delete">Delete</button>
        </div>
        `);

        row.find(".song-offset-row-value").on("input", (e) => {
            const value = +$(e.target).val();
            if (isNaN(value)) return $(e.target).css("color", "rgba(200, 0, 0, var(--alpha))");

            $(e.target).css("color", "inherit");
            entry.offsetMs = value;
            saveSettings();
        });

        row.find(".song-offset-delete").click(() => {
            settings.songOffsets.entries = (settings.songOffsets.entries || []).filter((candidate) => candidate.key !== entry.key || candidate.mediaType === "youtube");
            saveSettings();
            renderSongOffsets();
            updateSongOffsetCurrent();
        });

        songOffsetsList.append(row);
    });
}
function updateSongOffsetCurrent() {
    const current = currentSongOffsetEntry();

    if (!current) {
        songOffsetCurrent.text("No song detected yet");
        return;
    }

    const existing = (settings.songOffsets.entries || []).find((entry) => entry.key === current.key);
    songOffsetCurrent.text(`${current.songName} - ${current.artist || "Unknown artist"}${existing ? ` (${existing.offsetMs}ms saved)` : ""}`);
    if (existing) songOffsetValue.val(existing.offsetMs);
}
enableSongOffsets.click(() => {
    settings.songOffsets.enabled = enableSongOffsets.prop("checked");
    youtubeEnableVideoOffsets.prop("checked", settings.songOffsets.enabled);
    saveSettings();
});
saveCurrentSongOffset.click(() => {
    const current = currentSongOffsetEntry();
    if (!current) return modal("Song offsets", "No current song is available yet.", { descriptionTextColor: "rgba(200, 0, 0, var(--alpha))" });

    const value = +songOffsetValue.val();
    if (isNaN(value)) return modal("Song offsets", "Offset must be a number of milliseconds.", { descriptionTextColor: "rgba(200, 0, 0, var(--alpha))" });

    const entries = Array.isArray(settings.songOffsets.entries) ? settings.songOffsets.entries : [];
    const existing = entries.find((entry) => entry.key === current.key);

    if (existing) {
        existing.songName = current.songName;
        existing.artist = current.artist;
        existing.offsetMs = value;
    } else {
        entries.push({ ...current, offsetMs: value });
    }

    settings.songOffsets.entries = entries;
    saveSettings();
    renderSongOffsets();
    updateSongOffsetCurrent();
});
function renderYouTubeVideoOffsets() {
    youtubeVideoOffsetsList.empty();
    const entries = (Array.isArray(settings.songOffsets.entries) ? settings.songOffsets.entries : [])
        .filter((entry) => entry.mediaType === "youtube");

    if (!entries.length) {
        youtubeVideoOffsetsList.append(`<span class="b-area">No saved video offsets yet.</span>`);
        return;
    }

    entries.forEach((entry, i) => {
        const row = $(`
        <div class="source-item" data-offset-key="${$("<div>").text(entry.key).html()}">
            <span class="source-position">${i + 1}</span>
            <span class="source-name">${$("<div>").text(`${entry.songName} - ${entry.artist || "Unknown channel"}`).html()}</span>
            <input style="width: 70px;" class="text-input1 youtube-video-offset-row-value" type="text" maxlength="6" value="${Number(entry.offsetMs) || 0}">
            <button class="button1 mini-button youtube-video-offset-delete">Delete</button>
        </div>
        `);

        row.find(".youtube-video-offset-row-value").on("input", (e) => {
            const value = +$(e.target).val();
            if (isNaN(value)) return $(e.target).css("color", "rgba(200, 0, 0, var(--alpha))");

            $(e.target).css("color", "inherit");
            entry.offsetMs = value;
            saveSettings();
        });

        row.find(".youtube-video-offset-delete").click(() => {
            settings.songOffsets.entries = (settings.songOffsets.entries || []).filter((candidate) => candidate.key !== entry.key || candidate.mediaType !== "youtube");
            saveSettings();
            renderYouTubeVideoOffsets();
            updateYouTubeVideoOffsetCurrent();
        });

        youtubeVideoOffsetsList.append(row);
    });
}
function updateYouTubeVideoOffsetCurrent() {
    const current = currentYouTubeVideoEntry();

    if (!current) {
        youtubeVideoOffsetCurrent.text("No YouTube video detected yet");
        return;
    }

    const existing = (settings.songOffsets.entries || []).find((entry) => entry.key === current.key && entry.mediaType === "youtube");
    youtubeVideoOffsetCurrent.text(`${current.songName} - ${current.artist || "Unknown channel"}${existing ? ` (${existing.offsetMs}ms saved)` : ""}`);
    if (existing) youtubeVideoOffsetValue.val(existing.offsetMs);
}
youtubeEnableVideoOffsets.on("change", () => {
    settings.songOffsets.enabled = youtubeEnableVideoOffsets.prop("checked");
    enableSongOffsets.prop("checked", settings.songOffsets.enabled);
    saveSettings();
});
youtubeSaveVideoOffset.on("click", () => {
    const current = currentYouTubeVideoEntry();
    if (!current) return modal("Video offsets", "No current YouTube video is available yet.", { descriptionTextColor: "rgba(200, 0, 0, var(--alpha))" });

    const value = +youtubeVideoOffsetValue.val();
    if (isNaN(value)) return modal("Video offsets", "Offset must be a number of milliseconds.", { descriptionTextColor: "rgba(200, 0, 0, var(--alpha))" });

    const entries = Array.isArray(settings.songOffsets.entries) ? settings.songOffsets.entries : [];
    const existing = entries.find((entry) => entry.key === current.key && entry.mediaType === "youtube");
    const next = { ...current, offsetMs: value };

    if (existing) Object.assign(existing, next);
    else entries.push(next);

    settings.songOffsets.entries = entries;
    saveSettings();
    renderYouTubeVideoOffsets();
    updateYouTubeVideoOffsetCurrent();
});
function cloneSettingsValue(value) {
    return JSON.parse(JSON.stringify(value));
}
function fixMojibakeEmoji(value, fallback) {
    const text = String(value || "");

    if (!text || text.includes("Ã") || text.includes("ðŸ")) return fallback;

    return text;
}
function normalizeStatusEmojis(target) {
    if (!target.statusEmojis) target.statusEmojis = {};

    target.statusEmojis.playing = fixMojibakeEmoji(target.statusEmojis.playing, "\uD83C\uDFB6");
    target.statusEmojis.paused = fixMojibakeEmoji(target.statusEmojis.paused, "\u23F8");
    target.statusEmojis.noLyrics = fixMojibakeEmoji(target.statusEmojis.noLyrics, "\uD83D\uDD0D");
    target.statusEmojis.fallback = fixMojibakeEmoji(target.statusEmojis.fallback, "\uD83C\uDFB6");
    if (target.privacy) target.privacy.privateEmoji = fixMojibakeEmoji(target.privacy.privateEmoji, "\uD83D\uDD12");
}
function profileSnapshot() {
    const snapshot = {};

    PROFILE_KEYS.forEach((key) => {
        snapshot[key] = cloneSettingsValue(settings[key]);
    });

    return snapshot;
}
function tokenStatus(token) {
    return String(token || "") ? "configured" : "none";
}
function onOff(value) {
    return value ? "on" : "off";
}
function profileSummary(profile) {
    const data = profile.data || {};
    const sources = data.sources || {};
    const enabledSources = (sources.order || [])
        .filter((name) => sources[SOURCE_ENABLE_KEYS[name]])
        .slice(0, 4);
    const terminalPreset = data.terminal?.preset || "custom";
    const terminalPresetName = TERMINAL_PRESETS[terminalPreset]?.name || "Custom";
    const panelTheme = data.panelTheme?.theme || "standard";
    const panelThemeName = PANEL_THEMES[panelTheme]?.name || "Standard";
    const panelLayout = data.panelTheme?.layout || "modular";
    const panelLayoutName = PANEL_LAYOUTS[panelLayout]?.name || "Modular";
    const emojiMode = data.statusEmojis?.enabled
        ? "status emojis"
        : (data.view?.advanced?.emojiRotation?.enabled ? "emoji rotation" : "single emoji");

    return [
        `Token: ${tokenStatus(data.credentials?.token)}`,
        `Spotify: ${data.credentials?.spotifyAuthMethod || "app"}`,
        `Playback: ${playbackSourceLabel(data.playback?.source)}`,
        `YouTube auto-detection: ${data.youtube?.autoDetection ? "on" : "off"}`,
        `YouTube API: ${data.youtube?.transcriptApiKey ? "configured" : "off"}`,
        `YouTube offset: ${data.youtube?.sendTimeOffset || 0}ms`,
        `Shorts transcripts: ${data.youtube?.enableShortsTranscripts === false ? "off" : "on"}`,
        `Terminal: ${terminalPresetName}`,
        `Sources: ${enabledSources.length ? enabledSources.join(", ") : "none"}`,
        `Cache reload: ${onOff(data.sources?.cacheReload?.enabled)}, ${data.sources?.cacheReload?.listensBeforeReload || 5} listens`,
        `Gateway: ${onOff(data.gateway?.enabled)}`,
        `Lyrics output: ${({ status: "custom status", richPresence: "Rich Presence", both: "status + Rich Presence", alternate: "alternating" })[data.statusOutput?.mode] || "custom status"}`,
        `Rich Presence: ${["pair", "wheel"].includes(data.statusOutput?.richPresenceDisplayMode || "pair") ? "2-line focused pair" : (data.statusOutput?.richPresenceMerge ? `${data.statusOutput?.richPresenceMergeLineCount || 2}-line merge` : "classic single line")}, album art ${data.statusOutput?.richPresenceAlbumArt === false ? "off" : "on"}`,
        `Flash: ${onOff(data.statusFlash?.enabled)}`,
        `Album profile colors: ${data.profileColor?.enabled ? `every ${data.profileColor?.songsPerShift || 50} songs after ${data.profileColor?.qualifyingListenSeconds || 50}s` : "off"}`,
        `Paused: ${onOff(data.pauseStatus?.enabled)}`,
        `Emoji: ${emojiMode}`,
        `No lyrics: ${data.noLyricsBehavior?.mode || "none"}`,
        `Song offsets: ${data.songOffsets?.entries?.length || 0}`,
        `Privacy: ${onOff(data.privacy?.enabled)}`,
        `Song rules: ${data.songRules?.entries?.length || 0}`,
        `Panel: ${panelThemeName}, ${panelLayoutName} layout`
    ];
}
function renderProfiles() {
    profilesList.empty();
    activeProfile.text(`Active profile: ${settings.profiles.active || "none"}`);

    const profiles = Array.isArray(settings.profiles.items) ? settings.profiles.items : [];
    if (!profiles.length) {
        profilesList.append(`<span class="b-area">No profiles saved yet.</span>`);
        return;
    }

    profiles.forEach((profile, i) => {
        const summary = profileSummary(profile).map((line) => `<span>${$("<div>").text(line).html()}</span>`).join("");
        const row = $(`
        <div class="source-item profile-item">
            <span class="source-position">${i + 1}</span>
            <span class="source-name">${$("<div>").text(profile.name).html()}</span>
            <button class="button1 mini-button profile-apply">Apply profile</button>
            <button class="button1 mini-button profile-overwrite">Update saved profile</button>
            <button class="button1 mini-button profile-delete">Delete profile</button>
            <div class="profile-summary">${summary}</div>
        </div>
        `);

        row.find(".profile-apply").click(() => {
            PROFILE_KEYS.forEach((key) => {
                if (profile.data && profile.data[key] != null) settings[key] = cloneSettingsValue(profile.data[key]);
            });
            settings.profiles.active = profile.name;
            saveSettings();
            loadSettings(JSON.stringify(settings));
        });

        row.find(".profile-overwrite").click(() => {
            profile.data = profileSnapshot();
            settings.profiles.active = profile.name;
            saveSettings();
            renderProfiles();
        });

        row.find(".profile-delete").click(() => {
            settings.profiles.items = profiles.filter((candidate) => candidate.id !== profile.id);
            if (settings.profiles.active === profile.name) settings.profiles.active = "";
            saveSettings();
            renderProfiles();
        });

        profilesList.append(row);
    });
}
saveProfile.click(() => {
    const name = String(profileName.val() || "").trim();
    if (!name) return modal("Profiles", "Give the profile a name first.", { descriptionTextColor: "rgba(200, 0, 0, var(--alpha))" });

    const profiles = Array.isArray(settings.profiles.items) ? settings.profiles.items : [];
    const existing = profiles.find((profile) => profile.name.toLowerCase() === name.toLowerCase());

    if (existing) {
        existing.name = name;
        existing.data = profileSnapshot();
    } else {
        profiles.push({ id: `${Date.now()}-${Math.random().toString(16).slice(2)}`, name, data: profileSnapshot() });
    }

    settings.profiles.items = profiles;
    settings.profiles.active = name;
    profileName.val("");
    saveSettings();
    renderProfiles();
});
function syncAutoupdateControls() {
    const blocked = !!settings.runtime?.automaticUpdatesBlocked;

    enableAutoupdate.prop("disabled", blocked);
    enableAutoupdate.prop("checked", blocked ? false : !!settings.update.enableAutoupdate);
    $("#enable-autoupdate-label").text(blocked
        ? "Auto-update is disabled on this device"
        : "Automatically install new GitHub releases");
}
enableAutoupdate.on("change", () => {
    if (settings.runtime?.automaticUpdatesBlocked) {
        syncAutoupdateControls();
        return;
    }

    settings.update.enableAutoupdate = enableAutoupdate.prop("checked");
    settings.update.userConfigured = true;
    saveSettings();
})
openPanelOnLaunch.on("change", () => {
    settings.app.openPanelOnLaunch = openPanelOnLaunch.prop("checked");
    saveSettings();
});
openPanelOnLaunchHelp.click(() => modal("Open panel on launch", `
    Opens <code>http://127.0.0.1:8999</code> in your default browser after dihlyrics finishes starting.<br><br>
    Turn this off if you normally leave dihlyrics running in the background and only open the settings panel when you need it. A full restart opens a fresh panel because the previous page loses its connection to the local app.
`));
function loadGithubExportAvailability() {
    $.getJSON("/api/export/github/status")
        .done((response) => {
            githubExportSettings.toggleClass("hid", !response.available);
        })
        .fail(() => githubExportSettings.addClass("hid"));
}
exportGithubZipHelp.click(() => modal("Help", `
    Creates a ZIP that is ready to upload to GitHub or attach to a release.<br><br>
    It includes the source code, compiled app, browser extension, documentation, and launcher files. It excludes your settings, Discord and Spotify credentials, profiles, caches, logs, temporary files, installed dependencies, Git history, existing ZIP files, and this computer's private owner fingerprint.
`));
exportGithubZip.click(async () => {
    exportGithubZip.prop("disabled", true);
    exportGithubZipStatus.text("Building sanitized ZIP...");

    try {
        const response = await fetch("/api/export/github");
        if (!response.ok) throw new Error(`Export failed (HTTP ${response.status})`);

        const blob = await response.blob();
        const disposition = response.headers.get("content-disposition") || "";
        const filenameMatch = disposition.match(/filename="?([^";]+)"?/i);
        const filename = filenameMatch?.[1] || "dihlyrics-github-ready.zip";
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        exportGithubZipStatus.text(`Downloaded ${filename}`);
    } catch (error) {
        exportGithubZipStatus.text(error?.message || "GitHub export failed.");
    } finally {
        exportGithubZip.prop("disabled", false);
    }
});
restartLyricStatus.click(() => {
    restartLyricStatus.prop("disabled", true);
    restartLyricStatusStatus.text("Restart requested. Closing node.exe processes and opening a new dihlyrics terminal...");

    $.ajax({
        url: "/api/restart",
        method: "POST",
        contentType: "application/json",
        success: (res) => {
            restartLyricStatusStatus.text(res.message || "Restarting dihlyrics...");
        },
        error: (xhr) => {
            const message = (xhr.responseJSON && xhr.responseJSON.error) || "Restart request failed.";
            restartLyricStatus.prop("disabled", false);
            restartLyricStatusStatus.text(message);
        }
    });
});
sourcesHelp.click(() => {
    modal("Help", `
    Each lyric source is tried in the order shown, top to bottom, until one returns lyrics for the current song. Drag a row by its <strong>::</strong> handle to move it up or down. Unchecking a source skips it completely - it's never contacted.<br><br>
    <strong>LrcLib</strong> and <strong>Spotify</strong> are free/synced and enabled by default. <strong>QQ Music</strong> and <strong>NetEase</strong> are good fallbacks, mostly for Chinese-language tracks. <strong>Musixmatch</strong> is synced but needs a token that's generated automatically the first time it's used. <strong>Genius</strong> has huge coverage but isn't time-synced - lines are spaced out at a fixed rate, so it can drift on longer songs. <strong>Kugou</strong> is another Chinese-lyrics fallback.
    `);
});
let lastLyricsJsonConversion = null;

lyricsJsonHelp.click(() => modal("Timed lyrics JSON creator", `
    This tool converts common timed-caption formats into cache files dihlyrics can use directly.<br><br>
    <strong>Song cache JSON</strong> is used by LRCLib and the other music sources. <strong>YouTube cache JSON</strong> is stored separately for videos. Existing dihlyrics song and YouTube JSON files can be converted in either direction.<br><br>
    Supported input includes dihlyrics JSON, YouTube JSON3 and caption arrays, SRT, WebVTT, LRC, and YouTube timed-text XML/TTML. Title and artist become the song cache filename; for YouTube output they become the video title and channel name. Source is shown in dihlyrics as the lyric provider.<br><br>
    Saving directly to the cache backs up an existing file to <code>.bak</code> before replacing it.
`));

function syncLyricsJsonOutputFields() {
    const youtube = lyricsJsonOutputType.val() === "youtube";
    lyricsJsonTitleLabel.text(youtube ? "Video name" : "Song name");
    lyricsJsonArtistLabel.text(youtube ? "Channel name" : "Artist");
    lyricsJsonTitle.attr("placeholder", youtube ? "Video title" : "Song title");
    lyricsJsonArtist.attr("placeholder", youtube ? "Channel name" : "Artist name");
    lyricsJsonVideoIdField.toggleClass("hid", !youtube);
    lastLyricsJsonConversion = null;
    lyricsJsonDownload.prop("disabled", true);
}

function lyricsJsonRequest() {
    return {
        inputFormat: String(lyricsJsonInputFormat.val() || "auto"),
        outputType: String(lyricsJsonOutputType.val() || "song"),
        title: String(lyricsJsonTitle.val() || "").trim(),
        artist: String(lyricsJsonArtist.val() || "").trim(),
        source: String(lyricsJsonSource.val() || "").trim(),
        videoId: String(lyricsJsonVideoId.val() || "").trim(),
        input: String(lyricsJsonInput.val() || "")
    };
}

function formatLyricsJsonTime(milliseconds) {
    const totalSeconds = Math.max(0, Math.floor(Number(milliseconds) / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = String(totalSeconds % 60).padStart(2, "0");
    return `${minutes}:${seconds}`;
}

async function runLyricsJsonConversion(saveToCache) {
    const button = saveToCache ? lyricsJsonSave : lyricsJsonConvert;
    button.prop("disabled", true);
    lyricsJsonStatus.text(saveToCache ? "Converting and saving cache..." : "Converting timed lyrics...");

    try {
        const response = await fetch(saveToCache ? "/api/lyrics-json/save" : "/api/lyrics-json/convert", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(lyricsJsonRequest())
        });
        const result = await response.json();
        if (!response.ok || !result.ok) throw new Error(result.error || `Conversion failed (HTTP ${response.status}).`);

        lastLyricsJsonConversion = result;
        lyricsJsonPreview.text(result.json);
        lyricsJsonDownload.prop("disabled", false);
        lyricsJsonStatus.text(saveToCache
            ? result.message
            : `${result.lineCount} lines ready as ${result.filename} (${formatLyricsJsonTime(result.firstTimestampMs)} to ${formatLyricsJsonTime(result.lastTimestampMs)}).`);
    } catch (error) {
        lastLyricsJsonConversion = null;
        lyricsJsonDownload.prop("disabled", true);
        lyricsJsonStatus.text(error?.message || "Lyrics conversion failed.");
    } finally {
        button.prop("disabled", false);
    }
}

lyricsJsonOutputType.on("change", syncLyricsJsonOutputFields);
lyricsJsonFile.on("change", function () {
    const file = this.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
        lyricsJsonInput.val(String(reader.result || ""));
        lyricsJsonStatus.text(`Loaded ${file.name}. Add metadata, then preview or save it.`);
    };
    reader.onerror = () => lyricsJsonStatus.text(`Could not read ${file.name}.`);
    reader.readAsText(file);
});
lyricsJsonConvert.on("click", () => runLyricsJsonConversion(false));
lyricsJsonSave.on("click", () => runLyricsJsonConversion(true));
lyricsJsonDownload.on("click", () => {
    if (!lastLyricsJsonConversion?.json) return;

    const blob = new Blob([`${lastLyricsJsonConversion.json}\n`], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = lastLyricsJsonConversion.filename || "dihlyrics-cache.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    lyricsJsonStatus.text(`Downloaded ${link.download}.`);
});
syncLyricsJsonOutputFields();

regenerateMusixmatchToken.click(() => {
    settings.credentials.musixmatchToken = "";
    saveSettings();
    musixmatchTokenStatus.text("No token saved yet (will regenerate on next Musixmatch lookup)");
});
function sourceSongKey(songName, artist) {
    return `${songName || ""}::${artist || ""}`.trim().toLowerCase();
}
function splitCacheReloadExemptions() {
    return String(settings.sources.cacheReload?.exemptions || "")
        .split(/[,\n]/g)
        .map((item) => item.trim().toLowerCase())
        .filter(Boolean);
}
function isCurrentSongCacheReloadExempt() {
    if (!latestNowPlaying?.songName) return false;

    const key = sourceSongKey(latestNowPlaying.songName, latestNowPlaying.songAuthor);
    const displayKey = `${latestNowPlaying.songName || ""} - ${latestNowPlaying.songAuthor || ""}`.trim().toLowerCase();

    return splitCacheReloadExemptions().some((entry) => entry === key || entry === displayKey);
}
function clearLyricsResearchResults() {
    researchCurrentSongResults.empty();
    lyricsResearchSongKey = "";
}
function formatLyricsResearchTime(timeMs) {
    const totalSeconds = Math.max(0, (Number(timeMs) || 0) / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = (totalSeconds % 60).toFixed(2).padStart(5, "0");

    return `${minutes}:${seconds}`;
}
function applyLyricsResearchCandidate(researchId, candidateIndex, resultCard) {
    const buttons = researchCurrentSongResults.find(".use-lyrics-result");

    buttons.prop("disabled", true);
    researchCurrentSongStatus.text("Saving the selected lyrics and updating playback...");

    $.ajax({
        url: "/api/cache/research/apply",
        method: "POST",
        contentType: "application/json",
        data: JSON.stringify({ researchId, candidateIndex }),
        success: (res) => {
            researchCurrentSongResults.find(".lyrics-research-result").removeClass("selected");
            resultCard.addClass("selected");
            resultCard.find(".use-lyrics-result").text("Selected and saved");
            researchCurrentSongStatus.text(res.message || "The selected lyrics were saved.");
            updateCacheReloadStatus();
        },
        error: (xhr) => {
            const message = (xhr.responseJSON && xhr.responseJSON.error) || "The selected lyrics could not be saved.";

            researchCurrentSongStatus.text(message);
            buttons.prop("disabled", false);
        }
    });
}
function renderLyricsResearchResults(response) {
    const candidates = Array.isArray(response?.candidates) ? response.candidates : [];
    const attempts = Array.isArray(response?.attempts) ? response.attempts : [];

    researchCurrentSongResults.empty();
    lyricsResearchSongKey = sourceSongKey(response?.songName, response?.songAuthor);

    candidates.forEach((candidate) => {
        const lines = Array.isArray(candidate.lines) ? candidate.lines : [];
        const resultCard = $("<div>").addClass("lyrics-research-result");
        const details = $("<details>");
        const provenance = candidate.originalSource ? ` (${candidate.originalSource})` : "";
        const summary = $("<summary>").text(`${candidate.sourceName || "Unknown source"}${provenance} - ${lines.length} timed lines`);
        const previewText = lines.map((line) => {
            return `[${formatLyricsResearchTime(line.time)}] ${String(line.text || "").trim()}`;
        }).join("\n");
        const preview = $("<pre>").addClass("lyrics-research-preview").text(previewText || "No lyric text returned.");
        const selectButton = $("<button>")
            .addClass("button1 action-button use-lyrics-result")
            .text("Use these lyrics")
            .on("click", () => applyLyricsResearchCandidate(response.researchId, candidate.index, resultCard));

        details.append(summary, preview);
        resultCard.append(details, selectButton);
        researchCurrentSongResults.append(resultCard);
    });

    const unavailable = attempts.filter((attempt) => attempt.status !== "found").length;
    const unavailableText = unavailable ? ` ${unavailable} source${unavailable === 1 ? "" : "s"} returned no usable result.` : "";

    researchCurrentSongStatus.text(`Found ${candidates.length} option${candidates.length === 1 ? "" : "s"} across ${attempts.length} enabled source${attempts.length === 1 ? "" : "s"}.${unavailableText} Expand a result and choose the correct lyrics.`);
}
function updateCacheReloadStatus() {
    if (!settings.sources.cacheReload) return;

    const enabled = !!settings.sources.cacheReload.enabled;
    const threshold = Math.max(1, Number(settings.sources.cacheReload.listensBeforeReload) || 5);

    if (!latestNowPlaying?.songName) {
        clearLyricsResearchResults();
        cacheReloadStatus.text(enabled
            ? `On - cached lyrics recheck after ${threshold} one-minute listens. Empty cache files always search again.`
            : "Off - cached lyrics are used normally. Empty cache files still search again.");
        undoCacheOverwrite.prop("disabled", true);
        researchCurrentSong.prop("disabled", true);
        researchCurrentSongStatus.text("Play a song to search its lyric sources again.");
        undoCacheOverwriteStatus.text("Play a song to undo its last cache overwrite.");
        return;
    }

    undoCacheOverwrite.prop("disabled", false);
    researchCurrentSong.prop("disabled", false);

    const key = sourceSongKey(latestNowPlaying.songName, latestNowPlaying.songAuthor);
    if (lyricsResearchSongKey && lyricsResearchSongKey !== key) clearLyricsResearchResults();
    const count = Math.max(0, Number(settings.sources.cacheReload.listenCounts?.[key]) || 0);

    if (isCurrentSongCacheReloadExempt()) {
        cacheReloadStatus.text(`Current song is exempt: ${latestNowPlaying.songName}. Empty cache files still search again.`);
        return;
    }

    cacheReloadStatus.text(enabled
        ? `Current song: ${count}/${threshold} one-minute listens before cache recheck. Empty cache files always search again.`
        : "Off - cached lyrics are used normally. Empty cache files still search again.");
}
function syncCacheReloadControls() {
    if (!settings.sources.cacheReload) {
        settings.sources.cacheReload = {
            enabled: false,
            listensBeforeReload: 5,
            exemptions: "",
            listenCounts: {}
        };
    }

    if (!settings.sources.cacheReload.listenCounts || typeof settings.sources.cacheReload.listenCounts !== "object") {
        settings.sources.cacheReload.listenCounts = {};
    }

    cacheReloadEnabled.prop("checked", !!settings.sources.cacheReload.enabled);
    cacheReloadListens.val(settings.sources.cacheReload.listensBeforeReload != null ? settings.sources.cacheReload.listensBeforeReload : 5);
    cacheReloadExemptions.val(settings.sources.cacheReload.exemptions || "");
    updateCacheReloadStatus();
}
cacheReloadEnabled.on("change", () => {
    settings.sources.cacheReload.enabled = cacheReloadEnabled.prop("checked");
    updateCacheReloadStatus();
    saveSettings();
});
cacheReloadListens.on("input", () => {
    const value = Number(cacheReloadListens.val());

    if (!Number.isInteger(value) || value < 1 || value > 999) {
        cacheReloadListens.css("color", "rgba(200, 0, 0, var(--alpha))");
        return;
    }

    cacheReloadListens.css("color", "inherit");
    settings.sources.cacheReload.listensBeforeReload = value;
    updateCacheReloadStatus();
    saveSettings();
});
cacheReloadExemptions.on("input", () => {
    settings.sources.cacheReload.exemptions = cacheReloadExemptions.val();
    updateCacheReloadStatus();
    saveSettings();
});
researchCurrentSong.on("click", () => {
    if (!latestNowPlaying?.songName) {
        researchCurrentSongStatus.text("No current song is available.");
        return;
    }

    if (isCurrentSongCacheReloadExempt() && !window.confirm(`${latestNowPlaying.songName} is exempt from cache reloads. Re-search it anyway?`)) {
        return;
    }

    researchCurrentSong.prop("disabled", true);
    researchCurrentSongStatus.text("Searching all enabled lyric sources...");
    clearLyricsResearchResults();

    $.ajax({
        url: "/api/cache/research",
        method: "POST",
        contentType: "application/json",
        data: JSON.stringify({
            songName: latestNowPlaying.songName,
            songAuthor: latestNowPlaying.songAuthor || ""
        }),
        success: (res) => {
            renderLyricsResearchResults(res);
        },
        error: (xhr) => {
            const message = (xhr.responseJSON && xhr.responseJSON.error) || "The lyric sources could not be searched right now.";
            researchCurrentSongStatus.text(message);
            clearLyricsResearchResults();
        },
        complete: () => {
            researchCurrentSong.prop("disabled", !latestNowPlaying?.songName);
        }
    });
});
undoCacheOverwrite.on("click", () => {
    if (!latestNowPlaying?.songName) {
        undoCacheOverwriteStatus.text("No current song is available.");
        return;
    }

    undoCacheOverwrite.prop("disabled", true);
    undoCacheOverwriteStatus.text("Restoring previous cache...");

    $.ajax({
        url: "/api/cache/undo",
        method: "POST",
        contentType: "application/json",
        data: JSON.stringify({
            songName: latestNowPlaying.songName,
            songAuthor: latestNowPlaying.songAuthor || ""
        }),
        success: (res) => {
            undoCacheOverwriteStatus.text(res.message || "Previous cache restored.");
            setTimeout(updateCacheReloadStatus, 1500);
        },
        error: (xhr) => {
            const message = (xhr.responseJSON && xhr.responseJSON.error) || "No cache backup could be restored.";
            undoCacheOverwrite.prop("disabled", false);
            undoCacheOverwriteStatus.text(message);
        }
    });
});
function renderSourcesList() {
    sourcesList.empty();

    // Back-fill any source that's missing from the saved order (e.g. after an update
    // adds a new one) so it still shows up in the list instead of silently vanishing.
    for (const name of Object.keys(SOURCE_LABELS)) {
        if (!settings.sources.order.includes(name)) settings.sources.order.push(name);
    }
    settings.sources.order = settings.sources.order.filter((name) => SOURCE_LABELS[name]);

    settings.sources.order.forEach((name, i) => {
        const enableKey = SOURCE_ENABLE_KEYS[name];
        const row = $(`
        <div class="source-item" draggable="true" data-source="${name}">
            <span class="drag-handle">::</span>
            <span class="source-position">${i + 1}</span>
            <input type="checkbox" class="source-enable-checkbox" ${settings.sources[enableKey] ? "checked" : ""}>
            <span class="source-name">${SOURCE_LABELS[name]}</span>
        </div>
        `);

        row.find(".source-enable-checkbox").on("change", (e) => {
            settings.sources[enableKey] = $(e.target).prop("checked");
            saveSettings();
        });

        row.on("dragstart", (e) => {
            e.originalEvent.dataTransfer.effectAllowed = "move";
            e.originalEvent.dataTransfer.setData("text/plain", name);
            row.addClass("dragging");
        });
        row.on("dragend", () => {
            row.removeClass("dragging");
            $(".source-item").removeClass("drag-over");
        });
        row.on("dragover", (e) => {
            e.preventDefault();
            row.addClass("drag-over");
        });
        row.on("dragleave", () => row.removeClass("drag-over"));
        row.on("drop", (e) => {
            e.preventDefault();
            row.removeClass("drag-over");

            const draggedName = e.originalEvent.dataTransfer.getData("text/plain");
            if (!draggedName || draggedName === name) return;

            const order = settings.sources.order;
            const fromIndex = order.indexOf(draggedName);
            const toIndex = order.indexOf(name);
            if (fromIndex === -1 || toIndex === -1) return;

            order.splice(fromIndex, 1);
            order.splice(toIndex, 0, draggedName);

            saveSettings();
            renderSourcesList();
        });

        sourcesList.append(row);
    });
}
// Events
$(document).on("click", "#lyricsify-browser-start, #lyricsify-browser-cancel", async function () {
    try {
        const response = await fetch("/api/lyricsify-browser", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ cancel: this.id === "lyricsify-browser-cancel" })
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Lyricsify lookup failed.");
        $("#lyricsify-browser-status").text(result.job?.message || "Ready.");
    } catch (error) { $("#lyricsify-browser-status").text(error.message); }
});
setInterval(async () => {
    if (!$("#lyricsify-browser-status").is(":visible")) return;
    try {
        const result = await (await fetch("/api/lyricsify-browser")).json();
        $("#lyricsify-browser-status").text(result.job?.message || (result.connected ? "Playback Bridge connected. Ready." : "Reload Playback Bridge 0.5.0 to connect."));
    } catch {}
}, 2000);

function formatSeconds(s) {
    return (s - (s %= 60)) / 60 + (9 < s ? ':' : ':0' ) + s;
}
const FONT_STYLE_MAP = {
    bold:              [0x1D41A - 0x61, 0x1D400 - 0x41, null, 0x1D7CE - 0x30],
    italic:            [0x1D44E - 0x61, 0x1D434 - 0x41, { 0x68: "\u210E" }, null],
    bold_italic:       [0x1D482 - 0x61, 0x1D468 - 0x41, null, null],
    sans:              [0x1D5BA - 0x61, 0x1D5A0 - 0x41, null, 0x1D7E2 - 0x30],
    sans_bold:         [0x1D5EE - 0x61, 0x1D5D4 - 0x41, null, 0x1D7EC - 0x30],
    sans_italic:       [0x1D622 - 0x61, 0x1D608 - 0x41, null, null],
    sans_bold_italic:  [0x1D656 - 0x61, 0x1D63C - 0x41, null, null],
    double_struck:     [0x1D552 - 0x61, 0x1D538 - 0x41, { 0x43: "\u2102", 0x48: "\u210D", 0x4E: "\u2115", 0x50: "\u2119", 0x51: "\u211A", 0x52: "\u211D", 0x5A: "\u2124" }, 0x1D7D8 - 0x30],
    fraktur:           [0x1D51E - 0x61, 0x1D504 - 0x41, { 0x43: "\u212D", 0x48: "\u210C", 0x49: "\u2111", 0x52: "\u211C", 0x5A: "\u2128" }, null],
    fraktur_bold:      [0x1D586 - 0x61, 0x1D56C - 0x41, null, null],
    script:            [0x1D4B6 - 0x61, 0x1D49C - 0x41, { 0x65: "\u212F", 0x67: "\u210A", 0x6F: "\u2134", 0x42: "\u212C", 0x45: "\u2130", 0x46: "\u2131", 0x48: "\u210B", 0x49: "\u2110", 0x4C: "\u2112", 0x4D: "\u2133", 0x52: "\u211B" }, null],
    script_bold:       [0x1D4EA - 0x61, 0x1D4D0 - 0x41, null, null],
    monospace:         [0x1D68A - 0x61, 0x1D670 - 0x41, null, 0x1D7F6 - 0x30]
};
function applyFontStylePreview(text, style) {
    if (!text || !style || style === "none") return text;
    if (style === "moddish_client") return text;
    if (style === "underline") return [...text].map((ch) => (/\s/.test(ch) ? ch : ch + "\u0332")).join("");
    if (style === "strikethrough") return [...text].map((ch) => (/\s/.test(ch) ? ch : ch + "\u0336")).join("");
    if (style === "small_caps") {
        const map = {
            a: "\u1D00", b: "\u0299", c: "\u1D04", d: "\u1D05", e: "\u1D07", f: "\uA730", g: "\u0262",
            h: "\u029C", i: "\u026A", j: "\u1D0A", k: "\u1D0B", l: "\u029F", m: "\u1D0D", n: "\u0274",
            o: "\u1D0F", p: "\u1D18", q: "q", r: "\u0280", s: "\uA731", t: "\u1D1B", u: "\u1D1C",
            v: "\u1D20", w: "\u1D21", x: "x", y: "\u028F", z: "\u1D22"
        };
        return [...text].map((ch) => map[ch.toLowerCase()] || ch).join("");
    }
    if (style === "moddish") {
        const upper = [..."ȺƂϾĐƐƑƓĦƗɈҠŁϺИØƤႳЯƧŦՍѴѠЖƳƵ"];
        const lower = [..."ɑɓƈɗɛƒɠħɨʝƙƚɯŋøƥʠɍʂƭʉʋɰχƴʐ"];
        return [...text].map((ch) => {
            const cp = ch.codePointAt(0);
            if (cp >= 0x41 && cp <= 0x5A) return upper[cp - 0x41];
            if (cp >= 0x61 && cp <= 0x7A) return lower[cp - 0x61];
            return ch;
        }).join("");
    }
    if (style === "fullwidth") {
        return [...text].map((ch) => {
            const cp = ch.codePointAt(0);
            if (cp === 0x20) return "\u3000";
            return cp >= 0x21 && cp <= 0x7E ? String.fromCodePoint(cp + 0xFEE0) : ch;
        }).join("");
    }
    if (["circled", "parenthesized", "squared"].includes(style)) {
        return [...text].map((ch) => {
            const cp = ch.codePointAt(0);
            const lower = ch.toLowerCase().codePointAt(0);
            const index = lower >= 0x61 && lower <= 0x7A ? lower - 0x61 : -1;
            if (style === "circled") {
                if (index >= 0) return String.fromCodePoint((ch === ch.toUpperCase() ? 0x24B6 : 0x24D0) + index);
                if (cp === 0x30) return "\u24EA";
                if (cp >= 0x31 && cp <= 0x39) return String.fromCodePoint(0x2460 + cp - 0x31);
            }
            if (style === "parenthesized") {
                if (index >= 0) return String.fromCodePoint(0x249C + index);
                if (cp >= 0x31 && cp <= 0x39) return String.fromCodePoint(0x2474 + cp - 0x31);
            }
            if (style === "squared" && index >= 0) return String.fromCodePoint(0x1F130 + index);
            return ch;
        }).join("");
    }

    const entry = FONT_STYLE_MAP[style];
    if (!entry) return text;

    return [...text].map((ch) => {
        const cp = ch.codePointAt(0);
        if (entry[2] && cp in entry[2]) return entry[2][cp];
        if (cp >= 0x61 && cp <= 0x7A) return String.fromCodePoint(cp + entry[0]);
        if (cp >= 0x41 && cp <= 0x5A) return String.fromCodePoint(cp + entry[1]);
        if (entry[3] != null && cp >= 0x30 && cp <= 0x39) return String.fromCodePoint(cp + entry[3]);
        return ch;
    }).join("");
}
const FONT_STYLE_LABELS = {
    none: "Normal",
    bold: "Bold",
    italic: "Italic",
    bold_italic: "Bold Italic",
    sans: "Sans-serif",
    sans_bold: "Sans-serif Bold",
    sans_italic: "Sans-serif Italic",
    sans_bold_italic: "Sans-serif Bold Italic",
    double_struck: "Double-struck",
    fraktur: "Fraktur",
    fraktur_bold: "Fraktur Bold",
    script: "Script",
    script_bold: "Script Bold",
    monospace: "Monospace",
    small_caps: "Small Caps",
    moddish: "Moddish-inspired (Unicode)",
    moddish_client: "Moddish (client sided)",
    fullwidth: "Fullwidth",
    circled: "Circled",
    parenthesized: "Parenthesized",
    squared: "Squared",
    underline: "Underline",
    strikethrough: "Strikethrough"
};
const FONT_STYLE_ORDER = Object.keys(FONT_STYLE_LABELS);
const MERGE_SAFE_FONT_STYLES = new Set(["none", "small_caps", "moddish", "moddish_client", "fullwidth", "circled", "parenthesized"]);

function isMergeFontConstraintActive() {
    if (!settings?.statusOutput || !settings?.timings?.rateLimit) return false;

    const mode = settings.statusOutput.mode || "status";
    const rateLimit = settings.timings.rateLimit;
    const statusMerged = !!rateLimit.smartMerge?.enabled
        || !!(rateLimit.enabled && rateLimit.mergeLines && Math.max(1, Number(rateLimit.mergeLineCount) || 1) > 1);
    const pairMode = ["pair", "wheel"].includes(settings.statusOutput.richPresenceDisplayMode || "pair");
    const richPresenceMerged = pairMode
        || !!(settings.statusOutput.richPresenceMerge
            && Math.max(1, Number(settings.statusOutput.richPresenceMergeLineCount) || 1) > 1);

    if (mode === "both") return statusMerged || richPresenceMerged;
    if (mode === "richPresence") return richPresenceMerged;
    if (mode === "alternate") {
        const runtimeRoute = latestNowPlaying?.rateLimit?.outputRoute;
        const activeRoute = ["status", "richPresence"].includes(runtimeRoute)
            ? runtimeRoute
            : (settings.statusOutput.alternateStartsWith === "richPresence" ? "richPresence" : "status");

        return activeRoute === "richPresence" ? richPresenceMerged : statusMerged;
    }

    return statusMerged;
}

function isMergeCompatibleFont(style) {
    return !isMergeFontConstraintActive() || MERGE_SAFE_FONT_STYLES.has(style);
}

function renderFontStyleOptionLabels() {
    fontStyleSelect.find("option").each(function() {
        const option = $(this);
        const style = String(option.val() || "none");
        const plainLabel = FONT_STYLE_LABELS[style] || String(option.text());

        option
            .attr("aria-label", plainLabel)
            .attr("title", plainLabel)
            .text(applyFontStylePreview(plainLabel, style));
    });
}
renderFontStyleOptionLabels();
function normalizeFontCycleSettings() {
    if (!settings.view.advanced.fontCycle || typeof settings.view.advanced.fontCycle !== "object") {
        settings.view.advanced.fontCycle = {};
    }

    const cycle = settings.view.advanced.fontCycle;
    cycle.enabled = !!cycle.enabled;
    cycle.mode = ["song", "line", "lines"].includes(cycle.mode) ? cycle.mode : "song";
    cycle.everyLines = Math.max(2, Math.min(999, Math.round(Number(cycle.everyLines) || 3)));
    cycle.randomize = !!cycle.randomize;
    cycle.order = Array.isArray(cycle.order)
        ? cycle.order.filter((style) => FONT_STYLE_ORDER.includes(style))
        : [];
    FONT_STYLE_ORDER.forEach((style) => {
        if (!cycle.order.includes(style)) cycle.order.push(style);
    });
    cycle.enabledStyles = Array.isArray(cycle.enabledStyles)
        ? cycle.enabledStyles.filter((style) => FONT_STYLE_ORDER.includes(style))
        : ["none", "bold", "italic", "script", "monospace"];
}

function updateFontCycleStatus() {
    const cycle = settings.view.advanced.fontCycle;
    const selected = cycle.order.filter((style) => cycle.enabledStyles.includes(style));
    const active = selected.filter(isMergeCompatibleFont);
    const timing = cycle.mode === "song"
        ? "each song or video"
        : cycle.mode === "line"
            ? "each lyric line"
            : `every ${cycle.everyLines} lyric lines`;
    const orderLabel = cycle.randomize ? "randomly" : "in sequence";
    const paused = selected.length - active.length;
    fontCycleStatus.text(active.length
        ? `${active.length} compatible font${active.length === 1 ? "" : "s"} active; changes ${timing} ${orderLabel}.${paused ? ` ${paused} expanded font${paused === 1 ? " is" : "s are"} paused while merging.` : ""}`
        : (isMergeFontConstraintActive()
            ? "Merged output is using Normal because every selected font expands Discord's text length."
            : "No fonts selected; the regular Font setting will be used."));
}

function renderFontCycleList() {
    normalizeFontCycleSettings();
    const cycle = settings.view.advanced.fontCycle;
    fontCycleList.empty();

    cycle.order.forEach((style, index) => {
        const selected = cycle.enabledStyles.includes(style);
        const compatible = isMergeCompatibleFont(style);
        const enabled = selected && compatible;
        const label = FONT_STYLE_LABELS[style] || style;
        const row = $(`
            <div class="source-item font-cycle-item${enabled ? " font-cycle-active" : ""}${compatible ? "" : " font-cycle-incompatible"}" draggable="true" data-font-style="${style}">
                <span class="drag-handle">::</span>
                <span class="source-position">${index + 1}</span>
                <input type="checkbox" class="font-cycle-checkbox" ${enabled ? "checked" : ""} ${compatible ? "" : "disabled"} aria-label="Include ${label}">
                <span class="font-cycle-name"></span>
            </div>
        `);
        if (!compatible) row.attr("title", "Unavailable while merged output is active because this font expands Discord's text length.");
        row.find(".font-cycle-name").text(applyFontStylePreview(label, style));
        row.find(".font-cycle-checkbox").on("change", function () {
            if ($(this).prop("checked")) {
                if (!cycle.enabledStyles.includes(style)) cycle.enabledStyles.push(style);
            } else {
                cycle.enabledStyles = cycle.enabledStyles.filter((item) => item !== style);
            }
            renderFontCycleList();
            statusPreview.text(getStatusString("La-la-la", 137000));
            saveSettings();
        });
        row.on("dragstart", (event) => {
            event.originalEvent.dataTransfer.effectAllowed = "move";
            event.originalEvent.dataTransfer.setData("text/plain", style);
            row.addClass("dragging");
        });
        row.on("dragend", () => {
            row.removeClass("dragging");
            fontCycleList.find(".font-cycle-item").removeClass("drag-over");
        });
        row.on("dragover", (event) => {
            event.preventDefault();
            row.addClass("drag-over");
        });
        row.on("dragleave", () => row.removeClass("drag-over"));
        row.on("drop", (event) => {
            event.preventDefault();
            const draggedStyle = event.originalEvent.dataTransfer.getData("text/plain");
            if (!draggedStyle || draggedStyle === style) return;

            const from = cycle.order.indexOf(draggedStyle);
            const to = cycle.order.indexOf(style);
            if (from < 0 || to < 0) return;

            cycle.order.splice(from, 1);
            cycle.order.splice(to, 0, draggedStyle);
            renderFontCycleList();
            saveSettings();
        });
        fontCycleList.append(row);
    });

    updateFontCycleStatus();
}

function syncFontCycleControls() {
    normalizeFontCycleSettings();
    const cycle = settings.view.advanced.fontCycle;
    fontCycleEnabled.prop("checked", cycle.enabled);
    fontCycleControls.toggleClass("hid", !cycle.enabled).toggleClass("act", cycle.enabled);
    fontCycleMode.val(cycle.mode);
    fontCycleEveryLines.val(cycle.everyLines);
    fontCycleRandomize.prop("checked", cycle.randomize);
    fontCycleEveryLinesRow.toggleClass("hid", cycle.mode !== "lines");
    fontStyleSelect.find("option").each(function () {
        const style = String($(this).val() || "none");
        $(this).prop("disabled", !isMergeCompatibleFont(style));
    });
    const configuredStyle = settings.view.advanced.fontStyle || "none";
    fontStyleSelect.val(isMergeCompatibleFont(configuredStyle) ? configuredStyle : "none");
    fontStyleSelect.prop("disabled", cycle.enabled);
    renderFontCycleList();
    statusPreview.text(getStatusString("La-la-la", 137000));
}

function getStatusString(lyrics, time) {
    const base = `${settings.view.timestamp ? `[${formatSeconds((time / 1000).toFixed(0))}] ` : ""}${settings.view.label ? "Song lyrics - " : ""}${lyrics.replace("♪", "🎶")}`;
    const cycle = settings.view.advanced.fontCycle;
    const previewStyle = cycle?.enabled
        ? cycle.order?.find((style) => cycle.enabledStyles?.includes(style) && isMergeCompatibleFont(style))
        : settings.view.advanced.fontStyle;
    const compatibleStyle = isMergeCompatibleFont(previewStyle) ? previewStyle : "none";
    return applyFontStylePreview(base, compatibleStyle || "none");
}
function checkToken(token) {
    let success = true;

    $.get({
        url: "https://discordapp.com/api/v8/users/@me",
        headers: {
            "Authorization": token
        },
        async: false,
        statusCode: {
            401: () => success = false
        }
    });

    return success;
}
let saveSettingsTimeout = null;
let settingsSavePending = false;
let settingsSaveId = 0;
function sendPendingSettings() {
    if (!settingsLoaded || !settingsSavePending || ws.readyState !== WebSocket.OPEN) return;
    ws.send(JSON.stringify({ ...settings, clientSaveId: settingsSaveId }));
}
function saveSettings(immediate = false) {
    if (!settingsLoaded) return console.error("Can't save settings before they're loaded from server.")

    clearTimeout(saveSettingsTimeout);
    settingsSavePending = true;
    settingsSaveId++;
    if (immediate) {
        sendPendingSettings();
        return;
    }

    saveSettingsTimeout = setTimeout(() => {
        sendPendingSettings();
    }, 300);
}

function normalizeChannelBotSettings() {
    settings.channelBot = $.extend(true, {
        enabled: false,
        showOnline: true,
        showListeningActivity: true,
        changeAvatar: true,
        useFonts: true,
        botToken: "",
        channelId: "",
        targetUserId: "",
        lyricOffsetMs: 0,
        spotifyClientId: "",
        spotifyClientSecret: "",
        spotifyRefreshToken: ""
    }, settings.channelBot || {});
}

function readChannelBotControls() {
    normalizeChannelBotSettings();
    settings.channelBot.enabled = $("#channel-bot-enabled").prop("checked");
    settings.channelBot.showOnline = $("#channel-bot-show-online").prop("checked");
    settings.channelBot.showListeningActivity = $("#channel-bot-show-listening").prop("checked");
    settings.channelBot.changeAvatar = $("#channel-bot-change-avatar").prop("checked");
    settings.channelBot.useFonts = $("#channel-bot-use-fonts").prop("checked");
    settings.channelBot.botToken = String($("#channel-bot-token").val() || "").trim().replace(/^Bot\s+/i, "");
    settings.channelBot.channelId = String($("#channel-bot-channel-id").val() || "").trim();
    settings.channelBot.targetUserId = String($("#channel-bot-target-user-id").val() || "").trim();
    settings.channelBot.lyricOffsetMs = Math.max(-30000, Math.min(30000, Math.round(Number($("#channel-bot-lyric-offset").val()) || 0)));
    settings.channelBot.spotifyClientId = String($("#channel-bot-spotify-client-id").val() || "").trim();
    settings.channelBot.spotifyClientSecret = String($("#channel-bot-spotify-client-secret").val() || "").trim();
    settings.channelBot.spotifyRefreshToken = String($("#channel-bot-spotify-refresh-token").val() || "").trim();
}

function syncChannelBotControls() {
    normalizeChannelBotSettings();
    $("#channel-bot-enabled").prop("checked", !!settings.channelBot.enabled);
    $("#channel-bot-show-online").prop("checked", settings.channelBot.showOnline !== false);
    $("#channel-bot-show-listening").prop("checked", settings.channelBot.showListeningActivity !== false);
    $("#channel-bot-change-avatar").prop("checked", settings.channelBot.changeAvatar !== false);
    $("#channel-bot-use-fonts").prop("checked", settings.channelBot.useFonts !== false);
    $("#channel-bot-token").val(settings.channelBot.botToken || "");
    $("#channel-bot-channel-id").val(settings.channelBot.channelId || "");
    $("#channel-bot-target-user-id").val(settings.channelBot.targetUserId || "");
    $("#channel-bot-lyric-offset").val(settings.channelBot.lyricOffsetMs || 0);
    $("#channel-bot-spotify-client-id").val(settings.channelBot.spotifyClientId || "");
    $("#channel-bot-spotify-client-secret").val(settings.channelBot.spotifyClientSecret || "");
    $("#channel-bot-spotify-refresh-token").val(settings.channelBot.spotifyRefreshToken || "");
    $("#channel-bot-status").text(settings.channelBot.enabled ? "Ready to check the bot and channel." : "Disabled");
    $("#channel-bot-hosted-status").text(settings.channelBot.hostedEnabled ? "Hosted mode is enrolled and enabled." : (settings.channelBot.hostedId ? "Hosted enrollment is stopped." : "Not enrolled"));
}

async function persistChannelBotControls() {
    readChannelBotControls();
    saveSettings(true);
    await new Promise((resolve) => setTimeout(resolve, 180));
}

async function runChannelBotAction(path, button) {
    const status = $("#channel-bot-status");
    const originalText = button.text();
    button.prop("disabled", true).text("Working...");
    status.text("Checking Discord...");

    try {
        await persistChannelBotControls();
        const response = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
        const result = await response.json();
        status.text(result.status || (result.ok ? "Done." : "The request failed."));
        return result;
    } catch (error) {
        status.text("Could not reach the local dihlyrics service.");
        return { ok: false };
    } finally {
        button.prop("disabled", false).text(originalText);
    }
}

$("#channel-bot-tab input").on("input change", () => {
    readChannelBotControls();
    saveSettings();
});

$("#channel-bot-check").on("click", async function () {
    await runChannelBotAction("/api/channel-bot/check", $(this));
});

$("#channel-bot-test").on("click", async function () {
    await runChannelBotAction("/api/channel-bot/test", $(this));
});

$("#channel-bot-invite").on("click", async function () {
    const result = await runChannelBotAction("/api/channel-bot/invite", $(this));
    if (result.ok && result.inviteUrl) window.open(result.inviteUrl, "_blank", "noopener,noreferrer");
});

$("#channel-bot-use-current-spotify").on("click", () => {
    normalizeChannelBotSettings();
    settings.channelBot.spotifyClientId = settings.credentials.clientID || "";
    settings.channelBot.spotifyClientSecret = settings.credentials.clientSecret || "";
    settings.channelBot.spotifyRefreshToken = settings.credentials.refreshToken || "";
    syncChannelBotControls();
    saveSettings(true);
    $("#channel-bot-status").text("Copied the current dihlyrics Spotify login.");
});

async function runHostedChannelBotAction(path, method, button) {
    const status = $("#channel-bot-hosted-status");
    const originalText = button.text();
    button.prop("disabled", true).text("Working...");
    status.text("Contacting the secure hosted service...");

    try {
        await persistChannelBotControls();
        const response = await fetch(path, {
            method,
            headers: { "Content-Type": "application/json" },
            body: method === "GET" ? undefined : "{}"
        });
        const result = await response.json();
        status.text(result.status || (result.ok ? "Done." : "The hosted request failed."));
        if (result.ok) setTimeout(() => location.reload(), 500);
        return result;
    } catch {
        status.text("Could not reach the local dihlyrics service.");
        return { ok: false };
    } finally {
        button.prop("disabled", false).text(originalText);
    }
}

$("#channel-bot-hosted-enroll").on("click", async function () {
    if (!$("#channel-bot-hosted-consent").prop("checked")) {
        $("#channel-bot-hosted-status").text("Read and accept the encrypted-hosting notice first.");
        return;
    }
    await runHostedChannelBotAction("/api/channel-bot/hosted/enroll", "POST", $(this));
});

$("#channel-bot-hosted-check").on("click", async function () {
    await runHostedChannelBotAction("/api/channel-bot/hosted/status", "GET", $(this));
});

$("#channel-bot-hosted-stop").on("click", async function () {
    await runHostedChannelBotAction("/api/channel-bot/hosted/stop", "POST", $(this));
});

$("#channel-bot-hosted-delete").on("click", async function () {
    if (!window.confirm("Delete the hosted enrollment and its encrypted credentials from the Daki server?")) return;
    await runHostedChannelBotAction("/api/channel-bot/hosted", "DELETE", $(this));
});

$(".channel-bot-open-link").on("click", function () {
    window.open(String($(this).data("url") || ""), "_blank", "noopener,noreferrer");
});

async function refreshChannelBotRuntimeStatus() {
    if (!$("#channel-bot-tab").hasClass("act") || !settingsLoaded) return;

    try {
        const response = await fetch("/api/channel-bot/status", { cache: "no-store" });
        const result = await response.json();
        if (result.status) $("#channel-bot-status").text(result.status);
    } catch {}
}

$("#channel-bot-tab-button").on("click", () => void refreshChannelBotRuntimeStatus());
setInterval(() => void refreshChannelBotRuntimeStatus(), 3000);

function loadSettings(settingsToLoad) {
    settingsToLoad = JSON.parse(settingsToLoad);
    const loadedFontCycle = settingsToLoad?.view?.advanced?.fontCycle;

    settings = $.extend(true, settings, settingsToLoad);
    if (Array.isArray(loadedFontCycle?.order)) {
        settings.view.advanced.fontCycle.order = [...loadedFontCycle.order];
    }
    if (Array.isArray(loadedFontCycle?.enabledStyles)) {
        settings.view.advanced.fontCycle.enabledStyles = [...loadedFontCycle.enabledStyles];
    }
    settings.onboarding = $.extend(true, { tutorialComplete: false }, settings.onboarding || {});
    settings.app = $.extend(true, { openPanelOnLaunch: true }, settings.app || {});
    settings.communityProfiles = $.extend(true, {
        enabled: true,
        showAvatar: true,
        showStatus: true,
        showCurrentSong: true,
        showProfileEffects: true,
        mirrorOutputSettings: true
    }, settings.communityProfiles || {});
    normalizeChannelBotSettings();
    settings.statusOutput = $.extend(true, {
        mode: "status",
        youtubeVideoMode: "follow",
        suppressRepeatingLines: true,
        richPresenceApplicationId: "",
        richPresenceDisplayMode: "pair",
        richPresenceMerge: false,
        richPresenceMergeLineCount: 2,
        richPresenceAlbumArt: true,
        statusSongCount: 5,
        richPresenceSongCount: 3,
        alternateStartsWith: "status"
    }, settings.statusOutput || {});
    settings.profileColor = $.extend(true, {
        enabled: false,
        songsPerShift: 50,
        qualifyingListenSeconds: 50,
        accentHueShift: 30,
        qualifyingSongs: 0,
        lastPrimaryColor: null,
        lastAccentColor: null,
        lastAppliedAt: null
    }, settings.profileColor || {});
    if (settings.statusOutput.richPresenceDisplayMode === "wheel") {
        settings.statusOutput.richPresenceDisplayMode = "pair";
    }
    if (!settings.youtube) settings.youtube = { autoDetection: false, transcriptApiKey: "", transcriptLanguage: "en", sendTimeOffset: 0, enableShortsTranscripts: true };
    settings.youtube = $.extend(true, { autoDetection: false, transcriptApiKey: "", transcriptLanguage: "en", sendTimeOffset: 0, enableShortsTranscripts: true }, settings.youtube);
    if (!["spotify", "spotifyDiscord", "discordPresence", "youtube"].includes(settings.playback.source)) {
        settings.playback.source = "spotify";
    }
    if (settings.playback.source !== "youtube") {
        lastNonYouTubePlaybackSource = settings.playback.source;
    }
    delete settings.playback.connectionProvider;
    delete settings.playback.systemMediaPreferredAppId;
    normalizeStatusEmojis(settings);
    (settings.profiles.items || []).forEach((profile) => {
        if (profile.data) normalizeStatusEmojis(profile.data);
    });
    normalizeFontCycleSettings();

    try {
        settings.credentials.token = normalizeDiscordToken(settings.credentials.token);
        userTokenInput.val(settings.credentials.token);
        spotifyAuthMethod.val(settings.credentials.spotifyAuthMethod || "app");
        spotifyCookieInput.val(settings.credentials.spotifyCookie || "");
        if ((settings.credentials.spotifyAuthMethod || "app") === "cookie") {
            spotifyCookieFields.removeClass("hid").addClass("act");
            spotifyAppFields.removeClass("act").addClass("hid");
        } else {
            spotifyCookieFields.removeClass("act").addClass("hid");
            spotifyAppFields.removeClass("hid").addClass("act");
        }
        clientIDInput.val(settings.credentials.clientID);
        clientSecretInput.val(settings.credentials.clientSecret);
        customRedirectUriInput.val(settings.credentials.customRedirectUri);
        useExternalAuthServer.prop("checked", settings.credentials.useExternalAuthServer)
        enableTimestampCheckbox.prop("checked", settings.view.timestamp);
        enableLabelCheckbox.prop("checked", settings.view.label);
        fontStyleSelect.val(settings.view.advanced.fontStyle || "none");
        syncFontCycleControls();
        enableAdvancedSWT.prop("checked", !!settings.view.advanced.enabled);
        advancedSWT.toggleClass("hid", !settings.view.advanced.enabled).toggleClass("act", !!settings.view.advanced.enabled);
        enableTimestampCheckbox.prop("disabled", !!settings.view.advanced.enabled);
        enableLabelCheckbox.prop("disabled", !!settings.view.advanced.enabled);
        customEmoji.val(settings.view.advanced.customEmoji);
        enableEmojiRotation.prop("checked", !!settings.view.advanced.emojiRotation.enabled);
        emojiRotationSWT.toggleClass("hid", !settings.view.advanced.emojiRotation.enabled).toggleClass("act", !!settings.view.advanced.emojiRotation.enabled);
        emojiRotationMode.val(settings.view.advanced.emojiRotation.mode);
        emojiRotationNitroFilter.val(settings.view.advanced.emojiRotation.nitroFilter);
        emojiRotationOrder.val(settings.view.advanced.emojiRotation.order);
        loadEmojiCache();
        customStatus.html(settings.view.advanced.customStatus);
        statusPreview.text(getStatusString("La-la-la", 137000));
        sendTimeOffset.val(settings.timings.sendTimeOffset);
        playbackPollInterval.val(settings.timings.playbackPollInterval);
        enableAutooffset.prop("checked", settings.timings.enableAutooffset);
        autooffset.val(settings.timings.autooffset);
        enableRateLimitMode.prop("checked", settings.timings.rateLimit.enabled);
        enableAutoBackoff.prop("checked", settings.timings.rateLimit.autoBackoff);
        backoffDuration.val(settings.timings.rateLimit.backoffDurationMs != null ? settings.timings.rateLimit.backoffDurationMs : 30000);
        minSendInterval.val(settings.timings.rateLimit.minSendInterval);
        enableLineMerge.prop("checked", settings.timings.rateLimit.mergeLines);
        mergeLineCount.val(settings.timings.rateLimit.mergeLineCount);
        enableSmartMerge.prop("checked", !!settings.timings.rateLimit.smartMerge.enabled);
        smartMergeSWT.toggleClass("hid", !settings.timings.rateLimit.smartMerge.enabled).toggleClass("act", !!settings.timings.rateLimit.smartMerge.enabled);
        enableLineMerge.prop("disabled", !!settings.timings.rateLimit.smartMerge.enabled);
        mergeLineCount.prop("disabled", !!settings.timings.rateLimit.smartMerge.enabled);
        smartMergeMaxWords.val(settings.timings.rateLimit.smartMerge.maxCombinedWords);
        smartMergeSoloThreshold.val(settings.timings.rateLimit.smartMerge.soloWordThreshold);
        syncMergeControls();
        syncAutoupdateControls();
        openPanelOnLaunch.prop("checked", settings.app.openPanelOnLaunch !== false);
        communityProfilesEnabled.prop("checked", !!settings.communityProfiles.enabled);
        communityProfilesShowAvatar.prop("checked", settings.communityProfiles.showAvatar !== false);
        communityProfilesShowEffects.prop("checked", settings.communityProfiles.showProfileEffects !== false);
        communityProfilesShowStatus.prop("checked", settings.communityProfiles.showStatus !== false);
        communityProfilesMatchOutput.prop("checked", settings.communityProfiles.mirrorOutputSettings !== false);
        communityProfilesShowSong.prop("checked", settings.communityProfiles.showCurrentSong !== false);
        syncCommunityProfileControls();
        syncChannelBotControls();
        playbackSourceSelect.val(settings.playback.source || "spotify");
        youtubeAutoDetection.prop("checked", !!settings.youtube.autoDetection);
        youtubeTranscriptApiKey.val(settings.youtube.transcriptApiKey || "");
        youtubeTranscriptLanguage.val(settings.youtube.transcriptLanguage || "en");
        youtubeSendTimeOffset.val(settings.youtube.sendTimeOffset != null ? settings.youtube.sendTimeOffset : 0);
        youtubeEnableShortsTranscripts.prop("checked", settings.youtube.enableShortsTranscripts !== false);
        updatePlaybackSourceStatus();
        syncYouTubeModeControls();
        syncYouTubeAutoDetectionControls();
        if (!settings.pauseStatus) settings.pauseStatus = { enabled: false };
        pauseStatusEnabled.prop("checked", !!settings.pauseStatus.enabled);
        updatePauseStatusLabel();
        gatewayEnabled.prop("checked", !!settings.gateway.enabled);
        gatewayPresenceStatus.val(settings.gateway.presenceStatus || "online");
        gatewayMinInterval.val(settings.gateway.minIntervalMs != null ? settings.gateway.minIntervalMs : 5000);
        statusFlashEnabled.prop("checked", !!settings.statusFlash.enabled);
        statusFlashInterval.val(settings.statusFlash.intervalMs != null ? settings.statusFlash.intervalMs : 2000);
        statusFlashRestore.val(settings.statusFlash.restoreStatus || "");
        updateStatusFlashButtons();
        enableStatusEmojis.prop("checked", !!settings.statusEmojis.enabled);
        statusEmojiPlaying.val(settings.statusEmojis.playing || "");
        statusEmojiPaused.val(settings.statusEmojis.paused || "");
        statusEmojiNoLyrics.val(settings.statusEmojis.noLyrics || "");
        statusEmojiFallback.val(settings.statusEmojis.fallback || "");
        profileColorEnabled.prop("checked", !!settings.profileColor.enabled);
        profileColorSongCount.val(settings.profileColor.songsPerShift || 50);
        profileColorListenSeconds.val(settings.profileColor.qualifyingListenSeconds || 50);
        profileColorHueShift.val(settings.profileColor.accentHueShift != null ? settings.profileColor.accentHueShift : 30);
        updateProfileColorStatus();
        statusOutputMode.val(settings.statusOutput.mode || "status");
        youtubeVideoOutputMode.val(settings.statusOutput.youtubeVideoMode || "follow");
        suppressRepeatingLines.prop("checked", settings.statusOutput.suppressRepeatingLines !== false);
        richPresenceApplicationId.val(settings.statusOutput.richPresenceApplicationId || "");
        richPresenceAlbumArt.prop("checked", settings.statusOutput.richPresenceAlbumArt !== false);
        richPresenceDisplayMode.val(settings.statusOutput.richPresenceDisplayMode || "pair");
        richPresenceMerge.prop("checked", !!settings.statusOutput.richPresenceMerge);
        richPresenceMergeLineCount.val(settings.statusOutput.richPresenceMergeLineCount || 2);
        alternateStartsWith.val(settings.statusOutput.alternateStartsWith || "status");
        statusOutputSongCount.val(settings.statusOutput.statusSongCount || 5);
        richPresenceSongCount.val(settings.statusOutput.richPresenceSongCount || 3);
        syncStatusOutputControls();
        syncNoLyricsBehaviorControls();
        syncPrivacyControls();
        songRulesEnabled.prop("checked", !!settings.songRules.enabled);
        youtubeVideoRulesEnabled.prop("checked", !!settings.songRules.enabled);
        renderSongRules();
        updateSongRuleCurrent();
        renderYouTubeVideoRules();
        updateYouTubeVideoRuleCurrent();
        syncTerminalControls();
        syncPanelThemeControls();
        enableSongOffsets.prop("checked", !!settings.songOffsets.enabled);
        youtubeEnableVideoOffsets.prop("checked", !!settings.songOffsets.enabled);
        renderSongOffsets();
        updateSongOffsetCurrent();
        renderYouTubeVideoOffsets();
        updateYouTubeVideoOffsetCurrent();
        renderProfiles();
        updateGatewayStatus(null);
        renderSourcesList();
        syncCacheReloadControls();
        musixmatchTokenStatus.text(settings.credentials.musixmatchToken ? "Token saved" : "No token saved yet");

        settingsLoaded = true
        setTimeout(() => startTutorial(false), 500);
    } catch(e) {
        console.log(e)
    }
}
function modal(title, description, styles = {}) {
    let modalWindow = $(`
    <div class="modal">
        <div class="top">
            <span class="title" style="color: ${styles.titleTextColor || "white"};">${title}</span>
            <div class="close">
                <img class="closeMark" src="https://www.nicepng.com/png/full/61-612286_clip-art-check-mark-close-x-icon-png.png" height="14">
            </div>
        </div>
        <div class="description" style="color: ${styles.descriptionTextColor || "white"};">
            ${description}
        </div>
    </div>
    `);

    modalWindow.appendTo(document.body);

    for (let e of $(".close")) {
        e.parentNode.parentNode === modalWindow[0] ? $(e).click(() => { modalWindow.remove(); }) : null;
    }
}
// Util functions

const npEmpty          = $("#np-empty"),
      npPlaying        = $("#np-playing"),
      npBackdrop       = $("#np-backdrop"),
      npCover          = $("#np-cover"),
      npTitle          = $("#np-title"),
      npArtist         = $("#np-artist"),
      npTimeElapsed    = $("#np-time-elapsed"),
      npTimeTotal      = $("#np-time-total"),
      npProgressFill   = $("#np-progress-fill"),
      npPrev           = $("#np-prev"),
      npPlayPause      = $("#np-playpause"),
      npNext           = $("#np-next"),
      npLyrics         = $("#np-lyrics");

let npCurrentlyPlaying = false;
let npLastAlbumArt = "";
let latestNowPlaying = null;
let lastFontConstraintOutputRoute = "";
let npLastLyricsKey = "";
let npLastCurrentLineIndex = -2;

function sendPlaybackControl(action) {
    $.ajax({
        url: "/api/playback/" + action,
        method: "POST",
        contentType: "application/json",
        error: (xhr) => {
            const msg = (xhr.responseJSON && xhr.responseJSON.error) || "Playback control failed.";
            console.error("Playback control (" + action + "):", msg);
        }
    });
}
npPrev.click(() => sendPlaybackControl("previous"));
npNext.click(() => sendPlaybackControl("next"));
npPlayPause.click(() => sendPlaybackControl(npCurrentlyPlaying ? "pause" : "play"));

function updateNowPlaying(np) {
    latestNowPlaying = np;
    const fontConstraintOutputRoute = String(np?.rateLimit?.outputRoute || "");
    if (fontConstraintOutputRoute !== lastFontConstraintOutputRoute) {
        lastFontConstraintOutputRoute = fontConstraintOutputRoute;
        syncFontCycleControls();
    }
    setPanelAlbumBackground(np?.albumArtUrl || "");
    syncYouTubeModeControls();
    syncYouTubeAutoDetectionControls(np);
    updateProfileColorStatus(np?.profileColor || null);
    updateAlternateOutputStatus(np?.rateLimit || null);

    if (!np || !np.songName) {
        npEmpty.removeClass("hid");
        npPlaying.addClass("hid");
        npLastLyricsKey = "";
        npLastCurrentLineIndex = -2;
        updateSongOffsetCurrent();
        updateYouTubeVideoOffsetCurrent();
        updateSongRuleCurrent();
        updateYouTubeVideoRuleCurrent();
        privacyCurrentPreview.text(getPrivacyPreview(null));
        youtubePrivacyPreview.text(getYouTubePrivacyPreview(null));
        noLyricsPreview.text(getNoLyricsPreviewText());
        updateCacheReloadStatus();
        return;
    }

    npEmpty.addClass("hid");
    npPlaying.removeClass("hid");

    if (np.albumArtUrl && np.albumArtUrl !== npLastAlbumArt) {
        npLastAlbumArt = np.albumArtUrl;
        npCover.attr("src", np.albumArtUrl);
        npBackdrop.css("background-image", `url(${np.albumArtUrl})`);
        updateAlbumAdaptiveAccent();
    } else if (!np.albumArtUrl) {
        npLastAlbumArt = "";
        npCover.attr("src", "");
        npBackdrop.css("background-image", "none");
    }

    npTitle.text(np.songName);
    npArtist.text(np.songAuthor || "");

    const elapsedSec = Math.max(0, Math.floor((np.songProgress || 0) / 1000));
    const totalSec = Math.max(0, Math.floor((np.songDuration || 0) / 1000));
    const pct = totalSec > 0 ? Math.min(100, (elapsedSec / totalSec) * 100) : 0;

    npTimeElapsed.text(formatSeconds(elapsedSec));
    npTimeTotal.text(formatSeconds(totalSec));
    npProgressFill.css("width", pct + "%");

    npCurrentlyPlaying = !!np.isPlaying;
    updateSongOffsetCurrent();
    updateYouTubeVideoOffsetCurrent();
    updateSongRuleCurrent();
    updateYouTubeVideoRuleCurrent();
    privacyCurrentPreview.text(getPrivacyPreview(np));
    youtubePrivacyPreview.text(getYouTubePrivacyPreview(np));
    noLyricsPreview.text(getNoLyricsPreviewText());
    updateCacheReloadStatus();
    npPlayPause.text(npCurrentlyPlaying ? "⏸" : "▶");

    const controllable = !!np.canControl;
    npPrev.prop("disabled", !controllable);
    npNext.prop("disabled", !controllable);
    npPlayPause.prop("disabled", !controllable);
    $("#now-playing-sidebar").attr("title", controllable ? "" : "Playback controls need Spotify API, Spotify Discord Connection, or YouTube / YouTube Music extension playback");

    updateGatewayStatus(np.gateway);

    const lines = np.lines || [];
    const lyricsKey = `${np.songName}|${np.songAuthor || ""}|${lines.length}|${lines[0]?.time ?? ""}|${lines[lines.length - 1]?.time ?? ""}`;

    if (lyricsKey !== npLastLyricsKey) {
        npLyrics.empty();

        if (!lines.length) {
            npLyrics.append($(`<div class="np-lyric-line"></div>`).text("No lyrics loaded"));
        } else {
            lines.forEach((line, i) => {
                const el = $(`<div class="np-lyric-line"></div>`)
                    .text(line.text || "")
                    .attr("data-line-index", i);

                npLyrics.append(el);
            });
        }

        npLastLyricsKey = lyricsKey;
        npLastCurrentLineIndex = -2;
        npLyrics[0].scrollTop = 0;
    }

    const currentLineIndex = Number.isInteger(np.currentLineIndex) ? np.currentLineIndex : -1;
    const changedLine = currentLineIndex !== npLastCurrentLineIndex;

    if (changedLine) {
        npLyrics.find(".np-current").removeClass("np-current");

        if (currentLineIndex >= 0) {
            npLyrics.find(`[data-line-index="${currentLineIndex}"]`).addClass("np-current");
        }

        npLastCurrentLineIndex = currentLineIndex;
    }

    const current = npLyrics.find(".np-current")[0];
    if (current && changedLine) {
        const container = npLyrics[0];
        const containerRect = container.getBoundingClientRect();
        const currentRect = current.getBoundingClientRect();
        const currentTop = (currentRect.top - containerRect.top) + container.scrollTop;
        const currentBottom = currentTop + current.clientHeight;
        const viewportTop = container.scrollTop;
        const viewportBottom = viewportTop + container.clientHeight;
        const upperComfort = viewportTop + 24;
        const lowerComfort = viewportTop + (container.clientHeight * 0.72);

        if (currentLineIndex <= 2) {
            container.scrollTo({ top: 0, behavior: "auto" });
        } else if (currentBottom > lowerComfort) {
            container.scrollTo({ top: Math.max(0, currentBottom - (container.clientHeight * 0.72)), behavior: "auto" });
        } else if (currentTop < upperComfort && viewportTop > 0) {
            container.scrollTo({ top: Math.max(0, currentTop - 24), behavior: "auto" });
        } else if (currentBottom > viewportBottom) {
            container.scrollTo({ top: Math.max(0, currentBottom - container.clientHeight + 16), behavior: "auto" });
        }
    }
}
// Init widget

let ws;
let panelReconnectTimer = null;
function connectPanelSocket() {
    ws = new WebSocket("ws://" + location.host + "/ws");
    const socket = ws;
    socket.onclose = () => {
        if (socket !== ws) return;
        clearTimeout(panelReconnectTimer);
        panelReconnectTimer = setTimeout(connectPanelSocket, 1000);
    };
    socket.onerror = () => {};
    socket.onmessage = handlePanelMessage;
}
loadGithubExportAvailability();

function handlePanelMessage(message) {
    let parsed;

    try {
        parsed = JSON.parse(message.data);
    } catch {
        return;
    }

    if (parsed.type === "nowPlaying") {
        updateNowPlaying(parsed.data);
    } else if (parsed.type === "settings") {
        if (settingsLoaded && settingsSavePending) {
            settings = $.extend(true, {}, parsed.data, settings);
            sendPendingSettings();
        } else {
            loadSettings(JSON.stringify(parsed.data));
        }
    } else if (parsed.type === "settingsSaved") {
        if (parsed.saveId === settingsSaveId) settingsSavePending = false;
    } else {
        // Fallback for any message shape that isn't tagged - treat as settings.
        loadSettings(message.data);
    }
}
connectPanelSocket();
// Init


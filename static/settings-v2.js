(() => {
    const EXPERIENCE_KEY = "dihlyrics.settingsExperience";
    const WIDGET_ORDER_KEY = "dihlyrics.v2.widgetOrder";
    const WIDGET_STATE_KEY = "dihlyrics.v2.widgetState";
    const RAIL_STATE_KEY = "dihlyrics.v2.railCollapsed";
    const NAV_SECTIONS_KEY = "dihlyrics.v2.navSections";
    const COMMUNITY_PROFILES_URL = "https://api.moddest.uk/api/dihlyrics/community/profiles";
    const COMMUNITY_STREAM_URL = "https://api.moddest.uk/api/dihlyrics/community/stream";
    const COMMUNITY_SELF_URL = "/api/community/self";
    const COMMUNITY_REFRESH_MS = 5000;
    let communityFetchPending = false;
    let communityLastFetchedAt = 0;
    let communityProfiles = [];
    let communityEventSource = null;
    let openCommunityProfileUserId = "";
    let ownerCommunityUserId = "";
    let communitySelfFetchPending = false;

    const defaultNavSections = [
        { label: "Setup", ids: ["settings-tab-button", "status-tab-button"] },
        { label: "Output", ids: ["rich-presence-tab-button", "channel-bot-tab-button", "timings-tab-button"] },
        { label: "Media", ids: ["youtube-tab-button", "sources-tab-button"] },
        { label: "System", ids: ["appearance-tab-button", "community-chat-tab-button", "equicord-tab-button", "help-tab-button"] }
    ];

    const tabIcons = {
        "community-chat-tab-button": "#",
        "settings-tab-button": "⚙",
        "youtube-tab-button": "▶",
        "channel-bot-tab-button": "#",
        "status-tab-button": "◎",
        "rich-presence-tab-button": "◇",
        "timings-tab-button": "◷",
        "appearance-tab-button": "◐",
        "sources-tab-button": "≡",
        "equicord-tab-button": "⌁",
        "help-tab-button": "?"
    };

    const sourceLabels = {
        Spotify: "Spotify",
        LrcLib: "LrcLib",
        QQMusic: "QQ Music",
        NetEase: "NetEase",
        Musixmatch: "Musixmatch",
        Genius: "Genius",
        Kugou: "Kugou"
    };

    function readJson(key, fallback) {
        try {
            const value = JSON.parse(localStorage.getItem(key) || "null");
            return value == null ? fallback : value;
        } catch {
            return fallback;
        }
    }

    function switchExperience(experience) {
        const destination = experience === "v3" ? "/settings-v3.html" : "/";

        localStorage.setItem(EXPERIENCE_KEY, experience);
        location.href = destination;
    }

    function returnToClassic() {
        switchExperience("classic");
    }

    function createShell() {
        const ui = $("#menu-UI").addClass("settings-v2");
        localStorage.setItem(EXPERIENCE_KEY, "v2");
        $("#header-experience-picker").remove();

        $("#menu-header").append(`
            <div class="v2-nav-footer">
                <span class="v2-beta-badge">Modern</span>
                <button id="v2-use-classic" type="button">Classic</button>
                <button id="v2-use-focus" type="button">Focus</button>
            </div>
        `);

        $(".tab-button").each((_, button) => {
            const icon = tabIcons[button.id] || "-";
            $(button)
                .prepend(`<span class="v2-nav-icon" aria-hidden="true">${icon}</span>`)
                .append('<span class="v2-drag-handle" aria-hidden="true">⋮⋮</span>');
        });
        renderNavSections();

        ui.append(`
            <header id="v2-topbar">
                <img id="v2-cover" alt="">
                <div id="v2-track">
                    <span class="v2-now-label">Now playing</span>
                    <div id="v2-track-title">Nothing playing</div>
                    <div id="v2-track-artist">Waiting for a playback source</div>
                    <div id="v2-progress-row">
                        <span id="v2-time-elapsed">0:00</span>
                        <div id="v2-progress-track"><div id="v2-progress-fill"></div></div>
                        <span id="v2-time-total">0:00</span>
                    </div>
                </div>
                <div id="v2-playback-controls">
                    <button type="button" data-control="prev" title="Previous" aria-label="Previous track">‹</button>
                    <button type="button" data-control="play" title="Play or pause" aria-label="Play or pause">▶</button>
                    <button type="button" data-control="next" title="Next" aria-label="Next track">›</button>
                </div>
                <div class="v2-topbar-status">
                    <span class="v2-status-dot"></span>
                    <div><small>Playback</small><strong id="v2-health">Waiting</strong></div>
                </div>
                <div id="v2-active-users-slot"></div>
                <button id="v2-open-widgets" type="button" title="Open live widgets">Live</button>
            </header>
        `);

        $("#active-users-counter").appendTo("#v2-active-users-slot");
        $("#tab-area").prepend(`
            <div id="v2-page-heading">
                <div>
                    <span id="v2-page-kicker">Modern settings</span>
                    <h1 id="v2-page-title">General</h1>
                </div>
                <button id="v2-page-classic" type="button">Classic</button>
            </div>
        `);

        $("#now-playing-sidebar").prepend(`
            <div id="v2-live-header">
                <div><span class="v2-live-dot"></span><strong>Live widgets</strong></div>
                <button id="v2-collapse-rail" type="button" title="Collapse live widgets" aria-label="Collapse live widgets">›</button>
            </div>
        `);

        const lyrics = $("#np-lyrics").detach();
        const lyricsWidget = $(widgetMarkup("lyrics", "Lyrics", true));
        lyricsWidget.find(".v2-widget-body").append(lyrics);
        $("#np-content").append(lyricsWidget);
        $("#np-content").append(widgetMarkup("community", "Community", true));
        $("#np-content").append(widgetMarkup("output", "Discord output", true));
        $("#np-content").append(widgetMarkup("sources", "Sources", true));
        $("#np-content").append(`
            <div id="v2-add-widget-wrap">
                <button id="v2-add-widget" type="button">+ Add widget</button>
                <div id="v2-widget-menu" class="hid"></div>
            </div>
        `);

        $("#settings-experience").val("v2");

        $("#v2-use-classic, #v2-page-classic").on("click", returnToClassic);
        $("#v2-use-focus").on("click", () => switchExperience("v3"));
        $("#v2-open-widgets").on("click", () => setRailCollapsed(false));
        $("#v2-collapse-rail").on("click", () => {
            setRailCollapsed(!ui.hasClass("v2-rail-collapsed"));
        });

        $("#v2-playback-controls button").on("click", function () {
            const target = {
                prev: "#np-prev",
                play: "#np-playpause",
                next: "#np-next"
            }[$(this).data("control")];

            if (target) $(target).trigger("click");
        });

        setupVerticalTabDragging();
        setupWidgets();
        const savedRailState = localStorage.getItem(RAIL_STATE_KEY);
        setRailCollapsed(savedRailState == null ? matchMedia("(max-width: 1240px)").matches : savedRailState === "1");
        updatePageTitle();
    }

    function widgetMarkup(id, title, visible) {
        return `
            <section class="v2-widget${visible ? "" : " v2-widget-hidden"}" data-widget-id="${id}" draggable="true">
                <div class="v2-widget-header">
                    <span class="v2-widget-drag" title="Drag to reorder">⋮⋮</span>
                    <strong>${title}</strong>
                    <button class="v2-widget-collapse" type="button" title="Collapse ${title}">-</button>
                </div>
                <div class="v2-widget-body" id="v2-${id}-widget-body"></div>
            </section>
        `;
    }

    function setupVerticalTabDragging() {
        const tabs = $("#menu-tabs");
        tabs.off("dragover").on("dragover", (event) => {
            event.preventDefault();
            const container = event.currentTarget;
            const dragging = container.querySelector(".tab-button.dragging");
            if (!dragging) return;

            const candidates = [...container.querySelectorAll(".tab-button:not(.dragging)")];
            const after = candidates.reduce((closest, item) => {
                const box = item.getBoundingClientRect();
                const offset = event.originalEvent.clientY - box.top - (box.height / 2);
                return offset < 0 && offset > closest.offset ? { offset, item } : closest;
            }, { offset: Number.NEGATIVE_INFINITY, item: null }).item;

            if (after) container.insertBefore(dragging, after);
            else container.appendChild(dragging);
        });

        $(".tab-button").on("dragend.v2", () => {
            requestAnimationFrame(saveNavSections);
        });
        $(".tab-button").on("click.v2", updatePageTitle);
    }

    function validNavSections(value) {
        if (!Array.isArray(value)) return null;

        const knownIds = new Set(Object.keys(tabIcons));
        const seen = new Set();
        const sections = defaultNavSections.map((fallback, index) => {
            const saved = value[index];
            const ids = Array.isArray(saved?.ids)
                ? saved.ids.filter((id) => knownIds.has(id) && !seen.has(id) && seen.add(id))
                : [];

            return { label: fallback.label, ids };
        });

        defaultNavSections.forEach((section, sectionIndex) => {
            section.ids.forEach((id) => {
                if (!seen.has(id)) {
                    sections[sectionIndex].ids.push(id);
                    seen.add(id);
                }
            });
        });

        return sections;
    }

    function renderNavSections() {
        const tabs = $("#menu-tabs");
        const sections = validNavSections(readJson(NAV_SECTIONS_KEY, null)) || defaultNavSections;

        tabs.find(".v2-nav-label").remove();
        sections.forEach((section) => {
            tabs.append('<div class="v2-nav-label" data-nav-section="' + section.label.toLowerCase() + '">' + section.label + '</div>');
            section.ids.forEach((id) => tabs.append($("#" + id)));
        });
    }

    function saveNavSections() {
        const sections = defaultNavSections.map((section) => ({ label: section.label, ids: [] }));
        let sectionIndex = -1;

        $("#menu-tabs").children().each((_, child) => {
            if ($(child).hasClass("v2-nav-label")) {
                sectionIndex = defaultNavSections.findIndex((section) => section.label.toLowerCase() === child.dataset.navSection);
                return;
            }

            if (sectionIndex >= 0 && $(child).hasClass("tab-button")) {
                sections[sectionIndex].ids.push(child.id);
            }
        });

        const assigned = new Set(sections.flatMap((section) => section.ids));
        defaultNavSections.forEach((section, index) => {
            section.ids.forEach((id) => {
                if (!assigned.has(id)) sections[index].ids.push(id);
            });
        });
        localStorage.setItem(NAV_SECTIONS_KEY, JSON.stringify(sections));
    }

    function updatePageTitle(event) {
        const source = event?.currentTarget
            ? $(event.currentTarget)
            : $(".tab-button.cur-tab").first();

        requestAnimationFrame(() => {
            const active = source.clone();
            active.find(".v2-nav-icon, .v2-drag-handle").remove();
            $("#v2-page-title").text(active.text().trim() || "General");
        });
    }

    function setupWidgets() {
        const container = $("#np-content");
        const savedOrder = readJson(WIDGET_ORDER_KEY, ["lyrics", "community", "output", "sources"]);
        const savedState = readJson(WIDGET_STATE_KEY, {});

        const available = $(".v2-widget").map((_, widget) => String($(widget).data("widget-id"))).get();
        const normalizedOrder = savedOrder.filter((id) => available.includes(id));
        available.forEach((id) => {
            if (normalizedOrder.includes(id)) return;
            const lyricsIndex = normalizedOrder.indexOf("lyrics");
            if (id === "community" && lyricsIndex >= 0) normalizedOrder.splice(lyricsIndex + 1, 0, id);
            else normalizedOrder.push(id);
        });

        normalizedOrder.forEach((id) => {
            const widget = container.find(`[data-widget-id="${id}"]`);
            if (widget.length) widget.insertBefore("#v2-add-widget-wrap");
        });
        localStorage.setItem(WIDGET_ORDER_KEY, JSON.stringify(normalizedOrder));

        $(".v2-widget").each((_, widget) => {
            const id = $(widget).data("widget-id");
            $(widget).toggleClass("v2-widget-hidden", savedState[id]?.visible === false);
            $(widget).toggleClass("v2-widget-collapsed", !!savedState[id]?.collapsed);
        });

        $(".v2-widget-collapse").on("click", function () {
            $(this).closest(".v2-widget").toggleClass("v2-widget-collapsed");
            saveWidgetState();
        });

        let dragging = null;
        $(".v2-widget").on("dragstart", function (event) {
            dragging = this;
            this.classList.add("v2-widget-dragging");
            event.originalEvent.dataTransfer.effectAllowed = "move";
        }).on("dragend", function () {
            this.classList.remove("v2-widget-dragging");
            dragging = null;
            saveWidgetOrder();
        });

        container.on("dragover", ".v2-widget", function (event) {
            if (!dragging || dragging === this) return;
            event.preventDefault();
            const box = this.getBoundingClientRect();
            const before = event.originalEvent.clientY < box.top + (box.height / 2);
            this.parentNode.insertBefore(dragging, before ? this : this.nextSibling);
        });

        $("#v2-add-widget").on("click", () => {
            $("#v2-widget-menu").toggleClass("hid");
            renderWidgetMenu();
        });

        renderWidgetMenu();
    }

    function renderWidgetMenu() {
        const menu = $("#v2-widget-menu").empty();

        $(".v2-widget").each((_, widget) => {
            const current = $(widget);
            const id = current.data("widget-id");
            const title = current.find(".v2-widget-header strong").text();
            const checked = !current.hasClass("v2-widget-hidden");
            const row = $(`<label><input type="checkbox" ${checked ? "checked" : ""}>${title}</label>`);

            row.find("input").on("change", function () {
                current.toggleClass("v2-widget-hidden", !this.checked);
                saveWidgetState();
            });
            menu.append(row);
        });
    }

    function saveWidgetOrder() {
        const order = $(".v2-widget").map((_, widget) => $(widget).data("widget-id")).get();
        localStorage.setItem(WIDGET_ORDER_KEY, JSON.stringify(order));
    }

    function saveWidgetState() {
        const state = {};
        $(".v2-widget").each((_, widget) => {
            const current = $(widget);
            state[current.data("widget-id")] = {
                visible: !current.hasClass("v2-widget-hidden"),
                collapsed: current.hasClass("v2-widget-collapsed")
            };
        });
        localStorage.setItem(WIDGET_STATE_KEY, JSON.stringify(state));
        renderWidgetMenu();
    }

    function setRailCollapsed(collapsed) {
        $("#menu-UI").toggleClass("v2-rail-collapsed", collapsed);
        $("#v2-collapse-rail").text(collapsed ? "‹" : "›");
        localStorage.setItem(RAIL_STATE_KEY, collapsed ? "1" : "0");
    }

    function updateLiveSurface() {
        const cover = $("#np-cover").attr("src") || "";
        const title = $("#np-title").text().trim();
        const artist = $("#np-artist").text().trim();
        const playing = !!title;

        $("#v2-cover").attr("src", cover).toggleClass("v2-cover-empty", !cover);
        $("#v2-track-title").text(title || "Nothing playing");
        $("#v2-track-artist").text(artist || "Waiting for a playback source");
        $("#v2-time-elapsed").text($("#np-time-elapsed").text() || "0:00");
        $("#v2-time-total").text($("#np-time-total").text() || "0:00");
        $("#v2-progress-fill").css("width", $("#np-progress-fill").css("width"));
        $("#v2-health").text(playing ? "Tracking" : "Waiting");
        $(".v2-topbar-status").toggleClass("is-healthy", playing);
        const playbackGlyph = $("#np-playpause").text();
        $("#v2-playback-controls [data-control='play']")
            .text(playbackGlyph.includes("▶") ? "▶" : "Ⅱ");
        $("#v2-playback-controls button").each((_, button) => {
            const target = { prev: "#np-prev", play: "#np-playpause", next: "#np-next" }[$(button).data("control")];
            $(button).prop("disabled", target ? $(target).prop("disabled") : true);
        });

        updateOutputWidget();
        updateSourcesWidget();
        updateCommunityWidget();
    }

    function updateOutputWidget() {
        if (typeof settings === "undefined" || !settings.statusOutput) {
            $("#v2-output-widget-body").html('<div class="v2-widget-empty">Waiting for Discord output data</div>');
            return;
        }

        const mode = settings.statusOutput.mode || "status";
        const statusOn = ["status", "both", "alternate"].includes(mode);
        const richOn = ["richPresence", "both", "alternate"].includes(mode);
        const labels = {
            status: "Custom status",
            richPresence: "Rich Presence",
            both: "Both",
            alternate: "Alternate"
        };

        $("#v2-output-widget-body").html(`
            <div class="v2-widget-row"><span>Custom status</span><strong class="${statusOn ? "is-on" : "is-off"}">${statusOn ? "On" : "Off"}</strong></div>
            <div class="v2-widget-row"><span>Rich Presence</span><strong class="${richOn ? "is-on" : "is-off"}">${richOn ? "On" : "Off"}</strong></div>
            <div class="v2-widget-row v2-widget-route"><span>Route</span><strong>${labels[mode] || mode}</strong></div>
        `);
    }

    function updateSourcesWidget() {
        if (typeof settings === "undefined" || !settings.sources) {
            $("#v2-sources-widget-body").html('<div class="v2-widget-empty">Waiting for lyric source data</div>');
            return;
        }

        const enabledKey = {
            Spotify: "enableSpotify",
            LrcLib: "enableLrcLib",
            QQMusic: "enableQQMusic",
            NetEase: "enableNetEase",
            Musixmatch: "enableMusixmatch",
            Genius: "enableGenius",
            Kugou: "enableKugou"
        };
        const order = Array.isArray(settings.sources.order) ? settings.sources.order : [];
        const active = order.filter((name) => settings.sources[enabledKey[name]]).slice(0, 4);

        $("#v2-sources-widget-body").html(active.length
            ? active.map((name, index) => `
                <div class="v2-widget-row">
                    <span><small>${index + 1}</small>${sourceLabels[name] || name}</span>
                    <strong class="is-on">Enabled</strong>
                </div>
            `).join("")
            : '<div class="v2-widget-empty">No lyric sources enabled</div>');
    }

    function safeCommunityUrl(value) {
        try {
            const parsed = new URL(String(value || ""));
            return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : "";
        } catch {
            return "";
        }
    }

    function communityAccent(value) {
        const number = Number(value);
        if (!Number.isFinite(number) || number <= 0) return "#5865f2";
        return `#${Math.max(0, Math.min(0xffffff, Math.round(number))).toString(16).padStart(6, "0")}`;
    }

    function communityColors(value, fallback) {
        const colors = Array.isArray(value)
            ? value
                .map(Number)
                .filter((color) => Number.isInteger(color) && color >= 0 && color <= 0xffffff)
                .map((color) => `#${color.toString(16).padStart(6, "0")}`)
                .slice(0, 2)
            : [];
        if (!colors.length) colors.push(fallback || "#5865f2");
        if (colors.length === 1) colors.push(`color-mix(in srgb, ${colors[0]} 38%, #101116)`);
        return colors;
    }

    function normalizeCommunityProfile(value) {
        const raw = value && typeof value === "object" ? value : {};
        const profile = raw.profile && typeof raw.profile === "object" ? raw.profile : {};
        const presence = raw.presence && typeof raw.presence === "object" ? raw.presence : {};
        const nameplate = profile.nameplate && typeof profile.nameplate === "object" ? profile.nameplate : null;
        const rawNameplateUrl = safeCommunityUrl(nameplate?.assetUrl);
        const nameplateDirectoryUrl = rawNameplateUrl && rawNameplateUrl.endsWith("/") ? rawNameplateUrl : "";
        const rawEffect = profile.profileEffect && typeof profile.profileEffect === "object" ? profile.profileEffect : null;
        const effectSources = Array.isArray(rawEffect?.effects) ? rawEffect.effects : [];

        return {
            userId: String(raw.userId || "").slice(0, 32),
            displayName: String(profile.displayName || profile.username || "dihlyrics user").slice(0, 80),
            username: String(profile.username || "").slice(0, 80),
            discriminator: String(profile.discriminator || "").slice(0, 8),
            avatarUrl: safeCommunityUrl(profile.avatarUrl),
            avatarDecorationUrl: safeCommunityUrl(profile.avatarDecorationUrl),
            bannerUrl: safeCommunityUrl(profile.bannerUrl),
            accentColor: communityAccent(profile.accentColor),
            themeColors: communityColors(profile.themeColors, communityAccent(profile.accentColor)),
            nameplate: nameplate ? {
                label: String(nameplate.label || "").slice(0, 80),
                palette: String(nameplate.palette || "").slice(0, 40),
                assetUrl: nameplateDirectoryUrl ? `${nameplateDirectoryUrl}img.png` : rawNameplateUrl,
                animatedAssetUrl: safeCommunityUrl(nameplate.animatedAssetUrl)
                    || (nameplateDirectoryUrl ? `${nameplateDirectoryUrl}asset.webm` : ""),
                backgroundColors: communityColors(nameplate.backgroundColors, communityAccent(profile.accentColor))
            } : null,
            profileEffect: rawEffect ? {
                skuId: String(rawEffect.skuId || "").slice(0, 40),
                title: String(rawEffect.title || "").slice(0, 100),
                accessibilityLabel: String(rawEffect.accessibilityLabel || "").slice(0, 160),
                reducedMotionSrc: safeCommunityUrl(rawEffect.reducedMotionSrc),
                thumbnailPreviewSrc: safeCommunityUrl(rawEffect.thumbnailPreviewSrc),
                staticFrameSrc: safeCommunityUrl(rawEffect.staticFrameSrc),
                effects: effectSources.slice(0, 8).map((effect) => ({
                    src: safeCommunityUrl(effect?.src),
                    zIndex: Number(effect?.zIndex || 0),
                    start: Math.max(0, Number(effect?.start) || 0),
                    duration: Math.max(0, Number(effect?.duration) || 0),
                    loopDelay: Math.max(0, Number(effect?.loopDelay) || 0),
                    loop: effect?.loop === true
                })).filter((effect) => effect.src)
            } : null,
            statusText: String(presence.statusText || "").slice(0, 190),
            statusEmoji: String(presence.statusEmoji || "").slice(0, 120),
            outputType: ["status", "richPresence", "both"].includes(presence.outputType)
                ? presence.outputType
                : "status",
            songName: String(presence.songName || "").slice(0, 140),
            songArtist: String(presence.songArtist || "").slice(0, 140),
            albumArtUrl: safeCommunityUrl(presence.albumArtUrl),
            isPlaying: !!presence.isPlaying,
            lastSeenAt: Number(raw.lastSeenAt || raw.updatedAt || 0) || 0
        };
    }

    function compareCommunityProfiles(a, b) {
        const aIsOwner = !!ownerCommunityUserId && a.userId === ownerCommunityUserId;
        const bIsOwner = !!ownerCommunityUserId && b.userId === ownerCommunityUserId;
        if (aIsOwner !== bIsOwner) return aIsOwner ? -1 : 1;

        return a.displayName.localeCompare(b.displayName, undefined, { sensitivity: "base" })
            || a.userId.localeCompare(b.userId);
    }

    function communityVisualSignature(profile) {
        return JSON.stringify([
            profile.displayName,
            profile.avatarUrl,
            profile.avatarDecorationUrl,
            profile.themeColors,
            profile.nameplate
        ]);
    }

    function refreshOwnerCommunityUserId() {
        if (communitySelfFetchPending) return;
        communitySelfFetchPending = true;
        fetch(COMMUNITY_SELF_URL, { cache: "no-store" })
            .then((response) => response.ok ? response.json() : { userId: "" })
            .then((json) => {
                const nextOwnerUserId = String(json?.userId || "");
                if (nextOwnerUserId === ownerCommunityUserId) return;
                ownerCommunityUserId = nextOwnerUserId;
                communityProfiles.sort(compareCommunityProfiles);
                renderCommunityProfiles();
            })
            .catch(() => {})
            .finally(() => { communitySelfFetchPending = false; });
    }

    function createCommunityAvatar(profile, large = false) {
        const frame = $(`<span class="v2-community-avatar${large ? " is-large" : ""}"></span>`);
        if (profile.avatarUrl) {
            frame.append($("<img>", { class: "v2-community-avatar-image", src: profile.avatarUrl, alt: "" }));
        } else {
            frame.append($("<span>", { class: "v2-community-avatar-fallback", text: profile.displayName.slice(0, 1).toUpperCase() || "?" }));
        }
        if (profile.avatarDecorationUrl) {
            frame.append($("<img>", { class: "v2-community-avatar-decoration", src: profile.avatarDecorationUrl, alt: "" }));
        }
        frame.append('<span class="v2-community-online-dot" title="Active on dihlyrics"></span>');
        return frame;
    }

    function createCommunityProfileEffect(profile) {
        const effect = profile.profileEffect;
        if (!effect) return $();

        const sources = effect.effects?.length
            ? effect.effects
            : [{ src: effect.reducedMotionSrc || effect.thumbnailPreviewSrc || effect.staticFrameSrc, zIndex: 0 }];
        const layer = $('<div class="v2-community-profile-effect" aria-hidden="true"></div>');

        sources.filter((source) => source.src).forEach((source) => {
            const image = $("<img>", {
                src: source.src,
                alt: "",
                loading: "eager"
            }).css("z-index", Math.max(0, Math.min(1000, Number(source.zIndex) || 0)));
            layer.append(image);

            const imageNode = image.get(0);
            const start = Math.max(0, Number(source.start) || 0);
            const duration = Math.max(0, Number(source.duration) || 0);
            const loopDelay = Math.max(0, Number(source.loopDelay) || 0);

            if (duration > 0 && typeof imageNode.animate === "function") {
                if (source.loop) {
                    const cycle = duration + loopDelay;
                    const visibleUntil = Math.max(0.001, Math.min(0.999, duration / cycle));
                    imageNode.animate([
                        { opacity: 1, offset: 0 },
                        { opacity: 1, offset: visibleUntil },
                        { opacity: 0, offset: Math.min(1, visibleUntil + 0.001) },
                        { opacity: 0, offset: 1 }
                    ], {
                        delay: start,
                        duration: cycle,
                        iterations: Infinity,
                        fill: "forwards"
                    });
                } else {
                    imageNode.animate([
                        { opacity: 1, offset: 0 },
                        { opacity: 1, offset: 0.999 },
                        { opacity: 0, offset: 1 }
                    ], {
                        delay: start,
                        duration,
                        iterations: 1,
                        fill: "forwards"
                    });
                }
            }
        });

        return layer.children().length ? layer : $();
    }

    function appendCommunityEmoji(container, emoji) {
        const text = String(emoji || "").trim();
        if (!text || text === "None") return;

        const custom = text.match(/^<(a?):([^:>]+):(\d+)>$/);
        if (custom) {
            const extension = custom[1] ? "gif" : "webp";
            container.append($("<img>", {
                class: "v2-community-status-emoji",
                src: `https://cdn.discordapp.com/emojis/${custom[3]}.${extension}?size=32&quality=lossless`,
                alt: `:${custom[2]}:`
            }));
            return;
        }

        container.append($("<span>", { class: "v2-community-status-emoji-text", text }));
    }

    function applyCommunitySurface(element, profile) {
        const nameplateUrl = profile.nameplate?.assetUrl || "";
        const animatedNameplateUrl = profile.nameplate?.animatedAssetUrl || "";
        const [primary, secondary] = profile.nameplate?.backgroundColors?.length
            ? profile.nameplate.backgroundColors
            : profile.themeColors;
        element.css({
            "--community-accent": primary,
            "--community-secondary": secondary
        });

        if (nameplateUrl && !animatedNameplateUrl) {
            element.css("background-image", `linear-gradient(90deg, rgba(10, 12, 18, .22), rgba(10, 12, 18, .58)), url("${nameplateUrl}")`);
            element.addClass("has-nameplate");
        } else {
            element.css("background-image", `linear-gradient(100deg, color-mix(in srgb, ${primary} 38%, rgba(18, 20, 27, .92)), color-mix(in srgb, ${secondary} 24%, rgba(18, 20, 27, .82)))`);
            if (animatedNameplateUrl) element.addClass("has-nameplate");
        }
    }

    function appendCommunityNameplateAnimation(element, profile) {
        const source = profile.nameplate?.animatedAssetUrl || "";
        if (!source) return;

        const video = $("<video>", {
            class: "v2-community-nameplate-animation",
            src: source,
            autoplay: true,
            loop: true,
            muted: true,
            playsinline: true,
            "aria-hidden": "true"
        });
        const videoNode = video.get(0);
        videoNode.muted = true;
        element.prepend(video);
        videoNode.play().catch(() => {});
    }

    function renderCommunityProfiles() {
        const body = $("#v2-community-widget-body");
        if (!communityProfiles.length) {
            body.empty();
            body.append('<div class="v2-widget-empty">No opted-in community profiles are online yet.</div>');
            return;
        }

        body.children(".v2-widget-empty").remove();
        let list = body.children(".v2-community-list").first();
        if (!list.length) list = $('<div class="v2-community-list"></div>').appendTo(body);

        const rows = new Map();
        list.children(".v2-community-person").each((_index, element) => {
            rows.set(String(element.dataset.communityUserId || ""), $(element));
        });

        communityProfiles.forEach((profile) => {
            let row = rows.get(profile.userId);
            if (!row) {
                row = $('<button type="button" class="v2-community-person"></button>')
                    .attr("data-community-user-id", profile.userId);
            }

            const signature = communityVisualSignature(profile);
            if (row.data("communityVisualSignature") !== signature) {
                row.empty().removeClass("has-nameplate").css("background-image", "");
                applyCommunitySurface(row, profile);
                appendCommunityNameplateAnimation(row, profile);
                row.append(createCommunityAvatar(profile), '<span class="v2-community-person-content"></span>');
                row.data("communityVisualSignature", signature);
            }

            row.attr("aria-label", `Open ${profile.displayName}'s community profile`);
            const content = row.children(".v2-community-person-content").empty();
            const heading = $('<span class="v2-community-person-heading"></span>');
            heading.append($("<strong>", { text: profile.displayName }));
            content.append(heading);

            if (profile.statusText || profile.statusEmoji) {
                const status = $('<span class="v2-community-status"></span>');
                appendCommunityEmoji(status, profile.statusEmoji);
                const lyric = $("<span>", { text: profile.statusText || "Online" });
                if (profile.outputType === "richPresence") lyric.attr("title", "Rich Presence output");
                status.append(lyric);
                content.append(status);
            }
            if (profile.songName) {
                content.append($("<span>", {
                    class: "v2-community-song",
                    text: `${profile.isPlaying ? "Playing" : "Paused"}: ${profile.songName}${profile.songArtist ? ` - ${profile.songArtist}` : ""}`
                }));
            }

            row.off("click.dihCommunity").on("click.dihCommunity", () => openCommunityProfile(profile));
            list.append(row);
            rows.delete(profile.userId);
        });

        for (const row of rows.values()) row.remove();
    }

    function closeCommunityProfile() {
        $("#v2-community-profile-layer").remove();
        $(document).off("keydown.v2CommunityProfile");
        openCommunityProfileUserId = "";
    }

    function renderCommunityProfileDetails(details, profile) {
        details.empty();

        if (profile.statusText || profile.statusEmoji) {
            const outputLabel = profile.outputType === "richPresence"
                ? "Rich Presence lyrics"
                : (profile.outputType === "both" ? "Status and Rich Presence" : "Status lyrics");
            const statusBox = $('<div class="v2-community-profile-section"></div>');
            statusBox.append($("<strong>", { text: outputLabel }));
            const status = $('<div class="v2-community-profile-status"></div>');
            appendCommunityEmoji(status, profile.statusEmoji);
            status.append($("<span>", { text: profile.statusText || "Online" }));
            statusBox.append(status);
            details.append(statusBox);
        }
        if (profile.songName) {
            const activity = $('<div class="v2-community-profile-section"><strong>Listening through dihlyrics</strong></div>');
            const activityRow = $('<div class="v2-community-profile-activity"></div>');
            if (profile.albumArtUrl) activityRow.append($("<img>", { src: profile.albumArtUrl, alt: "" }));
            const activityText = $('<div></div>');
            activityText.append($("<b>", { text: profile.songName }));
            if (profile.songArtist) activityText.append($("<span>", { text: profile.songArtist }));
            activityRow.append(activityText);
            activity.append(activityRow);
            details.append(activity);
        }
        if (!details.children().length) {
            details.append('<div class="v2-community-profile-empty">No status or song is being shared.</div>');
        }
    }

    function refreshOpenCommunityProfile() {
        if (!openCommunityProfileUserId) return;

        const profile = communityProfiles.find((candidate) => candidate.userId === openCommunityProfileUserId);
        const details = $("#v2-community-profile-layer .v2-community-profile-details");
        if (!profile || !details.length) {
            closeCommunityProfile();
            return;
        }

        renderCommunityProfileDetails(details, profile);
    }

    function openCommunityProfile(profile) {
        closeCommunityProfile();
        openCommunityProfileUserId = profile.userId;
        const layer = $('<div id="v2-community-profile-layer"></div>');
        const shade = $('<button type="button" class="v2-community-profile-shade" aria-label="Close profile"></button>');
        const card = $('<section class="v2-community-profile-card" role="dialog" aria-modal="true"></section>');
        const [primary, secondary] = profile.themeColors;
        card.css({
            "--community-profile-primary": primary,
            "--community-profile-secondary": secondary
        });
        const close = $('<button type="button" class="v2-community-profile-close" aria-label="Close profile">&times;</button>');
        const banner = $('<div class="v2-community-profile-banner"></div>');
        banner.css("background", profile.bannerUrl
            ? `linear-gradient(rgba(0,0,0,.08), rgba(0,0,0,.32)), url("${profile.bannerUrl}") center/cover`
            : `linear-gradient(135deg, ${primary}, ${secondary})`);

        const identity = $('<div class="v2-community-profile-identity"></div>');
        appendCommunityNameplateAnimation(identity, profile);
        identity.append(createCommunityAvatar(profile, true));
        const names = $('<div class="v2-community-profile-names"></div>');
        names.append($("<h2>", { text: profile.displayName }));
        names.append($("<span>", { text: profile.username ? `@${profile.username}` : "dihlyrics community" }));
        identity.append(names);

        const details = $('<div class="v2-community-profile-details"></div>');
        renderCommunityProfileDetails(details, profile);

        card.append(close, banner, identity, details, '<div class="v2-community-profile-footer">dihlyrics community profile</div>');
        const profileEffect = createCommunityProfileEffect(profile);
        if (profileEffect.length) card.append(profileEffect);
        layer.append(shade, card);
        $(document.body).append(layer);
        close.add(shade).on("click", closeCommunityProfile);
        $(document).on("keydown.v2CommunityProfile", (event) => {
            if (event.key === "Escape") closeCommunityProfile();
        });
        close.trigger("focus");
    }

    function updateCommunityWidget(force = false) {
        const body = $("#v2-community-widget-body");
        if (!body.length || communityFetchPending) return;
        if (!force && Date.now() - communityLastFetchedAt < COMMUNITY_REFRESH_MS) return;

        communityFetchPending = true;
        communityLastFetchedAt = Date.now();
        if (!communityProfiles.length) body.html('<div class="v2-widget-empty">Connecting to the community...</div>');

        fetch(COMMUNITY_PROFILES_URL, { cache: "no-store" })
            .then((response) => {
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                return response.json();
            })
            .then((json) => {
                applyCommunitySnapshot(json);
            })
            .catch(() => {
                body.html('<div class="v2-widget-empty">Community profiles will appear after the host server is updated.</div>');
            })
            .finally(() => {
                communityFetchPending = false;
            });
    }

    function applyCommunitySnapshot(json) {
        const entries = Array.isArray(json) ? json : (Array.isArray(json?.profiles) ? json.profiles : []);
        communityProfiles = entries
            .map(normalizeCommunityProfile)
            .filter((profile) => profile.userId);
        communityProfiles.sort(compareCommunityProfiles);
        communityLastFetchedAt = Date.now();
        renderCommunityProfiles();
        refreshOpenCommunityProfile();
    }

    function connectCommunityStream() {
        if (!window.EventSource || communityEventSource) return;

        communityEventSource = new EventSource(COMMUNITY_STREAM_URL);
        communityEventSource.addEventListener("profiles", (event) => {
            try {
                applyCommunitySnapshot(JSON.parse(event.data));
            } catch {
                // A later stream event or the fallback poll will recover.
            }
        });
        communityEventSource.onerror = () => {
            updateCommunityWidget(true);
        };
    }

    createShell();
    refreshOwnerCommunityUserId();
    connectCommunityStream();
    setInterval(refreshOwnerCommunityUserId, 30_000);
    setInterval(updateLiveSurface, 350);
    updateLiveSurface();
})();

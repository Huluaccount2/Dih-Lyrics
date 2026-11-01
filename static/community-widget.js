(() => {
    const PROFILES_URL = "https://api.moddest.uk/api/dihlyrics/community/profiles";
    const STREAM_URL = "https://api.moddest.uk/api/dihlyrics/community/stream";
    const SELF_URL = "/api/community/self";
    const REFRESH_MS = 5000;
    const mounts = new Set();
    let profiles = [];
    let eventSource = null;
    let fetchPending = false;
    let lastFetchedAt = 0;
    let openProfileUserId = "";
    let detachedProfile = false;
    let ownerUserId = "";
    let selfFetchPending = false;

    function safeUrl(value) {
        try {
            const parsed = new URL(String(value || ""));
            return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : "";
        } catch {
            return "";
        }
    }

    function accent(value) {
        const number = Number(value);
        if (!Number.isFinite(number) || number <= 0) return "#5865f2";
        return `#${Math.max(0, Math.min(0xffffff, Math.round(number))).toString(16).padStart(6, "0")}`;
    }

    function colors(value, fallback) {
        const result = Array.isArray(value)
            ? value.map(Number)
                .filter((color) => Number.isInteger(color) && color >= 0 && color <= 0xffffff)
                .map((color) => `#${color.toString(16).padStart(6, "0")}`)
                .slice(0, 2)
            : [];
        if (!result.length) result.push(fallback || "#5865f2");
        if (result.length === 1) result.push(`color-mix(in srgb, ${result[0]} 38%, #101116)`);
        return result;
    }

    function normalize(value) {
        const raw = value && typeof value === "object" ? value : {};
        const profile = raw.profile && typeof raw.profile === "object" ? raw.profile : {};
        const presence = raw.presence && typeof raw.presence === "object" ? raw.presence : {};
        const plate = profile.nameplate && typeof profile.nameplate === "object" ? profile.nameplate : null;
        const plateUrl = safeUrl(plate?.assetUrl);
        const plateDirectory = plateUrl.endsWith("/") ? plateUrl : "";
        const rawEffect = profile.profileEffect && typeof profile.profileEffect === "object" ? profile.profileEffect : null;

        return {
            userId: String(raw.userId || "").slice(0, 32),
            displayName: String(profile.displayName || profile.username || "dihlyrics user").slice(0, 80),
            username: String(profile.username || "").slice(0, 80),
            bio: String(profile.bio || "").slice(0, 500),
            avatarUrl: safeUrl(profile.avatarUrl),
            avatarDecorationUrl: safeUrl(profile.avatarDecorationUrl),
            bannerUrl: safeUrl(profile.bannerUrl),
            accentColor: accent(profile.accentColor),
            themeColors: colors(profile.themeColors, accent(profile.accentColor)),
            nameplate: plate ? {
                assetUrl: plateDirectory ? `${plateDirectory}img.png` : plateUrl,
                animatedAssetUrl: safeUrl(plate.animatedAssetUrl) || (plateDirectory ? `${plateDirectory}asset.webm` : ""),
                backgroundColors: colors(plate.backgroundColors, accent(profile.accentColor))
            } : null,
            profileEffect: rawEffect ? {
                reducedMotionSrc: safeUrl(rawEffect.reducedMotionSrc),
                thumbnailPreviewSrc: safeUrl(rawEffect.thumbnailPreviewSrc),
                staticFrameSrc: safeUrl(rawEffect.staticFrameSrc),
                effects: (Array.isArray(rawEffect.effects) ? rawEffect.effects : []).slice(0, 8).map((effect) => ({
                    src: safeUrl(effect?.src),
                    zIndex: Number(effect?.zIndex || 0),
                    start: Math.max(0, Number(effect?.start) || 0),
                    duration: Math.max(0, Number(effect?.duration) || 0),
                    loopDelay: Math.max(0, Number(effect?.loopDelay) || 0),
                    loop: effect?.loop === true
                })).filter((effect) => effect.src)
            } : null,
            statusText: String(presence.statusText || "").slice(0, 190),
            statusEmoji: String(presence.statusEmoji || "").slice(0, 120),
            outputType: ["status", "richPresence", "both"].includes(presence.outputType) ? presence.outputType : "status",
            songName: String(presence.songName || "").slice(0, 140),
            songArtist: String(presence.songArtist || "").slice(0, 140),
            albumArtUrl: safeUrl(presence.albumArtUrl),
            isPlaying: !!presence.isPlaying,
            lastSeenAt: Number(raw.lastSeenAt || raw.updatedAt || 0) || 0
        };
    }

    function compareProfiles(a, b) {
        const aIsOwner = !!ownerUserId && a.userId === ownerUserId;
        const bIsOwner = !!ownerUserId && b.userId === ownerUserId;
        if (aIsOwner !== bIsOwner) return aIsOwner ? -1 : 1;

        return a.displayName.localeCompare(b.displayName, undefined, { sensitivity: "base" })
            || a.userId.localeCompare(b.userId);
    }

    function visualSignature(profile) {
        return JSON.stringify([
            profile.displayName,
            profile.avatarUrl,
            profile.avatarDecorationUrl,
            profile.themeColors,
            profile.nameplate
        ]);
    }

    function refreshOwnerUserId() {
        if (selfFetchPending) return;
        selfFetchPending = true;
        fetch(SELF_URL, { cache: "no-store" })
            .then((response) => response.ok ? response.json() : { userId: "" })
            .then((json) => {
                const nextOwnerUserId = String(json?.userId || "");
                if (nextOwnerUserId === ownerUserId) return;
                ownerUserId = nextOwnerUserId;
                profiles.sort(compareProfiles);
                renderAll();
            })
            .catch(() => {})
            .finally(() => { selfFetchPending = false; });
    }

    function avatar(profile, large = false) {
        const frame = $(`<span class="dih-community-avatar${large ? " is-large" : ""}"></span>`);
        frame.append(profile.avatarUrl
            ? $("<img>", { class: "dih-community-avatar-image", src: profile.avatarUrl, alt: "" })
            : $("<span>", { class: "dih-community-avatar-fallback", text: profile.displayName.slice(0, 1).toUpperCase() || "?" }));
        if (profile.avatarDecorationUrl) {
            frame.append($("<img>", { class: "dih-community-avatar-decoration", src: profile.avatarDecorationUrl, alt: "" }));
        }
        frame.append('<span class="dih-community-online-dot" title="Active on dihlyrics"></span>');
        return frame;
    }

    function appendEmoji(container, emoji) {
        const text = String(emoji || "").trim();
        if (!text || text === "None") return;
        const custom = text.match(/^<(a?):([^:>]+):(\d+)>$/);
        if (custom) {
            container.append($("<img>", {
                class: "dih-community-status-emoji",
                src: `https://cdn.discordapp.com/emojis/${custom[3]}.${custom[1] ? "gif" : "webp"}?size=32&quality=lossless`,
                alt: `:${custom[2]}:`
            }));
        } else {
            container.append($("<span>", { class: "dih-community-status-emoji-text", text }));
        }
    }

    function applySurface(element, profile) {
        const still = profile.nameplate?.assetUrl || "";
        const animated = profile.nameplate?.animatedAssetUrl || "";
        const [primary, secondary] = profile.nameplate?.backgroundColors?.length
            ? profile.nameplate.backgroundColors
            : profile.themeColors;
        element.css({ "--community-accent": primary, "--community-secondary": secondary });
        if (still && !animated) {
            element.css("background-image", `linear-gradient(90deg, rgba(10,12,18,.22), rgba(10,12,18,.58)), url("${still}")`);
            element.addClass("has-nameplate");
        } else {
            element.css("background-image", `linear-gradient(100deg, color-mix(in srgb, ${primary} 38%, rgba(18,20,27,.92)), color-mix(in srgb, ${secondary} 24%, rgba(18,20,27,.82)))`);
            if (animated) element.addClass("has-nameplate");
        }
    }

    function appendNameplate(element, profile) {
        const source = profile.nameplate?.animatedAssetUrl || "";
        if (!source) return;
        const video = $("<video>", {
            class: "dih-community-nameplate-animation",
            src: source,
            autoplay: true,
            loop: true,
            muted: true,
            playsinline: true,
            "aria-hidden": "true"
        });
        video.get(0).muted = true;
        element.prepend(video);
        video.get(0).play().catch(() => {});
    }

    function profileEffect(profile) {
        const effect = profile.profileEffect;
        if (!effect) return $();
        const sources = effect.effects?.length
            ? effect.effects
            : [{ src: effect.reducedMotionSrc || effect.thumbnailPreviewSrc || effect.staticFrameSrc, zIndex: 0 }];
        const layer = $('<div class="dih-community-profile-effect" aria-hidden="true"></div>');
        sources.filter((source) => source.src).forEach((source) => {
            const image = $("<img>", { src: source.src, alt: "", loading: "eager" })
                .css("z-index", Math.max(0, Math.min(1000, Number(source.zIndex) || 0)));
            layer.append(image);
            const node = image.get(0);
            const start = Math.max(0, Number(source.start) || 0);
            const duration = Math.max(0, Number(source.duration) || 0);
            const delay = Math.max(0, Number(source.loopDelay) || 0);
            if (duration <= 0 || typeof node.animate !== "function") return;
            if (source.loop) {
                const cycle = Math.max(1, duration + delay);
                const visible = Math.max(.001, Math.min(.999, duration / cycle));
                node.animate([
                    { opacity: 1, offset: 0 }, { opacity: 1, offset: visible },
                    { opacity: 0, offset: Math.min(1, visible + .001) }, { opacity: 0, offset: 1 }
                ], { delay: start, duration: cycle, iterations: Infinity, fill: "forwards" });
            } else {
                node.animate([{ opacity: 1 }, { opacity: 1, offset: .999 }, { opacity: 0 }], {
                    delay: start, duration, iterations: 1, fill: "forwards"
                });
            }
        });
        return layer.children().length ? layer : $();
    }

    function renderInto(target) {
        const body = $(target).addClass("dih-community-widget-body");
        if (!profiles.length) {
            body.empty();
            body.append('<div class="dih-community-empty">No opted-in community profiles are online yet.</div>');
            return;
        }

        body.children(".dih-community-empty").remove();
        let list = body.children(".dih-community-list").first();
        if (!list.length) list = $('<div class="dih-community-list"></div>').appendTo(body);

        const rows = new Map();
        list.children(".dih-community-person").each((_index, element) => {
            rows.set(String(element.dataset.communityUserId || ""), $(element));
        });

        profiles.forEach((profile) => {
            let row = rows.get(profile.userId);
            if (!row) {
                row = $('<button type="button" class="dih-community-person"></button>')
                    .attr("data-community-user-id", profile.userId);
            }

            const signature = visualSignature(profile);
            if (row.data("communityVisualSignature") !== signature) {
                row.empty().removeClass("has-nameplate").css("background-image", "");
                applySurface(row, profile);
                appendNameplate(row, profile);
                row.append(avatar(profile), '<span class="dih-community-person-content"></span>');
                row.data("communityVisualSignature", signature);
            }

            row.attr("aria-label", `Open ${profile.displayName}'s community profile`);
            const content = row.children(".dih-community-person-content").empty();
            content.append($("<strong>", { class: "dih-community-name", text: profile.displayName }));
            if (profile.statusText || profile.statusEmoji) {
                const status = $('<span class="dih-community-status"></span>');
                appendEmoji(status, profile.statusEmoji);
                status.append($("<span>", { text: profile.statusText || "Online" }));
                content.append(status);
            }
            if (profile.songName) {
                content.append($("<span>", {
                    class: "dih-community-song",
                    text: `${profile.isPlaying ? "Playing" : "Paused"}: ${profile.songName}${profile.songArtist ? ` - ${profile.songArtist}` : ""}`
                }));
            }
            row.off("click.dihCommunity").on("click.dihCommunity", () => openProfile(profile));
            list.append(row);
            rows.delete(profile.userId);
        });

        for (const row of rows.values()) row.remove();
    }

    function renderAll() {
        for (const target of [...mounts]) {
            if (!document.documentElement.contains(target)) mounts.delete(target);
            else renderInto(target);
        }
        refreshOpenProfile();
    }

    function renderDetails(details, profile) {
        details.empty();
        if (profile.bio) details.append($('<div class="dih-community-profile-section"></div>').append($("<strong>", { text: "About me" }), $("<p>", { text: profile.bio }).css({ "white-space": "pre-wrap", "overflow-wrap": "anywhere" })));
        if (profile.statusText || profile.statusEmoji) {
            const label = profile.outputType === "richPresence" ? "Rich Presence lyrics"
                : (profile.outputType === "both" ? "Status and Rich Presence" : "Status lyrics");
            const section = $('<div class="dih-community-profile-section"></div>');
            section.append($("<strong>", { text: label }));
            const status = $('<div class="dih-community-profile-status"></div>');
            appendEmoji(status, profile.statusEmoji);
            status.append($("<span>", { text: profile.statusText || "Online" }));
            details.append(section.append(status));
        }
        if (profile.songName) {
            const section = $('<div class="dih-community-profile-section"><strong>Listening through dihlyrics</strong></div>');
            const activity = $('<div class="dih-community-profile-activity"></div>');
            if (profile.albumArtUrl) activity.append($("<img>", { src: profile.albumArtUrl, alt: "" }));
            const text = $("<div></div>").append($("<b>", { text: profile.songName }));
            if (profile.songArtist) text.append($("<span>", { text: profile.songArtist }));
            details.append(section.append(activity.append(text)));
        }
        if (!details.children().length) details.append('<div class="dih-community-empty">No status or song is being shared.</div>');
    }

    function closeProfile() {
        $("#dih-community-profile-layer").remove();
        $(document).off("keydown.dihCommunityProfile");
        openProfileUserId = "";
        detachedProfile = false;
    }

    function openProfile(profile) {
        closeProfile();
        openProfileUserId = profile.userId;
        const [primary, secondary] = profile.themeColors;
        const layer = $('<div id="dih-community-profile-layer"></div>');
        const shade = $('<button type="button" class="dih-community-profile-shade" aria-label="Close profile"></button>');
        const card = $('<section class="dih-community-profile-card" role="dialog" aria-modal="true"></section>').css({
            "--community-profile-primary": primary,
            "--community-profile-secondary": secondary
        });
        const close = $('<button type="button" class="dih-community-profile-close" aria-label="Close profile">&times;</button>');
        const banner = $('<div class="dih-community-profile-banner"></div>').css("background", profile.bannerUrl
            ? `linear-gradient(rgba(0,0,0,.08), rgba(0,0,0,.32)), url("${profile.bannerUrl}") center/cover`
            : `linear-gradient(135deg, ${primary}, ${secondary})`);
        const identity = $('<div class="dih-community-profile-identity"></div>');
        appendNameplate(identity, profile);
        identity.append(avatar(profile, true));
        identity.append($('<div class="dih-community-profile-names"></div>')
            .append($("<h2>", { text: profile.displayName }))
            .append($("<span>", { text: profile.username ? `@${profile.username}` : "dihlyrics community" })));
        const details = $('<div class="dih-community-profile-details"></div>');
        renderDetails(details, profile);
        card.append(close, banner, identity, details, '<div class="dih-community-profile-footer">dihlyrics community profile</div>');
        const effect = profileEffect(profile);
        if (effect.length) card.append(effect);
        layer.append(shade, card).appendTo(document.body);
        close.add(shade).on("click", closeProfile);
        $(document).on("keydown.dihCommunityProfile", (event) => {
            if (event.key === "Escape") closeProfile();
        });
        close.trigger("focus");
    }

    function refreshOpenProfile() {
        if (!openProfileUserId) return;
        const profile = profiles.find((candidate) => candidate.userId === openProfileUserId);
        const details = $("#dih-community-profile-layer .dih-community-profile-details");
        if (!profile || !details.length) { if (detachedProfile && details.length) return; return closeProfile(); }
        renderDetails(details, profile);
    }

    function applySnapshot(json) {
        const entries = Array.isArray(json) ? json : (Array.isArray(json?.profiles) ? json.profiles : []);
        profiles = entries.map(normalize).filter((profile) => profile.userId);
        profiles.sort(compareProfiles);
        lastFetchedAt = Date.now();
        renderAll();
    }

    function refresh(force = false) {
        if (fetchPending || (!force && Date.now() - lastFetchedAt < REFRESH_MS)) return;
        fetchPending = true;
        if (!profiles.length) {
            for (const target of mounts) $(target).html('<div class="dih-community-empty">Connecting to the community...</div>');
        }
        fetch(PROFILES_URL, { cache: "no-store" })
            .then((response) => {
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                return response.json();
            })
            .then(applySnapshot)
            .catch(() => {
                if (!profiles.length) {
                    for (const target of mounts) $(target).html('<div class="dih-community-empty">The community leaderboard is temporarily unavailable.</div>');
                }
            })
            .finally(() => { fetchPending = false; });
    }

    function connect() {
        if (eventSource || !window.EventSource) return;
        eventSource = new EventSource(STREAM_URL);
        eventSource.addEventListener("profiles", (event) => {
            try { applySnapshot(JSON.parse(event.data)); } catch {}
        });
        eventSource.onerror = () => refresh(true);
    }

    function mount(target) {
        const element = typeof target === "string" ? document.querySelector(target) : target;
        if (!element) return null;
        mounts.add(element);
        renderInto(element);
        refreshOwnerUserId();
        connect();
        refresh(true);
        return element;
    }

    window.DihlyricsCommunityWidget = { mount, refresh, closeProfile, showProfile: raw => { openProfile(normalize(raw)); detachedProfile = true; } };
    setInterval(() => refresh(false), REFRESH_MS);
    setInterval(refreshOwnerUserId, 30_000);
})();

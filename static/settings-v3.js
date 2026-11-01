(() => {
    const EXPERIENCE_KEY = "dihlyrics.settingsExperience";
    const CARD_STATE_KEY = "dihlyrics.v3.cardState";
    const DRAWER_STATE_KEY = "dihlyrics.v3.drawerOpen";
    const DRAWER_MODE_KEY = "dihlyrics.v3.drawerMode";

    const tabMeta = {
        "community-chat-tab-button": { label: "Chat", icon: "#" },
        "settings-tab-button": { label: "General", icon: "&#9881;" },
        "status-tab-button": { label: "Status & Emoji", icon: "&#9673;" },
        "rich-presence-tab-button": { label: "Rich Presence", icon: "&#9671;" },
        "timings-tab-button": { label: "Timings & Merging", icon: "&#9684;" },
        "youtube-tab-button": { label: "YouTube", icon: "&#9654;" },
        "channel-bot-tab-button": { label: "Channel Bot", icon: "#" },
        "sources-tab-button": { label: "Sources", icon: "&#8801;" },
        "appearance-tab-button": { label: "Appearance", icon: "&#9680;" },
        "equicord-tab-button": { label: "Equicord", icon: "&#8985;" },
        "help-tab-button": { label: "Help", icon: "?" }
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
        const destination = experience === "v2" ? "/settings-v2.html" : "/";

        localStorage.setItem(EXPERIENCE_KEY, experience);
        location.href = destination;
    }

    function createShell() {
        const ui = $("#menu-UI").addClass("settings-v3");
        localStorage.setItem(EXPERIENCE_KEY, "v3");
        $("#settings-experience").val("v3");
        $("#header-experience-picker").remove();

        $("#menu-header").append(`
            <div class="focus-nav-footer">
                <span class="focus-version">Focus</span>
                <button id="focus-use-classic" type="button">Classic</button>
                <button id="focus-use-studio" type="button">Modern</button>
            </div>
        `);

        $(".tab-button").each((_, button) => {
            const meta = tabMeta[button.id] || { label: $(button).text().trim(), icon: "-" };

            $(button)
                .attr("aria-label", meta.label)
                .attr("data-focus-label", meta.label)
                .prepend(`<span class="focus-nav-icon" aria-hidden="true">${meta.icon}</span>`)
                .append('<span class="focus-drag-handle" aria-hidden="true">&#8942;&#8942;</span>');
        });

        ui.append(`
            <header id="focus-topbar">
                <img id="focus-cover" alt="Current album cover">
                <div id="focus-track">
                    <span class="focus-now-label">Now playing</span>
                    <strong id="focus-track-title">Nothing playing</strong>
                    <span id="focus-track-artist">Waiting for playback</span>
                </div>
                <div id="focus-progress" aria-hidden="true"><span id="focus-progress-fill"></span></div>
                <div id="focus-playback-controls">
                    <button type="button" data-control="prev" title="Previous" aria-label="Previous track">&#9198;</button>
                    <button type="button" data-control="play" title="Play or pause" aria-label="Play or pause">&#9654;</button>
                    <button type="button" data-control="next" title="Next" aria-label="Next track">&#9197;</button>
                </div>
                <div id="focus-active-users"></div>
                <button id="focus-open-lyrics" type="button" title="Open lyrics drawer">Lyrics</button>
                <button id="focus-open-community" type="button" title="Open community leaderboard">Leaderboard</button>
            </header>
            <button id="focus-drawer-shade" type="button" aria-label="Close side drawer"></button>
        `);

        $("#active-users-counter").appendTo("#focus-active-users");
        $("#tab-area").prepend(`
            <div id="focus-page-tools">
                <div>
                    <span class="focus-page-kicker">Settings</span>
                    <h1 id="focus-page-title">General</h1>
                </div>
                <label id="focus-filter-wrap" for="focus-filter">
                    <span aria-hidden="true">&#9906;</span>
                    <input id="focus-filter" type="search" placeholder="Filter this section" autocomplete="off">
                    <button id="focus-filter-clear" class="hid" type="button" aria-label="Clear filter">&#215;</button>
                </label>
            </div>
            <div id="focus-filter-empty" class="hid">No settings in this section match your search.</div>
        `);
        $("#now-playing-sidebar").prepend(`
            <div id="focus-drawer-header">
                <div><span class="focus-live-dot"></span><strong id="focus-drawer-title">Now playing</strong></div>
                <button id="focus-close-lyrics" type="button" title="Close side drawer" aria-label="Close side drawer">&#215;</button>
            </div>
        `);
        $("#now-playing-sidebar").append(`
            <section id="focus-community-drawer" aria-label="Community leaderboard">
                <div class="focus-community-intro">
                    <strong>Community</strong>
                    <span>Live lyrics and songs from opted-in dihlyrics users.</span>
                </div>
                <div id="focus-community-body"></div>
            </section>
        `);
        window.DihlyricsCommunityWidget?.mount(document.getElementById("focus-community-body"));

        $("#focus-use-classic").on("click", () => switchExperience("classic"));
        $("#focus-use-studio").on("click", () => switchExperience("v2"));
        $("#focus-open-lyrics").on("click", () => setDrawerOpen(true, "lyrics"));
        $("#focus-open-community").on("click", () => setDrawerOpen(true, "community"));
        $("#focus-close-lyrics, #focus-drawer-shade").on("click", () => setDrawerOpen(false));
        $(document).on("keydown.focus-v3", (event) => {
            if (event.key === "Escape") setDrawerOpen(false);
        });

        $("#focus-playback-controls button").on("click", function () {
            const target = {
                prev: "#np-prev",
                play: "#np-playpause",
                next: "#np-next"
            }[$(this).data("control")];

            if (target) $(target).trigger("click");
        });

        setupVerticalTabDragging();
        setupCollapsibleCards();
        setupFilter();
        $(".tab-button").on("click.focus-v3", () => requestAnimationFrame(() => {
            updatePageTitle();
            applyFilter();
        }));

        setDrawerOpen(
            localStorage.getItem(DRAWER_STATE_KEY) === "1" && matchMedia("(min-width: 761px)").matches,
            localStorage.getItem(DRAWER_MODE_KEY) === "community" ? "community" : "lyrics"
        );
        updatePageTitle();
        updateLiveSurface();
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
    }

    function setupCollapsibleCards() {
        const savedState = readJson(CARD_STATE_KEY, {});

        $(".tab-content").each((_, tab) => {
            $(tab).find(".settings").each((index, card) => {
                const current = $(card);
                const title = current.children(".settings-name").first();
                const key = `${tab.id}:${index}`;

                if (!title.length) return;

                current.attr("data-focus-card", key).toggleClass("focus-card-collapsed", !!savedState[key]);
                title
                    .attr({ role: "button", tabindex: "0", "aria-expanded": savedState[key] ? "false" : "true" })
                    .append('<span class="focus-card-toggle" aria-hidden="true">&#8963;</span>')
                    .on("click.focus-v3", () => toggleCard(current, key))
                    .on("keydown.focus-v3", (event) => {
                        if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            toggleCard(current, key);
                        }
                    });
            });
        });
    }

    function toggleCard(card, key) {
        card.toggleClass("focus-card-collapsed");
        const collapsed = card.hasClass("focus-card-collapsed");
        card.children(".settings-name").first().attr("aria-expanded", collapsed ? "false" : "true");

        const state = readJson(CARD_STATE_KEY, {});
        state[key] = collapsed;
        localStorage.setItem(CARD_STATE_KEY, JSON.stringify(state));
    }

    function setupFilter() {
        $("#focus-filter").on("input", applyFilter);
        $("#focus-filter-clear").on("click", () => {
            $("#focus-filter").val("").trigger("input").trigger("focus");
        });
    }

    function applyFilter() {
        const query = String($("#focus-filter").val() || "").trim().toLowerCase();
        const activeTab = $(".tab-content:not(.hid)").first();
        const cards = activeTab.find(".settings");
        let matches = 0;

        $("#focus-filter-clear").toggleClass("hid", !query);
        activeTab.find(".section-heading").toggleClass("focus-search-heading-hidden", !!query);

        cards.each((_, card) => {
            const current = $(card);
            const visible = !query || current.text().replace(/\s+/g, " ").toLowerCase().includes(query);
            current.toggleClass("focus-search-hidden", !visible);
            if (visible) matches++;
        });
        $("#focus-filter-empty").toggleClass("hid", !query || matches > 0);
    }

    function updatePageTitle() {
        const active = $(".tab-button.cur-tab").first();
        const meta = tabMeta[active.attr("id")];
        $("#focus-page-title").text(meta?.label || active.attr("data-focus-label") || "General");
    }

    function setDrawerOpen(open, requestedMode) {
        const ui = $("#menu-UI");
        const mode = requestedMode || (ui.hasClass("focus-community-open") ? "community" : "lyrics");
        const community = mode === "community";

        ui.toggleClass("focus-drawer-open", !!open).toggleClass("focus-community-open", !!open && community);
        $("#focus-drawer-title").text(community ? "Leaderboard" : "Now playing");
        $("#focus-open-lyrics").attr("aria-expanded", open && !community ? "true" : "false");
        $("#focus-open-community").attr("aria-expanded", open && community ? "true" : "false");
        localStorage.setItem(DRAWER_STATE_KEY, open ? "1" : "0");
        if (open) localStorage.setItem(DRAWER_MODE_KEY, mode);
        if (open && community) window.DihlyricsCommunityWidget?.refresh(true);
    }

    function updateLiveSurface() {
        const cover = $("#np-cover").attr("src") || "";
        const title = $("#np-title").text().trim();
        const artist = $("#np-artist").text().trim();
        const progressWidth = document.querySelector("#np-progress-fill")?.style.width || "0%";
        const playbackGlyph = $("#np-playpause").text();

        $("#focus-cover").attr("src", cover).toggleClass("focus-cover-empty", !cover);
        $("#focus-track-title").text(title || "Nothing playing");
        $("#focus-track-artist").text(artist || "Waiting for playback");
        $("#focus-progress-fill").css("width", progressWidth);
        $("#focus-playback-controls [data-control='play']").text(playbackGlyph.includes("▶") ? "▶" : "Ⅱ");
        $("#focus-playback-controls button").each((_, button) => {
            const target = { prev: "#np-prev", play: "#np-playpause", next: "#np-next" }[$(button).data("control")];
            $(button).prop("disabled", target ? $(target).prop("disabled") : true);
        });
    }

    createShell();
    setInterval(updateLiveSurface, 350);
})();

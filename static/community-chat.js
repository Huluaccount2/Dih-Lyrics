"use strict";
window.DihlyricsChat = (() => {
  const drafts = new Map();
  const el = (tag, text, attrs = {}) => {
    const node = document.createElement(tag); if (text !== null) node.textContent = text;
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    return node;
  };
  const iconButton = (name, title, fn) => {
    const button = el("button", null, { type: "button", title, "aria-label": title });
    const id = name.split("-").map(part => part[0].toUpperCase() + part.slice(1)).join("");
    if (window.lucide?.icons[id]) button.append(lucide.createElement(lucide.icons[id], { width: 18, height: 18 }));
    else button.textContent = title;
    button.addEventListener("click", fn); return button;
  };
  function mount(container, options = {}) {
    const local = options.local === true, base = local ? "/api/community-chat/room/" : "/cloud/api/chat/";
    let stopped = false, busy = false, user = null, attachment = null, previewUrl = "", messages = [], favorites = [], hasOlder = false, timer;
    const rendered = new Map();
    container.classList.add("community-chat"); container.replaceChildren();
    const header = el("header", null, { class: "chat-header" });
    header.append(el("strong", "# main"), el("small", "Community"));
    const status = el("p", "Connecting...", { class: "chat-status", role: "status" });
    const connect = el("button", "Connect chat identity", { type: "button" }); connect.hidden = true;
    const disconnect = iconButton("log-out", "Disconnect local chat", async () => {
      try { await request("/api/community-chat/connect", "DELETE", undefined, true); location.reload(); } catch (error) { status.textContent = error.message; }
    }); disconnect.hidden = !local;
    header.append(disconnect);
    const moderation = el("section", null, { class: "chat-gif-picker", "aria-label": "Room moderation" }); moderation.hidden = true;
    const moderationButton = iconButton("shield", "Review chat reports", async () => {
      moderation.hidden = !moderation.hidden;
      if (moderation.hidden) return;
      moderation.replaceChildren(el("strong", "Room moderation"), iconButton("x", "Close moderation", () => { moderation.hidden = true; }));
      try {
        const result = await request("moderation");
        for (const report of result.reports) {
          const row = el("div", null);
          row.append(el("p", `Message #${report.messageId}: ${report.text}`), el("p", report.reason || "No reason supplied"));
          row.append(iconButton("trash-2", "Delete reported message", async () => {
            if (!confirm("Delete this reported message?")) return;
            try { await request(`messages/${report.messageId}`, "DELETE"); row.remove(); await poll(true); } catch (error) { status.textContent = error.message; }
          }));
          if (report.senderId) row.append(iconButton("ban", "Suspend this sender", async () => {
            if (!confirm("Suspend this sender from community chat?")) return;
            try { await request(`moderation/${report.senderId}`, "PUT", { banned: true }); status.textContent = "Sender suspended."; } catch (error) { status.textContent = error.message; }
          }));
          moderation.append(row);
        }
        if (!result.reports.length) moderation.append(el("p", "No reports."));
        for (const id of result.banned) {
          const row = el("div", `Suspended: ${id}`);
          row.append(iconButton("undo-2", "Restore chat access", async () => {
            try { await request(`moderation/${id}`, "PUT", { banned: false }); row.remove(); } catch (error) { status.textContent = error.message; }
          })); moderation.append(row);
        }
      } catch (error) { moderation.append(el("p", error.message)); }
    }); moderationButton.hidden = true; header.append(moderationButton);
    const older = el("button", "Load earlier messages", { type: "button" }); older.hidden = true;
    const feed = el("div", null, { class: "chat-feed", role: "log", "aria-label": "Main chat messages", "aria-live": "polite" });
    const draft = el("textarea", null, { rows: "2", maxlength: "2000", placeholder: "Message #main", "aria-label": "Message main chat" });
    const composer = el("form", null, { class: "chat-composer" }), tools = el("div", null, { class: "chat-tools" });
    const file = el("input", null, { type: "file", accept: "image/png,image/jpeg,image/gif,image/webp" }); file.hidden = true;
    const selection = el("div", null, { class: "chat-selection" }); selection.hidden = true;
    const gifPanel = el("section", null, { class: "chat-gif-picker", "aria-label": "GIF picker" }); gifPanel.hidden = true;
    const search = el("input", null, { type: "search", maxlength: "50", placeholder: "Search GIPHY", "aria-label": "Search GIFs" });
    const gifGrid = el("div", null, { class: "chat-gif-grid" }), gifStatus = el("p", "", { role: "status" });
    const searchButton = iconButton("search", "Search GIFs", () => loadGifs(false));
    const favoriteButton = iconButton("star", "Favorite GIFs", () => loadGifs(true));
    gifPanel.append(search, searchButton, favoriteButton, iconButton("x", "Close GIF picker", () => { gifPanel.hidden = true; }), gifStatus, gifGrid, el("small", "Powered By GIPHY"));
    const upload = iconButton("image-plus", "Attach image", () => file.click());
    const gifs = iconButton("images", "Choose GIF", () => { gifPanel.hidden = !gifPanel.hidden; if (!gifPanel.hidden) loadGifs(false); });
    const send = iconButton("send", "Send message", () => composer.requestSubmit());
    tools.append(upload, gifs, send); composer.append(selection, draft, tools, file);
    container.append(header, status, connect, older, feed, gifPanel, moderation, composer);
    const mediaUrl = value => local && value.startsWith("/cloud/api/chat/media/") ? base + value.slice("/cloud/api/chat/".length) : value;
    const safeImage = value => {
      try { const url = new URL(value, location.origin); return (url.origin === location.origin && /^\/(cloud\/api\/chat\/media|api\/community-chat\/room\/media)\/\d+$/.test(url.pathname)) || (url.protocol === "https:" && /^(cdn\.discordapp\.com|media\.discordapp\.net|(media\d*|i)\.giphy\.com)$/.test(url.hostname)) ? url.href : ""; } catch { return ""; }
    };
    async function request(route, method = "GET", body, absolute = false) {
      const response = await fetch(absolute ? route : base + route, { method, credentials: "same-origin", headers: { "Content-Type": "application/json", ...(local ? {} : { "X-CSRF-Token": options.csrf }) }, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) });
      const result = await response.json(); if (!response.ok) throw Object.assign(new Error(result.error || "Chat request failed."), { status: response.status }); return result;
    }
    function clearAttachment() {
      attachment = null; if (previewUrl) URL.revokeObjectURL(previewUrl); previewUrl = ""; file.value = ""; selection.replaceChildren(); selection.hidden = true;
    }
    function selectAttachment(value, url) {
      clearAttachment(); attachment = value; selection.hidden = false;
      selection.append(el("img", null, { src: url, alt: "Selected attachment" }), iconButton("x", "Remove attachment", clearAttachment));
      if (url.startsWith("blob:")) previewUrl = url;
    }
    function render(rows, prepend = false) {
      const bottom = feed.scrollHeight - feed.scrollTop - feed.clientHeight < 80;
      const previousHeight = feed.scrollHeight;
      const ids = new Set(rows.map(row => row.id));
      if (!prepend) for (const [id, node] of rendered) if (!ids.has(id)) { node.remove(); rendered.delete(id); }
      for (const message of rows) {
        if (rendered.has(message.id)) continue;
        const row = el("article", null, { class: "chat-message" }), avatar = el("button", null, { type: "button", class: "chat-avatar", "aria-label": "Open sender profile" });
        const profile = message.author.profile || {}, avatarUrl = safeImage(profile.avatarUrl || "");
        if (avatarUrl) avatar.append(el("img", null, { src: avatarUrl, alt: "", loading: "lazy" })); else avatar.textContent = (profile.displayName || "L").slice(0, 1);
        const name = el("button", profile.displayName || profile.username || "Listener", { type: "button", class: "chat-name" });
        for (const button of [name, avatar]) button.addEventListener("click", () => window.DihlyricsCommunityWidget?.showProfile(messages.find(item => item.id === message.id)?.author || message.author));
        const body = el("div", null, { class: "chat-message-body" }), meta = el("div", null, { class: "chat-message-meta" });
        meta.append(name, el("time", new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), { datetime: new Date(message.createdAt).toISOString() }));
        if (message.author.userId === user.id || user.moderator) meta.append(iconButton("trash-2", "Delete message", async () => {
          if (!confirm("Delete this message?")) return;
          try { await request(`messages/${message.id}`, "DELETE"); await poll(true); } catch (error) { status.textContent = error.message; }
        }));
        else meta.append(iconButton("flag", "Report message", async () => {
          const reason = prompt("Why are you reporting this message?"); if (reason === null) return;
          try { await request(`messages/${message.id}/report`, "POST", { reason }); status.textContent = "Report saved for the room moderator."; } catch (error) { status.textContent = error.message; }
        }));
        body.append(meta, el("p", message.text));
        const url = safeImage(message.gif?.url || (message.image ? mediaUrl(message.image.url) : ""));
        if (url) body.append(el("img", null, { src: url, alt: message.gif?.title || "Shared image", class: "chat-attachment", loading: "lazy", ...(message.image?.width ? { width: message.image.width, height: message.image.height } : {}) }));
        if (message.gif) body.append(iconButton("star", "Favorite this GIF", () => saveFavorite(message.gif, true)));
        row.append(avatar, body);
        const next = [...rendered.keys()].sort((a, b) => a - b).find(id => id > message.id);
        feed.insertBefore(row, next ? rendered.get(next) : null); rendered.set(message.id, row);
      }
      if (prepend) feed.scrollTop += feed.scrollHeight - previousHeight;
      else if (bottom) feed.scrollTop = feed.scrollHeight;
    }
    async function poll(force = false) {
      if (stopped || busy || (!force && (document.hidden || container.offsetParent === null))) return;
      busy = true;
      try {
        if (local) {
          const state = await request("/api/community-chat/status", "GET", undefined, true);
          if (!state.connected) { connect.hidden = false; composer.hidden = true; status.textContent = state.pairing ? "Approve the sign-in in your browser, then return here." : "Connect your identity to join the shared room."; return; }
        }
        const result = await request("messages");
        if (user?.id !== result.user.id) draft.value = drafts.get(result.user.id) || "";
        user = result.user; moderationButton.hidden = !user.moderator;
        connect.hidden = true; composer.hidden = false; disconnect.hidden = !local;
        const retained = new Set(result.retainedIds || result.messages.map(row => row.id));
        const old = messages.filter(row => retained.has(row.id) && row.id < (result.messages[0]?.id || 0));
        messages = [...old, ...result.messages].slice(-500);
        // Keep older loaded rows, while reflecting deletions in the current server window.
        render(messages); hasOlder = (result.retainedIds || []).some(id => id < (messages[0]?.id || 0)); older.hidden = !hasOlder;
        status.textContent = "Messages and attachments are shared with everyone in this room.";
      } catch (error) { status.textContent = error.message; if (local && error.status === 401) { connect.hidden = false; composer.hidden = true; } }
      finally { busy = false; }
    }
    connect.addEventListener("click", async () => {
      const popup = window.open("about:blank", "dihlyrics-chat-connect"); connect.disabled = true;
      try { const result = await request("/api/community-chat/connect", "POST", {}, true); if (popup) { popup.opener = null; popup.location.href = result.url; } else status.textContent = "Allow the sign-in popup and click Connect again."; }
      catch (error) { popup?.close(); status.textContent = error.message; } finally { connect.disabled = false; }
    });
    older.addEventListener("click", async () => {
      older.disabled = true;
      try { const result = await request(`messages?before=${messages[0]?.id || ""}`); messages = [...result.messages, ...messages]; render(messages, true); older.hidden = !result.hasOlder; }
      catch (error) { status.textContent = error.message; } finally { older.disabled = false; }
    });
    composer.addEventListener("submit", async event => {
      event.preventDefault(); if (send.disabled) return; send.disabled = true;
      try {
        const submittedText = draft.value, submittedAttachment = attachment;
        await request("messages", "POST", { text: submittedText, ...submittedAttachment });
        if (draft.value === submittedText) { draft.value = ""; drafts.delete(user.id); }
        if (attachment === submittedAttachment) clearAttachment();
        await poll(true); feed.scrollTop = feed.scrollHeight; draft.focus();
      } catch (error) { status.textContent = error.message; } finally { send.disabled = false; }
    });
    draft.addEventListener("keydown", event => { if (event.key === "Enter" && !event.shiftKey && !event.isComposing) { event.preventDefault(); composer.requestSubmit(); } });
    draft.addEventListener("input", () => { if (user) drafts.set(user.id, draft.value); });
    file.addEventListener("change", async () => {
      const image = file.files[0]; if (!image) return;
      if (image.size > 2 * 1024 * 1024) { status.textContent = "Choose an image smaller than 2 MB."; file.value = ""; return; }
      const reader = new FileReader();
      reader.onload = () => selectAttachment({ image: { data: String(reader.result).split(",")[1] } }, URL.createObjectURL(image));
      reader.onerror = () => { status.textContent = "Could not read this image."; };
      reader.readAsDataURL(image);
    });
    async function saveFavorite(gif, enabled) {
      try { const result = await request(`favorites/${gif.id}`, "PUT", { enabled }); favorites = result.gifs; gifStatus.textContent = enabled ? "GIF saved to favorites." : "Removed from favorites."; }
      catch (error) { gifStatus.textContent = error.message; }
    }
    let gifRequest = 0;
    async function loadGifs(onlyFavorites) {
      const revision = ++gifRequest; gifStatus.textContent = "Loading GIFs...";
      try {
        favorites = (await request("favorites")).gifs;
        const result = onlyFavorites ? { gifs: favorites } : await request(`gifs?q=${encodeURIComponent(search.value)}`);
        if (revision !== gifRequest || stopped) return;
        gifGrid.replaceChildren();
        for (const gif of result.gifs) {
          const item = el("div", null, { class: "chat-gif-item" }), choose = el("button", null, { type: "button", title: gif.title || "Choose GIF" });
          const preview = safeImage(gif.preview); if (!preview) continue;
          choose.append(el("img", null, { src: preview, alt: gif.title || "GIF", loading: "lazy" }));
          choose.addEventListener("click", () => { selectAttachment({ gifId: gif.id }, preview); gifPanel.hidden = true; draft.focus(); });
          const saved = favorites.some(item => item.id === gif.id);
          item.append(choose, iconButton(saved ? "star-off" : "star", saved ? "Remove favorite" : "Save favorite", () => saveFavorite(gif, !favorites.some(item => item.id === gif.id)))); gifGrid.append(item);
        }
        gifStatus.textContent = result.gifs.length ? "" : "No GIFs found.";
      } catch (error) { if (revision === gifRequest) gifStatus.textContent = error.message; }
    }
    search.addEventListener("keydown", event => { if (event.key === "Enter") { event.preventDefault(); loadGifs(false); } });
    composer.hidden = true; timer = setInterval(() => { if (!container.isConnected) destroy(); else poll(); }, 2000); poll(true);
    function destroy() { stopped = true; clearInterval(timer); clearAttachment(); }
    return { destroy };
  }
  return { mount };
})();

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.trustedPanelRequest = trustedPanelRequest;
exports.trustedBridgeOrigin = trustedBridgeOrigin;
exports.validSettingsMessage = validSettingsMessage;
function trustedPanelRequest(req) {
    const remote = req.socket.remoteAddress || "";
    const host = String(req.headers.host || "").toLowerCase();
    const origin = String(req.headers.origin || "");
    return ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(remote)
        && /^(localhost|127\.0\.0\.1|\[::1\]):8999$/.test(host)
        && (!origin || /^http:\/\/(localhost|127\.0\.0\.1|\[::1\]):8999$/i.test(origin));
}
function trustedBridgeOrigin(origin, path) {
    const extension = /^chrome-extension:\/\/[a-p]{32}$/.test(origin)
        || /^moz-extension:\/\/[a-f0-9-]{36}$/i.test(origin);
    if (path === "/api/equicord/font-state") {
        return extension || /^https:\/\/(?:canary\.|ptb\.)?discord\.com$/.test(origin);
    }
    if (path.startsWith("/api/youtube/"))
        return extension || /^https:\/\/(?:www\.|music\.)?youtube\.com$/.test(origin);
    if (path === "/api/spotify/playback" || path === "/api/spotify/queue/regenerate") {
        return extension || origin === "https://open.spotify.com";
    }
    if (path.startsWith("/api/playback-bridge/lyricsify/"))
        return extension;
    if (path === "/api/playback-bridge/config") {
        return extension || origin === "https://open.spotify.com"
            || /^https:\/\/(?:www\.|music\.)?youtube\.com$/.test(origin);
    }
    return false;
}
function validSettingsMessage(value, current) {
    const record = (v) => !!v && typeof v === "object" && !Array.isArray(v);
    const compatible = (v, template) => {
        if (v === null)
            return template === null;
        if (Array.isArray(template))
            return Array.isArray(v);
        if (record(template)) {
            return record(v) && Object.keys(v).every(key => !["__proto__", "constructor", "prototype"].includes(key)
                && (!(key in template) || compatible(v[key], template[key])));
        }
        return typeof v === typeof template && (typeof v !== "number" || Number.isFinite(v));
    };
    if (!record(value))
        return false;
    for (const key of ["credentials", "view", "timings"]) {
        if (!record(value[key]))
            return false;
        const template = current[key];
        if (!record(template))
            return false;
        // These sections replace the saved object rather than shallow-merging it.
        const complete = (v, t) => !record(t)
            || (record(v) && Object.keys(t).every(k => k in v && complete(v[k], t[k])));
        if (!complete(value[key], template))
            return false;
    }
    return Object.keys(value).every(key => !["__proto__", "constructor", "prototype"].includes(key)
        && (!(key in current) || compatible(value[key], current[key])));
}

"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs = require("node:fs");
const path = require("node:path");
const ORIGIN = "https://dihlyrics.moddest.uk";
function mountCommunityChat(app, express, options) {
    const file = path.resolve(options.dataDir || process.cwd(), ".community-chat-device.private.json");
    let credential = "", pairing = null;
    try {
        const saved = JSON.parse(fs.readFileSync(file, "utf8"));
        if (/^[A-Za-z0-9_-]{43}$/.test(saved.credential))
            credential = saved.credential;
    }
    catch (_a) { }
    function remote(route_1) {
        return __awaiter(this, arguments, void 0, function* (route, method = "GET", body, authenticated = true) {
            const response = yield fetch(`${ORIGIN}${route}`, Object.assign(Object.assign({ method, redirect: "error", credentials: "omit", headers: Object.assign({ "Content-Type": "application/json" }, (authenticated ? { Authorization: `Bearer ${credential}` } : {})) }, (body !== undefined ? { body: JSON.stringify(body) } : {})), { signal: AbortSignal.timeout(12000) }));
            return response;
        });
    }
    app.use("/api/community-chat", (req, res, next) => {
        if (!options.trusted(req) || !/^(127\.0\.0\.1|localhost):8999$/.test(req.get("host") || ""))
            return res.sendStatus(403);
        res.setHeader("Cache-Control", "no-store");
        next();
    }, express.json({ limit: "3mb" }));
    const wrap = (fn) => (req, res) => Promise.resolve().then(() => fn(req, res)).catch(() => res.status(502).json({ ok: false, error: "Could not reach community chat. Your draft has been kept." }));
    app.get("/api/community-chat/status", wrap((req, res) => __awaiter(this, void 0, void 0, function* () {
        if (pairing) {
            const response = yield remote("/cloud/chat-device/poll", "POST", pairing, false);
            const result = yield response.json();
            if (response.ok && /^[A-Za-z0-9_-]{43}$/.test(result.credential || "")) {
                credential = result.credential;
                fs.writeFileSync(file, JSON.stringify({ credential }), { mode: 0o600 });
                pairing = null;
            }
            else if (!response.ok)
                pairing = null;
        }
        res.json({ ok: true, connected: !!credential, pairing: !!pairing });
    })));
    app.post("/api/community-chat/connect", wrap((req, res) => __awaiter(this, void 0, void 0, function* () {
        const response = yield remote("/cloud/chat-device/start", "POST", {}, false), result = yield response.json();
        if (!response.ok)
            return res.status(response.status).json(result);
        if (!/^[a-f0-9]{16}$/.test(result.code || "") || !/^[A-Za-z0-9_-]{43}$/.test(result.secret || ""))
            throw new Error("Invalid chat sign-in response");
        pairing = { code: result.code, secret: result.secret };
        res.json({ ok: true, url: `${ORIGIN}/cloud/chat-connect.html?code=${result.code}` });
    })));
    app.delete("/api/community-chat/connect", wrap((req, res) => __awaiter(this, void 0, void 0, function* () {
        if (credential) {
            const response = yield remote("/cloud/api/chat/device", "DELETE");
            if (!response.ok && response.status !== 401)
                return res.status(response.status).json({ ok: false, error: "Could not revoke chat sign-in. Try again." });
        }
        credential = "";
        pairing = null;
        fs.rmSync(file, { force: true });
        res.json({ ok: true });
    })));
    app.post("/api/community-chat/publish-cache", wrap((req, res) => __awaiter(this, void 0, void 0, function* () {
        var _a, _b;
        if (!credential)
            return res.status(401).json({ ok: false, error: "Sign in through Chat first, then publish your library." });
        if (((_a = req.body) === null || _a === void 0 ? void 0 : _a.consent) !== true)
            return res.status(400).json({ ok: false, error: "Confirm public publication first." });
        const library = (_b = options.cacheLibrary) === null || _b === void 0 ? void 0 : _b.call(options);
        if (!library)
            return res.status(503).json({ ok: false, error: "The cache library is not ready." });
        let added = 0, batch = {}, size = 0, count = 0;
        const send = () => __awaiter(this, void 0, void 0, function* () {
            if (!count)
                return;
            const response = yield remote("/cloud/api/chat/cache-contributions", "POST", { consent: true, library: { version: 1, songs: batch } });
            const result = yield response.json();
            if (!response.ok)
                throw new Error(result.error || "Publication failed");
            added += Number(result.added) || 0;
            batch = {};
            size = 0;
            count = 0;
        });
        for (const [key, song] of Object.entries(library.songs)) {
            const length = Buffer.byteLength(JSON.stringify(song));
            if (length > 2 * 1024 * 1024)
                return res.status(413).json({ ok: false, error: "One cache exceeds the 2 MB publication limit; export it privately instead." });
            if (count >= 100 || size + length > 2 * 1024 * 1024)
                yield send();
            batch[key] = song;
            size += length;
            count++;
        }
        yield send();
        res.json({ ok: true, added });
    })));
    app.all("/api/community-chat/room/*", wrap((req, res) => __awaiter(this, void 0, void 0, function* () {
        var _a;
        if (!credential)
            return res.status(401).json({ ok: false, error: "Connect your chat identity first." });
        const route = req.path.slice("/api/community-chat/room/".length);
        const allowed = { GET: /^(messages|media\/\d+|gifs|favorites|moderation)$/, POST: /^(messages|messages\/\d+\/report)$/, PUT: /^(favorites\/[A-Za-z0-9]{1,80}|moderation\/\d{17,22})$/, DELETE: /^messages\/\d+$/ };
        if (!((_a = allowed[req.method]) === null || _a === void 0 ? void 0 : _a.test(route)))
            return res.sendStatus(404);
        const query = new URLSearchParams();
        for (const key of ["q", "before"])
            if (typeof req.query[key] === "string")
                query.set(key, req.query[key]);
        const response = yield remote(`/cloud/api/chat/${route}${query.size ? `?${query}` : ""}`, req.method, ["POST", "PUT"].includes(req.method) ? req.body : undefined);
        if (response.status === 401) {
            credential = "";
            fs.rmSync(file, { force: true });
        }
        if (route.startsWith("media/") && response.ok) {
            const type = response.headers.get("content-type") || "";
            if (!/^image\/(png|jpeg|gif|webp)/.test(type))
                return res.sendStatus(502);
            res.setHeader("X-Content-Type-Options", "nosniff");
            res.type(type).send(Buffer.from(yield response.arrayBuffer()));
        }
        else
            res.status(response.status).json(yield response.json());
    })));
}
module.exports = { mountCommunityChat };

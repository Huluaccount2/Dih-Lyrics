"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.discordRejected = discordRejected;
exports.rejectDiscord = rejectDiscord;
const node_crypto_1 = require("node:crypto");
const Debug_1 = require("./Debug");
// Shared across playback-source changes. Never persist or log the credential.
let rejected = "";
const fingerprint = (token) => (0, node_crypto_1.createHash)("sha256").update(token).digest("hex");
function discordRejected(token) {
    return !!rejected && !!token && rejected === fingerprint(token);
}
function rejectDiscord(token) {
    if (!token || discordRejected(token))
        return;
    rejected = fingerprint(token);
    const message = "Discord authentication failed. Updates paused. Check your Discord connection in settings and restart Dihlyrics.";
    Debug_1.Debug.write(message);
    console.warn(message);
}

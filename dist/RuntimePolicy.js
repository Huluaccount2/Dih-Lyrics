"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RuntimePolicy = void 0;
const node_crypto_1 = require("node:crypto");
const node_os_1 = require("node:os");
const OWNER_DEVICE_FINGERPRINT = "";
class RuntimePolicy {
    static isOwnerDevice() {
        try {
            const identity = `${(0, node_os_1.hostname)().toLowerCase()}|${(0, node_os_1.userInfo)().username.toLowerCase()}`;
            const fingerprint = (0, node_crypto_1.createHash)("sha256").update(identity).digest("hex");
            return fingerprint === OWNER_DEVICE_FINGERPRINT;
        }
        catch (_a) {
            return false;
        }
    }
    static blocksAutomaticUpdates() {
        return this.isOwnerDevice();
    }
    static automaticUpdates(requested) {
        return this.blocksAutomaticUpdates() ? false : requested;
    }
}
exports.RuntimePolicy = RuntimePolicy;

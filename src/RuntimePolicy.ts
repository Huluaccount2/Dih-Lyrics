import { createHash } from "node:crypto"
import { hostname, userInfo } from "node:os"

const OWNER_DEVICE_FINGERPRINT = ""

export class RuntimePolicy {
    public static isOwnerDevice(): boolean {
        try {
            const identity = `${hostname().toLowerCase()}|${userInfo().username.toLowerCase()}`
            const fingerprint = createHash("sha256").update(identity).digest("hex")

            return fingerprint === OWNER_DEVICE_FINGERPRINT
        } catch {
            return false
        }
    }

    public static blocksAutomaticUpdates(): boolean {
        return this.isOwnerDevice()
    }

    public static automaticUpdates(requested: boolean): boolean {
        return this.blocksAutomaticUpdates() ? false : requested
    }
}

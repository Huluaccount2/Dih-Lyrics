import { createHash } from "node:crypto"
import { Debug } from "./Debug"

// Shared across playback-source changes. Never persist or log the credential.
let rejected = ""
const fingerprint = (token: string) => createHash("sha256").update(token).digest("hex")
export function discordRejected(token: string): boolean {
    return !!rejected && !!token && rejected === fingerprint(token)
}
export function rejectDiscord(token: string): void {
    if (!token || discordRejected(token)) return
    rejected = fingerprint(token)
    const message = "Discord authentication failed. Updates paused. Check your Discord connection in settings and restart Dihlyrics."
    Debug.write(message)
    console.warn(message)
}

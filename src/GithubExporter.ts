import { ArchiverError, ZipArchive } from "archiver"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { Response } from "express"

const EXCLUDED_PATHS = [
    "start.command",
    ".release-audit-build",
    ".release-audit-build/**",
    ".community-chat-device.private.json",
    "**/.community-chat-device.private.json",
    ".git",
    ".git/**",
    "**/.git/**",
    "node_modules",
    "node_modules/**",
    "**/node_modules/**",
    "equicord/dist",
    "equicord/dist/**",
    ".pnpm-store",
    ".pnpm-store/**",
    "**/.pnpm-store/**",
    "cache",
    "cache/**",
    ".cache",
    ".cache/**",
    "**/cache/**",
    "**/.cache/**",
    ".npm-cache",
    ".npm-cache/**",
    "**/.npm-cache/**",
    "temp",
    "temp/**",
    "tmp",
    "tmp/**",
    "**/temp/**",
    "**/tmp/**",
    "settings.json",
    "**/settings.json",
    "settings.local.json",
    "**/settings.local.json",
    "log.txt",
    "**/log.txt",
    "*.log",
    "**/*.log",
    "npm-debug.log*",
    "**/npm-debug.log*",
    "*.zip",
    "**/*.zip",
    "*.tmp",
    "**/*.tmp",
    "*.bak",
    "**/*.bak",
    "*.old",
    "**/*.old",
    ".env",
    ".env.*",
    "**/.env",
    "**/.env.*",
    "*.private.*",
    "**/*.private.*",
    "*.pem",
    "**/*.pem",
    "*.key",
    "**/*.key",
    "*.p12",
    "**/*.p12",
    "*.pfx",
    "**/*.pfx",
    ".idea",
    ".idea/**",
    "**/.idea/**",
    ".vscode",
    ".vscode/**",
    "**/.vscode/**",
    ".history",
    ".history/**",
    "**/.history/**",
    "backup",
    "backup/**",
    "backups",
    "backups/**",
    "src/backup",
    "src/backup/**",
    "**/backup/**",
    "**/backups/**",
    ".DS_Store",
    "**/.DS_Store",
    "Thumbs.db",
    "**/Thumbs.db",
    ".dihlyrics-release",
    "src/RuntimePolicy.ts",
    "dist/RuntimePolicy.js"
]

function neutralizeFingerprint(contents: string): string {
    return contents.replace(
        /(const OWNER_DEVICE_FINGERPRINT\s*=\s*)["'][^"']*["']/i,
        '$1""'
    )
}

export class GithubExporter {
    public static stream(projectRoot: string, response: Response): void {
        const date = new Date().toISOString().slice(0, 10)
        const archive = new ZipArchive({ zlib: { level: 9 } })

        response.attachment(`dihlyrics-github-ready-${date}.zip`)
        archive.on("warning", (error: ArchiverError) => {
            if (error.code !== "ENOENT") response.destroy(error)
        })
        archive.on("error", (error: ArchiverError) => response.destroy(error))
        response.on("close", () => {
            if (!response.writableEnded) archive.abort()
        })
        archive.pipe(response)

        archive.glob("**/*", {
            cwd: projectRoot,
            dot: true,
            follow: false,
            nodir: true,
            ignore: EXCLUDED_PATHS
        })

        for (const relativePath of ["src/RuntimePolicy.ts", "dist/RuntimePolicy.js"]) {
            const contents = readFileSync(join(projectRoot, relativePath), "utf8")
            archive.append(neutralizeFingerprint(contents), { name: relativePath })
        }
        const macLauncher = join(projectRoot, "start.command")
        if (existsSync(macLauncher)) {
            archive.append(readFileSync(macLauncher), { name: "start.command", mode: 0o755 })
        }

        void archive.finalize()
    }
}

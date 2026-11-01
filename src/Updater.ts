import { join, resolve, sep } from "path"
import { readFileSync, writeFileSync, copyFileSync, createWriteStream, existsSync, mkdirSync, readdirSync, rmSync, statSync } from "fs"
import { Readable } from "stream"
import zip from "node-stream-zip"
import { RuntimePolicy } from "./RuntimePolicy"

interface GithubRelease {
    tag_name: string
    name?: string
    zipball_url?: string
    assets?: GithubReleaseAsset[]
}

interface GithubReleaseAsset {
    name: string
    browser_download_url: string
}

const RELEASE_API_URL = "https://api.github.com/repos/Huluaccount2/Dih-Lyrics/releases/latest"
const RELEASE_MARKER_FILE = ".dihlyrics-release"
const BUILD_MARKER_FILE = ".dihlyrics-build"
const CURRENT_BUILD_ID = "67.8-release-1"
const REQUIRED_BUILD_FILES = [
    "static/settings-v2.html",
    "static/settings-v3.html",
    "static/settings-v2.js",
    "static/settings-v3.js",
    "dist/RuntimePolicy.js",
    "dist/YouTubePlaybackBridge.js"
]

export class Updater {
    public static async tryUpdate(): Promise<void> {
        if (RuntimePolicy.blocksAutomaticUpdates()) {
            return
        }

        console.log("Checking for updates...")

        const release = await Updater.getAvailableUpdate()

        if (release) {
            console.log(`Found update ${release.tag_name}. Starting download...`)

            await Updater.forceUpdate(release)

            console.log("dihlyrics updated successfully! Restarting through the launcher to refresh dependencies.")

            process.exit(75)
        }
    }

    public static async forceUpdate(release?: GithubRelease): Promise<void> {
        const targetRelease = release || await Updater.fetchLatestRelease()
        const downloadPath = join(__dirname, "../temp")
        const exclude = [
            "settings.json",
            "cache",
            ".git",
            "temp",
            "log.txt",
            "node_modules",
            ".community-chat-device.private.json"
        ]

        if (existsSync(downloadPath)) {
            rmSync(downloadPath, { recursive: true, force: true })
        }

        mkdirSync(downloadPath)

        const extractedPath = await Updater.downloadRelease(targetRelease, downloadPath)

        Updater.replaceFiles(Updater.findExtractedRepoRoot(extractedPath), join(__dirname, "../"), exclude)
        writeFileSync(join(__dirname, "../", RELEASE_MARKER_FILE), Updater.normalizeVersion(targetRelease.tag_name))
    }

    public static async checkUpdate(): Promise<boolean> {
        return (await Updater.getAvailableUpdate()) !== null
    }

    private static async getAvailableUpdate(): Promise<GithubRelease | null> {
        const release = await Updater.fetchLatestRelease()
        const latestVersion = Updater.normalizeVersion(release.tag_name)
        const currentVersion = Updater.getCurrentVersion()

        const comparison = Updater.compareVersions(latestVersion, currentVersion)

        if (comparison === null || comparison < 0) return null
        return comparison === 0 && Updater.isCurrentBuildComplete() ? null : release
    }

    private static compareVersions(left: string, right: string): number | null {
        // GitHub latest releases use stable dotted numeric tags; fail closed on unknown formats.
        if (!/^\d+(?:\.\d+)*$/.test(left) || !/^\d+(?:\.\d+)*$/.test(right)) return null
        const a = left.split(".").map(Number)
        const b = right.split(".").map(Number)
        if (![...a, ...b].every(Number.isSafeInteger)) return null

        for (let index = 0; index < Math.max(a.length, b.length); index++) {
            const difference = (a[index] || 0) - (b[index] || 0)
            if (difference) return Math.sign(difference)
        }
        return 0
    }

    private static isCurrentBuildComplete(): boolean {
        const appRoot = join(__dirname, "../")
        const markerPath = join(appRoot, BUILD_MARKER_FILE)

        if (!existsSync(markerPath)) return false
        if (readFileSync(markerPath, { encoding: "utf-8" }).trim() !== CURRENT_BUILD_ID) return false

        return REQUIRED_BUILD_FILES.every((path) => existsSync(join(appRoot, path)))
    }

    private static async fetchLatestRelease(): Promise<GithubRelease> {
        const response = await fetch(RELEASE_API_URL, {
            headers: {
                "Accept": "application/vnd.github+json",
                "User-Agent": "dihlyrics-updater"
            }
        })

        if (!response.ok) {
            throw new Error(`GitHub latest release check failed: ${response.status} ${response.statusText}`)
        }

        const release = await response.json() as GithubRelease

        if (!release.tag_name || (!release.zipball_url && !release.assets?.length)) {
            throw new Error("GitHub latest release response did not include a downloadable package.")
        }

        return release
    }

    private static getCurrentVersion(): string {
        const markerPath = join(__dirname, "../", RELEASE_MARKER_FILE)

        if (existsSync(markerPath)) {
            return Updater.normalizeVersion(readFileSync(markerPath, { encoding: "utf-8" }))
        }

        return Updater.normalizeVersion(readFileSync(join(__dirname, "../VERSION"), { encoding: "utf-8" }))
    }

    private static normalizeVersion(version: string): string {
        return String(version || "").trim().replace(/^v/i, "")
    }

    private static getReleaseDownload(release: GithubRelease): { url: string, name: string } {
        const assets = (release.assets || []).filter((asset) => {
            return !!asset.name && !!asset.browser_download_url
        })
        const platformPattern = process.platform === "win32"
            ? /(?:^|[-_.])(windows?|win32|win64)(?:$|[-_.])/i
            : process.platform === "darwin"
                ? /(?:^|[-_.])(mac|macos|osx|darwin)(?:$|[-_.])/i
                : null
        const platformAsset = platformPattern
            ? assets.find((asset) => platformPattern.test(asset.name))
            : undefined

        if (platformAsset) {
            return {
                url: platformAsset.browser_download_url,
                name: platformAsset.name
            }
        }

        if (platformPattern && assets.length) {
            throw new Error(`Release ${release.tag_name} does not include a package for ${process.platform}.`)
        }

        if (!release.zipball_url) {
            throw new Error(`Release ${release.tag_name} does not include a downloadable source archive.`)
        }

        return {
            url: release.zipball_url,
            name: `${Updater.normalizeVersion(release.tag_name)}-source.zip`
        }
    }

    public static async downloadRelease(release: GithubRelease, outputDir: string): Promise<string> {
        const resolvedOutputDir = resolve(outputDir)
        const extractedPath = join(resolvedOutputDir, "extracted")
        const downloadPath = join(resolvedOutputDir, `${Updater.normalizeVersion(release.tag_name)}.zip`)
        const download = Updater.getReleaseDownload(release)

        if (!existsSync(outputDir)) {
            mkdirSync(outputDir, { recursive: true })
        }

        mkdirSync(extractedPath, { recursive: true })

        console.log(`Downloading ${download.name}...`)

        const response = await fetch(download.url, {
            headers: {
                "User-Agent": "dihlyrics-updater"
            }
        })

        if (!response.ok || !response.body) {
            throw new Error(`GitHub release download failed: ${response.status} ${response.statusText}`)
        }

        const downloadStream = createWriteStream(downloadPath)

        await new Promise<void>((res, rej) => {
            Readable.fromWeb(response.body!)
            .pipe(downloadStream)
            .on("finish", () => res())
            .on("error", (e) => rej(e))
           })

        const file = new zip.async({ file: downloadPath })

        try {
            await file.extract(null, extractedPath)
        } finally {
            await file.close()
        }

        return extractedPath
    }

    private static findExtractedRepoRoot(outputDir: string): string {
        if (existsSync(join(outputDir, "package.json"))) {
            return outputDir
        }

        const candidates = readdirSync(outputDir)
            .map((name) => join(outputDir, name))
            .filter((path) => statSync(path).isDirectory())

        const repoRoot = candidates.find((path) => existsSync(join(path, "package.json")))

        if (!repoRoot) {
            throw new Error("Could not find extracted GitHub release folder.")
        }

        return repoRoot
    }

    public static replaceFiles(srcPath: string, dstPath: string, exclude: string[]): void {
        const resolvedSrcPath = resolve(srcPath)
        const resolvedDstPath = resolve(dstPath)
        const excludedPaths = exclude.map((path) => resolve(resolvedDstPath, path))
        const isExcluded = (path: string): boolean => {
            const resolvedPath = resolve(path)

            return excludedPaths.some((excludedPath) => {
                return resolvedPath === excludedPath || resolvedPath.startsWith(`${excludedPath}${sep}`)
            })
        }
        const syncDirectory = (sourceDir: string, destinationDir: string): void => {
            if (!existsSync(destinationDir)) mkdirSync(destinationDir, { recursive: true })

            const sourceEntries = readdirSync(sourceDir, { withFileTypes: true })
            const sourceNames = new Set(sourceEntries.map((entry) => entry.name))

            for (const sourceEntry of sourceEntries) {
                const sourceEntryPath = join(sourceDir, sourceEntry.name)
                const destinationEntryPath = join(destinationDir, sourceEntry.name)

                if (isExcluded(destinationEntryPath)) continue

                if (sourceEntry.isDirectory()) {
                    if (existsSync(destinationEntryPath) && !statSync(destinationEntryPath).isDirectory()) {
                        rmSync(destinationEntryPath, { recursive: true, force: true })
                    }

                    syncDirectory(sourceEntryPath, destinationEntryPath)
                    continue
                }

                if (existsSync(destinationEntryPath) && statSync(destinationEntryPath).isDirectory()) {
                    rmSync(destinationEntryPath, { recursive: true, force: true })
                }

                copyFileSync(sourceEntryPath, destinationEntryPath)
            }

            for (const destinationEntry of readdirSync(destinationDir, { withFileTypes: true })) {
                const destinationEntryPath = join(destinationDir, destinationEntry.name)

                if (isExcluded(destinationEntryPath) || sourceNames.has(destinationEntry.name)) continue

                rmSync(destinationEntryPath, { recursive: true, force: true })
            }
        }

        syncDirectory(resolvedSrcPath, resolvedDstPath)
    }
}

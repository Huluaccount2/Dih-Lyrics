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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Updater = void 0;
const path_1 = require("path");
const fs_1 = require("fs");
const stream_1 = require("stream");
const node_stream_zip_1 = __importDefault(require("node-stream-zip"));
const RuntimePolicy_1 = require("./RuntimePolicy");
const RELEASE_API_URL = "https://api.github.com/repos/Huluaccount2/Dih-Lyrics/releases/latest";
const RELEASE_MARKER_FILE = ".dihlyrics-release";
const BUILD_MARKER_FILE = ".dihlyrics-build";
const CURRENT_BUILD_ID = "67.9-release-1";
const REQUIRED_BUILD_FILES = [
    "static/settings-v2.html",
    "static/settings-v3.html",
    "static/settings-v2.js",
    "static/settings-v3.js",
    "dist/RuntimePolicy.js",
    "dist/YouTubePlaybackBridge.js"
];
class Updater {
    static tryUpdate() {
        return __awaiter(this, void 0, void 0, function* () {
            if (RuntimePolicy_1.RuntimePolicy.blocksAutomaticUpdates()) {
                return;
            }
            console.log("Checking for updates...");
            const release = yield Updater.getAvailableUpdate();
            if (release) {
                console.log(`Found update ${release.tag_name}. Starting download...`);
                yield Updater.forceUpdate(release);
                console.log("dihlyrics updated successfully! Restarting through the launcher to refresh dependencies.");
                process.exit(75);
            }
        });
    }
    static forceUpdate(release) {
        return __awaiter(this, void 0, void 0, function* () {
            const targetRelease = release || (yield Updater.fetchLatestRelease());
            const downloadPath = (0, path_1.join)(__dirname, "../temp");
            const exclude = [
                "settings.json",
                "cache",
                ".git",
                "temp",
                "log.txt",
                "node_modules",
                ".community-chat-device.private.json"
            ];
            if ((0, fs_1.existsSync)(downloadPath)) {
                (0, fs_1.rmSync)(downloadPath, { recursive: true, force: true });
            }
            (0, fs_1.mkdirSync)(downloadPath);
            const extractedPath = yield Updater.downloadRelease(targetRelease, downloadPath);
            Updater.replaceFiles(Updater.findExtractedRepoRoot(extractedPath), (0, path_1.join)(__dirname, "../"), exclude);
            (0, fs_1.writeFileSync)((0, path_1.join)(__dirname, "../", RELEASE_MARKER_FILE), Updater.normalizeVersion(targetRelease.tag_name));
        });
    }
    static checkUpdate() {
        return __awaiter(this, void 0, void 0, function* () {
            return (yield Updater.getAvailableUpdate()) !== null;
        });
    }
    static getAvailableUpdate() {
        return __awaiter(this, void 0, void 0, function* () {
            const release = yield Updater.fetchLatestRelease();
            const latestVersion = Updater.normalizeVersion(release.tag_name);
            const currentVersion = Updater.getCurrentVersion();
            const comparison = Updater.compareVersions(latestVersion, currentVersion);
            if (comparison === null || comparison < 0)
                return null;
            return comparison === 0 && Updater.isCurrentBuildComplete() ? null : release;
        });
    }
    static compareVersions(left, right) {
        // GitHub latest releases use stable dotted numeric tags; fail closed on unknown formats.
        if (!/^\d+(?:\.\d+)*$/.test(left) || !/^\d+(?:\.\d+)*$/.test(right))
            return null;
        const a = left.split(".").map(Number);
        const b = right.split(".").map(Number);
        if (![...a, ...b].every(Number.isSafeInteger))
            return null;
        for (let index = 0; index < Math.max(a.length, b.length); index++) {
            const difference = (a[index] || 0) - (b[index] || 0);
            if (difference)
                return Math.sign(difference);
        }
        return 0;
    }
    static isCurrentBuildComplete() {
        const appRoot = (0, path_1.join)(__dirname, "../");
        const markerPath = (0, path_1.join)(appRoot, BUILD_MARKER_FILE);
        if (!(0, fs_1.existsSync)(markerPath))
            return false;
        if ((0, fs_1.readFileSync)(markerPath, { encoding: "utf-8" }).trim() !== CURRENT_BUILD_ID)
            return false;
        return REQUIRED_BUILD_FILES.every((path) => (0, fs_1.existsSync)((0, path_1.join)(appRoot, path)));
    }
    static fetchLatestRelease() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            const response = yield fetch(RELEASE_API_URL, {
                headers: {
                    "Accept": "application/vnd.github+json",
                    "User-Agent": "dihlyrics-updater"
                }
            });
            if (!response.ok) {
                throw new Error(`GitHub latest release check failed: ${response.status} ${response.statusText}`);
            }
            const release = yield response.json();
            if (!release.tag_name || (!release.zipball_url && !((_a = release.assets) === null || _a === void 0 ? void 0 : _a.length))) {
                throw new Error("GitHub latest release response did not include a downloadable package.");
            }
            return release;
        });
    }
    static getCurrentVersion() {
        const markerPath = (0, path_1.join)(__dirname, "../", RELEASE_MARKER_FILE);
        if ((0, fs_1.existsSync)(markerPath)) {
            return Updater.normalizeVersion((0, fs_1.readFileSync)(markerPath, { encoding: "utf-8" }));
        }
        return Updater.normalizeVersion((0, fs_1.readFileSync)((0, path_1.join)(__dirname, "../VERSION"), { encoding: "utf-8" }));
    }
    static normalizeVersion(version) {
        return String(version || "").trim().replace(/^v/i, "");
    }
    static getReleaseDownload(release) {
        const assets = (release.assets || []).filter((asset) => {
            return !!asset.name && !!asset.browser_download_url;
        });
        const platformPattern = process.platform === "win32"
            ? /(?:^|[-_.])(windows?|win32|win64)(?:$|[-_.])/i
            : process.platform === "darwin"
                ? /(?:^|[-_.])(mac|macos|osx|darwin)(?:$|[-_.])/i
                : null;
        const platformAsset = platformPattern
            ? assets.find((asset) => platformPattern.test(asset.name))
            : undefined;
        if (platformAsset) {
            return {
                url: platformAsset.browser_download_url,
                name: platformAsset.name
            };
        }
        if (platformPattern && assets.length) {
            throw new Error(`Release ${release.tag_name} does not include a package for ${process.platform}.`);
        }
        if (!release.zipball_url) {
            throw new Error(`Release ${release.tag_name} does not include a downloadable source archive.`);
        }
        return {
            url: release.zipball_url,
            name: `${Updater.normalizeVersion(release.tag_name)}-source.zip`
        };
    }
    static downloadRelease(release, outputDir) {
        return __awaiter(this, void 0, void 0, function* () {
            const resolvedOutputDir = (0, path_1.resolve)(outputDir);
            const extractedPath = (0, path_1.join)(resolvedOutputDir, "extracted");
            const downloadPath = (0, path_1.join)(resolvedOutputDir, `${Updater.normalizeVersion(release.tag_name)}.zip`);
            const download = Updater.getReleaseDownload(release);
            if (!(0, fs_1.existsSync)(outputDir)) {
                (0, fs_1.mkdirSync)(outputDir, { recursive: true });
            }
            (0, fs_1.mkdirSync)(extractedPath, { recursive: true });
            console.log(`Downloading ${download.name}...`);
            const response = yield fetch(download.url, {
                headers: {
                    "User-Agent": "dihlyrics-updater"
                }
            });
            if (!response.ok || !response.body) {
                throw new Error(`GitHub release download failed: ${response.status} ${response.statusText}`);
            }
            const downloadStream = (0, fs_1.createWriteStream)(downloadPath);
            yield new Promise((res, rej) => {
                stream_1.Readable.fromWeb(response.body)
                    .pipe(downloadStream)
                    .on("finish", () => res())
                    .on("error", (e) => rej(e));
            });
            const file = new node_stream_zip_1.default.async({ file: downloadPath });
            try {
                yield file.extract(null, extractedPath);
            }
            finally {
                yield file.close();
            }
            return extractedPath;
        });
    }
    static findExtractedRepoRoot(outputDir) {
        if ((0, fs_1.existsSync)((0, path_1.join)(outputDir, "package.json"))) {
            return outputDir;
        }
        const candidates = (0, fs_1.readdirSync)(outputDir)
            .map((name) => (0, path_1.join)(outputDir, name))
            .filter((path) => (0, fs_1.statSync)(path).isDirectory());
        const repoRoot = candidates.find((path) => (0, fs_1.existsSync)((0, path_1.join)(path, "package.json")));
        if (!repoRoot) {
            throw new Error("Could not find extracted GitHub release folder.");
        }
        return repoRoot;
    }
    static replaceFiles(srcPath, dstPath, exclude) {
        const resolvedSrcPath = (0, path_1.resolve)(srcPath);
        const resolvedDstPath = (0, path_1.resolve)(dstPath);
        const excludedPaths = exclude.map((path) => (0, path_1.resolve)(resolvedDstPath, path));
        const isExcluded = (path) => {
            const resolvedPath = (0, path_1.resolve)(path);
            return excludedPaths.some((excludedPath) => {
                return resolvedPath === excludedPath || resolvedPath.startsWith(`${excludedPath}${path_1.sep}`);
            });
        };
        const syncDirectory = (sourceDir, destinationDir) => {
            if (!(0, fs_1.existsSync)(destinationDir))
                (0, fs_1.mkdirSync)(destinationDir, { recursive: true });
            const sourceEntries = (0, fs_1.readdirSync)(sourceDir, { withFileTypes: true });
            const sourceNames = new Set(sourceEntries.map((entry) => entry.name));
            for (const sourceEntry of sourceEntries) {
                const sourceEntryPath = (0, path_1.join)(sourceDir, sourceEntry.name);
                const destinationEntryPath = (0, path_1.join)(destinationDir, sourceEntry.name);
                if (isExcluded(destinationEntryPath))
                    continue;
                if (sourceEntry.isDirectory()) {
                    if ((0, fs_1.existsSync)(destinationEntryPath) && !(0, fs_1.statSync)(destinationEntryPath).isDirectory()) {
                        (0, fs_1.rmSync)(destinationEntryPath, { recursive: true, force: true });
                    }
                    syncDirectory(sourceEntryPath, destinationEntryPath);
                    continue;
                }
                if ((0, fs_1.existsSync)(destinationEntryPath) && (0, fs_1.statSync)(destinationEntryPath).isDirectory()) {
                    (0, fs_1.rmSync)(destinationEntryPath, { recursive: true, force: true });
                }
                (0, fs_1.copyFileSync)(sourceEntryPath, destinationEntryPath);
            }
            for (const destinationEntry of (0, fs_1.readdirSync)(destinationDir, { withFileTypes: true })) {
                const destinationEntryPath = (0, path_1.join)(destinationDir, destinationEntry.name);
                if (isExcluded(destinationEntryPath) || sourceNames.has(destinationEntry.name))
                    continue;
                (0, fs_1.rmSync)(destinationEntryPath, { recursive: true, force: true });
            }
        };
        syncDirectory(resolvedSrcPath, resolvedDstPath);
    }
}
exports.Updater = Updater;

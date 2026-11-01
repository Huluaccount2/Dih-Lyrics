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
exports.EquicordInstaller = void 0;
const node_child_process_1 = require("node:child_process");
const node_fs_1 = require("node:fs");
const node_os_1 = require("node:os");
const node_path_1 = require("node:path");
class EquicordInstaller {
    static getStatus(projectRoot) {
        const sourceRoot = (0, node_path_1.join)(projectRoot, "equicord");
        return Object.assign(Object.assign({}, this.status), { logs: [...this.status.logs], sourceBundled: (0, node_fs_1.existsSync)((0, node_path_1.join)(sourceRoot, "package.json")), pluginBundled: (0, node_fs_1.existsSync)((0, node_path_1.join)(sourceRoot, "src", "plugins", "accountPanelServerProfile", "leaderboardStatuses.tsx")), presetBundled: (0, node_fs_1.existsSync)((0, node_path_1.join)(sourceRoot, "dihlyrics-preset", "equicord-preset.json")) });
    }
    static start(projectRoot) {
        if (this.status.running)
            return false;
        this.status = {
            running: true,
            stage: "dependencies",
            message: "Preparing Equicord dependencies...",
            logs: [],
            startedAt: Date.now(),
            finishedAt: 0
        };
        void this.run(projectRoot);
        return true;
    }
    static run(projectRoot) {
        return __awaiter(this, void 0, void 0, function* () {
            const sourceRoot = (0, node_path_1.join)(projectRoot, "equicord");
            const settingsPath = this.getSettingsPath();
            const hadSettingsBeforeInstall = (0, node_fs_1.existsSync)(settingsPath);
            try {
                if (!(0, node_fs_1.existsSync)((0, node_path_1.join)(sourceRoot, "package.json"))) {
                    throw new Error("The bundled Equicord source folder is missing or incomplete.");
                }
                if (!(0, node_fs_1.existsSync)((0, node_path_1.join)(sourceRoot, "src", "plugins", "accountPanelServerProfile", "leaderboardStatuses.tsx"))) {
                    throw new Error("The modified dihlyrics status plugin is missing from the Equicord source.");
                }
                if (!(0, node_fs_1.existsSync)((0, node_path_1.join)(sourceRoot, "dihlyrics-preset", "equicord-preset.json"))) {
                    throw new Error("The bundled dihlyrics Equicord preset is missing.");
                }
                const npx = process.platform === "win32"
                    ? { command: process.env.ComSpec || "cmd.exe", args: ["/d", "/s", "/c", "npx.cmd"] }
                    : { command: "npx", args: [] };
                this.setStage("dependencies", "Installing Equicord build dependencies...");
                yield this.runCommand(npx.command, [
                    ...npx.args,
                    "--yes",
                    "pnpm@10.33.0",
                    "install",
                    "--no-frozen-lockfile"
                ], sourceRoot);
                this.setStage("building", "Building Equicord from source in development mode...");
                yield this.runCommand(npx.command, [
                    ...npx.args,
                    "--yes",
                    "pnpm@10.33.0",
                    "build",
                    "--dev"
                ], sourceRoot);
                this.setStage("closing", "Closing Discord before injection...");
                yield this.closeDiscord(sourceRoot);
                this.setStage("injecting", "Injecting the development build into Discord Stable...");
                yield this.runCommand(process.execPath, [
                    (0, node_path_1.join)(sourceRoot, "scripts", "runInstaller.mjs"),
                    "--",
                    "--install",
                    "--branch",
                    "stable"
                ], sourceRoot);
                this.setStage("enabling", "Applying the dihlyrics Equicord preset...");
                this.applyPreset(sourceRoot, hadSettingsBeforeInstall);
                this.status.running = false;
                this.status.stage = "complete";
                this.status.message = "Equicord was built and injected. Restart Discord to load it.";
                this.status.finishedAt = Date.now();
                this.addLog("Installation complete. The AccountPanelServerProfile integration is enabled and the dihlyrics preset is ready.");
            }
            catch (error) {
                this.status.running = false;
                this.status.stage = "error";
                this.status.message = (error === null || error === void 0 ? void 0 : error.message) || "Equicord installation failed.";
                this.status.finishedAt = Date.now();
                this.addLog("ERROR: " + this.status.message);
            }
        });
    }
    static setStage(stage, message) {
        this.status.stage = stage;
        this.status.message = message;
        this.addLog(message);
    }
    static addLog(value) {
        const lines = String(value)
            .replace(/\r/g, "")
            .split("\n")
            .map((line) => line.trimEnd())
            .filter(Boolean);
        this.status.logs.push(...lines);
        if (this.status.logs.length > 120)
            this.status.logs.splice(0, this.status.logs.length - 120);
    }
    static runCommand(command, args, cwd) {
        const buildEnvironment = Object.assign(Object.assign({}, process.env), { CI: "1" });
        const manifestPath = (0, node_path_1.join)(cwd, "dihlyrics-performance", "manifest.json");
        if ((0, node_fs_1.existsSync)(manifestPath)) {
            const manifest = JSON.parse((0, node_fs_1.readFileSync)(manifestPath, "utf8"));
            if (!/^[a-f0-9]{40}$/.test(manifest.baseCommit || ""))
                throw new Error("Invalid bundled Equicord source identity.");
            buildEnvironment.EQUICORD_HASH = manifest.baseCommit;
            buildEnvironment.EQUICORD_REMOTE = "Equicord/Equicord";
        }
        return new Promise((resolve, reject) => {
            var _a, _b;
            const child = (0, node_child_process_1.spawn)(command, args, {
                cwd,
                windowsHide: true,
                env: buildEnvironment,
                stdio: ["ignore", "pipe", "pipe"]
            });
            let output = "";
            const capture = (chunk) => {
                const text = String(chunk);
                output += text;
                this.addLog(text);
            };
            (_a = child.stdout) === null || _a === void 0 ? void 0 : _a.on("data", capture);
            (_b = child.stderr) === null || _b === void 0 ? void 0 : _b.on("data", capture);
            child.on("error", reject);
            child.on("close", (code) => {
                if (code === 0 && !/Something went wrong\. Please check the logs above\./i.test(output)) {
                    resolve();
                    return;
                }
                reject(new Error(`Command failed during ${this.status.stage} (exit ${code !== null && code !== void 0 ? code : "unknown"}). Check the installer log below.`));
            });
        });
    }
    static closeDiscord(cwd) {
        const command = process.platform === "win32"
            ? { file: process.env.ComSpec || "cmd.exe", args: ["/d", "/s", "/c", "taskkill /F /IM Discord.exe /T >nul 2>&1 || exit /b 0"] }
            : process.platform === "darwin"
                ? { file: "sh", args: ["-c", "osascript -e 'tell application \"Discord\" to quit' >/dev/null 2>&1 || true; sleep 2; pkill -x Discord >/dev/null 2>&1 || true"] }
                : { file: "sh", args: ["-c", "pkill -x Discord >/dev/null 2>&1 || true"] };
        return this.runCommand(command.file, command.args, cwd);
    }
    static getSettingsPath() {
        return process.platform === "darwin"
            ? (0, node_path_1.join)((0, node_os_1.homedir)(), "Library", "Application Support", "Equicord", "settings", "settings.json")
            : (0, node_path_1.join)(process.env.APPDATA || (0, node_path_1.join)((0, node_os_1.homedir)(), "AppData", "Roaming"), "Equicord", "settings", "settings.json");
    }
    static applyPreset(sourceRoot, hadSettingsBeforeInstall) {
        const settingsPath = this.getSettingsPath();
        const presetPath = (0, node_path_1.join)(sourceRoot, "dihlyrics-preset", "equicord-preset.json");
        let preset;
        try {
            preset = JSON.parse((0, node_fs_1.readFileSync)(presetPath, "utf8"));
        }
        catch (_a) {
            throw new Error("The bundled dihlyrics Equicord preset could not be read.");
        }
        let settings = preset;
        if (hadSettingsBeforeInstall) {
            try {
                settings = JSON.parse((0, node_fs_1.readFileSync)(settingsPath, "utf8"));
                const backupPath = (0, node_path_1.join)((0, node_path_1.dirname)(settingsPath), `settings.before-dihlyrics-${Date.now()}.json`);
                (0, node_fs_1.copyFileSync)(settingsPath, backupPath);
                this.addLog(`Existing Equicord settings were preserved. Backup: ${backupPath}`);
            }
            catch (_b) {
                throw new Error("Equicord was injected, but its existing settings file could not be read.");
            }
        }
        else {
            this.addLog("Applied the bundled sanitized plugin and appearance preset for this fresh Equicord install.");
        }
        const plugins = settings.plugins && typeof settings.plugins === "object" ? settings.plugins : {};
        plugins.AccountPanelServerProfile = Object.assign(Object.assign({}, (plugins.AccountPanelServerProfile || {})), { enabled: true, expandLeaderboardStatuses: true, richPresenceAsStatus: true });
        settings.plugins = plugins;
        (0, node_fs_1.mkdirSync)((0, node_path_1.dirname)(settingsPath), { recursive: true });
        (0, node_fs_1.writeFileSync)(settingsPath, JSON.stringify(settings, null, 4), "utf8");
        this.installPresetThemes(sourceRoot, settingsPath, hadSettingsBeforeInstall);
    }
    static installPresetThemes(sourceRoot, settingsPath, preserveExisting) {
        const sourceThemes = (0, node_path_1.join)(sourceRoot, "dihlyrics-preset", "themes");
        if (!(0, node_fs_1.existsSync)(sourceThemes))
            return;
        const targetThemes = (0, node_path_1.join)((0, node_path_1.dirname)((0, node_path_1.dirname)(settingsPath)), "themes");
        (0, node_fs_1.mkdirSync)(targetThemes, { recursive: true });
        for (const fileName of (0, node_fs_1.readdirSync)(sourceThemes)) {
            if (!fileName.toLowerCase().endsWith(".css"))
                continue;
            const targetPath = (0, node_path_1.join)(targetThemes, fileName);
            if (preserveExisting && (0, node_fs_1.existsSync)(targetPath))
                continue;
            (0, node_fs_1.copyFileSync)((0, node_path_1.join)(sourceThemes, fileName), targetPath);
        }
    }
}
exports.EquicordInstaller = EquicordInstaller;
EquicordInstaller.status = {
    running: false,
    stage: "idle",
    message: "Ready to build the bundled Equicord source.",
    logs: [],
    startedAt: 0,
    finishedAt: 0
};

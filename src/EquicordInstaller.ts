import { spawn } from "node:child_process"
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import { homedir } from "node:os"
import { dirname, join } from "node:path"

type InstallerStage = "idle" | "dependencies" | "building" | "closing" | "injecting" | "enabling" | "complete" | "error"

interface InstallerStatus {
    running: boolean
    stage: InstallerStage
    message: string
    logs: string[]
    startedAt: number
    finishedAt: number
}

export class EquicordInstaller {
    private static status: InstallerStatus = {
        running: false,
        stage: "idle",
        message: "Ready to build the bundled Equicord source.",
        logs: [],
        startedAt: 0,
        finishedAt: 0
    }

    public static getStatus(projectRoot: string): InstallerStatus & { sourceBundled: boolean; pluginBundled: boolean; presetBundled: boolean } {
        const sourceRoot = join(projectRoot, "equicord")

        return {
            ...this.status,
            logs: [...this.status.logs],
            sourceBundled: existsSync(join(sourceRoot, "package.json")),
            pluginBundled: existsSync(join(sourceRoot, "src", "plugins", "accountPanelServerProfile", "leaderboardStatuses.tsx")),
            presetBundled: existsSync(join(sourceRoot, "dihlyrics-preset", "equicord-preset.json"))
        }
    }

    public static start(projectRoot: string): boolean {
        if (this.status.running) return false

        this.status = {
            running: true,
            stage: "dependencies",
            message: "Preparing Equicord dependencies...",
            logs: [],
            startedAt: Date.now(),
            finishedAt: 0
        }

        void this.run(projectRoot)
        return true
    }

    private static async run(projectRoot: string): Promise<void> {
        const sourceRoot = join(projectRoot, "equicord")
        const settingsPath = this.getSettingsPath()
        const hadSettingsBeforeInstall = existsSync(settingsPath)

        try {
            if (!existsSync(join(sourceRoot, "package.json"))) {
                throw new Error("The bundled Equicord source folder is missing or incomplete.")
            }
            if (!existsSync(join(sourceRoot, "src", "plugins", "accountPanelServerProfile", "leaderboardStatuses.tsx"))) {
                throw new Error("The modified dihlyrics status plugin is missing from the Equicord source.")
            }
            if (!existsSync(join(sourceRoot, "dihlyrics-preset", "equicord-preset.json"))) {
                throw new Error("The bundled dihlyrics Equicord preset is missing.")
            }

            const npx = process.platform === "win32"
                ? { command: process.env.ComSpec || "cmd.exe", args: ["/d", "/s", "/c", "npx.cmd"] }
                : { command: "npx", args: [] }

            this.setStage("dependencies", "Installing Equicord build dependencies...")
            await this.runCommand(npx.command, [
                ...npx.args,
                "--yes",
                "pnpm@10.33.0",
                "install",
                "--no-frozen-lockfile"
            ], sourceRoot)

            this.setStage("building", "Building Equicord from source in development mode...")
            await this.runCommand(npx.command, [
                ...npx.args,
                "--yes",
                "pnpm@10.33.0",
                "build",
                "--dev"
            ], sourceRoot)

            this.setStage("closing", "Closing Discord before injection...")
            await this.closeDiscord(sourceRoot)

            this.setStage("injecting", "Injecting the development build into Discord Stable...")
            await this.runCommand(process.execPath, [
                join(sourceRoot, "scripts", "runInstaller.mjs"),
                "--",
                "--install",
                "--branch",
                "stable"
            ], sourceRoot)

            this.setStage("enabling", "Applying the dihlyrics Equicord preset...")
            this.applyPreset(sourceRoot, hadSettingsBeforeInstall)

            this.status.running = false
            this.status.stage = "complete"
            this.status.message = "Equicord was built and injected. Restart Discord to load it."
            this.status.finishedAt = Date.now()
            this.addLog("Installation complete. The AccountPanelServerProfile integration is enabled and the dihlyrics preset is ready.")
        } catch (error) {
            this.status.running = false
            this.status.stage = "error"
            this.status.message = (error as Error)?.message || "Equicord installation failed."
            this.status.finishedAt = Date.now()
            this.addLog("ERROR: " + this.status.message)
        }
    }

    private static setStage(stage: InstallerStage, message: string): void {
        this.status.stage = stage
        this.status.message = message
        this.addLog(message)
    }

    private static addLog(value: string): void {
        const lines = String(value)
            .replace(/\r/g, "")
            .split("\n")
            .map((line) => line.trimEnd())
            .filter(Boolean)

        this.status.logs.push(...lines)
        if (this.status.logs.length > 120) this.status.logs.splice(0, this.status.logs.length - 120)
    }

    private static runCommand(command: string, args: string[], cwd: string): Promise<void> {
        const buildEnvironment: NodeJS.ProcessEnv = { ...process.env, CI: "1" }
        const manifestPath = join(cwd, "dihlyrics-performance", "manifest.json")
        if (existsSync(manifestPath)) {
            const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as { baseCommit?: string }
            if (!/^[a-f0-9]{40}$/.test(manifest.baseCommit || "")) throw new Error("Invalid bundled Equicord source identity.")
            buildEnvironment.EQUICORD_HASH = manifest.baseCommit
            buildEnvironment.EQUICORD_REMOTE = "Equicord/Equicord"
        }
        return new Promise((resolve, reject) => {
            const child = spawn(command, args, {
                cwd,
                windowsHide: true,
                env: buildEnvironment,
                stdio: ["ignore", "pipe", "pipe"]
            })
            let output = ""

            const capture = (chunk: unknown) => {
                const text = String(chunk)
                output += text
                this.addLog(text)
            }

            child.stdout?.on("data", capture)
            child.stderr?.on("data", capture)
            child.on("error", reject)
            child.on("close", (code) => {
                if (code === 0 && !/Something went wrong\. Please check the logs above\./i.test(output)) {
                    resolve()
                    return
                }

                reject(new Error(`Command failed during ${this.status.stage} (exit ${code ?? "unknown"}). Check the installer log below.`))
            })
        })
    }

    private static closeDiscord(cwd: string): Promise<void> {
        const command = process.platform === "win32"
            ? { file: process.env.ComSpec || "cmd.exe", args: ["/d", "/s", "/c", "taskkill /F /IM Discord.exe /T >nul 2>&1 || exit /b 0"] }
            : process.platform === "darwin"
                ? { file: "sh", args: ["-c", "osascript -e 'tell application \"Discord\" to quit' >/dev/null 2>&1 || true; sleep 2; pkill -x Discord >/dev/null 2>&1 || true"] }
                : { file: "sh", args: ["-c", "pkill -x Discord >/dev/null 2>&1 || true"] }

        return this.runCommand(command.file, command.args, cwd)
    }

    private static getSettingsPath(): string {
        return process.platform === "darwin"
            ? join(homedir(), "Library", "Application Support", "Equicord", "settings", "settings.json")
            : join(process.env.APPDATA || join(homedir(), "AppData", "Roaming"), "Equicord", "settings", "settings.json")
    }

    private static applyPreset(sourceRoot: string, hadSettingsBeforeInstall: boolean): void {
        const settingsPath = this.getSettingsPath()
        const presetPath = join(sourceRoot, "dihlyrics-preset", "equicord-preset.json")
        let preset: Record<string, any>

        try {
            preset = JSON.parse(readFileSync(presetPath, "utf8"))
        } catch {
            throw new Error("The bundled dihlyrics Equicord preset could not be read.")
        }

        let settings: Record<string, any> = preset

        if (hadSettingsBeforeInstall) {
            try {
                settings = JSON.parse(readFileSync(settingsPath, "utf8"))
                const backupPath = join(dirname(settingsPath), `settings.before-dihlyrics-${Date.now()}.json`)
                copyFileSync(settingsPath, backupPath)
                this.addLog(`Existing Equicord settings were preserved. Backup: ${backupPath}`)
            } catch {
                throw new Error("Equicord was injected, but its existing settings file could not be read.")
            }
        } else {
            this.addLog("Applied the bundled sanitized plugin and appearance preset for this fresh Equicord install.")
        }

        const plugins = settings.plugins && typeof settings.plugins === "object" ? settings.plugins : {}
        plugins.AccountPanelServerProfile = {
            ...(plugins.AccountPanelServerProfile || {}),
            enabled: true,
            expandLeaderboardStatuses: true,
            richPresenceAsStatus: true
        }
        settings.plugins = plugins

        mkdirSync(dirname(settingsPath), { recursive: true })
        writeFileSync(settingsPath, JSON.stringify(settings, null, 4), "utf8")
        this.installPresetThemes(sourceRoot, settingsPath, hadSettingsBeforeInstall)
    }

    private static installPresetThemes(sourceRoot: string, settingsPath: string, preserveExisting: boolean): void {
        const sourceThemes = join(sourceRoot, "dihlyrics-preset", "themes")
        if (!existsSync(sourceThemes)) return

        const targetThemes = join(dirname(dirname(settingsPath)), "themes")
        mkdirSync(targetThemes, { recursive: true })

        for (const fileName of readdirSync(sourceThemes)) {
            if (!fileName.toLowerCase().endsWith(".css")) continue

            const targetPath = join(targetThemes, fileName)
            if (preserveExisting && existsSync(targetPath)) continue
            copyFileSync(join(sourceThemes, fileName), targetPath)
        }
    }
}

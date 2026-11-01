import { spawn } from "node:child_process"

function escapeXml(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;")
}

export class WindowsNotification {
    public static show(title: string, message: string): void {
        if (process.platform !== "win32") return

        const toastXml = [
            "<toast>",
            "<visual><binding template=\"ToastGeneric\">",
            `<text>${escapeXml(title)}</text>`,
            `<text>${escapeXml(message)}</text>`,
            "</binding></visual>",
            "</toast>"
        ].join("")
        const script = [
            "[Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType=WindowsRuntime] | Out-Null",
            "[Windows.UI.Notifications.ToastNotification, Windows.UI.Notifications, ContentType=WindowsRuntime] | Out-Null",
            "[Windows.Data.Xml.Dom.XmlDocument, Windows.Data.Xml.Dom.XmlDocument, ContentType=WindowsRuntime] | Out-Null",
            "$xml = New-Object Windows.Data.Xml.Dom.XmlDocument",
            `$xml.LoadXml('${toastXml.replace(/'/g, "''")}')`,
            "$toast = New-Object Windows.UI.Notifications.ToastNotification $xml",
            "[Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier('Microsoft.WindowsPowerShell').Show($toast)"
        ].join("; ")
        const encodedCommand = Buffer.from(script, "utf16le").toString("base64")
        const child = spawn("powershell.exe", [
            "-NoLogo",
            "-NoProfile",
            "-NonInteractive",
            "-WindowStyle",
            "Hidden",
            "-EncodedCommand",
            encodedCommand
        ], {
            detached: true,
            windowsHide: true,
            stdio: "ignore"
        })

        child.once("error", () => {})
        child.unref()
    }
}

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WindowsNotification = void 0;
const node_child_process_1 = require("node:child_process");
function escapeXml(value) {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}
class WindowsNotification {
    static show(title, message) {
        if (process.platform !== "win32")
            return;
        const toastXml = [
            "<toast>",
            "<visual><binding template=\"ToastGeneric\">",
            `<text>${escapeXml(title)}</text>`,
            `<text>${escapeXml(message)}</text>`,
            "</binding></visual>",
            "</toast>"
        ].join("");
        const script = [
            "[Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType=WindowsRuntime] | Out-Null",
            "[Windows.UI.Notifications.ToastNotification, Windows.UI.Notifications, ContentType=WindowsRuntime] | Out-Null",
            "[Windows.Data.Xml.Dom.XmlDocument, Windows.Data.Xml.Dom.XmlDocument, ContentType=WindowsRuntime] | Out-Null",
            "$xml = New-Object Windows.Data.Xml.Dom.XmlDocument",
            `$xml.LoadXml('${toastXml.replace(/'/g, "''")}')`,
            "$toast = New-Object Windows.UI.Notifications.ToastNotification $xml",
            "[Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier('Microsoft.WindowsPowerShell').Show($toast)"
        ].join("; ");
        const encodedCommand = Buffer.from(script, "utf16le").toString("base64");
        const child = (0, node_child_process_1.spawn)("powershell.exe", [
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
        });
        child.once("error", () => { });
        child.unref();
    }
}
exports.WindowsNotification = WindowsNotification;

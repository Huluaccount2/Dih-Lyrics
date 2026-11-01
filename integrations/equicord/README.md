# Dihlyrics Equicord Performance Integration

This is the customized AccountPanelServerProfile userplugin, not a complete Equicord distribution or a standalone Discord client. It retains the existing Dihlyrics status expansion, fonts, profile and composer controls. It does not change enabled plugins, themes, or account settings.

## Performance Changes

- Keep the account-panel layout observer alive across lyric-word updates.
- Keep member status text and emoji nodes mounted while text changes.
- Ignore presence changes that do not affect the displayed activity fields.
- Select rich presence in one pass while preserving activity priority and tie order.

The focused local tests passed: twelve lyric updates created one layout observer instead of thirteen. The development build and live Discord launch were checked. This is not a whole-client FPS benchmark or a guarantee that all third-party plugins are compatible.

## Install or Rebuild

Use an Equicord source checkout with dependencies installed. This package was verified with Equicord 1.14.11.0, source commit `a9dbe234936977090057204eac6cc2cf7cdbe42c`.

On Windows, run `Rebuild-Custom-Equicord.cmd` and enter that checkout's full path. Alternatively, in PowerShell:

```powershell
$env:EQUICORD_SOURCE = 'C:\path\to\Equicord'
node manage.mjs restore
node manage.mjs build
```

The helper restores the checksum-verified `plugin/` snapshot into `src/userplugins/accountPanelServerProfile`. It refuses to overwrite different existing files. Back up and review any existing custom plugin before resolving a conflict; do not delete unrelated customizations. The build expects an existing `dist/desktop` bundle so it can back up the working build before compiling. For a fresh checkout, first follow Equicord's official source-build instructions to generate the initial bundle. The helper does not inject Equicord into Discord; use the official installer workflow if it is not already injected. Restart Discord after a successful build.

## Official Updates

Official source updates leave `src/userplugins` alone. Rebuild after a source update to include the private plugin. A prebuilt installer replaces the compiled binary and will not automatically include private plugins. Breaking upstream APIs may require a compatibility repair. This package does not disable updates or run a background watchdog.

The manifest identifies the tested source commit. After deliberately moving to a different source version, review and test it before using `node manage.mjs snapshot` to refresh the manifest. Do not use the saved commit identifier to misidentify a different source checkout.

`node manage.mjs check` verifies preservation. Generated build backups stay in `.private/`, which must never be published. No user settings, credentials, Discord files, or compiled client bundles are included here.

Official workflow: https://docs.equicord.org/installing/custom-plugin/

The plugin retains its upstream GPL-3.0-or-later notices. See the included license.

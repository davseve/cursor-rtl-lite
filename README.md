# Cursor RTL Lite

RTL toggle for Cursor chat. Adds a toolbar button, status bar control, and `Cmd+Alt+R`.

Cursor updates replace `workbench.html`, so the extension re-applies the patch on startup. Opening Cursor via `scripts/open-cursor-with-rtl.sh` (or `npm run open-cursor`) applies the patch before launch.

## Install

```bash
npm ci
npm run build
npm run package
```

In Cursor: **Extensions: Install from VSIX...** → `cursor-rtl-lite-0.6.0.vsix`, then quit and reopen.

## Daily use

- Status bar: **Chat RTL: ON/OFF**
- Shortcut: `Cmd+Alt+R`
- After a Cursor update: `npm run open-cursor` or quit once when prompted

## Manual patch

```bash
node dist/cli.mjs activate
```
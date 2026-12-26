# Codex setup for ORION — Windows + Android

This repository preparation is designed for a Windows PC as the working host and an Android phone as the remote control device.

## 1. Open ORION on Windows
1. Install/update the official ChatGPT desktop app for Windows: https://chatgpt.com/download/
2. Sign in with the same ChatGPT account that has Codex access.
3. Clone the repository or open the existing local clone:
   `https://github.com/mvunziandy3-bit/Orionmtl`
4. Open the repository root in Codex and trust the project only after reviewing its contents.
5. Select the migration branch `codex/migration-setup-2026-12-26` to review these preparation files. Do not merge it into `main` until reviewed.

## 2. Pair Android with the Windows host
1. Update the ChatGPT Android app and the ChatGPT desktop app to their latest versions.
2. Keep the Windows PC awake, online, and signed in to the same account/workspace.
3. In the Windows desktop app, open Settings > Connections > Control this PC.
4. Select Set up or Add, approve remote access, and complete any requested verification.
5. Scan the QR code with the Android phone.
6. Finish pairing in ChatGPT on Android using the same account/workspace.
7. Open Codex (or Remote if the app still uses that label), select the connected Windows host, and choose the ORION project.

Remote access stops if the PC sleeps, goes offline, or the desktop app is unavailable. Windows Computer Use operates in the foreground; keep the session available and unlocked when a task needs desktop interaction.

Official instructions: https://learn.chatgpt.com/docs/remote-connections

## 3. Reconnect services individually
Use `docs/CONNECTORS.md` as the inventory. ChatGPT's existing connections are not automatically copied to Codex. Reauthorize each required provider inside Codex or its supported MCP setup. Never paste tokens into this repository or commit them.

Codex user configuration is normally stored in `~/.codex/config.toml`. Keep personal MCP entries and credentials there, not in this repository. Project-level `.codex/config.toml` is only loaded for trusted projects and should contain non-secret project overrides only.

## 4. First Codex task
Use this prompt after opening the repository:

> Read AGENTS.md, README.md, docs/PROJECT_CONTEXT.md, docs/CONNECTORS.md, and docs/CODEX_MIGRATION.md. Perform a read-only audit of the repository structure, application entry points, external dependencies, and available test/build commands. Do not modify application code, install packages, change integrations, push, merge, or deploy. Report discrepancies between the documentation and live repository, then propose a small prioritized plan for review.

## 5. Completion checklist
- [ ] Codex opens the correct ORION repository on Windows.
- [ ] The migration branch and new documentation are visible.
- [ ] Android is paired to the Windows host by QR code.
- [ ] The ORION project is selectable from Codex on Android.
- [ ] PC remains awake and online during remote sessions.
- [ ] Each required external service has been separately reconnected and verified.
- [ ] No secrets or credentials were committed.
- [ ] The user has reviewed the migration branch before any merge or deployment.

## What this migration does not do
It does not copy ChatGPT account credentials, OAuth sessions, plugin permissions, GitHub/GitLab secrets, Netlify environment variables, Replit state, Discord server settings, or local application data. Those remain in their original services and must be reconnected or verified separately.

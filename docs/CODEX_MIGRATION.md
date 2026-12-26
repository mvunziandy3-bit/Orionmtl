# Codex setup for ORION — Windows + Android

This setup uses the Windows PC as the working host and the ChatGPT Android app to access supported desktop Codex sessions remotely.

## 1. Open ORION on Windows
1. Install or update the official ChatGPT desktop app for Windows: https://chatgpt.com/download/
2. Sign in with the ChatGPT account that has Codex access.
3. Clone the repository or open the existing local clone: https://github.com/mvunziandy3-bit/Orionmtl
4. Open the repository root in Codex.
5. Review the repository contents and trust the project only if you recognize the source.
6. Select branch `codex/migration-setup-2026-12-26` to review the migration files. Do not merge it into `main` until reviewed.

## 2. Access desktop Codex from Android
1. Update the ChatGPT app on Android and the ChatGPT desktop app on Windows.
2. Sign in to the same ChatGPT account.
3. Start and keep the ORION Codex session open on the Windows desktop app.
4. On Android, open ChatGPT and select the **Remote** tab.
5. Find and open the supported desktop Codex session.
6. If the session is not listed, check that both apps are updated, signed in to the same account, and that the desktop session is supported for remote access.

Codex is not a selectable standalone tab on mobile. The Remote tab provides access to supported desktop Codex chats. Codex Cloud tasks/projects may also be available on mobile depending on plan and workspace access. Remote access requires the Windows PC and desktop app to remain available; sleep, shutdown, network loss, or app closure can interrupt the session.

Official references:
- https://help.openai.com/en/articles/20001276-moving-to-the-new-chatgpt-desktop-app
- https://help.openai.com/en/articles/20001275-agentic-tools-in-chatgpt

## 3. Reconnect services individually
Use `docs/CONNECTORS.md` as the inventory. ChatGPT's existing connections are not automatically copied to Codex. Reauthorize each required provider using its supported Codex or MCP setup. Never paste tokens into this repository or commit them.

Codex user configuration is normally stored in `~/.codex/config.toml`. Keep personal MCP entries and credentials there, not in this repository. Project-level `.codex/config.toml` is loaded only for trusted projects and should contain non-secret project overrides only.

## 4. First Codex task
Use this prompt after opening the repository:

> Read AGENTS.md, README.md, docs/PROJECT_CONTEXT.md, docs/CONNECTORS.md, and docs/CODEX_MIGRATION.md. Perform a read-only audit of the repository structure, application entry points, external dependencies, and available test/build commands. Do not modify application code, install packages, change integrations, push, merge, or deploy. Report discrepancies between the documentation and live repository, then propose a small prioritized plan for review.

## 5. Completion checklist
- [ ] Codex opens the correct ORION repository on Windows.
- [ ] The migration branch and new documentation are visible.
- [ ] Android ChatGPT Remote tab can open a supported desktop Codex session.
- [ ] The Windows PC remains awake and online during remote sessions.
- [ ] Each required external service has been separately reconnected and verified.
- [ ] No secrets or credentials were committed.
- [ ] The user has reviewed the migration branch before any merge or deployment.

## What this migration does not do
It does not copy ChatGPT account credentials, OAuth sessions, plugin permissions, GitHub/GitLab secrets, Netlify environment variables, Replit state, Discord server settings, or local application data. Those remain in their original services and must be reconnected or verified separately.

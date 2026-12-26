# ORION connector inventory and migration boundaries

Last reviewed: 2026-12-26

## Important distinction
A connector connected to ChatGPT does not automatically become connected to Codex. OAuth sessions, API tokens, local credentials, plugin permissions, MCP server configuration, and remote desktop access are separate. Reconnect providers from Codex using their official supported sign-in or MCP setup. Never copy secrets into this repository, chat messages, documentation, or source control.

## ORION-related services mentioned in project history

| Service | Project purpose | Migration status |
|---|---|---|
| GitHub | Source repository and pull requests | Repository access was verified in the current workspace. Sign in to GitHub separately in Codex if needed. |
| GitLab | Mirror/synchronization target | A GitHub Actions workflow references GitLab and the repository secret `GITLAB_TOKEN`. Codex access is not verified. |
| Linear | ORION issue tracking | Existing ORION project/issues were found in the current workspace. Connect or authorize Linear separately in Codex if available. |
| Notion | Shared project memory and decisions | ORION pages and operating guide were read in the current workspace. Codex access is not verified; retain Notion as the shared memory source unless separately configured. |
| Netlify | Hosting and deploy previews | Used/planned for ORION. Codex access and current site linkage are not verified. |
| Replit | Previous development workspace | Used for ORION. Codex access and repository synchronization are not verified. |
| Slack | Team/community coordination | Previously mentioned. Current ORION workspace linkage is not verified. |
| Discord | ORION Community server | Server configuration is external to this repository. Do not change channels or permissions without approval. |
| Figma | Design workflow | Previously mentioned. Current ORION file access is not verified. |
| Supabase | Possible backend/data integration | Previously mentioned. Do not assume ORION currently depends on it; inspect the application first. |
| Vercel | Possible hosting/deployment tooling | Previously mentioned. Current ORION deployment linkage is not verified. |

## Safe reconnection order
1. GitHub: clone/open this repository in Codex and confirm the correct account and branch.
2. Linear and Notion: reconnect only if needed for project tracking and shared context.
3. GitLab: confirm the existing mirror workflow and secret remain valid in GitHub; do not expose or recreate the secret in Codex.
4. Netlify/Replit: verify which service is the active deployment/development source before connecting or changing anything.
5. Discord, Slack, Figma, Supabase, and Vercel: reconnect only if the current ORION task needs them.

## MCP configuration
- Put user-specific MCP server entries and credentials in the user's Codex configuration, normally `~/.codex/config.toml` on Windows under the user's home directory.
- Do not place OAuth tokens, API keys, private URLs, or user-specific credentials in a committed project-level config.
- For each MCP server, use its official provider documentation and verify the transport, command, environment variables, and authentication method.
- Keep least-privilege access and approval prompts enabled for writes.

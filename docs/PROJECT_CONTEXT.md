# ORION project context

Last checked: 2026-12-26
Repository: https://github.com/mvunziandy3-bit/Orionmtl
Default branch at migration preparation: `main`
Migration branch: `codex/migration-setup-2026-12-26`

## Verified repository baseline
- Public GitHub repository: `mvunziandy3-bit/Orionmtl`.
- Default branch: `main`.
- Current application is described by the README as a single-page web application prototype.
- Root files observed: `index.html`, `Orion.html`, `README.md`, `.gitignore`, and `.github/workflows/github-to-gitlab.yml`.
- Styles: `assets/css/orion.css`.
- Scripts: `assets/js/inline-00.js` through `assets/js/inline-22.js`.
- The GitHub Actions workflow syncs `main` and pushed tags to a GitLab repository using the `GITLAB_TOKEN` repository secret.
- The README describes an `ORION_2.3_Enhanced.html` snapshot, but that exact path was not present in the checked root tree. Verify before relying on it.
- No `package.json`, test configuration, or build configuration was visible in the checked root tree. Recheck the live repository before selecting commands; do not assume a Node build pipeline exists.

## Product scope and decisions
ORION is a comics-reading website prototype with a planned/associated admin dashboard and ORION Community Discord.

### Site interface
- Popular Comics and Latest Update should share the same poster arrangement.
- Put title and type directly on each poster.
- Popular Comics: hide chapter count.
- Latest Update: retain chapter count and show a NEW badge for new series.
- Advanced Search: replace "Recently Added" with "Order By".
- Order By choices: Default, A-Z, Z-A, Popular, Added.
- Remove the separate Recently Added section/control; identify new series through the NEW badge in Latest Update.

### Community
- Discord server name: ORION Community.
- Server language: English.
- No mandatory verification.
- Known channels include General, Spoilers, Fanart, Memes, Recommendations, Rules, Announcements, Series request, Bug report, and Suggestions.
- Treat channel structure and permissions as shared/live configuration. Never change them without explicit approval.

## Hosting and source control context
- Netlify has been used/planned for hosting.
- GitHub is the inspected source repository.
- GitLab synchronization is configured in GitHub Actions.
- Replit has been used as a development workspace.
- Treat these as historical project context until current credentials, deployments, and connection states are independently verified.

## Current migration limitations
This file records project context; it does not transfer credentials, connector sessions, remote workspaces, hosting secrets, Discord permissions, or account ownership. Those must be connected and verified separately in the relevant Codex environment.

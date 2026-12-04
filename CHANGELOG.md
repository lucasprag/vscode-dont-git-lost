# Changelog

## [0.4.1] - 2026-12-04

### Changed
- Updated dependencies, including the GitHub API client (Octokit 22) and the build and test tooling. No visible changes.

## [0.4.0] - 2026-12-03

### Changed
- The commit card now appears only when you hover the blame annotation, past the end of the line. Hovering the code itself no longer shows it, so type and docs hovers stay in view. (#13, thanks to @kdmadej)

## [0.3.0] - 2026-12-03

### Security
- Hardened the commit hover card. Commit messages, author names and emails are always shown as plain text, the card can only run its own buttons' commands, and links and avatars must use https.
- `dontgitlost.host.selfHosted` can now only be set in user settings. Values in a workspace's `.vscode/settings.json` are ignored, so a repository can't change where your credentials are sent. If you set it per workspace, move it to your user settings.

### Changed
- GitLab tokens and Bitbucket app passwords are now kept in VS Code's secure storage (your OS keychain) instead of plain-text settings.
  - A token in your user `settings.json` is moved there automatically the first time 0.3.0 starts, and removed from `settings.json`.
  - Tokens set in a workspace's settings are no longer read. Set them again with the new commands below.
  - Secure storage doesn't sync between machines through Settings Sync. On each additional machine, set the token once.
- `dontgitlost.host.gitlabToken` and `dontgitlost.host.bitbucketToken` are deprecated.

### Added
- `Don't Git Lost: Set GitLab Token` and `Don't Git Lost: Set Bitbucket App Password` commands. Submit an empty value to remove a stored token. The hover card's token links open these prompts.
- `Don't Git Lost: Sign in to GitHub` now confirms which account you're signed in with, including when you were already signed in.

## [0.2.0] - 2026-08-28

### Changed
- **Don't Git Lost is now 100% free.** No license keys, no paid tiers, no feature gating, nothing to buy — now or later.
- Removed the license popup and the `Enter License Key`, `Buy License` and `Remove License Key` commands.
- Removed the shared `lucasprag.licenseKeys` setting.

### Added
- `Don't Git Lost: Leave a Review` command.
- A prompt asking for a marketplace review after 14 days of use. It is a non-modal notification, appears at most three times, and stops permanently once you rate or dismiss it.

## [0.1.6] - 2026-06-01

### Fixed
- Typed characters no longer briefly appear at the end of the blame annotation
- Blame annotation no longer flickers while typing (clears immediately on edit, re-appears 500ms after typing stops)

### Added
- Uncommitted lines now show `You, just now` (or `You, 2 minutes ago`, etc.) instead of no annotation

## [0.1.5] - 2026-05-28

### Fixed
- Use live Polar credentials in production and sandbox credentials in development (automatic switching based on extension mode)

## [0.1.4] - 2026-05-28

### Changed
- Test release to verify the publish workflow works end-to-end with the public vscode-license repo.

## [0.1.3] - 2026-05-28

### Fixed
- Publish workflow clones vscode-license without a token since the repo is public, removing the authentication failure.

## [0.1.2] - 2026-05-28

### Fixed
- Publish workflow now uses `git clone` instead of `actions/checkout` for the vscode-license dependency to avoid the path-outside-workspace restriction.

## [0.1.1] - 2026-05-28

### Fixed
- Publish workflow now builds the `@lucasprag/vscode-license` dependency after checkout so esbuild can resolve it.

## [0.1.0] - 2026-05-08

### Added
- File time-travel: ◀ ▶ ⌂ buttons in the editor toolbar to step through commit history of the active file.
- Inline current-line blame annotation, configurable via `dontgitlost.blame.format`.
- Hover card with author avatar, commit URL, and PR link for GitHub, GitLab, and Bitbucket repos.
- Self-hosted host support via `dontgitlost.host.selfHosted` setting.

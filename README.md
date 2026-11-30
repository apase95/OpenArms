<p align="center">
  <img src="assets/OpenArms_Logo_Colored.svg" alt="" width="192">
</p>
<p align="center">
  <img src="docs/assets/openarms-logo.svg" alt="OpenArms" width="560">
</p>

[![Docs](https://img.shields.io/badge/docs-OpenArms-blue?style=for-the-badge)](docs/README.md)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue?style=for-the-badge)](#license)

**OpenArms adds skill management, shorter tool output, and Git diff previews to [OpenCode](https://opencode.ai/).**

<p align="center">
  <img src="assets/openarms_dialog.png" alt="OpenArms menu with Skills management, Output compaction, Files Changed, and Features" width="420">
</p>

## Features

| What you want to do | Where to go | What you get |
|---|---|---|
| Turn a skill on or off, or request it | `/arms-skills` → **Skills management** | Browse OpenCode's skill catalog and choose **ON**, **OFF**, or **REQUEST** for the current project. |
| Read build or test results without scrolling through the full log | `/arms-skills` → **Output compaction** | OpenArms can shorten supported tool output. If it saves the original successfully, you can look it up later. |
| Check changes against a branch | `/files-changed` or `/arms-skills` → **Files Changed** | Choose **Workspace** to include local edits and untracked files that are not ignored, or **HEAD commit** to compare only committed snapshots. No fetch, checkout, or model call. |
| Turn features on or off for a project | `/arms-skills` → **Features** | Control Skills management, Output compaction, and Compact transcript where supported. The menu stays available even if all features are off. |

## Installation

Use an OpenCode version with compatible TUI and native skill APIs. To install dependencies and run checks, use a Node.js version listed in [`package.json`](package.json). If you use OpenArms 0.1, read the [migration guide](docs/migration.md) before switching.

**1. Clone the branch and print the plugin paths**

```bash
git clone --branch refactor/openarms-v0.2 https://github.com/apase95/OpenArms.git
cd OpenArms
npm ci
node scripts/opencode-link.mjs
```

Keep the checkout in a stable location. `opencode-link.mjs` **only prints JSON**. It does not change your config files or install plugins.

**2. Add each plugin to the right OpenCode config file**

| Config file | Entry to add to `plugin` |
|---|---|
| `opencode.json` | `file:///…/OpenArms/plugins/skill-router-server.ts` |
| `tui.json` | `file:///…/OpenArms/plugins/skill-router-tui.tsx` |

Use the full URLs printed by the script. Add each entry to the matching file and keep your existing plugins. Do not paste the full output into one file or use it to overwrite a config file. For skill management, the server and TUI must share the same local filesystem.

**3. Restart OpenCode**

Restart the client and server that load the plugins. OpenCode reads the plugins from your checkout. Switching branches or editing source files can change what loads on the next restart. See [how to unlink the plugins or roll back](docs/migration.md#checkout-link).

## Quick start

1. **Review a Git diff:** Open a Git worktree, run `/files-changed`, choose **HEAD commit**, and pick a target branch. Use **Workspace** to include local edits and untracked files.
2. **Browse skills:** Install a skill using the [native skill guide](docs/skills.md#library). Open `/arms-skills` → **Skills management**. **REQUEST** adds a request to your draft. Review it and send it yourself. **ON** does not grant new permissions or remove a denial set in OpenCode.
3. **Find the original output:** When output is shortened, use the [guide to markers and logs](docs/output.md). Logs may contain sensitive data. Do not share or commit raw output files.

OpenCode still controls the model, agent loop, skill loading, and native permissions. OpenArms does not send prompts or manage conversations.

## Learn more

- [Features](docs/features.md) — project settings, Git diffs, keyboard shortcuts, and the optional host patch.
- [Skills](docs/skills.md) · [Output](docs/output.md) — permissions, drafts, tool output, and logs.
- [Architecture](docs/architecture.md) · [Verification](docs/verification.md) — what the host and plugin each do, and how to check them.
- [Migration](docs/migration.md) — how to upgrade, unlink, or roll back.

## License

OpenArms uses the [MIT License](LICENSE). It does not ship with a skill library. Skills you install separately keep their own licenses.

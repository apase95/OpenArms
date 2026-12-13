# OpenArms

<p align="center">
  <img src="assets/OpenArms_Sigil_Colored.svg" alt="OpenArms sigil" width="128"><br>
  <img src="assets/OpenArms_Logo_Font_Colored.svg" alt="OpenArms wordmark" width="500">
</p>

---

[Tiếng Việt](README.vi.md) · [Documentation](docs/README.md) · [Releases](https://github.com/apase95/OpenArms/releases)

## Introduction

**OpenArms** is a terminal coding harness built on [Pi v1.8.0](https://github.com/earendil-works/pi/releases/tag/v1.8.0). Explore a codebase, plan a change, and explicitly allow the agent to edit files and run commands when you're ready. Settings and sessions are stored locally, but model requests may still go to the provider you choose.

## Key features

Plan / Build is available in the interactive CLI; the other seven features are [designs that are not yet implemented](docs/en/features/README.md).

| Feature | Description |
| --- | --- |
| [`/plan`, `/build`](docs/en/terminal.md) | Interactive sessions start in Plan: the agent can read code but cannot edit files or run shell commands. Use `/build` to allow execution and `/plan` to return to read-only mode. |
| [`@skill:name`](docs/en/features/multi-skill.md) | Select multiple skills in one prompt, such as `@skill:diagnosing-bugs` to find the cause and `@skill:tdd` to verify the fix. Keep the existing `/skill:name` syntax. |
| [`@single`](docs/en/features/single-handoffs.md) | Coordinate one task: a Scout reads code and gathers evidence, an Implementer makes the change, and a Reviewer prepares checks against the acceptance criteria before seeing the diff. |
| [`@parallel`](docs/en/features/parallel-handoff.md) | Explore several questions or hypotheses in parallel with read-only Scouts. The coordinator consolidates the findings into a handoff without starting a fix. |
| [`@multitask`](docs/en/features/multitask.md) | Run independent coding tasks in parallel. Each task writes in its own Git worktree; the coordinator reviews the diffs, integrates the changes, and verifies the combined result. |
| [`compaction`](docs/en/features/context-compaction.md) | Extend Pi's context compaction to preserve pinned constraints verbatim and track unfinished work so the agent can pick up where it left off after compaction or resume. |
| [`scope-ci`](docs/en/features/scoped-ci.md) | Check changed and affected packages. Use the same test selection locally and in CI, and keep full checks before releases. |
| [`codebase-subagent-splitting`](docs/en/workspace-scopes.md) | Assign each sub-agent a question and an initial scope based on packages or dependencies. Expand the search only when evidence leads elsewhere, rather than scanning the whole repo by default. |

### Design Pattern

See the [architecture diagrams and notes](docs/en/feature-architecture.md).

<p align="center">
  <img width="640" src="docs/assets/feature-architecture/plan-build.svg" alt="Plan permits only read tools; Build restores the configured tool set">
</p>

<p align="center">
  <img width="640" src="docs/assets/feature-architecture/multi-skill.svg" alt="Selecting multiple skills in one prompt">
</p>

<p align="center">
  <img width="640" src="docs/assets/feature-architecture/single-handoffs.svg" alt="Handoffs between the Scout, Orchestrator, Implementer, and Reviewer">
</p>

<p align="center">
  <img width="640" src="docs/assets/feature-architecture/parallel-investigation.svg" alt="Read-only Scouts send evidence back to a coordinator for a Markdown handoff">
</p>

<p align="center">
  <img width="640" src="docs/assets/feature-architecture/multitask.svg" alt="A multitask branch with a coordinator, Scout, Implementer, and Reviewer">
</p>

<p align="center">
  <img width="640" src="docs/assets/feature-architecture/compaction.svg" alt="Compacted context contains a summary, recent turns, and pinned constraints">
</p>

<p align="center">
  <img width="640" src="docs/assets/feature-architecture/scope-ci.svg" alt="Selecting checks for changed and affected packages">
</p>

<p align="center">
  <img width="640" src="docs/assets/feature-architecture/codebase-subagent-splitting.svg" alt="A Scout starts in one code area and expands the investigation when the evidence warrants it">
</p>

## Architecture

OpenArms uses TypeScript and Node.js in a monorepo managed with npm workspaces. It builds on Pi's agent runtime, session management, and terminal components.

| Package | Responsibility |
| --- | --- |
| [`coding-agent`](packages/coding-agent) | CLI, session lifecycle, project settings, and Plan/Build rules enforced at tool dispatch. |
| [`tui`](packages/tui) | Terminal rendering, input, and UI components. |
| [`agent`](packages/agent) and [`ai`](packages/ai) | Agent loop, model providers, and streaming. |
| [`mcp`](packages/mcp) and [`codemode`](packages/codemode) | MCP integrations and programmatic tool composition. |

## How to use

### Build from source on Linux

```sh
git clone https://github.com/apase95/OpenArms.git
cd OpenArms
npm ci --ignore-scripts
npm run hydrate:model-data
npm run build:offline
./packages/coding-agent/dist/bundle/cli.js --help
```

From the OpenArms source directory, create a symlink in a directory on your `PATH`:

```sh
mkdir -p "$HOME/.local/bin"
ln -s "$PWD/packages/coding-agent/dist/bundle/cli.js" "$HOME/.local/bin/openarms"
```

Make sure `~/.local/bin` is on your `PATH`. Use the symlink to run `openarms` alongside `pi` because both projects still share Pi's npm package name.

### Start a session

```sh
cd /path/to/your/project
openarms
```

1. If you haven't configured a provider, use `/login` to connect a supported one, then use `/model` to choose a model.
2. Start in **Plan**. For example: “Read this repository and propose the smallest change that fixes the failing test.”
3. Review the plan and type `/build` when you want to allow edits and commands. Use `/plan` to switch back.

## Contact

- [GitHub Issues](https://github.com/apase95/OpenArms/issues) — bug reports and feature requests.
- **Ho Dang Thai Duy** — [GitHub](https://github.com/apase95) · [Email](mailto:hodtduy.work@gmail.com) · [LinkedIn](https://www.linkedin.com/in/duy-ho-dang-thai-a33159383/).

## License

OpenArms is released under the [MIT License](LICENSE) and retains Pi's upstream MIT copyright notices.

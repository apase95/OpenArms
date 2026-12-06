# OpenArms

<img src="assets/OpenArms_Logo_Colored.svg" alt="OpenArms logo" width="128">

OpenArms is a local-first terminal coding harness in development, with [Pi v1.8.0](https://github.com/earendil-works/pi/releases/tag/v1.8.0) as its planned foundation.

[English docs](docs/README.md) · [Tài liệu tiếng Việt](docs/README.vi.md)

## Project status

The integration worktree contains a runnable Linux build of the Pi-based CLI. The former OpenCode integration and its setup instructions are available in the [rollback snapshot](https://github.com/apase95/OpenArms/tree/snapshot-2026-12-06-07a415e).

```sh
npm ci --ignore-scripts
npm run hydrate:model-data
npm run build:offline
./packages/coding-agent/dist/bundle/cli.js --help
```

To use `openarms` alongside `pi`, put a symlink named `openarms` to the bundled CLI in your personal `PATH`. Use a symlink rather than installing both packages in the same npm prefix while they share the upstream package name.

## First milestone

- Install `openarms` from source on Linux and run it alongside `pi`, with an OpenArms TUI and separate state in `~/.openarms/`.
- Keep Pi's session format and resume behavior, MCP, CodeMode, and scriptable CLI modes.

The [roadmap](docs/roadmap.md) tracks Plan and Build modes and proposed work on project memory, context compaction, and skill invocation. See [architecture](docs/architecture.md) for the planned state and execution boundaries.

## Contributing

- [Agent guide](AGENTS.md) and [project rules](RULES.md) — work on the transition.
- [Shared skills index](SKILL.md) — find an optional development workflow.

OpenArms is licensed under [MIT](LICENSE).

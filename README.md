# OpenArms

<img src="assets/OpenArms_Logo_Colored.svg" alt="OpenArms logo" width="128">

OpenArms is a local-first terminal coding harness in development, with [Pi v1.8.0](https://github.com/earendil-works/pi/releases/tag/v1.8.0) as its planned foundation.

[English docs](docs/README.md) · [Tài liệu tiếng Việt](docs/README.vi.md)

## Project status

The repository currently contains the project design and roadmap. The Pi source import is pending, so there is no `openarms` CLI to install yet. The former OpenCode integration and its setup instructions are available in the [rollback snapshot](https://github.com/apase95/OpenArms/tree/snapshot-2026-12-06-07a415e).

## First milestone

- Install `openarms` from source on Linux and run it alongside `pi`, with an OpenArms TUI and separate state in `~/.openarms/`.
- Keep Pi's session format and resume behavior, MCP, CodeMode, and scriptable CLI modes.

The [roadmap](docs/roadmap.md) tracks Plan and Build modes and proposed work on project memory, context compaction, and skill invocation. See [architecture](docs/architecture.md) for the planned state and execution boundaries.

## Contributing

- [Agent guide](AGENTS.md) and [project rules](RULES.md) — work on the transition.
- [Shared skills index](SKILL.md) — find an optional development workflow.

OpenArms is licensed under [MIT](LICENSE).

# OpenArms

![OpenArms logo](assets/OpenArms_Logo_Colored.svg)

OpenArms is moving from an OpenCode plugin to a standalone, local-first coding harness based on [Pi v1.8.0](https://github.com/earendil-works/pi/releases/tag/v1.8.0).

## Project status

This checkout still contains the legacy OpenCode integration. The Pi-based `openarms` command is not available here yet. For the previous implementation and its setup instructions, see the [rollback snapshot](https://github.com/apase95/OpenArms/tree/snapshot-2026-12-06-07a415e).

## First milestone

- Run `openarms` alongside `pi`, with a branded terminal UI and separate state in `~/.openarms/`.
- Keep Pi's session format and resume behavior, MCP, CodeMode, and scriptable CLI modes.
- Build from source first. The product surface is the local CLI/TUI.

Later work will add Plan and Build modes, project memory, and changes to context compaction and skill invocation.

## Contributing

- [Docs index](docs/README.md) — locate current and legacy documentation.
- [Agent guide](AGENTS.md) and [project rules](RULES.md) — work on the transition.
- [Shared skills index](SKILL.md) — find an optional development workflow.

OpenArms is licensed under [MIT](LICENSE).

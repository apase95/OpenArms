# OpenArms agent guide

Read [RULES.md](RULES.md) before changing the Pi integration, state paths, product scope, or tool permissions. Use [SKILL.md](SKILL.md) to find optional development workflows.

- For milestone planning, start with [the roadmap](docs/en/roadmap.md). For integration and state ownership, read [the architecture](docs/en/architecture.md).
- Keep system-facing instructions in English. Update both language versions of public pages under `docs/` together and check their links.
- After importing Pi, follow applicable upstream package instructions and run the tests that cover the changed behavior. Verify CLI/TUI and mode changes in a Linux terminal; verify state-path changes alongside stock Pi. Report what ran and what remains unverified.

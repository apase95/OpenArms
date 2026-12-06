# OpenArms project rules

## Foundation and scope

- Pin Pi to `v1.8.0` (`867444aa64f64a5dd69efe74a620530fa5fd37ea`) for the first import. Preserve upstream history and MIT notices; keep OpenArms changes reviewable as small diffs.
- Prefer existing Pi behavior and extension points. When changing core behavior, record why the upstream surface was insufficient and how to verify the change after an upstream update.
- Target a personal, local CLI/TUI. First validate a source install; retain print, JSON, and RPC for scripts and benchmarks. Keep MCP and CodeMode. IDE, web, cloud, and multi-client products are outside v0.
- Keep Pi's session format and resume behavior. `openarms` owns config, auth, sessions, and extensions under `~/.openarms/`; use `<repo>/.openarms/` for project settings. Do not read or write Pi's private state by default. The legacy OpenCode integration is maintained separately as OpenExtension.
- Require an explicit action for session import. Do not automatically discover, import, or sync private Pi state.

## CLI and modes

- Use OpenArms branding and the project logo. Keep the prompt, completion status, and model/token footer legible in the terminal.
- Omit `/share` and `/bug`; defer `/changelog` until OpenArms has its own release notes. Keep `/llama` only if llama.cpp router management is needed.
- Ship `/plan`, `/build`, and the footer's `[PLAN]`/`[BUILD]` label together. Enforce Plan Mode at execution: allow only selected read tools on the real workspace. Any test or build that needs to write must run in an isolated disposable copy without write access to the original. Switch to Build only on explicit user action.
- Start new and resumed sessions in Plan Mode. Preserve upstream `Tab` and `Shift+Tab`; any additional shortcut must be checked against terminal and user bindings before becoming a default.

## Evidence

- Use Linux for first acceptance. Treat macOS and Windows as unverified until tested.
- Compare with unmodified Pi using the same model, configuration, tasks, and starting repo state. Record both harness versions, correctly completed tasks, elapsed time, token usage, and user interventions. Prioritize correct completions over token savings and report trade-offs.

## Documentation

- Keep system-facing files such as `AGENTS.md`, `RULES.md`, and any future `SYSTEM.md` in English.
- Pair every public `docs/<name>.md` with `docs/<name>.vi.md`. Label plans as decided, proposed, or implemented. Keep personal notes and daily logs out of the repository.

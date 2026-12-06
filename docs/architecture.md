# Architecture and mode design

[Tiếng Việt](architecture.vi.md)

**Decided design, not yet implemented.** Reuse Pi's coding-agent, session engine, MCP, and CodeMode. Start the OpenArms delta with the CLI entry point, resource paths, and TUI. Prefer upstream extension points; keep necessary core changes small and explain why they are needed.

| Boundary | Target behavior |
|---|---|
| User state | OpenArms owns `~/.openarms/`; it does not automatically discover or synchronize private Pi state. |
| Project state | Use `<repo>/.openarms/` for OpenArms project settings. |
| Sessions | Preserve Pi's session format and resume behavior. Import requires an explicit action. Keep cross-session project memory separate from the transcript and the context sent to the model. |
| Plan and Build | New and resumed sessions enter Plan. `/plan` and `/build` switch modes. `[PLAN]` or `[BUILD]` in the footer reflects execution policy. Plan blocks writes to the real workspace. Any write-producing test or build requires an isolated disposable copy. |

## Mode shortcut

[Pi v1.8.0's keybinding reference](https://github.com/earendil-works/pi/blob/v1.8.0/packages/coding-agent/docs/keybindings.md) assigns `Tab` to input/completion and `Shift+Tab` to cycling thinking levels. Preserve both. **Proposed:** use an optional `Alt+M` toggle; it has no listed stock default binding. Use `/plan` and `/build` first. Check any toggle with the Linux terminal, multiplexer, and active `/hotkeys` before making it a default.

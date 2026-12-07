# Architecture and mode design

[Tiếng Việt](../vi/architecture.vi.md)

OpenArms reuses Pi's coding-agent, session engine, MCP, and CodeMode. It changes the CLI entry point, resource paths, and TUI. The session enforces the interactive mode at tool dispatch so hiding a tool declaration is not the only protection.

| Boundary | Target behavior |
|---|---|
| User state | OpenArms owns `~/.openarms/`; it does not automatically discover or synchronize private Pi state. |
| Project state | Use `<repo>/.openarms/` for OpenArms project settings. |
| Sessions | Preserve Pi's session format and resume behavior. Import requires an explicit action. Keep cross-session project memory separate from the transcript and the context sent to the model. |
| Plan and Build | New and resumed interactive sessions enter Plan. `/plan` and `/build` switch modes. The built-in footer shows `[PLAN]` or `[BUILD]`. Plan permits only active built-in read tools and blocks the interactive shell. An isolated runner for write-producing tests in Plan is not available yet. |

## Mode shortcut

`Alt+M` toggles the mode when the editor has focus. Use `/plan` or `/build` if your terminal intercepts the shortcut. `Tab` and `Shift+Tab` keep their [upstream meanings](https://github.com/earendil-works/pi/blob/v1.8.0/packages/coding-agent/docs/keybindings.md).

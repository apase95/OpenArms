# OpenArms terminal guide

[Tiếng Việt](terminal.vi.md)

## Build and configure

Follow the [source build instructions](../README.md). The `openarms` command can coexist with `pi`; OpenArms uses `~/.openarms/agent/` for user settings and sessions. Use `/settings` to select the built-in `dark` theme, or set `"theme": "dark"` in `~/.openarms/agent/settings.json` to keep the OpenArms palette instead of following terminal colors. The startup banner uses the face-only mascot and `OpenArms v0.1.0`. In the dark theme, ordinary text is soft white and Markdown bold text and interface accents use blue `#5095E8`.

## Work in Plan or Build

New and resumed interactive sessions start in **Plan**. Switch with `/plan`, `/build`, or `Alt+M` when the prompt editor has focus. The footer shows the current mode; Plan limits agent tools to built-in read operations and blocks interactive shell commands. Switch to Build to edit files or use the checklist tool. See [architecture](architecture.md) for the execution boundaries.

## Read the transcript

| Area | What you see |
|---|---|
| Footer | Context tokens used/window size, e.g. `15k/1M (auto)`, along with available usage, model, and mode information. `?` marks an unknown context count. |
| Prompt | An inset dark-gray card with a blue left edge in the dark theme. |
| Progress | `Working…` with elapsed time, plus a short tool label with its own timer. Thinking blocks and terminal images are hidden by default. |
| Todos | When the agent uses the checklist tool in Build, a single card appears in the transcript for that run. `[ ]` is pending, `[•]` is active and blue, and `[✓]` is complete. Later updates change the existing card. The latest saved state is visible on resume. |
| Tool output | Successful `edit` and `write` calls show the path instead of a diff. Most other tool output is suppressed in the transcript, errors remain visible, and CodeMode retains its own renderer. |
| Completion | `▣ Finished · model · elapsed time · local time`, or `Stopped` after cancellation. The row is saved in the session. |

The compact display changes presentation; it does not remove tool results from the agent's context. OpenArms does not include a `/files-changed` command. In Herdr, the TUI attempts to report `working` and `idle` to the local pane socket. The Linux PTY checks do not verify delivery to a live Herdr pane.

## Verify locally

After building, run the CLI and Linux PTY checks from the repository root. The PTY script requires Python with `pexpect`.

```sh
node --test packages/coding-agent/test/openarms-cli.e2e.mjs
python packages/coding-agent/test/openarms-tui.e2e.py
```

The PTY fixture checks that a resumed session with multiple checklist updates displays one card and the saved completion row.

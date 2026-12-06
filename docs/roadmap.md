# Roadmap

[Tiếng Việt](roadmap.vi.md)

| Milestone | Status | Acceptance |
|---|---|---|
| Prepare the repository | Implemented | Legacy code remains in the rollback snapshot; current documentation has English and Vietnamese pages. |
| Import Pi v1.8.0 | Built locally | The integration worktree preserves MIT notices and builds the pinned source. |
| Standalone OpenArms CLI/TUI | Built locally | Linux checks cover startup branding, independent state, session resume over RPC, and MCP configuration. |
| Plan and Build | Built locally | Linux PTY checks cover mode switching, the footer, new sessions, and shell blocking. A model fixture verifies read access and write denial in Plan. An isolated test runner is still pending. |
| Memory, compaction, and skills | Proposed | Scope each change separately and compare it with stock Pi on the same task set. |

See [architecture](architecture.md) for what to preserve during the import. Publish installation steps only after they have been exercised.

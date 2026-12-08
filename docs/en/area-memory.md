# Area memory and contracts

[Tiếng Việt](../vi/area-memory.vi.md) · [Workspace scopes](workspace-scopes.md)

**Design, not implemented.** Area memory gives a fresh Scout a short map of where to look. The area contract records responsibilities and what roles should hand off. Both are soft boundaries: follow evidence beyond the area when needed and explain why.

Each area has two separate files: a code map with a fixed format and a simple report contract template owned by the repository maintainer. OpenArms refreshes only the map. Before dispatch, the Orchestrator can add task-specific questions or requested evidence to the contract handed to the Scout. The Scout reads the map and contract, investigates, and returns a separate report following that template. Exact filenames remain open.

| Section | Contents |
|---|---|
| Identity and freshness | Area ID, paths covered, source revision, and whether the summary includes uncommitted changes. |
| Maintained contract | Area responsibilities, cross-area interfaces, expected behavior, verification entry points, and handoff expectations. |
| Code map | Entry points, important files and symbols, and when to read each one. |
| Main flows and dependencies | Key input → handler → result flows, adjacent areas, and reasons to inspect them. |
| Test map and unknowns | Existing tests by behavior, relevant commands, and gaps in the summary. |

Read the area memory first when available, then check the relevant source and tests before making a behavioral claim. If the map is missing or stale, continue from source and record that the map was not verified. If behavior contradicts the contract, report the discrepancy.

## Agreed refresh policy

1. At task completion, mark affected maps stale based on relevant file changes, including uncommitted changes. The hook does not call a model or regenerate maps. If no relevant files changed, leave the maps alone.
2. Check freshness again when assigning a Scout, since edits can happen outside OpenArms. A stale or missing map does not block investigation.
3. Run `@update_memory` as a separate task to rebuild selected stale or missing maps. Refresh only the code map and preserve the report contract template.

Automatic regeneration after every task is outside the first release of this feature. Its cost and benefit have not been measured.

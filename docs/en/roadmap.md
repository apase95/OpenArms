# Roadmap

[Tiếng Việt](../vi/roadmap.vi.md)

| Milestone | Status | Acceptance |
|---|---|---|
| Prepare the repository | Implemented | Legacy code remains in the rollback snapshot; current documentation has English and Vietnamese pages. |
| Import Pi v1.8.0 | Built locally | The integration worktree preserves MIT notices and builds the pinned source. |
| Standalone OpenArms CLI/TUI | Built locally | Linux checks cover startup branding, independent state, session resume over RPC, and MCP configuration. |
| Plan and Build | Built locally | Linux PTY checks cover mode switching, the footer, new sessions, and shell blocking. A model fixture verifies read access and write denial in Plan. An isolated test runner is still pending. |

## Proposed implementation order

Start with changes that can be tested in the current single-agent flow. Keep coordination and delegation for the final stages. This is a sequencing proposal; research and acceptance criteria remain open where noted.

| Order | Work item | Start here |
|---|---|---|
| 1 | Multiple skills per prompt | Add explicit `@skill:name` selection while preserving `/skill:name`. |
| 2 | Workflow hooks | Start with one observation hook that records what checks actually ran. |
| 3 | Guardrails | Research separately and settle the execution boundaries required before introducing delegated writes. |
| 4 | Context window and compaction | Measure stock Pi first; test one change at a time against long sessions and resume. |
| 5 | Session context and memory | Decide what new and forked sessions inherit after the context work yields evidence. |
| 6 | Skill catalog and workspace scopes | Improve frontmatter and map skills to packages; keep the full catalog available to the main agent. |
| 7 | Workspace-scoped tests and CI/CD | Share local and CI check commands, then trace affected dependents. Keep full OpenArms verification for releases and deployments. |
| 8 | Read-only Scout and `@single` | Start with one package and a code-derived summary, then add separate Implementer and Reviewer handoffs. |
| 9 | `@parallel` investigation | Add read-only branch coordination and a per-repository Markdown handoff. |
| 10 | `@multitask` execution | Add independent writing tasks, task-owned worktrees, and verification of integrated changes. |

Introduce `@direct` alongside mechanism selection as the one-agent path. Add per-task model and effort presets as each mechanism becomes usable.

## Research backlog

These are areas to investigate. Their scope, design, and acceptance criteria are open.

| Area | Question to explore |
|---|---|
| Multiple skills per prompt | How should one prompt select several skills while preserving existing slash commands? |
| Hooks | Which recurring workflow steps benefit from lifecycle hooks? |
| `/diff` terminal viewer | Start with a read-only view of `HEAD` versus the current Git workspace, with a file list and patch preview. Branch and last-turn comparisons are follow-up candidates. |
| Guardrails | Which safeguards fit a personal CLI harness? |
| Context window and compaction | How should OpenArms manage the context available to the model? |
| Session context and memory | What context, if any, should a new or forked session receive? |
| Skills | How should OpenArms select and load skills? |
| Workspace-scoped skills | Can a sub-agent start with only the skills relevant to its area while the main agent retains access to the full catalog? |
| Workspace-scoped tests and CI/CD | Can area-specific checks shorten feedback time while still covering affected dependents and shared changes? |
| Sub-agents | Can a concise, code-derived summary of a workspace area help a fresh exploration agent start with useful context? |
| Independent test reviewer | Can a separate agent test task changes with fewer shared blind spots? |

### Shared research direction: workspace areas

See [Workspace scopes](workspace-scopes.md) for agreed directions, proposals, and open questions across sub-agents, skills, and CI/CD.

Use a workspace area as a candidate unit for exploration, skill discovery, and verification. Under the **code is memory** hypothesis, source code is authoritative; a short, refreshable summary points a fresh sub-agent to entry points and source evidence. Each delegation still supplies a specific question. A first experiment could compare one read-only scout with and without the summary.

See the [feature index](features/README.md) for the ten implementation items. The [area memory design](area-memory.md) records the agreed refresh policy; the freshness detection mechanism, skill inheritance, and cross-area test selection remain open.

See [architecture](architecture.md) for what to preserve during the import. Publish installation steps only after they have been exercised.

See the [v0.1.1 release](https://github.com/apase95/OpenArms/releases/tag/v0.1.1) for the published source and the [development guide](development.md) for local verification.

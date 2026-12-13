# Architecture of eight OpenArms features

[Tiếng Việt](../vi/feature-architecture.vi.md) · [Feature index](features/README.md)

**Plan / Build** is implemented for interactive sessions. The other seven diagrams describe designs that are not yet implemented. Both documentation editions share the English-labeled SVGs.

| # | Feature | What to look for |
| --- | --- | --- |
| 01 | [Plan / Build](#01-plan--build) | The control boundary is at tool dispatch. |
| 02 | [Multiple skills in one prompt](#02-multiple-skills-in-one-prompt) | The task and the skill references are handled separately. |
| 03 | [@single](#03-single) | Implementer and Reviewer share criteria but receive separate briefs. |
| 04 | [@parallel](#04-parallel) | Investigation branches converge in a report, not a merge. |
| 05 | [@multitask](#05-multitask) | Writes happen in separate worktrees, then changes are integrated and checked together. |
| 06 | [Compaction](#06-compaction) | Exact pins are stored separately from the summary. |
| 07 | [Scope CI](#07-scope-ci) | Test selection follows dependencies, not just changed directories. |
| 08 | [Codebase scoping for sub-agents](#08-codebase-scoping-for-sub-agents) | An assigned area is a starting point, not a permission boundary. |

## 01. Plan / Build

![An interactive session starts in Plan, the user switches modes, and dispatch checks the mode](../assets/feature-architecture/plan-build.svg)

[Current behavior and limits](architecture.md)

## 02. Multiple skills in one prompt

![Prompt and catalog meet at the step that resolves skill references](../assets/feature-architecture/multi-skill.svg)

[`@skill:name` design](features/multi-skill.md)

## 03. @single

![Scout evidence goes to the Orchestrator; Implementer and Reviewer work against the same criteria](../assets/feature-architecture/single-handoffs.svg)

[Handoffs and independent verification design](features/single-handoffs.md)

## 04. @parallel

![Two read-only branches send their evidence into a Markdown handoff](../assets/feature-architecture/parallel-investigation.svg)

[Parallel investigation design](features/parallel-handoff.md)

## 05. @multitask

![Two worktrees return their diffs and checks to the coordinator for integration](../assets/feature-architecture/multitask.svg)

[Worktree execution design](features/multitask.md)

## 06. Compaction

![The summary, recent turns, and active pins make up rebuilt model context](../assets/feature-architecture/compaction.svg)

[Pinned constraints and compaction design](features/context-compaction.md)

## 07. Scope CI

![Changed and affected packages both feed verification command selection](../assets/feature-architecture/scope-ci.svg)

[Workspace-scoped CI design](features/scoped-ci.md)

## 08. Codebase scoping for sub-agents

![A Scout starts with a question and scope, then crosses to another package when the evidence warrants it](../assets/feature-architecture/codebase-subagent-splitting.svg)

[Workspace scopes](workspace-scopes.md) · [Area memory](area-memory.md)

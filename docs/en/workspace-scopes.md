# Workspace scopes: sub-agents, skills, and CI/CD

[Tiếng Việt](../vi/workspace-scopes.vi.md) · [Roadmap](roadmap.md)

This research note records the agreed direction and the design questions still open. The three areas can be evaluated independently: better scouting context, less skill noise, and faster test feedback. Progress on one does not depend on shipping the others.

## Shared boundary: a package-managed area

Use packages to manage areas of responsibility. Choose their boundaries according to folder size, how closely folders work together, and their dependencies. A small group of related folders may form one area; a large folder may need several. There is no fixed folder depth or one-folder-per-agent rule.

These are **soft boundaries** for routing and ownership. A scout starts in its assigned area and may follow evidence into another package when relevant. Give it an initial search scope and a reason to cross it, rather than expecting it to search the whole repository. Actual tool permissions remain governed by the existing mode; an area label does not grant write access in Plan.

Use one package map as the starting point for scouting, skill discovery, and test selection. The effective scope can differ: scouts follow evidence, shared skills can serve multiple areas, and tests follow the impact of a change.

## 1. Multiple skills in one prompt

In the current checkout, [`_expandSkillCommand`](../../packages/coding-agent/src/core/agent-session.ts#L2391) recognizes `/skill:` only at the start of the input. It expands one skill name and treats the remainder as arguments. This limits explicit slash selection; it does not rule out the model discovering other skills during a task.

The agreed first design supports several explicit inline references, such as `@skill:diagnosing-bugs` and `@skill:tdd`, while retaining the existing single-skill slash command. The Orchestrator reads frontmatter and routes each skill to the agent responsible for the work; that agent reads the full skill. Resolve names against the catalog and area rules, deduplicate repeats, and preserve the user's task text. Natural-language inference and handling of missing or conflicting skills remain open.

## 2. Skills: discover broadly, load selectively

- **Main agent:** can discover and call any skill in the catalog. Keep frontmatter short and useful for routing: say when the skill applies and, where helpful, which area it serves. Avoid loading full skill bodies by default.
- **Sub-agent:** starts with the skills relevant to its area and any shared skills needed for the assignment. When the main agent delegates a skill-driven task, give the sub-agent the skill reference so it can read the full instructions and follow them in its own context. The main agent retains the ability to read those instructions when it needs to execute or coordinate the work itself.
- **Soft crossing:** if a scout needs a skill from another package, it can tell the main agent which skill it needs and why. The main agent can include it in a follow-up or redirect the question. A shared skill can be referenced by multiple areas without duplicating its body.

Open decisions: the minimum frontmatter fields, how to map shared skills to areas, and how to handle overlapping or conflicting skills. Compare routing accuracy and context consumption, including the extra cost of delegating work that the main agent could have done directly.

## 3. Tests and CI/CD: follow impact across packages

| Situation | Agreed verification direction |
|---|---|
| Local change in a known area | Run the area's declared verification entry point. Local agents and CI use the same command and test selection rules for that scope. |
| Change that affects other areas | Trace the change through relevant dependencies and run checks in both the changed and affected areas. An ownership path is a starting point, not the full test scope. |
| Change to shared configuration, lockfiles, or unclear impact | Broaden verification rather than assuming a package-only pass is sufficient. The tracing mechanism and the exact fallback scope remain open. |
| New release or deployment | Run the full OpenArms CI/CD verification pipeline. A pass on affected-area checks does not satisfy the release or deployment gate. |

The full pipeline covers the OpenArms product. If an issue in inherited Pi code affects OpenArms, add regression coverage to the OpenArms suite. Unrelated upstream apps and standalone Pi checks are outside the release scope.

For example, a change to an interface in `packages/tui` may require both TUI checks and `packages/coding-agent` checks that exercise the interface. The desired tracing result is an explainable list of selected checks: which area changed, which dependent is affected, and why a broader check was selected. Choose how to derive that list and define the full pipeline before turning this direction into CI configuration.

## 4. Agents and sub-agents

### Agreed workflow

Every scout must consult its assigned area's memory and check the relevant local evidence before crossing into another package. This also applies when multiple scouts are investigating separate leads.

1. **Known area:** the main agent gives one read-only scout a concrete question and the likely package. The handoff should name what to verify.
2. **Unknown area:** when there are several plausible sources, the main agent may send multiple scouts to check distinct leads. Each returns its own report: likely cause, file and symbol references, supporting or contradictory evidence, and unresolved questions.
3. **Synthesize and assign follow-up:** the main agent owns the consolidated report and decides who investigates each unresolved issue. It removes duplicate work, distinguishes confirmed findings from hypotheses, and verifies conflicting findings against the code or delegates a targeted check. Cross-package findings should identify why the scout followed that connection.

### Research proposal: code is memory

A fresh scout gets a small summary tied to the code it is exploring, plus the specific question from the main agent. Source code remains authoritative. The summary should be reproducible from source rather than accumulating claims from unrelated chats or previous agent reports.

- **Candidate contents, not yet agreed:** responsibility, entry points, cross-package interfaces, and paths or symbols to verify. The summary gives bearings; the scout reads the relevant code before making claims.
- **Candidate refresh policy, not yet agreed:** mark a summary stale when relevant code changes, then refresh it when the area is next assigned. Consider dependencies whose interfaces affect the area. A different branch or uncommitted changes can make a summary stale even when the package name stays the same.
- **First experiment:** ask the same read-only scout question with and without a summary. Compare correctness, source references, files read, and elapsed time. Include summary refresh cost when judging the benefit.

Open decisions: summary location and format, what changes invalidate it, what to do when refresh is unavailable, and when to stop or expand parallel scouting.

### Single-thread workflow: four roles

Single-thread means one task coordination flow with four roles, rather than four nested levels. The **Orchestrator** assigns questions to **Scouts**, checks their evidence, and consolidates the findings. It then briefs the **Implementer** on the assigned change and separately briefs the **Reviewer** on expected behavior and acceptance criteria.

Both roles receive the same version of the behavior brief and acceptance criteria. The Implementer also receives technical findings from the Scouts. The Reviewer can inspect the baseline revision, documentation, existing tests, and public interfaces, but does not see the Implementer's plan or diff before delivering the first tests. The Orchestrator owns the handoffs and verifies the combined result.

### Parallel coordination and worktree ownership

The separate parallel investigation proposal still uses three levels: **root coordinator → branch coordinators → scouts**. The four-role workflow above currently applies only to single-thread tasks.

- The root coordinator assigns each branch an objective and owns cross-branch synthesis and the next decision. It delegates the assignment without prescribing scout selection, questions, or tactics.
- Each branch coordinator chooses its scouts, frames their questions, and consolidates their evidence within its assignment. Scouts investigate and report without delegating further.
- Use one concurrency budget for the entire tree, counting active branch coordinators and scouts. A coordinator waiting for a child releases its execution slot and queues to resume when results are ready. The numeric limit remains open.
- A worktree belongs to the task. One agent at a time is responsible for writes; other scouts can read it. A handoff transfers write responsibility without changing the task's checkout. Use separate worktrees for competing fixes. The root coordinator owns integration and verifies affected behavior on the integrated result.

### Branch reports and interrupted work

The provisional branch report has three parts: the conclusion, evidence linked to files or symbols, and questions that remain unverified. This gives the root coordinator enough to compare branches and assign follow-up work without reading every scout's conversation. The report format can be revised after the first trial.

If a branch fails or times out, keep the completed reports and mark the interrupted assignment. The root coordinator decides whether to retry or reassign the specific question. If the remaining evidence is sufficient, it can proceed and state what was left unverified.

### Selecting the execution mode

Select a workflow explicitly in the leading directives of a prompt. Without a mechanism directive, keep the existing behavior. Selection applies to the current task, including its delegated work, and does not persist as a session default.

| Directive | Workflow |
|---|---|
| `@direct(model)` | One agent handles the task without delegation. |
| `@single(scout, orchestrator, implementer, reviewer)` | One orchestration flow with the four roles as applicable. |
| `@parallel(mainOrchestrator, orchestrator, scout)` | Investigate an issue across read-only branches and deliver a handoff. |
| `@multitask(mainOrchestrator, orchestrator, scout, implementer, reviewer)` | Execute independent tasks in parallel. Writing tasks own their worktrees. |

Both parallel workflows configure root and branch coordinators separately; all branches share the same per-role settings. Bare directives use configured defaults. Each slot accepts `model:effort`, `model` alone to keep the preset effort, or `_` to keep both defaults. For example, `@parallel(Sol:high, Sol, _) Compare two causes`. Report unsupported model/effort combinations before starting. A configured role is used only when the task needs it.

When parentheses are present, supply every slot, including trailing `_` placeholders. Accept short model names only when they resolve uniquely; otherwise request `provider/model`.

Precedence is `@parallel` > `@multitask` > `@single` > `@direct`. If the winning mechanism appears more than once, use its first occurrence. If it cannot run, report why without silently falling back. Mechanism directives select coordination, `@skill:name` selects guidance, and Plan/Build governs tool permissions.

Select the winning directive before validating model and effort; ignore overrides on losing directives. `@parallel` does not start a fix; implementation requires a separate user prompt.

The root coordinator writes a Markdown handoff to `<repo-root>/.openarms/handoff/parallel/`, so each repository keeps its own reports and scouts remain read-only. Name each file `minute-hour-day-month-year.md`, for example `05-14-08-12-2026.md`. If a name is already taken, append `-02`, `-03`, and so on before `.md` without overwriting existing reports. Include the investigation question, revision investigated, conclusion, supporting evidence, and unverified findings.

### Model and effort selection

Support choosing the model and reasoning effort before a task. A saved preset can set a separate model and effort for the root coordinator, branch coordinator, and scout; the user can override either setting per role before starting. GPT-6.2 Sol for coordination and GPT-6.1 Terra for scouting are candidates, not fixed defaults. Preset values remain open.

### Proposal: independent test authoring

For each single-thread task that changes the product, assign the independent **Reviewer** described above. Independence comes from separate context and handoffs: neither the Reviewer nor the Implementer sees the other's approach before independent authoring is complete. A different model or provider is optional and selected by the user.

For bug fixes, reproduce the failure on the baseline first when practical. For other changes, test authoring and implementation can proceed independently from the shared brief. Choose the lowest test layer that demonstrates the behavior; reserve E2E for high-impact flows or failures that require multiple components running together.

The Orchestrator–Reviewer contract must be concrete enough to test without seeing the implementation. For each behavior, state the relevant preconditions and inputs, how to exercise it through the applicable interface, and the expected observable result. For a bug fix, include the observed failure and reproduction steps when known. If the brief is insufficient, the Reviewer asks the Orchestrator to clarify it before writing assertions. Internal names belong in the brief only when they are part of the contract being checked, such as a public export or a configuration key.

Before adding tests, the Reviewer or a Scout identifies relevant existing cases and reports their file paths, case names, and covered behavior to the Orchestrator. Reuse existing tests when they already cover the acceptance criteria, including for internal-only changes. Add a focused case for any uncovered behavior that needs verification.

If a separate Reviewer cannot run, the Orchestrator can author the tests from the behavior brief before seeing the implementation details. Record that fallback as Orchestrator-authored testing, without independent review. When a test fails, the Orchestrator compares it with the acceptance criteria and assigns follow-up: the Implementer fixes incorrect behavior, the Reviewer fixes an incorrect assertion, or both receive a clarified brief.

# 04. Context window and compaction

[Tiếng Việt](../../vi/features/context-compaction.vi.md) · [Index](README.md)

**Agreed scope, not implemented.** The first milestone preserves constraints and helps the agent resume unfinished work after repeated compaction.

## Implementation sequence

1. **Measure the baseline.** Run stock Pi and current OpenArms on two or three long tasks with the same model, settings, and starting repository state. Use `/compact` to reproduce the cut points. Keep Pi's automatic threshold and recent-history retention settings.
2. **Record explicitly marked constraints.** The `@pin` hook saves the exact text of each pin in the session's Markdown file. The rest of the prompt remains the task request and is not copied into the pin file.
3. **Carry exact text through compaction.** Reuse Pi's cumulative summary for goals, decisions, progress, and next steps. Rebuild marked constraints from persisted data, separately from model-generated summaries, and include them once in model context. Preserve original history and the cut rules that keep tool-call/result pairs together. See [current compaction behavior](../../../packages/coding-agent/docs/compaction.md).
4. **Verify automatic compaction and resume.** Exercise `/compact` first, then check that the automatic path uses the same context construction at the existing threshold. Include at least one task that compacts twice before closing and reopening the session.

## Managing pins in the session file

```text
Stored session before: [older turns] [recent turns]
Stored session after:  [older turns] [recent turns] [summary appended]
                                        ▲
                                  firstKeptEntryId

@pin ──────────────→ .openarms/sessions/<id>.md
                              │  /reload_pin or compaction
                              ├── [x] → active pins
                              └── [ ] → retained in file only

Model context: [system] [summary] [active pins] [recent turns]

/compact_new_session → [handoff summary + copy of active pins]
                              ├── ready → new session, wait for prompt
                              └── error → stay in source session
```

Example of the agreed syntax:

```text
@pin Do not change the JSONL session format.
@pin Do not edit my Pi configuration.

Investigate the resume bug within those constraints.
```

Recognize `@pin <text>` only at the start of a line in a user message, outside code blocks and quotes. If text is missing, show an error and keep the draft for correction. OpenArms acknowledges the number of new pins.

The file `<repo-root>/.openarms/sessions/<session-id>.md` contains a Markdown checklist:

```markdown
- [x] Do not change the JSONL session format.
- [ ] Do not edit my Pi configuration.
```

- `[x]` is active; `[ ]` is inactive but keeps the original wording for reference. Toggle the checkbox to enable or disable a pin. To change its wording, disable the old line and submit a new `@pin`.
- OpenArms reads the checklist through a hook on `/reload_pin` and before manual or automatic compaction. It does not watch the file continuously. `/reload_pin` reads local data without calling the model. Changes apply to the next request after a successful read; an in-flight request retains the context it was sent with.
- Branches that share a session ID share the same pin set. A fork that creates a new session ID receives its own copy of the active pins. View and manage pins directly in the file.

The active pin set determines which pinned constraints still apply. Do not copy pins into free-form summaries. Count pins against the context budget; if the request cannot fit, report it without silently shortening or dropping pins.

## Moving compacted context to a new session

`/compact_new_session` creates a handoff summary and a new session containing only that summary and the active pins. The handoff may reference the source session ID. A hook creates a separate `.openarms/sessions/<new-session-id>.md` file. The original transcript remains available in the source session.

Switch only after creating both the handoff and the new pin file. If either fails, stay in the current session and report the failed step. On success, open the new session and wait for the next prompt.

## Acceptance checks

- In a pin → compact → toggle `[x]` to `[ ]` → `/reload_pin` → resume sequence, the disabled pin no longer applies even if history or an older summary mentions it. Also check that compaction reloads the file without `/reload_pin`.

- After repeated compaction and resume, active pins appear verbatim without duplicates. Original history and tool-call/result pairs remain intact. Editing the new session's pin file does not affect the source session; failure to create the new file prevents the switch.
- The agent honors the constraints, resumes the correct unfinished step, and distinguishes **tests not run** from **tests passed**. Evaluate constraint presence and actual behavior separately.
- Compare correct task completions and constraint adherence first. Then record elapsed time, user reminders, tokens, cache reads/writes, and costs for both summary calls and normal turns when the provider reports them.

Pruning older tool results, changing thresholds, and automatic context inheritance outside `/compact_new_session` are separate follow-up experiments.

# 01. Multiple skills in one prompt

[Tiếng Việt](../../vi/features/multi-skill.vi.md) · [Index](README.md)

**Agreed design, not implemented.** Accept multiple `@skill:name` references in one prompt, preserve the task text, and retain `/skill:name` compatibility. Example: `Investigate resume with @skill:diagnosing-bugs and verify with @skill:tdd`.

Resolve names through the catalog, deduplicate references, and load full instructions only when needed. Validate the first version in the single-agent flow; role-based routing comes later. Missing names, conflicting skills, and natural-language inference remain open.

**Proposed checks:** two valid references select two skills, duplicates do not load twice, and the existing slash command still works.

```text
Prompt
  ├── task text ────────────────────────────────┐
  └── @skill:a + @skill:b → catalog → dedupe ────┤
                                               ▼
                                  Task + selected guidance

/skill:a → existing single-skill path
```

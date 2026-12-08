# 06. Skill catalog and workspace scopes

```text
Full catalog ── frontmatter ──→ Root coordinator
                                      │ select by task and area
                                      ▼
                               Assigned agent
                                      │
                                      └── reads selected skill in full
```

[Tiếng Việt](../../vi/features/scoped-skills.vi.md) · [Index](README.md)

**Design, not implemented.** The root coordinator discovers the full catalog through concise frontmatter. The assigned agent reads full instructions for relevant skills. Package areas are starting points; shared skills can serve several areas and agents can request another skill when needed. See [workspace scope rules](../workspace-scopes.md).

**First slice:** trial frontmatter and mapping in one package. Compare selection accuracy and context consumption. Minimum metadata and overlap handling remain open.

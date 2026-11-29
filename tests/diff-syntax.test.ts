import assert from "node:assert/strict"
import test from "node:test"
import { colorDiffRows, githubDiffPalette, syntaxColor } from "../src/diff-syntax.ts"
import { diffRows } from "../src/files-changed.ts"

test("diff syntax tokenizes Java on each side without consuming diff markers", () => {
  const rows = diffRows('@@ -1 +1 @@\n-public void oldName() { return; }\n+public String newName() { return "value"; }')
  const colored = colorDiffRows("Example.java", rows)
  for (const row of rows.slice(1)) assert.equal(colored.get(row)?.map(token => token.text).join(""), row.text.slice(1))
  assert.ok(colored.get(rows[2])?.some(token => token.text === "newName" && token.scope === "title"))
  assert.ok(colored.get(rows[2])?.some(token => token.text === '"value"' && token.scope === "string"))
  assert.equal(colored.has(rows[0]), false)
})

test("diff syntax colors XML tags and leaves unsupported files as plain text", () => {
  const rows = diffRows('@@ -0,0 +1 @@\n+<string name="inbox">Inbox</string>')
  const colored = colorDiffRows("strings.xml", rows)
  assert.ok(colored.get(rows[1])?.some(token => token.text === "string" && token.scope === "name"))
  assert.ok(colored.get(rows[1])?.some(token => token.text === "name" && token.scope === "attr"))
  assert.equal(colorDiffRows("README.unknown", rows).size, 0)
  assert.equal(syntaxColor("name", githubDiffPalette.dark), githubDiffPalette.dark.tag)
})

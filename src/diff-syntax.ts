import { common, createLowlight } from "lowlight"
import path from "node:path"
import { printable, type PreviewRow } from "./files-changed.ts"

const highlighter = createLowlight(common)
const languages: Record<string, string> = {
  java: "java", kt: "kotlin", kts: "kotlin", xml: "xml", html: "xml", svg: "xml",
  js: "javascript", jsx: "javascript", mjs: "javascript", cjs: "javascript", ts: "typescript", tsx: "typescript",
  py: "python", rb: "ruby", go: "go", rs: "rust", c: "c", cpp: "cpp", h: "c", cs: "csharp",
  json: "json", yaml: "yaml", yml: "yaml", md: "markdown", css: "css", sh: "bash", sql: "sql", gradle: "groovy",
}
export type SyntaxSpan = { text: string; scope?: string }

type Node = { type: "text"; value: string } | { type: "element"; properties: { className?: unknown }; children: Node[] }

function highlightRows(language: string, lines: string[]): SyntaxSpan[][] {
  const source = lines.join("\n")
  if (source.length > 48_000) return lines.map(text => [{ text }])
  const output: SyntaxSpan[][] = [[]]
  function walk(nodes: Node[], scope?: string) {
    for (const node of nodes) {
      if (node.type === "element") {
        const classes = node.properties.className
        const name = Array.isArray(classes) ? classes.find(value => typeof value === "string" && value.startsWith("hljs-")) : undefined
        walk(node.children, name?.slice(5) ?? scope)
        continue
      }
      const pieces = node.value.split("\n")
      pieces.forEach((text, index) => {
        if (index) output.push([])
        if (text) output.at(-1)!.push({ text, scope })
      })
    }
  }
  try { walk(highlighter.highlight(language, source).children as Node[]) }
  catch { return lines.map(text => [{ text }]) }
  return output
}

/** Tokenize each hunk's old/new code separately, so mixed +/- rows do not break syntax. */
export function colorDiffRows(file: string, rows: PreviewRow[]): Map<PreviewRow, SyntaxSpan[]> {
  const language = languages[path.extname(file).slice(1).toLowerCase()]
  const output = new Map<PreviewRow, SyntaxSpan[]>()
  if (!language || !highlighter.registered(language)) return output
  let hunk: PreviewRow[] = []
  const flush = () => {
    for (const side of ["remove", "add"] as const) {
      const selected = hunk.filter(row => row.kind === side || row.kind === "context")
      const tokens = highlightRows(language, selected.map(row => printable(row.text.slice(1))))
      selected.forEach((row, index) => { if (tokens[index]) output.set(row, tokens[index]) })
    }
    hunk = []
  }
  for (const row of rows) {
    if (row.kind === "hunk" || row.kind === "note") flush()
    else hunk.push(row)
  }
  flush()
  return output
}

export const githubDiffPalette = {
  dark: { surface: "#0d1117", text: "#e6edf3", border: "#30363d", header: "#161b22", muted: "#8b949e", hunk: "#121d2f",
    add: "#3fb950", remove: "#f85149", modified: "#d29922", addBg: "#12261e", removeBg: "#331b21",
    keyword: "#ff7b72", string: "#a5d6ff", number: "#79c0ff", entity: "#d2a8ff", tag: "#7ee787", variable: "#ffa657" },
  light: { surface: "#ffffff", text: "#1f2328", border: "#d0d7de", header: "#f6f8fa", muted: "#57606a", hunk: "#ddf4ff",
    add: "#1a7f37", remove: "#cf222e", modified: "#9a6700", addBg: "#e6ffec", removeBg: "#ffebe9",
    keyword: "#cf222e", string: "#0a3069", number: "#0550ae", entity: "#8250df", tag: "#116329", variable: "#953800" },
}

export function syntaxColor(scope: string | undefined, palette: typeof githubDiffPalette.dark) {
  switch (scope) {
    case "keyword": case "selector-tag": return palette.keyword
    case "string": case "regexp": return palette.string
    case "number": case "literal": case "meta": case "built_in": return palette.number
    case "title": case "attribute": case "attr": case "section": return palette.entity
    case "name": case "selector-class": return palette.tag
    case "variable": case "symbol": case "template-variable": return palette.variable
    case "comment": case "quote": return palette.muted
    default: return palette.text
  }
}

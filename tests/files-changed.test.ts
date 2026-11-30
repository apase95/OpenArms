import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import test from "node:test"
import { diffRows, listChanges, loadComparisonPreview, openComparison, previewChange } from "../src/files-changed.ts"

// CLI smoke: real Git, a disposable worktree, no host/provider or network.
test("files-changed compares workspace with selectable Git refs without changing the index", async t => {
  const root = await mkdtemp(path.join(tmpdir(), "openarms-files-"))
  t.after(() => rm(root, { recursive: true, force: true }))
  const git = (...args: string[]) => execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim()
  const put = (file: string, body: string) => writeFile(path.join(root, file), body)
  git("init", "-q", "-b", "main")
  git("config", "user.name", "OpenArms Smoke")
  git("config", "user.email", "smoke@example.invalid")
  git("config", "commit.gpgsign", "false")
  await put(".gitignore", "*.ignored\n")
  await put("src.txt", "base\n")
  await put("gone.txt", "remove me\n")
  const lines = Array.from({ length: 30 }, (_, i) => `unchanged ${i + 1}`)
  await put("long.txt", lines.join("\n") + "\n")
  git("add", ".")
  git("commit", "-qm", "base")
  git("remote", "add", "origin", "https://example.invalid/repository.git")
  git("update-ref", "refs/remotes/origin/main", "HEAD")
  git("branch", "--set-upstream-to=origin/main")
  await put("committed.txt", "not pushed\n")
  git("add", ".")
  git("commit", "-qm", "local commit")
  git("branch", "dev")
  git("update-ref", "refs/remotes/origin/dev", "HEAD")
  git("update-ref", "refs/remotes/origin/remote-only", "HEAD")
  git("symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main")
  await put("src.txt", "staged\n")
  git("add", "src.txt")
  await put("src.txt", "workspace\n")
  git("config", "diff.context", "20")
  const modified = [...lines]
  modified[14] = "++ changed"
  await put("long.txt", modified.join("\n") + "\n")
  await rm(path.join(root, "gone.txt"))
  await put("odd [file].txt", "untracked\n")
  await put("secret.ignored", "not shown\n")
  await mkdir(path.join(root, "nested"))
  const index = await readFile(path.join(root, ".git/index"))
  const comparison = await openComparison(path.join(root, "nested"))
  assert.equal(comparison.upstream, "origin/main")
  const remote = comparison.branches.find(branch => branch.name === "origin/main")!
  const dev = comparison.branches.find(branch => branch.name === "dev")!
  assert.notEqual(dev.oid, remote.oid)
  assert.deepEqual(dev.aliases, ["origin/dev"])
  assert.ok(!comparison.branches.some(branch => ["origin/dev", "origin/HEAD"].includes(branch.name)))
  assert.equal(comparison.branches.find(branch => branch.name === "main")?.oid, dev.oid)
  assert.equal(comparison.branches.find(branch => branch.name === "origin/remote-only")?.oid, dev.oid)
  assert.equal(comparison.headOid, git("rev-parse", "HEAD"))
  const head = { mode: "head", oid: comparison.headOid! } as const
  assert.deepEqual(await loadComparisonPreview(comparison.root, dev, undefined, head), { total: 0, sections: [] })
  const committed = await loadComparisonPreview(comparison.root, remote, undefined, head)
  assert.equal(committed.total, 1)
  assert.equal(committed.sections[0].file.file, "committed.txt")
  assert.ok(committed.sections[0].rows.some(row => row.kind === "add" && row.text === "+not pushed"))
  const files = await listChanges(comparison.root, remote)
  assert.deepEqual(files.map(file => [file.status, file.file]), [
    ["A", "committed.txt"], ["D", "gone.txt"], ["M", "long.txt"], ["A", "odd [file].txt"], ["M", "src.txt"],
  ])
  assert.doesNotMatch((await listChanges(comparison.root, dev)).map(file => file.file).join("\n"), /committed\.txt/)
  const diff = (name: string) => previewChange(comparison.root, remote, files.find(file => file.file === name)!)
  assert.match(await diff("src.txt"), /-base\n\+workspace/)
  assert.match(await diff("gone.txt"), /-remove me/)
  assert.match(await diff("odd [file].txt"), /\+untracked/)
  const preview = await loadComparisonPreview(comparison.root, remote)
  assert.equal(preview.total, files.length)
  assert.deepEqual(preview.sections.map(section => section.file.file), files.map(file => file.file))
  const rows = preview.sections.find(section => section.file.file === "long.txt")!.rows
  assert.equal(rows.filter(row => row.kind === "context").length, 6)
  assert.ok(rows.some(row => row.kind === "add" && row.text === "+++ changed"))
  assert.ok(rows.some(row => row.kind === "remove" && row.text === "-unchanged 15"))
  assert.ok(!rows.some(row => /diff --git|unchanged 30/.test(row.text)))
  assert.deepEqual(await loadComparisonPreview(comparison.root, remote, () => false), { sections: [], total: files.length })
  assert.deepEqual(await readFile(path.join(root, ".git/index")), index)
  assert.equal(git("branch", "--show-current"), "main")
  git("branch", "--set-upstream-to=origin/dev")
  const updated = await openComparison(root)
  assert.equal(updated.upstream, "origin/dev")
  assert.deepEqual(updated.branches.find(branch => branch.name === "dev")?.aliases, [updated.upstream])
  // Moving HEAD later must not change an already selected commit comparison.
  git("commit", "-qm", "new tip")
  assert.deepEqual(await loadComparisonPreview(root, dev, undefined, head), { total: 0, sections: [] })
  await assert.rejects(previewChange(comparison.root, remote, { status: "A", file: "../outside", untracked: true }), /Invalid file path/)
  assert.deepEqual(diffRows("diff --git a/image b/image\nBinary files a/image and b/image differ\n"), [
    { kind: "note", text: "Binary file: no line diff." },
  ])
})

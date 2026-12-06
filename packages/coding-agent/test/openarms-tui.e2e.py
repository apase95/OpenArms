"""Drive the bundled CLI in a real Linux PTY with disposable state."""

from pathlib import Path
from tempfile import TemporaryDirectory
import os
import pexpect


cli = Path(__file__).resolve().parents[1] / "dist/bundle/cli.js"
with TemporaryDirectory(prefix="openarms-tui-") as home:
    with pexpect.spawn(
        "node", [str(cli), "--offline", "--no-approve", "--tui-mode", "regular"],
        cwd=home, env={"HOME": home, "PATH": os.environ["PATH"], "TERM": "xterm-256color"},
        encoding="utf-8", dimensions=(24, 80), timeout=8,
    ) as app:
        app.expect_exact("▀")
        app.expect_exact("OpenArms")
        app.expect_exact("commands")
        app.expect_exact("[PLAN]")
        app.send("!touch plan-must-not-write\r")
        app.expect_exact("Shell commands are disabled in Plan mode")
        assert not (Path(home) / "plan-must-not-write").exists()
        app.send("\x1bm")
        app.expect_exact("[BUILD]")
        app.send("!touch build-can-write\r")
        app.expect_exact("build-can-write")
        app.expect_exact("[BUILD]")
        app.send("/plan\r")
        app.expect_exact("[PLAN]")
        app.send("/build\r")
        app.expect_exact("[BUILD]")
        app.send("/new\r")
        app.expect_exact("[PLAN]")
        app.send("/quit\r")
        app.expect(pexpect.EOF)
        app.close()
        assert app.exitstatus == 0, app.exitstatus
        assert not (Path(home) / ".pi").exists()
        assert (Path(home) / "build-can-write").exists()

print("OpenArms Plan/Build, shell policy, and /quit passed in an 80-column Linux PTY")

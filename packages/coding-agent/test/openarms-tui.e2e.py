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
        app.expect_exact("OpenArms")
        app.expect_exact("commands")
        app.send("/quit\r")
        app.expect(pexpect.EOF)
        app.close()
        assert app.exitstatus == 0, app.exitstatus
        assert not (Path(home) / ".pi").exists()

print("OpenArms startup and /quit passed in an 80-column Linux PTY")

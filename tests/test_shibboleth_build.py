"""Verify the day 19 interactive release against a synthetic legacy archive."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]

class ShibbolethReleaseTests(unittest.TestCase):
    def test_release_and_return(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "scripts").mkdir()
            (root / "site").mkdir()
            (root / "content").mkdir()
            (root / "interactive").mkdir()
            shutil.copy2(ROOT / "scripts/build.sh", root / "scripts/build.sh")
            shutil.copytree(ROOT / "interactive/19", root / "interactive/19")
            (root / "content/19.enc").write_bytes(b"deliberately invalid legacy archive")
            (root / "bin").mkdir()
            fake = root / "bin/date"
            fake.write_text('#!/bin/sh\n[ "$TZ" = "Europe/Paris" ] || exit 1\nprintf "%s\\n" "$TEST_DATE"\n')
            fake.chmod(0o755)
            for day in ("20261218", "20261219"):
                with self.subTest(day=day):
                    env = dict(os.environ, PATH=str(root / "bin")+os.pathsep+os.environ.get("PATH", ""), AVENT_KEY="synthetic", AVENT_MONTH="202612", FORCE_ALL="0", TEST_DATE=day)
                    subprocess.run(["bash", "scripts/build.sh"], cwd=root, env=env, check=True, capture_output=True)
                    index = json.loads((root / "_site/days/index.json").read_text())
                    if day == "20261218":
                        self.assertEqual(index["days"], [])
                        self.assertFalse((root / "_site/days/19").exists())
                    else:
                        self.assertEqual([x["num"] for x in index["days"]], [19])
                        self.assertEqual(index["days"][0]["format"], "interactive")
                        self.assertEqual(index["days"][0]["cover"], "cover.png")
                        published = root / "_site/days/19"
                        self.assertTrue((published / "cover.png").is_file())
                        html = (published / "index.html").read_text()
                        self.assertIn('href="../../#case-19"', html)
                        self.assertIn("const portraits=", html)
                        self.assertIn("IYKYK", html)
                        self.assertEqual(html, (ROOT / "interactive/19/index.html").read_text())

if __name__ == "__main__":
    unittest.main()

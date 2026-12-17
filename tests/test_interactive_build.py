"""Exercise the real build with public sources and entirely synthetic archives.

Run from the repository root:
    python3 -m unittest discover -s tests -p 'test_interactive_build.py' -v

No repository archive or deployment key is read. Each build runs in a temporary
directory with a test-only key and a process-local clock reporting a Paris date.
Only Python's standard library and the build's bash/openssl/tar tools are needed.
"""

import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest


REPO_ROOT = Path(__file__).resolve().parents[1]
TEST_KEY = "synthetic-avent-key-for-isolated-tests-only"
LEGACY_MARKER = b"LEGACY_DAY_04_MUST_NEVER_BE_SERVED"


class InteractiveBuildTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.commands = {name: shutil.which(name) for name in ("bash", "openssl", "tar", "python3")}
        missing = [name for name, executable in cls.commands.items() if not executable]
        if missing:
            raise RuntimeError("Missing build tools: " + ", ".join(missing))

        cls.workspace = tempfile.TemporaryDirectory(prefix="avent-build-tests-")
        cls.addClassCleanup(cls.workspace.cleanup)
        cls.base = Path(cls.workspace.name) / "base"
        cls.base.mkdir()

        # Copy only the public site, replacement edition and script under test.
        # In particular, never copy content/, _site/ or credential files.
        shutil.copytree(REPO_ROOT / "site", cls.base / "site")
        for day in (4, 5, 6, 8, 9, 10, 11, 12, 13, 17):
            number = f"{day:02d}"
            shutil.copytree(REPO_ROOT / "interactive" / number, cls.base / "interactive" / number)
        (cls.base / "scripts").mkdir()
        shutil.copy2(REPO_ROOT / "scripts" / "build.sh", cls.base / "scripts" / "build.sh")
        (cls.base / "content").mkdir()

        # Construct an explicit environment instead of inheriting any real key
        # or FORCE_ALL setting from a developer shell or deployment job.
        cls.environment = {
            "PATH": os.environ.get("PATH", os.defpath),
            "LANG": "C",
            "LC_ALL": "C",
            "AVENT_KEY": TEST_KEY,
            "AVENT_MONTH": "202612",
            "FORCE_ALL": "0",
        }

        cls.classic_contents = {}
        payload_root = Path(cls.workspace.name) / "synthetic-payloads"
        for day in (3, 7):
            number = f"{day:02d}"
            payload = payload_root / number
            (payload / "assets").mkdir(parents=True)
            fiche = {
                "num": day,
                "title": f"Fiche classique {day} — test isolé",
                "discipline": "Test",
                "blocks": [
                    {"t": "p", "text": f"SYNTHETIC_CLASSIC_DAY_{number}"},
                    {
                        "t": "fig",
                        "src": "assets/figure-test.svg",
                        "alt": "Figure synthétique",
                        "caption": "Test",
                        "w": 24,
                        "h": 24,
                    },
                ],
            }
            (payload / "fiche.json").write_text(json.dumps(fiche, ensure_ascii=False), encoding="utf-8")
            (payload / "assets" / "figure-test.svg").write_text(
                f'<svg xmlns="http://www.w3.org/2000/svg"><title>Jour {day}</title></svg>',
                encoding="utf-8",
            )
            cls.classic_contents[day] = {
                path.relative_to(payload): path.read_bytes()
                for path in payload.rglob("*") if path.is_file()
            }
            archive = Path(cls.workspace.name) / f"synthetic-{number}.tar"
            cls.run_checked([
                cls.commands["tar"], "-C", str(payload_root), "-cf", str(archive), number,
            ], cwd=cls.base, env=cls.environment)
            cls.run_checked([
                cls.commands["openssl"], "enc", "-aes-256-cbc", "-salt", "-pbkdf2",
                "-iter", "200000", "-pass", "env:AVENT_KEY", "-in", str(archive),
                "-out", str(cls.base / "content" / f"{number}.enc"),
            ], cwd=cls.base, env=cls.environment)

        # Decrypting this deliberately invalid legacy archive must fail. A
        # successful release of day 04 therefore exercises its replacement.
        for day in (4, 5, 6, 8, 9, 10, 11, 12, 13, 17):
            (cls.base / "content" / f"{day:02d}.enc").write_bytes(
                LEGACY_MARKER + f"\nINVALID_ARCHIVE_{day}\n".encode()
            )

        fake_bin = cls.base / "test-bin"
        fake_bin.mkdir()
        fake_date = fake_bin / "date"
        fake_date.write_text(
            '#!/bin/sh\n'
            'if [ "${TZ:-}" != "Europe/Paris" ]; then\n'
            '  printf "%s\\n" "Build date must use Europe/Paris" >&2\n'
            '  exit 2\n'
            'fi\n'
            'if [ "$#" -ne 1 ] || [ "$1" != "+%Y%m%d" ]; then\n'
            '  printf "%s\\n" "Unexpected date invocation" >&2\n'
            '  exit 2\n'
            'fi\n'
            'printf "%s\\n" "$TZ:$TEST_BUILD_DATE" >> "$TEST_DATE_LOG"\n'
            'printf "%s\\n" "$TEST_BUILD_DATE"\n',
            encoding="utf-8",
        )
        fake_date.chmod(0o755)

    @staticmethod
    def run_checked(command, *, cwd, env):
        result = subprocess.run(
            command, cwd=cwd, env=env, text=True, capture_output=True, timeout=30,
        )
        if result.returncode:
            raise AssertionError(
                f"Command failed ({result.returncode}): {command!r}\n"
                f"stdout:\n{result.stdout}\nstderr:\n{result.stderr}"
            )
        return result

    def setUp(self):
        temporary = tempfile.TemporaryDirectory(prefix="avent-build-case-")
        self.addCleanup(temporary.cleanup)
        self.fixture = Path(temporary.name)
        shutil.copytree(self.base, self.fixture, dirs_exist_ok=True)
        self.output = self.fixture / "_site"

        # A previous build must not leave the old edition or preview assets in
        # the generated site, including when rebuilding before the release day.
        stale_day = self.output / "days" / "04"
        stale_day.mkdir(parents=True)
        (stale_day / "fiche.json").write_bytes(LEGACY_MARKER)
        (stale_day / "legacy.txt").write_bytes(LEGACY_MARKER)
        stale_preview = self.output / "maquettes" / "calcaire" / "data"
        stale_preview.mkdir(parents=True)
        (stale_preview / "alabama.js").write_bytes(LEGACY_MARKER)

    def build(self, paris_date, expected_days):
        environment = dict(self.environment)
        environment.update({
            "PATH": str(self.fixture / "test-bin") + os.pathsep + environment["PATH"],
            "TEST_BUILD_DATE": paris_date,
            "TEST_DATE_LOG": str(self.fixture / "date-calls.log"),
        })
        result = self.run_checked(
            [self.commands["bash"], "scripts/build.sh"], cwd=self.fixture, env=environment,
        )
        self.assertEqual(result.stderr, "", "No decryption error may be swallowed by the build")
        self.assertEqual(
            (self.fixture / "date-calls.log").read_text().splitlines(),
            [f"Europe/Paris:{paris_date}"],
        )
        self.assertTrue((self.output / ".nojekyll").is_file())
        index = json.loads((self.output / "days" / "index.json").read_text(encoding="utf-8"))
        self.assertEqual([entry["num"] for entry in index["days"]], expected_days)

        # The old URL may retain its small redirect page, but no preview code,
        # data or image can bypass the calendar's release date.
        preview = self.output / "maquettes" / "calcaire"
        preview_files = {p.relative_to(preview).as_posix() for p in preview.rglob("*") if p.is_file()}
        self.assertLessEqual(preview_files, {"index.html"})
        for path in self.output.rglob("*"):
            if path.is_file():
                with self.subTest(no_legacy_content=str(path.relative_to(self.output))):
                    self.assertNotIn(LEGACY_MARKER, path.read_bytes())

        preview_dir = self.output / "maquettes" / "radio-oeillets"
        visible_files = {p.relative_to(preview_dir).as_posix() for p in preview_dir.rglob("*") if p.is_file()}
        self.assertEqual(visible_files, {"index.html"})
        redirect = (preview_dir / "index.html").read_text(encoding="utf-8")
        self.assertIn("#case-5", redirect)

        persian = self.output / "maquettes" / "persan"
        self.assertTrue((persian / "index.html").is_file())
        self.assertTrue((persian / "styles.css").is_file())
        self.assertTrue((persian / "app.js").is_file())
        self.assertTrue((persian / "assets" / "mantiq-al-tayr-frontispice.jpg").is_file())
        self.assertNotIn("#case-6", (persian / "index.html").read_text(encoding="utf-8"))

        for name in ("index.html", "app.js", "style.css"):
            self.assertEqual((self.output / name).read_bytes(), (self.fixture / "site" / name).read_bytes())
        return {entry["num"]: entry for entry in index["days"]}

    def assert_classic_day(self, day, entry):
        directory = self.output / "days" / f"{day:02d}"
        actual_files = {p.relative_to(directory) for p in directory.rglob("*") if p.is_file()}
        self.assertEqual(actual_files, set(self.classic_contents[day]))
        for relative, expected in self.classic_contents[day].items():
            self.assertEqual((directory / relative).read_bytes(), expected)
        fiche = json.loads(self.classic_contents[day][Path("fiche.json")])
        self.assertEqual(entry["title"], fiche["title"])
        self.assertEqual(entry["discipline"], fiche["discipline"])
        self.assertEqual(entry["cover"], "assets/figure-test.svg")
        self.assertNotEqual(entry.get("format"), "interactive")

    def assert_interactive_day(self, entry):
        source = self.fixture / "interactive" / "04"
        published = self.output / "days" / "04"
        source_files = {p.relative_to(source) for p in source.rglob("*") if p.is_file()}
        published_files = {p.relative_to(published) for p in published.rglob("*") if p.is_file()}
        self.assertEqual(published_files, source_files)
        for relative in source_files:
            with self.subTest(interactive_asset=str(relative)):
                self.assertEqual((published / relative).read_bytes(), (source / relative).read_bytes())

        self.assertTrue((published / "index.html").is_file())
        fiche = json.loads((published / "fiche.json").read_text(encoding="utf-8"))
        self.assertEqual(fiche["num"], 4)
        self.assertEqual(fiche["format"], "interactive")
        self.assertIn("calcaire", fiche["title"].casefold())
        self.assertEqual(entry["format"], "interactive")
        self.assertEqual(entry["title"], fiche["title"])
        self.assertEqual(entry["discipline"], fiche["discipline"])

        data_script = (published / "data" / "alabama.js").read_text(encoding="utf-8")
        prefix = "window.WASSMAS_DATA ="
        self.assertTrue(data_script.startswith(prefix))
        data, _ = json.JSONDecoder().raw_decode(data_script[len(prefix):].lstrip())
        self.assertEqual(len(data["counties"]), 67)
        self.assertEqual(len({county["fips"] for county in data["counties"]}), 67)

    def assert_new_interactive_day(self, day, entry):
        number = f"{day:02d}"
        source = self.fixture / "interactive" / number
        published = self.output / "days" / number
        source_files = {p.relative_to(source) for p in source.rglob("*") if p.is_file()}
        published_files = {p.relative_to(published) for p in published.rglob("*") if p.is_file()}
        self.assertEqual(source_files, published_files)
        for path in source_files:
            self.assertEqual((source / path).read_bytes(), (published / path).read_bytes())
        fiche = json.loads((published / "fiche.json").read_text(encoding="utf-8"))
        self.assertEqual(fiche["num"], day)
        self.assertEqual(fiche["format"], "interactive")
        self.assertEqual(entry["format"], "interactive")
        self.assertEqual(entry["title"], fiche["title"])
        self.assertEqual(entry["discipline"], fiche["discipline"])
        cover = next(b["src"] for b in fiche["blocks"] if b["t"] == "fig")
        self.assertEqual(entry["cover"], cover)
        self.assertTrue((published / cover).is_file())
        page = (published / "index.html").read_text(encoding="utf-8")
        self.assertIn(f'../../#case-{day}', page)
        self.assertFalse("../maquettes/" in page)

    def test_december_03_keeps_interactive_day_locked(self):
        index = self.build("20261203", [3])
        self.assert_classic_day(3, index[3])
        self.assertFalse((self.output / "days" / "04").exists())
        self.assertFalse((self.output / "days" / "05").exists())
        self.assertFalse((self.output / "days" / "06").exists())
        self.assertFalse((self.output / "days" / "08").exists())
        self.assertFalse((self.output / "days" / "09").exists())
        self.assertEqual(list(self.output.rglob("alabama.js")), [])
        self.assertEqual(list(self.output.rglob("blackbelt-nasa.jpg")), [])

    def test_december_04_publishes_interactive_replacement(self):
        index = self.build("20261204", [3, 4])
        self.assert_classic_day(3, index[3])
        self.assert_interactive_day(index[4])
        self.assertFalse((self.output / "days" / "05").exists())
        self.assertFalse((self.output / "days" / "06").exists())

    def test_december_05_replaces_eurovision(self):
        index = self.build("20261205", [3, 4, 5])
        self.assert_classic_day(3, index[3])
        self.assert_interactive_day(index[4])
        self.assert_new_interactive_day(5, index[5])
        self.assertFalse((self.output / "days" / "06").exists())

    def test_december_06_restores_persian_library(self):
        index = self.build("20261206", [3, 4, 5, 6])
        self.assert_classic_day(3, index[3])
        self.assert_interactive_day(index[4])
        self.assert_new_interactive_day(5, index[5])
        self.assert_new_interactive_day(6, index[6])
        self.assertEqual(index[6]["title"], "Le persan sans « il » ni « elle »")
        self.assertEqual(index[6]["discipline"], "Linguistique · persan")
        persian = self.output / "days" / "06"
        self.assertTrue((persian / "assets" / "mantiq-al-tayr-frontispice.jpg").is_file())
        self.assertTrue((persian / "assets" / "Vazirmatn-Regular.woff2").is_file())
        self.assertIn('href="../../#case-6"', (persian / "index.html").read_text(encoding="utf-8"))
        self.assertNotIn("The Good Place", (persian / "index.html").read_text(encoding="utf-8"))
        scanlon = self.output / "maquettes" / "scanlon"
        self.assertTrue((scanlon / "bon-endroit.css").is_file())
        self.assertTrue((scanlon / "assets" / "cover.svg").is_file())
        self.assertIn("i.ytimg.com/vi/5EnPCumxQqA", (scanlon / "index.html").read_text(encoding="utf-8"))
        self.assertNotIn("#case-6", (scanlon / "index.html").read_text(encoding="utf-8"))

    def test_december_07_keeps_day_08_locked(self):
        index = self.build("20261207", [3, 4, 5, 6, 7])
        self.assert_classic_day(3, index[3])
        self.assert_classic_day(7, index[7])
        self.assert_new_interactive_day(6, index[6])
        self.assertFalse((self.output / "days" / "08").exists())
        self.assertFalse((self.output / "days" / "09").exists())
        self.assertNotIn(8, index)
        self.assertNotIn(9, index)

    def test_december_08_opens_toma_investigation(self):
        index = self.build("20261208", [3, 4, 5, 6, 7, 8])
        self.assert_classic_day(7, index[7])
        self.assert_new_interactive_day(8, index[8])
        self.assertEqual(index[8]["title"], "Et si c'était Wass qui faisait éternuer Toma ?")
        self.assertIn("allergologie vétérinaire", index[8]["discipline"])
        day8 = self.output / "days" / "08"
        page = (day8 / "index.html").read_text(encoding="utf-8")
        script = (day8 / "app.js").read_text(encoding="utf-8")
        self.assertEqual(page.count('data-stage="'), 6)
        self.assertEqual(page.count('data-clue="'), 5)
        self.assertIn('href="../../#case-8"', page)
        self.assertIn('data-answer="sensitized"', page)
        self.assertIn('aria-label="Plan interactif du salon"', page)
        self.assertIn("data-token", page)
        self.assertIn("prefers-reduced-motion", (day8 / "style.css").read_text(encoding="utf-8"))
        self.assertIn("investigated.size===5", script)
        self.assertIn("quizAnswer==='sensitized'", script)
        self.assertNotIn("localStorage", script)
        self.assertTrue((day8 / "assets" / "cover.svg").is_file())
        self.assertIn("Et si c'était Wass", (day8 / "assets" / "cover.svg").read_text(encoding="utf-8"))
        self.assertFalse((self.output / "days" / "09").exists())
        self.assertNotIn(9, index)

    def test_december_09_unlocks_monty_hall(self):
        index = self.build("20261209", [3, 4, 5, 6, 7, 8, 9])
        self.assert_new_interactive_day(8, index[8])
        self.assert_new_interactive_day(9, index[9])
        self.assertEqual(index[9]["title"], "The Great Goat Show — Le problème de Monty Hall")
        self.assertEqual(index[9]["discipline"], "Mathématiques · probabilités")
        self.assertEqual(index[9]["format"], "interactive")
        game = self.output / "days" / "09"
        page = (game / "index.html").read_text(encoding="utf-8")
        self.assertIn('href="../../#case-9"', page)
        self.assertIn("JOUR 09 · 9 DÉCEMBRE", page)
        self.assertIn("THE GREAT", page)
        self.assertEqual(page.count('data-act="'), 6)
        self.assertTrue((game / "app.js").is_file())
        self.assertTrue((game / "math.js").is_file())
        self.assertTrue((game / "style.css").is_file())
        self.assertTrue((game / "assets" / "cover.svg").is_file())
        self.assertNotIn("PROTOTYPE · HORS CALENDRIER", page)
        self.assertNotIn("LABORATOIRE WASSMAS", page)
        self.assertNotIn("INVALID_ARCHIVE_9", page)
        self.assertFalse((self.output / "days" / "10").exists())
        self.assertNotIn(10, index)

    def test_december_10_unlocks_golden_dating(self):
        index = self.build("20261210", [3, 4, 5, 6, 7, 8, 9, 10])
        self.assert_new_interactive_day(9, index[9])
        self.assert_new_interactive_day(10, index[10])
        self.assertEqual(index[10]["title"], "Le goût du match — La Distinction de Bourdieu")
        self.assertEqual(index[10]["discipline"], "Sociologie · goûts et distinction")
        self.assertEqual(index[10]["cover"], "assets/cover.webp")
        self.assertEqual(index[10]["format"], "interactive")
        game = self.output / "days" / "10"
        page = (game / "index.html").read_text(encoding="utf-8")
        self.assertIn('href="../../#case-10"', page)
        self.assertIn("JOUR 10 · 10 DÉCEMBRE", page)
        self.assertEqual(page.count('data-screen="'), 7)
        self.assertNotIn("MAQUETTE · HORS CALENDRIER", page)
        self.assertNotIn("INVALID_ARCHIVE_10", page)
        self.assertFalse((self.output / "days" / "11").exists(), "Case 11 accessible avant le 11 décembre")
        self.assertNotIn(11, index)
        for script in ("app.js", "logic.js", "style.css"):
            self.assertTrue((game / script).is_file())
        for name in ("hector", "rox", "malo", "gaspard", "sandro", "billie", "nino", "alban", "cover"):
            asset = game / "assets" / (name + ".webp")
            self.assertTrue(asset.is_file(), asset)
            self.assertEqual(asset.read_bytes()[8:12], b"WEBP")

    def test_december_11_opens_graeber_bureau_and_preserves_previous_days(self):
        index = self.build("20261211", [3, 4, 5, 6, 7, 8, 9, 10, 11])
        self.assert_new_interactive_day(10, index[10])
        self.assert_new_interactive_day(11, index[11])
        self.assertNotIn(12, index)
        self.assertFalse((self.output / "days" / "12").exists())
        self.assertEqual(index[11]["title"], "Tu me dois quoi ? — La dette selon David Graeber")
        self.assertEqual(index[11]["discipline"], "Anthropologie · dette et obligations")
        self.assertEqual(index[11]["cover"], "assets/cover.svg")
        self.assertEqual(index[11]["format"], "interactive")
        game = self.output / "days" / "11"
        page = (game / "index.html").read_text(encoding="utf-8")
        self.assertIn('href="../../#case-11"', page)
        self.assertIn("JOUR 11 · 11 DÉCEMBRE 2026", page)
        self.assertEqual(page.count('data-scene="'), 7)
        self.assertIn('href="inspection.css"', page)
        self.assertNotIn("PROTOTYPE · HORS CALENDRIER", page)
        self.assertNotIn("INVALID_ARCHIVE_11", page)
        self.assertIn("Graeber", page)
        self.assertIn("ANOMALIE DOCUMENTAIRE", page)
        self.assertIn('href="#terrains"', page)
        self.assertIn('id="terrains"', page)
        for case in ("SORQAQ", "GUNWINGGU", "LELE", "TIV"):
            self.assertIn(case, page.upper())
        portrait = "assets/superieure.webp"
        self.assertIn(f'src="{portrait}"', page)
        self.assertEqual((game / portrait).read_bytes()[8:12], b"WEBP")
        self.assertEqual((game / portrait).read_bytes(),
                         (self.output / "maquettes" / "dette-graeber" / portrait).read_bytes())
        cover = (game / "assets" / "cover.svg").read_text(encoding="utf-8")
        self.assertIn("TU ME", cover)
        self.assertIn("DOIS QUOI", cover)
        self.assertIn("<svg ", cover)
        for name in ("app.js", "logic.js", "style.css", "inspection.css", "SOURCES.md"):
            self.assertTrue((game / name).is_file(), name)
        self.assertEqual((game / "logic.js").read_bytes(),
                         (self.fixture / "site" / "maquettes" / "dette-graeber" / "logic.js").read_bytes())
        self.assertEqual((game / "app.js").read_bytes(),
                         (self.fixture / "site" / "maquettes" / "dette-graeber" / "app.js").read_bytes())

    def test_december_12_opens_lavender_scare_in_place_of_legacy_fiche(self):
        index = self.build("20261212", [3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
        self.assert_new_interactive_day(11, index[11])
        self.assert_new_interactive_day(12, index[12])
        self.assertEqual(index[12]["title"], "La pièce manquante — La peur violette")
        game = self.output / "days" / "12"
        page = (game / "index.html").read_text(encoding="utf-8")
        self.assertEqual(page.count('data-scene="'), 7)
        self.assertIn('href="../../#case-12"', page)
        self.assertEqual((game / index[12]["cover"]).read_bytes()[8:12], b"WEBP")
        self.assertFalse((self.output / "days" / "13").exists())

    def test_sous_le_vent_locked_on_december_16(self):
        self.build("20261216", [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13])
        self.assertFalse((self.output / "days" / "17").exists())

    def test_sous_le_vent_opens_on_december_17(self):
        index = self.build("20261217", [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 17])
        self.assert_new_interactive_day(17, index[17])
        self.assertEqual(index[17]["title"], "Sous le vent")

    def test_december_13_opens_theatre_on_its_own_day(self):
        index = self.build("20261213", [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13])
        self.assert_new_interactive_day(12, index[12])
        self.assert_new_interactive_day(13, index[13])
        self.assertEqual(index[13]["title"], "Le public entre en scène — Les madones des gays")
        self.assertEqual(index[13]["cover"], "assets/cover.webp")

    @unittest.skipUnless(shutil.which("node"), "Node.js is not installed")
    def test_day_09_javascript_syntax(self):
        for name in ("app.js", "math.js"):
            result = subprocess.run(
                ["node", "--check", str(REPO_ROOT / "interactive" / "09" / name)],
                text=True, capture_output=True, timeout=15
            )
            self.assertEqual(result.returncode, 0, result.stderr)

    @unittest.skipUnless(shutil.which("node"), "Node.js is not installed")
    def test_day_08_javascript_syntax(self):
        result = subprocess.run(
            ["node", "--check", str(REPO_ROOT / "interactive" / "08" / "app.js")],
            text=True, capture_output=True, timeout=15
        )
        self.assertEqual(result.returncode, 0, result.stderr)


if __name__ == "__main__":
    unittest.main()

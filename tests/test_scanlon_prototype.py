"""Static and optional Node checks for the independent Scanlon prototype."""
from html.parser import HTMLParser
from pathlib import Path
import re
import shutil
import subprocess
import unittest

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site" / "maquettes" / "scanlon"


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.tags = []
        self.links = []
        self.media_slots = []
        self.chapter_numbers = []
        self.navigation = []
        self.load_buttons = []
        self.iframes = []

    def handle_starttag(self, tag, raw_attrs):
        attrs = dict(raw_attrs)
        self.tags.append((tag, attrs))
        if "id" in attrs:
            self.ids.append(attrs["id"])
        for attr in ("src", "href"):
            if attr in attrs:
                self.links.append((tag, attr, attrs[attr]))
        if "data-media-slot" in attrs:
            self.media_slots.append(attrs["data-media-slot"])
        if "data-chapter" in attrs:
            self.chapter_numbers.append(attrs["data-chapter"])
        if "data-step" in attrs:
            self.navigation.append(attrs["data-step"])
        if "data-load-media" in attrs:
            self.load_buttons.append(attrs["data-load-media"])
        if tag == "iframe":
            self.iframes.append(attrs)


class ScanlonPrototypeTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = (SITE / "index.html").read_text(encoding="utf-8")
        cls.css = (SITE / "styles.css").read_text(encoding="utf-8")
        cls.js = (SITE / "app.js").read_text(encoding="utf-8")
        cls.parser = PageParser()
        cls.parser.feed(cls.html)

    def test_six_distinct_chapters_with_navigation(self):
        self.assertEqual(self.parser.chapter_numbers, [str(n) for n in range(6)])
        self.assertEqual(self.parser.navigation, [str(n) for n in range(6)])
        self.assertEqual(len(self.parser.ids), len(set(self.parser.ids)))
        for n in range(1, 7):
            self.assertIn(f"titre-{n}", self.parser.ids)
            self.assertIn(f"sequence-{n}", self.parser.ids)
        for id_ in ("heroStart", "next", "prev", "restart", "ruleFeedback",
                    "decisionFeedback", "journeyCount", "mobileCount", "scoreMeter"):
            self.assertIn(id_, self.parser.ids)

    def test_media_are_consent_click_only(self):
        self.assertEqual(set(self.parser.media_slots), {"welcome", "reaction", "michael", "eleanorwow", "chidi"})
        self.assertEqual(set(self.parser.load_buttons), {"welcome", "reaction", "michael", "eleanorwow", "chidi"})
        self.assertFalse(self.parser.iframes, "No third-party iframe is preloaded")
        self.assertNotIn("<video", self.html.lower())
        self.assertIn("button.addEventListener('click'", self.js)
        self.assertIn("iframe.src = media[id].src", self.js)
        self.assertIn("youtube-nocookie.com/embed/5EnPCumxQqA", self.js)
        self.assertIn("giphy.com/embed/WocDy1iZ3AudkEcg8g", self.js)
        self.assertIn("giphy.com/embed/xUOxf60LnwVrh70jO8", self.js)
        self.assertIn("© NBCUniversal", self.html)
        self.assertIn("CE N'EST PAS UNE SCÈNE DE LA SÉRIE", self.html)

    def test_relative_html_links_resolve(self):
        for tag, attr, destination in self.parser.links:
            if destination.startswith(("http://", "https://", "mailto:", "data:")):
                continue
            if destination.startswith("#"):
                self.assertIn(destination[1:], self.parser.ids, destination)
                continue
            path = destination.split("#", 1)[0].split("?", 1)[0]
            self.assertTrue((SITE / path).exists(), (tag, attr, destination))

    def test_decision_and_principles_are_interactive(self):
        self.assertEqual(
            {a["data-decision"] for tag, a in self.parser.tags if "data-decision" in a},
            {"erase", "keep", "ask"}
        )
        self.assertEqual(
            {a["data-rule"] for tag, a in self.parser.tags if "data-rule" in a},
            {"score", "never", "consent"}
        )
        self.assertEqual(
            {a["data-voice"] for tag, a in self.parser.tags if "data-voice" in a},
            {"camille", "agent", "voisin"}
        )
        self.assertIn("current === 1 && decision === null", self.js)
        self.assertIn("current === 4 && rule === null", self.js)
        self.assertIn("prefers-reduced-motion", self.css)
        self.assertIn("aria-pressed", self.js)
        self.assertIn("noindex, nofollow", self.html)
        self.assertNotIn("localStorage", self.js)

    def test_scanlon_prototype_and_day_six_link(self):
        self.assertTrue((ROOT / "interactive" / "06" / "fiche.json").is_file())
        self.assertIn("Le persan sans", (ROOT / "interactive" / "06" / "fiche.json").read_text(encoding="utf-8"))
        self.assertIn('href="../../#case-6"', (ROOT / "interactive" / "06" / "index.html").read_text(encoding="utf-8"))
        self.assertTrue((ROOT / "site" / "maquettes" / "persan" / "index.html").is_file())
        self.assertTrue((ROOT / "site" / "maquettes" / "index.html").is_file())
        self.assertIn('href="scanlon/"', (ROOT / "site" / "maquettes" / "index.html").read_text(encoding="utf-8"))

    @unittest.skipUnless(shutil.which("node"), "Node.js is not installed")
    def test_javascript_syntax(self):
        result = subprocess.run(
            ["node", "--check", str(SITE / "app.js")],
            text=True, capture_output=True, timeout=15
        )
        self.assertEqual(result.returncode, 0, result.stderr)


if __name__ == "__main__":
    unittest.main()

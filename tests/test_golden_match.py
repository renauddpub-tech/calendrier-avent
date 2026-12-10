"""Static site and deterministic fictional-matching tests for GOLDEN."""
from html.parser import HTMLParser
from pathlib import Path
import shutil
import subprocess
import unittest

ROOT=Path(__file__).resolve().parents[1]
APP=ROOT/"site"/"maquettes"/"golden-match"
BOYS=["hector","rox","malo","gaspard","sandy","billie","nino","alban"]

class HTMLCheck(HTMLParser):
    def __init__(self):
        super().__init__();self.ids=[];self.screens=[];self.links=[]
    def handle_starttag(self,tag,attrs):
        x=dict(attrs)
        if "id" in x:self.ids.append(x["id"])
        if "data-screen" in x:self.screens.append(x["data-screen"])
        for attr in ("src","href"):
            if attr in x:self.links.append((tag,attr,x[attr]))

class GoldenTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html=(APP/"index.html").read_text(encoding="utf-8")
        cls.css=(APP/"style.css").read_text(encoding="utf-8")
        cls.js=(APP/"app.js").read_text(encoding="utf-8")
        cls.logic=(APP/"logic.js").read_text(encoding="utf-8")
        cls.p=HTMLCheck();cls.p.feed(cls.html)

    def test_seven_screens_and_unique_ids(self):
        self.assertEqual(self.p.screens,list(map(str,range(7))))
        self.assertEqual(len(self.p.ids),len(set(self.p.ids)))
        for needed in ("introStart","createProfile","swipeCard","like","reject","matchesList",
            "chatScene","revealProfiles","tasteTwist","toFinal","restart","allProfiles"):
            self.assertIn(needed,self.p.ids)

    def test_links_and_local_portraits(self):
        for tag,attr,url in self.p.links:
            if url.startswith(("https://","http://","mailto:")):continue
            if url.startswith("#"):self.assertIn(url[1:],self.p.ids);continue
            path=url.split("?",1)[0].split("#",1)[0]
            self.assertTrue((APP/path).exists(),(tag,attr,url))
        for name in BOYS:
            asset=APP/"assets"/(name+".webp")
            self.assertTrue(asset.is_file(),asset)
            payload=asset.read_bytes()
            self.assertEqual(payload[:4],b"RIFF")
            self.assertEqual(payload[8:12],b"WEBP")
        cover=APP/"assets"/"cover.webp"
        self.assertTrue(cover.is_file())
        self.assertEqual(cover.read_bytes()[8:12],b"WEBP")
        self.assertEqual(list((APP/"assets").glob("*.svg")),[])
        self.assertIn('assets/cover.webp',self.html)
        self.assertIn('assets/hector.webp',self.html)
        self.assertIn('"assets/"+p.id+".webp"',self.js)
        self.assertIn('href="golden-match/"',(ROOT/"site"/"maquettes"/"index.html").read_text(encoding="utf-8"))
        self.assertIn("noindex,nofollow",self.html)
        self.assertNotIn("<iframe",self.html.lower())
        self.assertIn("prefers-reduced-motion",self.css)
        self.assertIn('event.key==="ArrowLeft"',self.js)
        self.assertIn('event.key==="ArrowRight"',self.js)
        self.assertNotIn("localStorage",self.js)
        self.assertNotIn("fetch(",self.js)

    def test_sociological_disclaimers_and_release_date(self):
        self.assertIn("Bourdieu",self.html)
        self.assertIn("Peterson",self.html)
        self.assertIn("Lahire",self.html)
        self.assertIn("ta classe sociale",self.html)
        self.assertIn("rencontres entre hommes",self.html.lower())
        self.assertIn("golden retrievers masculins fictifs",self.html)
        self.assertIn("**Case du 10 décembre 2026**",(APP/"README.md").read_text(encoding="utf-8"))
        self.assertTrue((APP/"SOURCES.md").exists())
        self.assertTrue((APP/"README.md").exists())

    @unittest.skipUnless(shutil.which("node"),"Node is not available")
    def test_syntax(self):
        for file in ("logic.js","app.js"):
            r=subprocess.run(["node","--check",str(APP/file)],capture_output=True,text=True,timeout=10)
            self.assertEqual(r.returncode,0,r.stderr)

    @unittest.skipUnless(shutil.which("node"),"Node is not available")
    def test_fictional_matching_logic(self):
        code=r"""
const assert=require("node:assert/strict");const logic=require(process.argv[1]);
assert.equal(logic.profiles.length,8);
assert.equal(new Set(logic.profiles.map(p=>p.id)).size,8);
assert.equal(logic.questions.length,3);
assert.ok(logic.profiles.every(p=>p.age>=18&&p.age<100));
const allChoices=[];
for(const a of logic.questions[0].options)
for(const b of logic.questions[1].options)
for(const c of logic.questions[2].options)
allChoices.push({outing:a.id,music:b.id,pleasure:c.id});
assert.equal(allChoices.length,64);
for(const choices of allChoices){
 assert.equal(logic.choicesValid(choices),true);
 assert.equal(logic.choicesValid({...choices,music:"unknown"}),false);
 const decisions=logic.profiles.map((p,i)=>({id:p.id,like:i%2===0}));
 const x=logic.summarize(choices,decisions);
 assert.equal(x.results.length,8);assert.equal(x.liked.length,4);assert.equal(x.passed.length,4);
 assert.ok(x.mutual.every(z=>z.like));
 assert.ok(x.mutual.every(z=>z.score>=0&&z.score<=3));
 assert.ok(logic.revealIds(x).length>=1);
}
assert.throws(()=>logic.summarize({},[]));
assert.throws(()=>logic.summarize(allChoices[0],[{id:"fake",like:true}]));
console.log("PASS: all 64 choices, 8 male profiles, reciprocal matches and no invented classification");
"""
        r=subprocess.run(["node","-e",code,str(APP/"logic.js")],capture_output=True,text=True,timeout=15)
        self.assertEqual(r.returncode,0,r.stderr+"\n"+r.stdout)

if __name__=="__main__":
    unittest.main()

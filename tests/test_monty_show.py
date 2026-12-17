"""Static site, interactive contract and mathematical correctness for Monty Hall."""
from html.parser import HTMLParser
from pathlib import Path
import json
import shutil
import subprocess
import unittest

ROOT=Path(__file__).resolve().parents[1]
GAME=ROOT/"site"/"maquettes"/"monty-hall"

class Parser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids=[];self.acts=[];self.steps=[];self.links=[];self.buttons=[];self.inputs=[]
    def handle_starttag(self,tag,raw):
        a=dict(raw)
        if "id" in a:self.ids.append(a["id"])
        if "data-act" in a:self.acts.append(a["data-act"])
        if "data-nav" in a:self.steps.append(a["data-nav"])
        if tag=="button":self.buttons.append(a)
        if tag=="input":self.inputs.append(a)
        for key in ("href","src"):
            if key in a:self.links.append((tag,key,a[key]))

class MontyShowTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html=(GAME/"index.html").read_text(encoding="utf-8")
        cls.css=(GAME/"style.css").read_text(encoding="utf-8")
        cls.js=(GAME/"app.js").read_text(encoding="utf-8")
        cls.math=(GAME/"math.js").read_text(encoding="utf-8")
        cls.p=Parser();cls.p.feed(cls.html)

    def test_six_acts_and_unique_ids(self):
        self.assertEqual(self.p.acts,[str(i) for i in range(6)])
        self.assertEqual(self.p.steps,[str(i) for i in range(6)])
        self.assertEqual(len(self.p.ids),len(set(self.p.ids)))
        for n in range(1,7):
            self.assertIn(f"act-title-{n}",self.p.ids)
            self.assertIn(f"act-{n}",self.p.ids)
        for essential in ("sound","start","doorsPick","doorsReveal","hostOpen","stay","switch",
                          "runSim","skipSim","toHundred","hundredWall","reveal98","skip98",
                          "stay100","switch100","runRules","restart","prev","next"):
            self.assertIn(essential,self.p.ids)

    def test_links_and_no_external_media(self):
        for tag,attribute,url in self.p.links:
            if url.startswith(("https://","http://","mailto:","data:")):continue
            if url.startswith("#"):
                self.assertIn(url[1:],self.p.ids,url)
                continue
            path=url.split("#",1)[0].split("?",1)[0]
            self.assertTrue((GAME/path).exists(),(tag,attribute,url))
        self.assertNotIn("<iframe",self.html.lower())
        self.assertNotIn("<video",self.html.lower())
        self.assertIn("noindex,nofollow",self.html)
        self.assertIn("prefers-reduced-motion",self.css)
        self.assertNotIn("localStorage",self.js)
        self.assertNotIn("fetch(",self.js)

    def test_gameplay_contract(self):
        self.assertEqual(len([b for b in self.p.buttons if "data-pick" in b]),3)
        self.assertEqual(len([b for b in self.p.buttons if "data-mode" in b]),2)
        self.assertIn("math.roundWith(3,car,chosen)",self.js)
        self.assertIn("math.simulate(100)",self.js)
        self.assertIn("math.simulateRandomHost(1000)",self.js)
        self.assertIn("state.hundred.opened.forEach(exposeHundredDoor)",self.js)
        self.assertIn("const N=100;",self.js)
        self.assertIn("eligible=result.eligible",self.js)
        self.assertIn("state.sound=false",self.js)

    def test_public_preview_and_december_09_assignment(self):
        self.assertIn('href="monty-hall/"',(ROOT/"site"/"maquettes"/"index.html").read_text(encoding="utf-8"))
        edition = json.loads((ROOT / "interactive" / "09" / "fiche.json").read_text(encoding="utf-8"))
        self.assertEqual(edition["num"], 9)
        self.assertIn("Monty Hall", edition["title"])
        self.assertTrue((GAME/"SOURCES.md").exists())
        self.assertTrue((GAME/"README.md").exists())

    @unittest.skipUnless(shutil.which("node"),"Node is not available")
    def test_javascript_syntax(self):
        for name in ("app.js","math.js"):
            result=subprocess.run(["node","--check",str(GAME/name)],capture_output=True,text=True,timeout=15)
            self.assertEqual(result.returncode,0,result.stderr)

    @unittest.skipUnless(shutil.which("node"),"Node is not available")
    def test_mathematics_exhaustive_and_simulation(self):
        script=r"""
const assert=require('node:assert/strict');
const M=require(process.argv[1]);
for(let size of [3,5,100]){
 for(let car=0;car<size;car++){
  for(let chosen=0;chosen<size;chosen++){
   const r=M.roundWith(size,car,chosen,()=>0.4);
   assert.equal(r.opened.length,size-2);
   assert.equal(r.opened.includes(car),false);
   assert.equal(r.opened.includes(chosen),false);
   assert.equal(r.alternative===chosen,false);
   assert.equal(r.alternative===car,!r.stayWins);
   assert.equal(Number(r.stayWins)+Number(r.switchWins),1);
   assert.ok(r.opened.every(i=>i>=0&&i<size));
  }
 }
}
let s=123456789;
const rng=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
const sample=M.simulate(100000,rng);
assert.equal(sample.count,100000);
assert.equal(sample.stay+sample.switch,100000);
assert.ok(sample.stayRate>.32&&sample.stayRate<.35,JSON.stringify(sample));
assert.ok(sample.switchRate>.65&&sample.switchRate<.68);
const randomHost=M.simulateRandomHost(100000,rng);
assert.equal(randomHost.count,100000);
assert.equal(randomHost.spoiled+randomHost.eligible,100000);
assert.equal(randomHost.stay+randomHost.switch,randomHost.eligible);
assert.ok(randomHost.stayRate>.48&&randomHost.stayRate<.52,JSON.stringify(randomHost));
assert.ok(randomHost.switchRate>.48&&randomHost.switchRate<.52);
assert.ok(randomHost.spoiled>30000&&randomHost.spoiled<36000);
console.log('PASS: exhaustive rounds / deterministic simulations / conditional rates');
"""
        result=subprocess.run(["node","-e",script,str(GAME/"math.js")],capture_output=True,text=True,timeout=20)
        self.assertEqual(result.returncode,0,result.stderr+"\n"+result.stdout)

if __name__=="__main__":
    unittest.main()

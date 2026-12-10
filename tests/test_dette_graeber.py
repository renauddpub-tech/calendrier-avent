"""Static contract and deterministic logic tests for the Graeber debt game."""
from html.parser import HTMLParser
from pathlib import Path
import shutil
import subprocess
import unittest

ROOT=Path(__file__).resolve().parents[1]
APP=ROOT/"site"/"maquettes"/"dette-graeber"
class Parser(HTMLParser):
    def __init__(self):
        super().__init__();self.ids=[];self.scenes=[];self.links=[]
    def handle_starttag(self,tag,raw):
        data=dict(raw)
        if "id" in data:self.ids.append(data["id"])
        if "data-scene" in data:self.scenes.append(data["data-scene"])
        for attr in ("href","src"):
            if attr in data:self.links.append((tag,attr,data[attr]))
class GraeberTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html=(APP/"index.html").read_text(encoding="utf-8")
        cls.css=(APP/"style.css").read_text(encoding="utf-8")
        cls.js=(APP/"app.js").read_text(encoding="utf-8")
        cls.logic=(APP/"logic.js").read_text(encoding="utf-8")
        cls.parser=Parser();cls.parser.feed(cls.html)

    def test_scenes_and_ids(self):
        self.assertEqual(self.parser.scenes,[str(i) for i in range(7)])
        self.assertEqual(len(self.parser.ids),len(set(self.parser.ids)))
        for key in ("start","beginCases","caseOptions","nextCase","printReceipt","receiptPaper","timelineChoices",
                    "checkTimeline","clearTimeline","archiveStatus","archiveHelp","toAncient","ancientOptions","toAudit","auditOptions",
                    "finalOptions","finalReport","replay","next","previous","sound"):
            self.assertIn(key,self.parser.ids)

    def test_local_links_and_accessibility(self):
        for tag,attr,url in self.parser.links:
            if url.startswith(("https://","http://","mailto:")):continue
            if url.startswith("#"):self.assertIn(url[1:],self.parser.ids);continue
            self.assertTrue((APP/url.split("?",1)[0].split("#",1)[0]).exists(),(tag,attr,url))
        self.assertIn("noindex,nofollow",self.html)
        self.assertIn('href="inspection.css"',self.html)
        self.assertIn('class="inspection-mode"',self.html)
        for marker in ("decree", "inspection-lamp", "inspection-papers", "case-authority", "critical-banner"):
            self.assertIn(marker,self.html)
        visual=(APP/"inspection.css").read_text(encoding="utf-8")
        for marker in ("--stamp:#9a3f32", ".hero-office", ".case-file", ".timeline-choice", ".audit-card", ".critical-banner", "@media(max-width:760px)"):
            self.assertIn(marker,visual)

        self.assertIn("touchez un emplacement rempli",self.html)
        self.assertIn("RÉCIT NON DATABLE",self.logic)
        self.assertIn("state.timeline.splice(i,1)",self.js)
        self.assertIn("core.archiveSlots",self.js)
        self.assertIn("archive-inspection",self.css)
        self.assertIn("timeline-slot.filled",self.css)
        self.assertIn("prefers-reduced-motion",self.css)
        self.assertIn('aria-live="polite"',self.html)
        self.assertNotIn("<iframe",self.html.lower())
        self.assertNotIn("localStorage",self.js)
        self.assertNotIn("fetch(",self.js)

    def test_historical_caveats_and_laboratory_only(self):
        for word in ("Graeber","communisme","hiérarchie","échange","mésopotam","troc","fictif"):
            self.assertIn(word.lower(),self.html.lower())
        self.assertIn('href="dette-graeber/"',(ROOT/"site"/"maquettes"/"index.html").read_text(encoding="utf-8"))
        self.assertIn("non affecté à une case datée",(APP/"README.md").read_text(encoding="utf-8"))
        self.assertTrue((APP/"SOURCES.md").is_file())
        edition=ROOT/"interactive"/"11"
        self.assertTrue((edition/"README.md").is_file())
        self.assertIn("11 décembre 2026",(edition/"README.md").read_text(encoding="utf-8"))
        self.assertIn('href="../../#case-11"',(edition/"index.html").read_text(encoding="utf-8"))
        self.assertIn('href="inspection.css"',(edition/"index.html").read_text(encoding="utf-8"))

    @unittest.skipUnless(shutil.which("node"),"Node is unavailable")
    def test_js_syntax(self):
        for name in ("app.js","logic.js"):
            result=subprocess.run(["node","--check",str(APP/name)],capture_output=True,text=True,timeout=15)
            self.assertEqual(result.returncode,0,result.stderr)

    @unittest.skipUnless(shutil.which("node"),"Node is unavailable")
    def test_logic_and_outcomes(self):
        script=r"""
const assert=require("node:assert/strict");const G=require(process.argv[1]);
assert.equal(G.cases.length,3);assert.equal(G.actions.length,3);
assert.equal(G.archives.length,3);assert.equal(G.audits.length,3);
assert.equal(G.endings.length,3);
for(const c of G.cases)for(const a of G.actions){
 const out=G.caseOutcome(c.id,a.id);
 assert.equal(out.quantified,a.id==="priced"?1:0);
 assert.equal(out.invoice,out.quantified);
 assert.ok(out.reaction.length>35);
}
for(let amount=0;amount<=90;amount+=5){
 for(let fee of [false,true])for(let deadline of [false,true])for(let transfer of [false,true]){
  const r=G.calculateReceipt({amount,fee,deadline,transfer});
  assert.equal(r.total,amount+(amount&&fee?10:0));
  assert.equal(r.invoice,r.total?1:0);
  assert.equal(r.transfer,Boolean(transfer&&r.total));
 }
}
assert.throws(()=>G.calculateReceipt({amount:-5}));
assert.throws(()=>G.calculateReceipt({amount:23}));
assert.equal(G.archiveSlots.length,3);
assert.deepEqual(G.archiveSlots.map(s=>s.id),["oldest","recent","nondatable"]);
assert.deepEqual(G.archiveSlots.map(s=>s.answer),G.expectedArchiveOrder);
assert.equal(G.checkTimeline(["accounts","coins","myth"]),true);
assert.equal(G.checkTimeline(["myth","coins","accounts"]),false);
assert.throws(()=>G.checkTimeline(["coins","coins","myth"]));
const perms=[
 ["accounts","coins","myth"],["accounts","myth","coins"],
 ["coins","accounts","myth"],["coins","myth","accounts"],
 ["myth","accounts","coins"],["myth","coins","accounts"]
];
assert.equal(perms.filter(p=>G.checkTimeline(p)).length,1);
assert.ok(G.archiveSlots[2].hint.includes("sans période historique démontrée"));
for(const a of G.audits){
 for(const m of G.morals){
  assert.equal(G.auditOutcome(a.id,m.id).match,a.kind===m.id);
 }
}
for(const ending of G.endings){
 const base=G.cases.map(c=>G.caseOutcome(c.id,"open"));
 const r=G.report(base,G.calculateReceipt({amount:35}),ending.id);
 assert.equal(r.invoices,1+ending.extraInvoice);
 assert.equal(r.quantified,1+ending.extraQuantified);
}
console.log("PASS: decisions, archive caveats, receipts, moral categories, endings");
"""
        result=subprocess.run(["node","-e",script,str(APP/"logic.js")],capture_output=True,text=True,timeout=15)
        self.assertEqual(result.returncode,0,result.stderr+"\n"+result.stdout)
if __name__=="__main__":
    unittest.main()

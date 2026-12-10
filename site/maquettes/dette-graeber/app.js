/* TU ME DOIS QUOI ? Interactive office casework, vanilla JavaScript.
   Nothing is sent to a server, and game decisions are not persisted.
*/
(()=>{
"use strict";
const core=globalThis.DebtLogic;
if(!core)throw Error("Le moteur du Bureau des dettes est indisponible.");
const $=id=>document.getElementById(id);
const sections=[...document.querySelectorAll("[data-scene]")];
const nav=[...document.querySelectorAll("[data-step]")];
const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
const state={step:0,unlocked:0,cases:[],caseIndex:0,caseSelected:false,receipt:null,timeline:[],timelineDone:false,ancient:null,audits:[],auditIndex:0,auditSelected:false,ending:null,audio:null,sound:false};
const sfx=(kind="click")=>{
 if(!state.sound||!state.audio)return;
 try{
  const c=state.audio;if(c.state==="suspended")c.resume();
  const notes=kind==="print"?[330,360,400,280]:kind==="success"?[392,495,587]:kind==="stamp"?[176]:[440];
  for(let i=0;i<notes.length;i++){
   const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+i*.09;
   o.type=kind==="print"?"square":"triangle";
   o.frequency.setValueAtTime(notes[i],t);
   g.gain.setValueAtTime(.0001,t);
   g.gain.exponentialRampToValueAtTime(.024,t+.012);
   g.gain.exponentialRampToValueAtTime(.0001,t+.09);
   o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+.11);
  }
 }catch(_error){/* Sound is entirely optional. */}
};
$("sound").addEventListener("click",()=>{
 state.sound=!state.sound;
 if(state.sound&&!state.audio){
  const A=window.AudioContext||window.webkitAudioContext;
  if(A)try{state.audio=new A();}catch(_error){state.sound=false;}
  else state.sound=false;
 }
 $("sound").setAttribute("aria-pressed",String(state.sound));
 $("sound").textContent=state.sound?"♫ SON ON":"♪ SON OFF";
 sfx("success");
});
function make(tag,cls,text){
 const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;
}
function playButton(parent,title,sub,callback,idx){
 const button=make("button","option");
 button.type="button";button.setAttribute("aria-pressed","false");
 const num=make("span","",String.fromCharCode(65+idx));
 const details=make("span");details.append(make("strong","",title));details.append(make("small","",sub||""));
 button.append(num,details);
 button.addEventListener("click",()=>callback(button));
 parent.append(button);return button;
}
function chooseOne(group,selected){
 group.querySelectorAll("button").forEach(button=>{
  const on=button===selected;button.classList.toggle("selected",on);
  button.setAttribute("aria-pressed",String(on));
  button.disabled=!on;
 });
}
function dateProgress(){
 const quantified=state.cases.reduce((v,o)=>v+o.quantified,0)+(state.receipt?state.receipt.quantified:0)+(state.ending?core.endings.find(e=>e.id===state.ending).extraQuantified:0);
 const invoices=state.cases.reduce((v,o)=>v+o.invoice,0)+(state.receipt?state.receipt.invoice:0)+(state.ending?core.endings.find(e=>e.id===state.ending).extraInvoice:0);
 $("invoiceCount").textContent=String(invoices);
 $("ratioCount").textContent=quantified+" / "+(state.ending?5:state.receipt?4:3);
}
function canNext(index){
 if(index===0)return true;
 if(index===1)return state.cases.length===3;
 if(index===2)return Boolean(state.receipt);
 if(index===3)return state.timelineDone;
 if(index===4)return Boolean(state.ancient);
 if(index===5)return state.audits.length===3;
 return false;
}
function show(index){
 if(!Number.isInteger(index)||index<0||index>=sections.length||index>state.unlocked)return;
 state.step=index;
 sections.forEach((s,i)=>{s.hidden=i!==index;s.classList.toggle("current",i===index);});
 nav.forEach((n,i)=>{n.disabled=i>state.unlocked;if(i===index)n.setAttribute("aria-current","step");else n.removeAttribute("aria-current");});
 $("progressBar").style.width=((index+1)/sections.length*100)+"%";
 $("stepIndicator").textContent="ÉTAPE "+String(index+1).padStart(2,"0")+" / 07";
 $("mobileProgress").textContent=String(index+1).padStart(2,"0")+" / 07";
 $("previous").disabled=index===0;
 $("next").hidden=index>=6;$("next").disabled=!canNext(index);
 dateProgress();
 const y=$("jeu").getBoundingClientRect().top+window.scrollY-(window.innerWidth<760?8:28);
 sections[index].querySelector("h2")?.focus({preventScroll:true});
 window.scrollTo({top:y,behavior:reduced.matches?"instant":"smooth"});
}
function next(index){state.unlocked=Math.max(state.unlocked,index);show(index);}
nav.forEach(n=>n.addEventListener("click",()=>show(Number(n.dataset.step))));
$("previous").addEventListener("click",()=>{if(state.step>0)show(state.step-1);});
$("next").addEventListener("click",()=>{if(canNext(state.step)&&state.step<6)next(state.step+1);});
$("start").addEventListener("click",()=>{show(0);sfx("success");});
$("beginCases").addEventListener("click",()=>{renderCase();next(1);});

// Episode 2: three services
function renderCase(){
 if(state.caseIndex>=core.cases.length){renderCaseSummary();return;}
 const c=core.cases[state.caseIndex];state.caseSelected=false;
 $("caseNumber").textContent="DOSSIER "+String(state.caseIndex+1).padStart(2,"0")+" / 03";
 $("caseTrack").style.width=(state.caseIndex/3*100)+"%";
 $("caseCode").textContent=c.code;$("caseIcon").textContent=c.icon;
 $("caseSubtitle").textContent=c.subtitle;$("caseTitle").textContent=c.title;
 $("caseStory").textContent=c.story;$("caseQuote").textContent=c.quote;
 $("caseReaction").hidden=true;$("caseSummary").hidden=true;
 $("nextCase").disabled=true;$("nextCase").textContent=state.caseIndex===2?"CLOTURER LES TROIS DOSSIERS →":"DOSSIER SUIVANT →";
 const root=$("caseOptions");root.replaceChildren();
 core.actions.forEach((a,i)=>playButton(root,a.title,a.subtitle,(button)=>{
  if(state.caseSelected)return;
  state.caseSelected=true;chooseOne(root,button);
  const outcome=core.caseOutcome(c.id,a.id);state.cases.push(outcome);
  $("caseReaction").replaceChildren(make("strong","",a.id==="priced"?"FACTURE ÉMISE":"NOTE AU DOSSIER"),make("span","",outcome.reaction));
  $("caseReaction").hidden=false;$("nextCase").disabled=false;sfx(a.invoice?"print":"stamp");dateProgress();
 },i));
}
function renderCaseSummary(){
 $("caseSummary").hidden=false;
 const x=$("caseSummary");x.replaceChildren(make("h3","","Bilan du guichet"));
 x.append(make("p","",state.cases.filter(a=>a.quantified).length+" des 3 gestes ont été transformés en créances chiffrées."));
 x.append(make("p","","Une obligation peut durer sans être une somme exactement due. La mesure change les moyens de réclamer le retour."));
 $("caseTrack").style.width="100%";
}
$("nextCase").addEventListener("click",()=>{
 if(!state.caseSelected)return;
 state.caseIndex++;
 if(state.caseIndex===3){renderCaseSummary();next(2);}
 else renderCase();
});

// Episode 3: receipt
function currentReceipt(){return core.calculateReceipt({amount:Number($("amountSlider").value),deadline:$("deadlineCheck").checked,fee:$("feeCheck").checked,transfer:$("transferCheck").checked});}
function updateAmount(){
 $("amountText").textContent=$("amountSlider").value+" €";
 if(Number($("amountSlider").value)===0){$("feeCheck").checked=false;$("transferCheck").checked=false;}
}
$("amountSlider").addEventListener("input",updateAmount);
$("printReceipt").addEventListener("click",()=>{
 state.receipt=currentReceipt();const r=state.receipt;
 const paper=$("receiptPaper");paper.replaceChildren();
 paper.append(make("p","","BUREAU DES DETTES"),make("p","receipt-id","FACTURE M-042 · DÉMÉNAGEMENT"),make("strong","",r.total.toLocaleString("fr-FR")+" €"));
 const lines=make("div","receipt-lines");lines.append(make("div","", "Service : "+r.amount+" €"),make("div","", "Pénalité fictive : "+r.extra+" €"),make("div","",r.deadline?"Échéance : 30 jours":"Aucune échéance fixée"),make("div","",r.transfer?"Créancier : un tiers désigné":"Créancier : non transféré"));
 paper.append(lines,make("small","",r.total?"CRÉANCE ENREGISTRÉE":"AUCUNE DETTE CHIFFRÉE"));
 paper.classList.remove("printing");void paper.offsetWidth;paper.classList.add("printing");
 $("receiptFeedback").replaceChildren(make("strong","",r.total?"DOCUMENT CRÉÉ":"AUCUN MONTANT EXIGIBLE"),make("span","",r.explanation));
 $("receiptFeedback").hidden=false;$("toArchives").disabled=false;
 sfx("print");dateProgress();showWithoutScrollRefresh();
});
function showWithoutScrollRefresh(){$("next").disabled=!canNext(state.step);dateProgress();}
$("toArchives").addEventListener("click",()=>{if(state.receipt){renderTimeline();next(3);}});

// Episode 4: documentary inspection. Two dated sources and ONE non-datable myth.
// Assign each piece to a labeled register slot. Unlike a chronological drag/drop,
// this is not asking the player to give a date to the universal barter story.
function renderTimeline(){
 const root=$("timelineChoices");root.replaceChildren();
 core.archives.forEach((a)=>{
  const b=make("button","timeline-choice");b.type="button";b.dataset.archive=a.id;
  b.setAttribute("aria-label","Classer la pièce : "+a.title+". "+a.date);
  b.append(make("span","",a.glyph),make("strong","",a.title),make("small","",a.date));
  b.addEventListener("click",()=>{
   if(state.timelineDone||state.timeline.includes(a.id)||state.timeline.length===core.archiveSlots.length)return;
   state.timeline.push(a.id);
   $("timelineFeedback").hidden=true;
   sfx("stamp");updateTimeline();
  });
  root.append(b);
 });
 updateTimeline();
}
function updateTimeline(){
 const buttons=$("timelineChoices").querySelectorAll("button");
 buttons.forEach(b=>{
  const selected=state.timeline.includes(b.dataset.archive);
  b.disabled=state.timelineDone||selected;
  b.classList.toggle("used",selected);
  b.setAttribute("aria-pressed",String(selected));
 });
 const slots=$("timelineSelected");slots.replaceChildren();
 core.archiveSlots.forEach((slot,i)=>{
  const chosen=state.timeline[i],item=core.archives.find(v=>v.id===chosen);
  const el=make("button","timeline-slot"+(chosen?" filled":""));
  el.type="button";el.disabled=state.timelineDone||!chosen;
  el.setAttribute("aria-label",slot.title+". "+(item?item.title+". Toucher pour retirer cette pièce.":"Aucune pièce classée."));
  el.append(make("strong","",slot.title),make("small","",slot.hint),make("span","",item?item.title+" ×":"EN ATTENTE DE PIÈCE"));
  if(chosen)el.addEventListener("click",()=>{
   if(state.timelineDone)return;
   state.timeline.splice(i,1);
   $("timelineFeedback").hidden=true;
   sfx("click");updateTimeline();
  });
  slots.append(el);
 });
 $("archiveStatus").textContent=state.timelineDone
  ?"CONTRÔLE CONFORME · ARCHIVES AUTHENTIFIÉES"
  :"PIÈCES CLASSÉES : "+state.timeline.length+" / "+core.archiveSlots.length+(state.timeline.length===3?" · Prêtes à être vérifiées.":" · Choisissez la prochaine pièce.");
 $("checkTimeline").disabled=state.timeline.length!==core.archiveSlots.length||state.timelineDone;
 $("clearTimeline").disabled=state.timelineDone||!state.timeline.length;
}
$("clearTimeline").addEventListener("click",()=>{
 if(state.timelineDone)return;
 state.timeline=[];$("timelineFeedback").hidden=true;updateTimeline();
});
$("checkTimeline").addEventListener("click",()=>{
 if(state.timeline.length!==3||state.timelineDone)return;
 const valid=core.checkTimeline(state.timeline);
 if(!valid){
  // Do not trap the player: slots stay interactive and the Reset button remains
  // enabled. A single tap on any slot removes that document and later choices
  // shift left, making correction possible without restarting the whole game.
  $("timelineFeedback").replaceChildren(
   make("strong","","ANOMALIE — CLASSEMENT NON CONFORME"),
   make("span","","Le récit du troc universel n'est pas datable. Placez les comptes mésopotamiens dans la première case, les premières pièces frappées dans la deuxième, puis le récit du troc dans la case « non datable ». Touchez un emplacement pour le corriger.")
  );
  $("timelineFeedback").hidden=false;
  $("archiveStatus").textContent="CLASSEMENT À RECTIFIER · Touchez un emplacement rempli, puis choisissez une nouvelle pièce.";
  sfx("stamp");return;
 }
 state.timelineDone=true;updateTimeline();
 $("timelineFeedback").replaceChildren(
  make("strong","","ARCHIVES VALIDÉES · DOCUMENTS CONFORMES"),
  make("span","","Les comptes mésopotamiens sont antérieurs aux premières pièces frappées. Le « troc originel universel » n'est pas une période historique : c'est une hypothèse narrative à discuter.")
 );
 $("timelineFeedback").hidden=false;
 $("archiveExtra").hidden=false;
 $("toAncient").hidden=false;
 sfx("success");showWithoutScrollRefresh();
});
$("toAncient").addEventListener("click",()=>{if(state.timelineDone){renderAncient();next(4);}});

// Episode 5: ancient debt
function renderAncient(){
 const root=$("ancientOptions");root.replaceChildren();
 core.ancientOptions.forEach((o,i)=>playButton(root,o.title,o.subtitle,(button)=>{
  if(state.ancient)return;state.ancient=o.id;chooseOne(root,button);
  $("ancientFeedback").replaceChildren(make("strong","",o.title),make("span","",o.reaction));
  $("ancientFeedback").hidden=false;$("misharumNote").hidden=false;$("toAudit").disabled=false;
  sfx("stamp");showWithoutScrollRefresh();
 },i));
}
$("toAudit").addEventListener("click",()=>{if(state.ancient){renderAudit();next(5);}});

// Episode 6: mixed moral grounds
function renderAudit(){
 if(state.auditIndex===core.audits.length){renderAuditSummary();return;}
 state.auditSelected=false;
 const a=core.audits[state.auditIndex];
 $("auditCounter").textContent="SITUATION "+(state.auditIndex+1)+" / 3";
 $("auditIllustration").textContent=a.icon;$("auditTitle").textContent=a.title;
 $("auditStory").textContent=a.story;
 const root=$("auditOptions");root.replaceChildren();
 $("auditFeedback").hidden=true;$("nextAudit").disabled=true;$("nextAudit").textContent=state.auditIndex===2?"TERMINER L'AUDIT →":"SITUATION SUIVANTE →";
 core.morals.forEach((m,i)=>playButton(root,m.label,m.subtitle,(button)=>{
  if(state.auditSelected)return;state.auditSelected=true;chooseOne(root,button);
  const outcome=core.auditOutcome(a.id,m.id);state.audits.push(outcome);
  $("auditFeedback").replaceChildren(make("strong","",outcome.match?"LOGIQUE IDENTIFIÉE":"UNE AUTRE LOGIQUE DOMINE"),make("span","",outcome.explanation));
  $("auditFeedback").hidden=false;$("nextAudit").disabled=false;sfx(outcome.match?"success":"stamp");showWithoutScrollRefresh();
 },i));
}
function renderAuditSummary(){
 $("auditResults").replaceChildren();
 const count=state.audits.filter(x=>x.match).length;
 $("auditResults").append(make("h3","","BILAN : "+count+" / 3"),make("p","","Ces principes coexistent souvent dans une relation réelle. Il ne faut pas classer des peuples entiers en trois modèles exclusifs."));
 $("auditResults").hidden=false;
}
$("nextAudit").addEventListener("click",()=>{
 if(!state.auditSelected)return;
 state.auditIndex++;
 if(state.auditIndex===3){renderAuditSummary();renderEnding();next(6);}
 else renderAudit();
});

// Episode 7: final decision and report
function renderEnding(){
 const root=$("finalOptions");root.replaceChildren();
 core.endings.forEach((e,i)=>playButton(root,e.title,e.subtitle,(button)=>{
  if(state.ending)return;
  state.ending=e.id;chooseOne(root,button);
  $("finalFeedback").replaceChildren(make("strong","","DÉCISION ENREGISTRÉE"),make("span","",e.response));
  $("finalFeedback").hidden=false;
  const report=core.report(state.cases,state.receipt,e.id);
  $("endQuantified").textContent=String(report.quantified)+" / 5";
  $("endClaims").textContent=String(report.invoices);
  $("reportText").textContent=report.ending.response+" "+report.summary;
  $("finalReport").hidden=false;sfx("success");dateProgress();
 },i));
}
function reset(){
 state.step=0;state.unlocked=0;state.cases=[];state.caseIndex=0;state.caseSelected=false;
 state.receipt=null;state.timeline=[];state.timelineDone=false;state.ancient=null;state.audits=[];state.auditIndex=0;state.auditSelected=false;state.ending=null;
 $("amountSlider").value="35";$("deadlineCheck").checked=true;$("feeCheck").checked=false;$("transferCheck").checked=false;updateAmount();
 $("receiptFeedback").hidden=true;$("archiveExtra").hidden=true;$("timelineFeedback").hidden=true;$("toAncient").hidden=true;
 $("ancientFeedback").hidden=true;$("misharumNote").hidden=true;$("auditFeedback").hidden=true;$("auditResults").hidden=true;
 $("finalFeedback").hidden=true;$("finalReport").hidden=true;$("toArchives").disabled=true;$("toAudit").disabled=true;
 $("receiptPaper").replaceChildren(make("p","","BUREAU DES DETTES"),make("p","","DOCUMENT NON ÉMIS"),make("strong","","—"),make("small","","Choisissez vos paramètres puis imprimez."));
 renderCase();show(0);sfx("stamp");
}
$("replay").addEventListener("click",reset);
renderCase();
show(0);
})();

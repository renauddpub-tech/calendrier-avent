/* GOLDEN — client-side dating mini-game. All characters are fictional adult male golden retrievers. */
(()=>{
"use strict";
const core=globalThis.GoldenLogic;
if(!core)throw Error("Le moteur GOLDEN est indisponible.");
const $=id=>document.getElementById(id);
const screens=[...document.querySelectorAll("[data-screen]")];
const milestones=[...document.querySelectorAll("[data-milestone]")];
const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
const state={step:0,unlocked:0,choices:{},decisions:[],index:0,animating:false,summary:null,taste:null,chatAnswered:false,drag:null};
document.body.classList.add("enhanced");
const profileById=id=>core.profiles.find(p=>p.id===id);
const portrait=p=>"assets/"+p.id+".webp";
function elem(tag,cls,text){
 const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;
}
function show(index,scroll=true){
 if(index<0||index>=screens.length||index>state.unlocked)return;
 state.step=index;
 screens.forEach((s,i)=>{s.hidden=i!==index;s.classList.toggle("current",i===index);});
 milestones.forEach((m,i)=>{if(i===index)m.setAttribute("aria-current","step");else m.removeAttribute("aria-current");});
 $("progressBar").style.width=((index+1)/7*100)+"%";
 $("phoneStatus").textContent=["BIENVENUE","TON PROFIL","LES SWIPES","LES MATCHS","LE BACK OFFICE","LE BON GOÛT","LA DISTINCTION"][index]+" · "+(index+1)+"/7";
 $("backStep").hidden=index<4;
 if(scroll){
  const y=$("jeu").getBoundingClientRect().top+window.scrollY-(window.innerWidth<700?6:20);
  const title=screens[index].querySelector("h3");
  if(title){title.setAttribute("tabindex","-1");title.focus({preventScroll:true});}
  window.scrollTo({top:y,behavior:reduceMotion.matches?"instant":"smooth"});
 }
}
function next(index){state.unlocked=Math.max(state.unlocked,index);show(index);}
function reset(){
 state.step=0;state.unlocked=0;state.choices={};state.decisions=[];state.index=0;state.animating=false;state.summary=null;state.taste=null;state.chatAnswered=false;state.drag=null;
 buildQuestions();renderCurrent();$("chatAnswer").hidden=true;$("tasteTwist").hidden=true;$("toFinal").hidden=true;$("allProfiles").hidden=true;
 document.querySelectorAll("[data-taste]").forEach(b=>b.classList.remove("selected"));
 show(0);
}
$("introStart").addEventListener("click",()=>show(0));
$("welcomeNext").addEventListener("click",()=>next(1));
$("homeButton").addEventListener("click",()=>{if(state.step===0||window.confirm("Recommencer l'expérience depuis le début ?"))reset();});
$("backStep").addEventListener("click",()=>{if(state.step>=4)show(state.step-1);});

function buildQuestions(){
 const root=$("choiceQuestions");root.replaceChildren();
 core.questions.forEach(q=>{
   const box=elem("div","choice-question");
   box.append(elem("h4","",q.label));
   const opt=elem("div","choice-options");opt.setAttribute("role","group");opt.setAttribute("aria-label",q.label);
   q.options.forEach(o=>{
     const b=elem("button","",o.label);b.type="button";b.dataset.question=q.id;b.dataset.option=o.id;
     b.setAttribute("aria-pressed",String(state.choices[q.id]===o.id));
     b.classList.toggle("selected",state.choices[q.id]===o.id);
     b.addEventListener("click",()=>{
       state.choices[q.id]=o.id;
       opt.querySelectorAll("button").forEach(button=>{
         const yes=button.dataset.option===o.id;button.classList.toggle("selected",yes);button.setAttribute("aria-pressed",String(yes));
       });updateProfile();
     });opt.append(b);
   });
   box.append(opt);root.append(box);
 });
 updateProfile();
}
function updateProfile(){
 const count=Object.keys(state.choices).length;
 $("profileCount").textContent=count+" / 3 choix";
 $("profilePreview").textContent=count===3?"Ton profil fictif est prêt !":count===0?"L’algorithme ne sait encore presque rien.":"Il te reste "+(3-count)+" choix.";
 $("createProfile").disabled=!core.choicesValid(state.choices);
}
$("createProfile").addEventListener("click",()=>{
 if(!core.choicesValid(state.choices))return;
 state.decisions=[];state.index=0;state.summary=null;renderCurrent();next(2);
});

function renderCurrent(){
 const p=core.profiles[state.index];if(!p)return;
 $("swipeCount").textContent=(state.index+1)+" / 8";
 $("swipeName").textContent=p.name;
 $("swipeAge").textContent=p.age;
 $("swipeBio").textContent=p.bio;
 $("swipeImage").src=portrait(p);
 $("swipeImage").alt="Portrait original de "+p.name+", golden retriever masculin de "+p.age+" ans.";
 const tags=$("swipeTags");tags.replaceChildren();
 p.tags.forEach(t=>tags.append(elem("span","",t)));
 const card=$("swipeCard");card.style.transform="";card.style.opacity="";
 card.classList.remove("exiting-right","exiting-left","swiping");
 document.querySelector(".stamp-no").style.opacity="0";document.querySelector(".stamp-yes").style.opacity="0";
 $("reject").disabled=false;$("like").disabled=false;
}
function decide(like){
 if(state.animating||state.step!==2||state.index>=core.profiles.length)return;
 state.animating=true;$("reject").disabled=true;$("like").disabled=true;
 const p=core.profiles[state.index],card=$("swipeCard");
 state.decisions.push({id:p.id,like});
 card.classList.remove("swiping");
 card.style.transform="";card.classList.add(like?"exiting-right":"exiting-left");
 (like?document.querySelector(".stamp-yes"):document.querySelector(".stamp-no")).style.opacity="1";
 const delay=reduceMotion.matches?0:210;
 window.setTimeout(()=>{
  state.index++;state.animating=false;
  if(state.index<core.profiles.length){renderCurrent();return;}
  state.summary=core.summarize(state.choices,state.decisions);
  renderMatches();next(3);
 },delay);
}
$("reject").addEventListener("click",()=>decide(false));
$("like").addEventListener("click",()=>decide(true));
document.addEventListener("keydown",event=>{
 if(state.step!==2||state.animating||event.altKey||event.ctrlKey||event.metaKey)return;
 const target=event.target;
 if(target&&["INPUT","TEXTAREA","SELECT"].includes(target.tagName))return;
 if(event.key==="ArrowLeft"){event.preventDefault();decide(false);}
 if(event.key==="ArrowRight"){event.preventDefault();decide(true);}
});
const card=$("swipeCard");
card.addEventListener("pointerdown",e=>{
 if(state.animating||state.step!==2||e.button!==0)return;
 state.drag={x:e.clientX,y:e.clientY,id:e.pointerId};
 try{card.setPointerCapture(e.pointerId);}catch(_){}
});
card.addEventListener("pointermove",e=>{
 if(!state.drag||state.drag.id!==e.pointerId||state.animating)return;
 const dx=e.clientX-state.drag.x,dy=e.clientY-state.drag.y;
 if(Math.abs(dy)>Math.abs(dx)*1.6&&!state.drag.active)return;
 if(Math.abs(dx)>10)state.drag.active=true;
 if(!state.drag.active)return;
 card.classList.add("swiping");card.style.transform="translateX("+Math.max(-160,Math.min(160,dx))+"px) rotate("+(dx/18)+"deg)";
 document.querySelector(".stamp-yes").style.opacity=dx>0?String(Math.min(1,dx/90)):"0";
 document.querySelector(".stamp-no").style.opacity=dx<0?String(Math.min(1,-dx/90)):"0";
});
function release(e){
 if(!state.drag||state.drag.id!==e.pointerId)return;
 const dx=e.clientX-state.drag.x;state.drag=null;
 if(dx>95){decide(true);return;}if(dx< -95){decide(false);return;}
 card.classList.remove("swiping");card.style.transform="";
 document.querySelector(".stamp-yes").style.opacity="0";document.querySelector(".stamp-no").style.opacity="0";
}
card.addEventListener("pointerup",release);
card.addEventListener("pointercancel",()=>{state.drag=null;card.classList.remove("swiping");card.style.transform="";});

function renderMatches(){
 const s=state.summary;
 $("matchesIntro").textContent=s.liked.length?"Tu as liké "+s.liked.length+" profil"+(s.liked.length>1?"s":"")+". Voici ceux qui t'ont également liké dans cette fiction.":"Tu as choisi de passer tous les profils. Aucun jugement : GOLDEN ne peut pas fabriquer un coup de foudre.";
 const list=$("matchesList");list.replaceChildren();
 if(!s.mutual.length){list.append(elem("div","no-matches","Aucun match réciproque cette fois. Les goûts ne sont pas un distributeur automatique d'affinités — et tu peux rejouer autrement."));}
 else{s.mutual.forEach(m=>{
   const p=profileById(m.id),box=elem("div","match-card");
   const img=elem("img");img.src=portrait(p);img.alt="Portrait de "+p.name;img.width=72;img.height=75;
   const body=elem("div");body.append(elem("strong","",p.name+", "+p.age));body.append(elem("p","",p.tags.join(" · ")));body.append(elem("span","",m.score+" goût"+(m.score>1?"s":"")+" partagé"+(m.score>1?"s":"")));
   box.append(img,body);list.append(box);
 });}
 $("matchExplanation").textContent="Cette appli fictive utilise des loisirs communs et quelques préférences de personnages pour simuler des retours de likes. Ce n'est pas une prédiction sociologique ou sentimentale.";
 const chat=$("chatScene");chat.hidden=!s.mutual.length;
 $("chatAnswer").hidden=true;state.chatAnswered=false;
 if(s.mutual.length){const p=profileById(s.mutual[0].id);$("chatMessage").textContent=p.name+" : « "+p.chat+" »";$("chatChoices").hidden=false;}
}
document.querySelectorAll("[data-reply]").forEach(b=>b.addEventListener("click",()=>{
 if(state.chatAnswered)return;state.chatAnswered=true;
 $("chatChoices").hidden=true;$("chatAnswer").hidden=false;
 $("chatAnswer").textContent=b.dataset.reply==="curious"
 ?"Exactement : certaines manières de présenter un goût suggèrent qu'il mérite plus ou moins de respect. C'est l'une des questions qu'on peut poser avec Bourdieu."
 :"Nous portons tous des jugements sur les pratiques culturelles. La question sociologique, c'est de comprendre où ces critères se fabriquent.";
}));
$("toReveal").addEventListener("click",()=>{if(state.summary){renderReveals();next(4);}});

function renderReveals(){
 const s=state.summary,root=$("revealProfiles");root.replaceChildren();
 const selected=[];
 if(s.liked.length)selected.push(s.liked[0].id);
 if(s.passed.length)selected.push(s.passed[0].id);
 for(const d of s.results){if(selected.length>=3)break;if(!selected.includes(d.id))selected.push(d.id);}
 selected.forEach(id=>{
  const p=profileById(id),wasLiked=s.liked.some(d=>d.id===id);
  const art=elem("article","reveal-profile");const row=elem("div","reveal-profile-head");
  const img=elem("img");img.src=portrait(p);img.alt="Portrait de "+p.name;img.width=64;img.height=70;
  const txt=elem("div");txt.append(elem("strong","",p.name+", "+p.age));txt.append(elem("small","",wasLiked?"Tu l'avais liké ♥":"Tu avais passé son profil"));
  row.append(img,txt);
  const reveal=elem("button","", "DÉCOUVRIR SON HISTOIRE SOCIALE ↓");reveal.type="button";reveal.setAttribute("aria-expanded","false");
  const detail=elem("div","reveal-profile-story");detail.hidden=true;
  const p1=elem("p","",p.social),p2=elem("p","",p.twist),p3=elem("p","",p.note);
  p3.style.fontWeight="800";detail.append(p1,p2,p3);
  reveal.addEventListener("click",()=>{detail.hidden=!detail.hidden;reveal.setAttribute("aria-expanded",String(!detail.hidden));reveal.textContent=detail.hidden?"DÉCOUVRIR SON HISTOIRE SOCIALE ↓":"REFERMER SON DOSSIER ↑";});
  art.append(row,reveal,detail);root.append(art);
 });
}
$("toTaste").addEventListener("click",()=>next(5));
document.querySelectorAll("[data-taste]").forEach(b=>b.addEventListener("click",()=>{
 state.taste=b.dataset.taste;
 document.querySelectorAll("[data-taste]").forEach(x=>{x.classList.toggle("selected",x===b);x.setAttribute("aria-pressed",String(x===b));});
 $("tasteTwist").hidden=false;$("toFinal").hidden=false;
}));
$("toFinal").addEventListener("click",()=>{
 if(!state.taste)return;
 const s=state.summary;
 let message="Tu as liké "+s.liked.length+" homme"+(s.liked.length>1?"s":"")+" et obtenu "+s.mutual.length+" match"+(s.mutual.length>1?"s":"")+" réciproque"+(s.mutual.length>1?"s":"")+". ";
 message+="Ces affinités fictives mettent en scène des goûts partagés, mais ne permettent pas de conclure à ton origine ni à ta position sociale.";
 $("finalPersonal").textContent=message;
 next(6);
});
$("restart").addEventListener("click",()=>reset());
$("seeAll").addEventListener("click",()=>{
 const host=$("allProfiles");host.hidden=!host.hidden;
 if(!host.hidden){
  host.replaceChildren();
  core.profiles.forEach(p=>{
   const box=elem("div","cast-item");const img=elem("img");img.src=portrait(p);img.alt="Portrait original de "+p.name;img.loading="lazy";
   const body=elem("div");body.append(elem("strong","",p.name+", "+p.age));body.append(elem("span","",p.tags.join(" · ")));
   box.append(img,body);host.append(box);
  });$("seeAll").textContent="MASQUER LES PROFILS";
 }else $("seeAll").textContent="VOIR LES HUIT HOMMES";
});
buildQuestions();renderCurrent();show(0,false);
})();

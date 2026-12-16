'use strict';

const $ = (selector) => document.querySelector(selector);
const stage = $('#stage');
const archiveTabs = ['La publication', 'Le Nobel', 'Le regard de Bell'];
const archiveDocs = [
  ['24 février 1968', 'Cinq noms sur l’article', 'Dans Nature, les signatures se lisent dans cet ordre : A. Hewish, S. J. Bell, J. D. H. Pilkington, P. F. Scott et R. A. Collins. Jocelyn Bell est la deuxième signataire.', 'Lire l’article dans Nature', 'https://doi.org/10.1038/217709a0'],
  ['1974', 'Deux noms au palmarès', 'Le Nobel de physique récompense Martin Ryle et Antony Hewish. Hewish est distingué pour son rôle dans la découverte des pulsars. Ryle l’est pour ses observations et ses inventions en radioastronomie.', 'Lire la motivation du prix', 'https://www.kva.se/en/prize-laureate/antony-hewish-2/'],
  ['Témoignage recueilli en 2019', 'Ce que Bell en retient', 'Interrogée bien plus tard, Jocelyn Bell Burnell rappelle que le comité récompensait rarement les doctorants. Elle dit aussi sa fierté d’avoir contribué à faire reconnaître l’astrophysique par le Nobel.', 'Lire son entretien dans Physics Today', 'https://physicstoday.aip.org/news/q-a-pulsar-pioneer-jocelyn-bell-burnell']
];
const blank = () => ({screen:1, stopped:false, found:false, missed:false, aligned:false, fast:false, offset:0,
  choices:[], draft:{q:null,p:null}, original:null, revised:null, editing:null, comparing:false, edition:1, archive:0, printed:false});
let state=blank();
const past=[];
const copyState=(value)=>JSON.parse(JSON.stringify(value));
function btn(text,action,style='primary',extra=''){return '<button class="'+style+'" data-do="'+action+'" '+extra+'>'+text+'</button>'}
function img(p){
  return '<span class="portrait-frame"><img class="portrait '+(p?'hewimg':'bellimg')+'" src="media/'+(p?'hewish-cut':'bell-cut')+'.webp" alt=""></span>';
}
function openSources(){stopPulsar();const dialog=$('#sources');if(!dialog.open)dialog.showModal()}
$('#sourceOpen').addEventListener('click',openSources);
$('#sourceClose').addEventListener('click',()=>$('#sources').close());
$('#sources').addEventListener('click',e=>{if(e.target===$('#sources')){let b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.target.close()}});
function updateRail(){
  const group=state.screen<4?0:(state.screen<7?1:2);
  $('#rail').innerHTML='<div class="parts">'+['L’observatoire','La rédaction','Les archives'].map((x,i)=>'<span class="part '+(group===i?'active':'')+'" '+(group===i?'aria-current="step"':'')+'>'+x+'</span>').join('')+'</div><span class="folio">'+String(state.screen).padStart(2,'0')+' / 09</span>';
}
function next(screen, change){
  past.push(copyState(state));
  state.screen=screen;
  if(change)change();
  render(true);
}
function back(){if(past.length){state=past.pop();render(true)}}
function toolHeader(label){return '<div class="topline"><span class="eyebrow">'+label+'</span>'+btn('Retour','back','back')+'</div>'}
function titleBlock(label,title,body=''){return toolHeader(label)+'<h1>'+title+'</h1>'+(body?'<p class="lead">'+body+'</p>':'')}
function actions(content){return '<div class="actions">'+content+'</div>'}
function signalPath(type,variant=0){
  const coords=[];
  for(let x=-28;x<=1030;x+=1.75){
    const small=1.55*Math.sin(x*1.521+variant)+1.2*Math.sin(x*.73+variant)+1.2*Math.sin(x*.013+variant);
    const scruff=13*Math.exp(-Math.pow((x-525)/25,2))*(Math.sin(x*.81)+.53*Math.cos(x*1.9));
    const pulse=32*Math.exp(-Math.pow(((x+32)%125-58)/3.2,2));
    coords.push((coords.length?'L':'M')+x.toFixed(1)+' '+(49+small+(type==='fast'?pulse:scruff)).toFixed(1));
  }return coords.join(' ');
}
const paths={slow:signalPath('slow'),other:signalPath('slow',1.8),fast:signalPath('fast')};
function chart({mode='slow',moving=false,mark=false,overlay=false,regions=false,heading='Relevé de Cambridge',label='Tracé reconstitué',alignValue=0}={}){
  const note=mark?'Détail repéré':(mode==='fast'?'Intervalle · environ 1,3 s':'');
  return '<div class="signalbox"><div class="signalhead"><span class="meta">'+heading+'</span><span class="meta">'+(mode==='fast'?'28 NOV. 1967':'1967')+'</span></div><div class="plotarea"><svg class="trace" role="img" aria-label="'+(mode==='fast'?'Impulsions régulièrement espacées':(overlay?'Deux relevés à superposer':'Tracé avec un détail irrégulier dans le secteur central'))+'" viewBox="0 0 1000 100" preserveAspectRatio="none"><g class="'+(moving?'running':'')+'"><path d="'+paths[mode]+'"/>'+(overlay?'<g id="overlayline" transform="translate('+((alignValue-70)*2)+',9)"><path class="old" d="'+paths.other+'"/></g>':'')+(mark?'<ellipse class="mark loop" cx="525" cy="50" rx="39" ry="25" transform="rotate(-4 525 50)"/>':'')+'</g>'+(mode==='fast'?'<line class="play-cursor" x1="0" x2="0" y1="0" y2="100" aria-hidden="true"/>':'')+'</svg>'+(regions?'<div class="regions">'+['gauche','central','droit'].map((x,i)=>btn('Secteur '+(i+1),'zone','', 'data-value="'+i+'" aria-label="Examiner le secteur '+x+'"')).join('')+'</div>':'')+'</div><div class="signalfoot"><span class="meta">'+label+'</span>'+(note?'<span class="fine">'+note+'</span>':'')+'</div></div>';
}
function cover(){
  const tagline='<span class="eyebrow">Cambridge, Angleterre · 1967</span>';
  const words='<h1>Vous avez une question pour <span>Jocelyn&nbsp;?</span></h1><p class="herodesc">La plume du radiotélescope court sur des mètres de papier. Quelque chose accroche ton regard.</p>';
  const portrait='<figure class="art herofig"><div class="plate"><div class="art-lines" aria-hidden="true"></div>'+img(0)+'</div><figcaption class="cap"><span class="hand">Jocelyn Bell</span><span class="meta">Radioastronomie</span></figcaption></figure>';
  return '<section class="hero"><div class="hero-copy">'+tagline+words+actions(btn('Dérouler le papier','start')+'<span class="time">4 à 5 minutes</span>')+'</div>'+portrait+'</section><div class="home-record">'+chart()+audioControl()+'</div>';
}
function hunt(){
  const title=state.found?'Tu as retrouvé la trace.':state.stopped?'Quel détail voudrais-tu revoir ?':'Arrête la bande.';
  const intro=state.found?'Quelques millimètres d’encre suffisent à éveiller un doute. Un autre rouleau pourrait-il t’aider à trancher ?':state.stopped?'Touche le secteur qui contient le petit gribouillis.':'Observe le trait qui défile sous la plume. Tu peux arrêter le papier pour regarder de plus près.';
  const buttons=state.found?btn('Sortir un ancien relevé','compare'):state.stopped?btn('Montrer le détail','help','secondary'):btn('Arrêter la bande','stop');
  return titleBlock('Observatoire de Cambridge · 1967',title,intro)+chart({moving:!state.stopped,mark:state.found,regions:state.stopped&&!state.found})+'<p class="feedback" aria-live="polite">'+(state.missed?'Ici, le trait ressemble au reste de la bande. Regarde un peu plus loin.':'')+'</p>'+actions(buttons);
}
function align(){
  const title=state.fast?'Le rythme apparaît.':state.aligned?'Deux relevés, le même coin de ciel.':'Aligne les deux repères.';
  let desc=state.fast?'Les impulsions sont espacées d’environ 1,3 seconde. Jocelyn Bell, doctorante, vient de saisir le rythme du premier pulsar.':state.aligned?'Le détail revient dans la même région du ciel. Sur un enregistrement plus rapide, les impulsions se sépareront sur le papier.':'Fais glisser le relevé en pointillés pour placer son gribouillis sous celui du trait continu.';
  let controls='';
  if(state.fast)controls=audioControl()+actions(btn('Prendre le micro','press'));
  else if(state.aligned)controls=actions(btn('Passer à l’enregistrement rapide','fast'));
  else controls='<div class="rangewrap"><label for="slider">Décaler le relevé</label><input id="slider" type="range" min="0" max="100" step="1" value="'+state.offset+'"></div>'+actions(btn('Aligner les repères','align'));
  return titleBlock(state.fast?'Observatoire · 28 novembre 1967':'Observatoire · anciens relevés',title,desc)+chart({mode:state.fast?'fast':'slow',overlay:!state.fast,alignValue:state.offset,mark:state.aligned&&!state.fast,heading:state.fast?'Enregistrement rapide':'Superposition des relevés'})+controls;
}
function personCard(p,selectable){
  const label='<strong>'+copy.names[p]+'</strong><small>'+(p?'Directeur de thèse':'Doctorante')+'</small>';
  return selectable?btn(img(p)+label,'pick-person','person','data-value="'+p+'" aria-pressed="'+(state.draft.p===p)+'"'):'<figure class="person">'+img(p)+'<figcaption>'+label+'</figcaption></figure>';
}
function press(){return titleBlock('La rédaction · Février 1968','Deux questions avant le bouclage.','La découverte vient de paraître. Tu couvres l’histoire pour <em>Le Courrier du soir</em>. Devant toi, deux scientifiques qui ont travaillé sur ce signal.')+'<div class="portraits">'+personCard(0,false)+personCard(1,false)+'</div><p class="fine">Entretien et journal reconstitués.</p>'+actions(btn('Ouvrir mon carnet','interview'))}
function block(ch){return copy.blocks[ch.q][ch.p]}
function validDraft(revision){
  const d=state.draft;if(d.q==null||d.p==null)return false;
  const other=revision?state.original[1-state.editing]:state.choices[0];
  if(other&&other.q===d.q)return false;
  return !revision||!same(d,state.original[state.editing]);
}
function same(a,b){return a.q===b.q&&a.p===b.p}
function proof(revision){
  const choices=revision?state.original:state.choices;
  if(!choices.length)return '<aside class="proof"><span class="eyebrow">Épreuve du journal</span><h3>Le Courrier du soir</h3><p class="fine">Ta première question donnera son titre à la une.</p></aside>';
  const [t,b]=block(choices[0]);
  return '<aside class="proof"><span class="eyebrow">'+(revision?'Premier tirage':'Épreuve du journal')+'</span><h3>'+t+'</h3><p>'+b+'</p>'+(choices[1]?'<p>'+block(choices[1])[1]+'</p>':'')+'</aside>';
}
function questionForm(revision=false){
  const used=revision?state.original[1-state.editing]?.q:state.choices[0]?.q;
  let form='<div class="qgroup" role="group" aria-label="Choisir la question">'+copy.questions.map((q,i)=>btn(q[1]+(i===used?'<small>'+(revision?'Conservée dans l’autre intervention':'Déjà posée')+'</small>':''),'pick-question','qbtn','data-value="'+i+'" aria-pressed="'+(state.draft.q===i)+'" '+(used===i?'disabled':''))).join('')+'</div>';
  if(state.draft.q!=null)form+='<h2 class="sub">À qui tends-tu le micro ?</h2><div class="portraits choose" role="group" aria-label="Destinataire">'+personCard(0,true)+personCard(1,true)+'</div>';
  form+=actions(btn(revision?'Comparer les éditions':'Poser la question',revision?'apply':'commit','primary',validDraft(revision)?'':'disabled'));
  if(revision)form+=btn('Choisir l’autre intervention','reselect','quiet');
  const label=revision?'Reprise · question '+(state.editing+1):'Le carnet · Question '+(state.choices.length+1)+' sur 2';
  return titleBlock(label,'Quelle question veux-tu poser ?',revision?'Tu peux changer la question, son destinataire, ou les deux.':'')+'<div class="stagegrid"><div>'+form+'</div>'+proof(revision)+'</div>';
}
function newspaper(choices,changedIndex=null){
  const first=block(choices[0]);
  function passage(ch,i){let changed=changedIndex===i;return '<details class="'+(changed?'changed':'')+'"><summary>'+(changed?'<span class="stamp">Réécrit</span>':'')+block(ch)[1]+'</summary><small>Question à '+copy.names[ch.p]+' · '+copy.questions[ch.q][1]+'</small></details>'}
  return '<article class="news"><div class="nameplate"><strong>Le Courrier du soir</strong><span class="meta">Cambridge &nbsp;·&nbsp; Février 1968</span></div><h2 class="'+(changedIndex===0?'changed':'')+'">'+(changedIndex===0?'<span class="stamp">Titre réécrit</span>':'')+first[0]+'</h2><p class="chapo">'+copy.intro+'</p>'+choices.map(passage).join('')+'<div class="newsfigure" role="img" aria-label="Illustrations de Jocelyn Bell et d’Antony Hewish">'+img(0)+img(1)+'</div><p class="fine">'+copy.caption+'</p></article>';
}
function firstEdition(){
  if(!state.printed)return titleBlock('Le Courrier du soir · Bouclage','Ton édition est prête.','Que saura quelqu’un qui ne lira que cet article ?')+proof(false)+actions(btn('Tirer le journal','print'));
  return titleBlock('Le Courrier du soir · Premier tirage','Ta une','Touche un paragraphe pour retrouver la question dont il est issu.')+newspaper(state.original)+actions(btn('Ouvrir les archives','archives'));
}
function archive(){
  const d=archiveDocs[state.archive];
  return titleBlock('Les archives','Et dans les vraies interviews ?','Selon Jocelyn Bell Burnell, les journalistes demandaient à Antony Hewish ce que cette découverte changeait pour l’astrophysique. À elle, ils demandaient la couleur de ses cheveux, ses mensurations ou combien elle avait de petits amis.')+'<div class="tabs" role="group" aria-label="Documents d’archives">'+archiveTabs.map((t,i)=>btn(t,'archive-tab','','data-value="'+i+'" aria-pressed="'+(state.archive===i)+'"')).join('')+'</div><article class="archive"><span class="eyebrow">'+d[0]+'</span><h2>'+d[1]+'</h2><p>'+d[2]+'</p><a href="'+d[4]+'" target="_blank" rel="noopener">'+d[3]+'</a></article>'+actions(btn('Reprendre le micro','revise')+btn('Garder mon édition','end','secondary'));
}
function revision(){
  if(state.comparing){
    return titleBlock('La rédaction · Reprise','Les deux éditions','Feuillette tes deux tirages. Les passages réécrits portent une marque en marge.')+'<div class="tabs" role="group" aria-label="Choisir le tirage">'+['Premier tirage','Nouvelle édition'].map((x,i)=>btn(x,'edition','','data-value="'+i+'" aria-pressed="'+(state.edition===i)+'"')).join('')+'</div><div class="runback">'+newspaper(state.edition?state.revised:state.original,state.edition?state.editing:null)+'</div>'+actions(btn('Lire le mot de la fin','end'));
  }
  if(state.editing!==null)return questionForm(true);
  return titleBlock('La rédaction · Reprise','Reprendre le micro','Si tu pouvais refaire une seule intervention, laquelle choisirais-tu ?')+state.original.map((ch,i)=>btn('<small>'+ (i?'Ma deuxième question':'Ma première question')+' · '+copy.names[ch.p]+'</small>'+copy.questions[ch.q][1],'edit','pick','data-value="'+i+'"')).join('')+actions(btn('Garder mon édition','end','secondary'));
}
function finish(){
  return titleBlock('Histoire des sciences','L’effet Matilda')+'<p class="finale">En 1993, l’historienne des sciences Margaret Rossiter donne un nom à une tendance persistante. À contribution scientifique comparable, les femmes reçoivent souvent moins de reconnaissance que leurs collègues masculins. Elle l’appelle <strong>l’effet Matilda</strong>, en hommage à Matilda Joslyn Gage.</p>'+chart({mark:true,heading:'Le premier relevé'})+'<p class="lead" style="margin-top:20px">Quelqu’un qui lirait ta une pourrait-il raconter ce que Jocelyn Bell a découvert, et comment ?</p>'+actions(btn('Rejouer l’entretien','replay')+btn('Sources','sources','secondary')+'<a class="secondary linkbtn" href="https://renauddpub-tech.github.io/calendrier-avent/">Retour au calendrier</a>');
}
const screens=[null,cover,hunt,align,press,()=>questionForm(),firstEdition,archive,revision,finish];
function render(top=false,restore=null){
  stopPulsar();
  const n=state.screen;
  stage.innerHTML=n===1?screens[n]():'<section class="work '+([4,5,8].includes(n)?'wide':'')+'">'+screens[n]()+'</section>';
  updateRail();
  if(top){window.scrollTo(0,0);stage.focus({preventScroll:true})}
  else if(restore){const el=stage.querySelector(restore);if(el)el.focus({preventScroll:true})}
}
stage.addEventListener('click',e=>{
  const b=e.target.closest('button[data-do]');if(!b||b.disabled)return;
  const op=b.dataset.do,v=Number(b.dataset.value);
  const ref='[data-do="'+op+'"][data-value="'+v+'"]';
  switch(op){
    case 'listen':togglePulsar();break;
    case 'back':back();break;
    case 'start':next(2);break;
    case 'stop':state.stopped=true;render(false,'[data-do="zone"]');break;
    case 'zone':
      if(v!==1){state.missed=true;render(false,ref);break}
    case 'help':state.found=true;state.missed=false;render(false,'[data-do="compare"]');break;
    case 'compare':next(3);break;
    case 'align':state.offset=70;state.aligned=true;render(false,'[data-do="fast"]');break;
    case 'fast':state.fast=true;render(false,'[data-do="press"]');break;
    case 'press':next(4);break;
    case 'interview':next(5);break;
    case 'pick-question':state.draft.q=v;render(false,ref);break;
    case 'pick-person':state.draft.p=v;render(false,ref);break;
    case 'commit':{
      if(!validDraft(false))break;
      const append=()=>{state.choices.push(copyState(state.draft));state.draft={q:null,p:null}};
      if(state.choices.length===0)next(5,append);
      else next(6,()=>{append();state.original=copyState(state.choices)});
      break;
    }
    case 'print':state.printed=true;render(true);break;
    case 'archives':next(7);break;
    case 'archive-tab':state.archive=v;render(false,ref);break;
    case 'revise':next(8);break;
    case 'edit':next(8,()=>{state.editing=v;state.draft=copyState(state.original[v])});break;
    case 'reselect':back();break;
    case 'apply':
      if(!validDraft(true))break;
      next(8,()=>{state.revised=copyState(state.original);state.revised[state.editing]=copyState(state.draft);state.comparing=true;state.edition=1});break;
    case 'edition':state.edition=v;render(false,ref);break;
    case 'end':next(9);break;
    case 'replay':past.length=0;state=blank();state.screen=4;next(5);break;
    case 'sources':openSources();break;
  }
});
stage.addEventListener('input',e=>{
  if(e.target.id!=='slider')return;
  state.offset=Number(e.target.value);
  $('#overlayline').setAttribute('transform','translate('+((state.offset-70)*2)+',9)');
  if(Math.abs(state.offset-70)<=3){state.offset=70;state.aligned=true;render(false,'[data-do="fast"]')}
});
render();

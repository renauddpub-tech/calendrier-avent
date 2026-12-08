/* THE GREAT GOAT SHOW — interactive production.
 * Vanilla JS, accessible keyboard controls, local state only, no tracking.
 */
(() => {
  'use strict';
  const math=globalThis.GoatMath;
  if(!math)throw new Error('Moteur de probabilités indisponible');
  const $=id=>document.getElementById(id);
  const screens=[...document.querySelectorAll('[data-act]')];
  const navigation=[...document.querySelectorAll('[data-nav]')];
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const N=100;
  const state={
    current:0,unlocked:0,
    round:null,opened:false,history:[],
    duel:null,duelFinished:false,duelProgress:0,duelFrame:0,
    hundred:null,hundredOpened:0,hundredRunning:false,hundredFinished:false,hundredTimer:0,
    mode:'classic',rulesCalculated:false,sound:false,audio:null
  };
  document.body.classList.add('enhanced');

  function safePercent(p){return p==null?'—':(p*100).toLocaleString('fr-FR',{maximumFractionDigits:1})+' %';}
  function doorLabel(i){return String(i+1).padStart(2,'0');}
  function quiet(){return reduced.matches||document.body.classList.contains('reduce-motion');}

  function musical(kind='tap'){
    if(!state.sound)return;
    try{
      const ctx=state.audio;
      if(!ctx)return;
      if(ctx.state==='suspended')ctx.resume();
      const seq=kind==='win'?[392,494,587,784]:kind==='lose'?[330,270,220]:kind==='goat'?[245,200]:kind==='suspense'?[330,440]:[520];
      const now=ctx.currentTime;
      seq.forEach((hz,i)=>{
        const osc=ctx.createOscillator(),gain=ctx.createGain(),begin=now+i*.09,duration=kind==='win'?.18:.115;
        osc.type=kind==='win'?'triangle':'sine';
        osc.frequency.setValueAtTime(hz,begin);
        gain.gain.setValueAtTime(.0001,begin);
        gain.gain.exponentialRampToValueAtTime(.045,begin+.018);
        gain.gain.exponentialRampToValueAtTime(.0001,begin+duration);
        osc.connect(gain);gain.connect(ctx.destination);
        osc.start(begin);osc.stop(begin+duration+.01);
      });
    }catch(_err){/* Audio is optional. */}
  }
  $('sound').addEventListener('click',()=>{
    state.sound=!state.sound;
    if(state.sound&&!state.audio){
      const AudioContext=window.AudioContext||window.webkitAudioContext;
      if(AudioContext)try{state.audio=new AudioContext();}catch(_error){state.sound=false;}
      else state.sound=false;
    }
    $('sound').setAttribute('aria-pressed',String(state.sound));
    $('sound').textContent=state.sound?'♫ SON ON':'♪ SON OFF';
    $('sound').setAttribute('aria-label',state.sound?'Désactiver les effets sonores':'Activer les effets sonores');
    musical('win');
  });

  function ready(index){
    switch(index){
      case 0:return Boolean(state.round);
      case 1:return Boolean(state.round&&state.round.tactic);
      case 2:return state.history.length>0;
      case 3:return state.duelFinished;
      case 4:return state.hundredFinished;
      default:return true;
    }
  }
  function updateNav(){
    $('stageCount').textContent=doorLabel(state.current)+' / 06';
    $('mobileStep').textContent=doorLabel(state.current)+' / 06';
    $('progressBar').style.width=((state.current+1)/6*100)+'%';
    navigation.forEach((button,i)=>{
      button.disabled=i>state.unlocked;
      if(i===state.current)button.setAttribute('aria-current','step');
      else button.removeAttribute('aria-current');
    });
    $('prev').disabled=state.current===0;
    $('next').hidden=state.current===5;
    $('next').disabled=!ready(state.current);
    const wins=state.history.filter(r=>r.won).length;
    $('personalWins').innerHTML=String(wins)+' <small>VOITURE'+(wins>1?'S':'')+'</small>';
    $('personalPlayed').textContent=state.history.length+' manche'+(state.history.length>1?'s':'')+' jouée'+(state.history.length>1?'s':'');
  }
  function go(index,focus=true){
    if(!Number.isInteger(index)||index<0||index>=screens.length||index>state.unlocked)return;
    if(state.duelFrame)cancelAnimationFrame(state.duelFrame);
    if(state.hundredRunning)finishHundredReveal();
    state.current=index;
    screens.forEach((screen,i)=>{screen.hidden=i!==index;screen.classList.toggle('current',i===index);});
    updateNav();
    if(focus){
      const top=$('jeu').getBoundingClientRect().top+window.scrollY-(window.innerWidth<700?8:26);
      $('act-title-'+(index+1)).focus({preventScroll:true});
      window.scrollTo({top,behavior:quiet()?'instant':'smooth'});
    }
  }
  function advance(index){
    state.unlocked=Math.max(state.unlocked,index);
    go(index);
  }
  $('start').addEventListener('click',()=>{musical('win');go(0);});
  $('prev').addEventListener('click',()=>go(state.current-1));
  $('next').addEventListener('click',()=>{
    if(!ready(state.current))return;
    if(state.current===1&&state.round?.tactic){advance(2);return;}
    if(state.current<5)advance(state.current+1);
  });
  navigation.forEach(btn=>btn.addEventListener('click',()=>go(Number(btn.dataset.nav))));

  function renderFirstPick(){
    document.querySelectorAll('[data-pick]').forEach(button=>{
      const chosen=state.round?.chosen===Number(button.dataset.pick);
      button.classList.toggle('selected',chosen);
      button.setAttribute('aria-pressed',String(chosen));
      button.setAttribute('aria-label','Porte '+(Number(button.dataset.pick)+1)+(chosen?' : votre choix':' : sélectionner'));
      button.querySelector('.door-caption').textContent=chosen?'VOTRE CHOIX':'PORTE '+(Number(button.dataset.pick)+1);
    });
  }
  function chooseDoor(chosen){
    // Always draw a fresh, independent car before asking the host to reveal.
    const car=math.randomIndex(3);
    state.round={...math.roundWith(3,car,chosen),tactic:null,final:null,won:null};
    state.opened=false;
    $('decisionZone').hidden=true;
    $('hostOpen').hidden=false;
    $('hostOpen').disabled=false;
    $('hostMessage').textContent='« Hmm… si j’ouvrais une petite porte, juste pour le spectacle ? »';
    $('pickMessage').textContent='« PORTE '+doorLabel(chosen)+' ! Un choix audacieux ! Si seulement je pouvais vous dire pourquoi… »';
    renderFirstPick();
    renderRevealDoors();
    musical('tap');updateNav();
  }
  document.querySelectorAll('[data-pick]').forEach(button=>button.addEventListener('click',()=>chooseDoor(Number(button.dataset.pick))));

  function makeDoorForReveal(i){
    const original=state.round?.chosen===i;
    const exposed=state.opened&&state.round?.opened.includes(i);
    const name=exposed?'🐐':'✦';
    const button=document.createElement('div');
    button.className='door-frame'+(original?' selected':'')+(exposed?' opened newly-opened':'');
    button.setAttribute('aria-label','Porte '+(i+1)+(original?' : votre premier choix':'')+(exposed?' : chèvre révélée':' : fermée'));
    button.innerHTML='<span class="door-number">'+doorLabel(i)+'</span><span class="door-face"><span class="door-decoration">'+name+'</span><span class="door-handle"></span></span><span class="door-caption">'+(exposed?'BÊÊÊ !':original?'VOTRE CHOIX':'MYSTÈRE')+'</span>';
    return button;
  }
  function renderRevealDoors(){
    const target=$('doorsReveal');target.replaceChildren();
    for(let i=0;i<3;i++)target.append(makeDoorForReveal(i));
  }
  $('hostOpen').addEventListener('click',()=>{
    if(!state.round||state.opened)return;
    state.opened=true;
    renderRevealDoors();
    $('hostMessage').textContent='« Une CHÈVRE ! Et voilà ! Il reste votre porte… et une autre. »';
    $('hostOpen').hidden=true;
    $('decisionZone').hidden=false;
    $('initialDoorLabel').textContent=doorLabel(state.round.chosen);
    $('alternateDoorLabel').textContent=doorLabel(state.round.alternative);
    musical('goat');updateNav();
  });
  function resolveRound(tactic){
    if(!state.round||!state.opened||state.round.tactic||!['stay','switch'].includes(tactic))return;
    const final=tactic==='stay'?state.round.chosen:state.round.alternative;
    state.round={...state.round,tactic,final,won:final===state.round.car};
    state.history.push({...state.round});
    renderResult();renderHistory();musical(state.round.won?'win':'lose');
    advance(2);
  }
  $('stay').addEventListener('click',()=>resolveRound('stay'));
  $('switch').addEventListener('click',()=>resolveRound('switch'));
  function renderResult(){
    const r=state.round;
    if(!r||!r.tactic)return;
    $('resultBoard').classList.toggle('won',r.won);
    $('resultEmoji').textContent=r.won?'🚗':'🐐';
    $('resultOverline').textContent='RÉSULTAT DE LA MANCHE '+state.history.length;
    $('resultTitle').textContent=r.won?'JACKPOT ! LA VOITURE !':'BÊÊÊ ! UNE CHÈVRE !';
    $('resultExplained').textContent='Vous avez choisi de '+(r.tactic==='stay'?'GARDER':'CHANGER')+' de porte. Votre choix final : porte '+doorLabel(r.final)+'.';
    const opposite=r.tactic==='stay'?r.alternative:r.chosen;
    $('otherOutcome').textContent='Et si vous aviez '+(r.tactic==='stay'?'changé':'gardé votre porte')+' ? Vous auriez '+(opposite===r.car?'gagné la voiture 🚗.':'trouvé une chèvre 🐐.');
    updateNav();
  }
  function renderHistory(){
    const host=$('historyRows');host.replaceChildren();
    [...state.history].reverse().slice(0,8).forEach((r,index)=>{
      const row=document.createElement('div');row.className='history-row';
      const left=document.createElement('span');left.textContent='MANCHE '+(state.history.length-index)+' · '+(r.tactic==='switch'?'CHANGÉ':'RESTÉ');
      const right=document.createElement('b');right.textContent=r.won?'🚗 VOITURE':'🐐 CHÈVRE';
      row.append(left,right);host.append(row);
    });
  }
  function replayRound(){
    state.round=null;state.opened=false;
    $('pickMessage').textContent='« Faites votre choix, cher public ! Et surtout… faites-le avec conviction ! »';
    $('hostMessage').textContent='« Hmm… si j’ouvrais une petite porte, juste pour le spectacle ? »';
    $('decisionZone').hidden=true;$('hostOpen').hidden=false;$('hostOpen').disabled=false;
    state.unlocked=0;
    renderFirstPick();renderRevealDoors();go(0);
  }
  $('playAgain').addEventListener('click',replayRound);
  $('toDuel').addEventListener('click',()=>{if(state.history.length)advance(3);});

  function updateDuel(progress){
    const outcomes=state.duel?.outcomes||[];
    const n=Math.max(0,Math.min(progress,outcomes.length));
    let switching=0;for(let i=0;i<n;i++)switching+=outcomes[i];
    const staying=n-switching;
    $('simStay').textContent=staying;
    $('simSwitch').textContent=switching;
    $('stayBar').style.width=n?(staying/n*100)+'%':'0%';
    $('switchBar').style.width=n?(switching/n*100)+'%':'0%';
    $('stayRate').textContent=n?safePercent(staying/n):'—';
    $('switchRate').textContent=n?safePercent(switching/n):'—';
    $('simProgress').textContent=String(n).padStart(3,'0')+' / 100';
    state.duelProgress=n;
  }
  function endDuel(){
    if(state.duelFrame)cancelAnimationFrame(state.duelFrame);
    state.duelFrame=0;
    if(!state.duel)return;
    updateDuel(100);
    state.duelFinished=true;
    $('simStatus').textContent='100 manches terminées. Deux stratégies, mêmes tirages.';
    $('skipSim').hidden=true;
    $('runSim').disabled=false;
    $('runSim').textContent='↻ RECOMMENCER 100 PARTIES';
    $('simTheory').hidden=false;
    updateNav();
  }
  function runDuel(){
    if(state.duelFrame)cancelAnimationFrame(state.duelFrame);
    state.duel=math.simulate(100);
    state.duelFinished=false;
    $('simTheory').hidden=true;
    $('runSim').disabled=true;
    $('skipSim').hidden=false;
    $('simStatus').textContent='Calcul en cours… les portes claquent !';
    updateDuel(0);musical('suspense');updateNav();
    if(quiet()){endDuel();return;}
    const start=performance.now(),duration=3300;
    function frame(time){
      const progress=Math.min(100,Math.floor((time-start)/duration*100));
      if(progress>state.duelProgress)updateDuel(progress);
      if(progress>=100){endDuel();return;}
      state.duelFrame=requestAnimationFrame(frame);
    }
    state.duelFrame=requestAnimationFrame(frame);
  }
  $('runSim').addEventListener('click',runDuel);
  $('skipSim').addEventListener('click',endDuel);
  $('toHundred').addEventListener('click',()=>{if(state.duelFinished){if(!state.hundred)setupHundred();advance(4);}});

  const hundreds=[];
  function setupHundred(){
    if(state.hundredTimer){clearInterval(state.hundredTimer);state.hundredTimer=0;}
    state.hundred=null;state.hundredOpened=0;state.hundredRunning=false;state.hundredFinished=false;
    $('hundredCounter').textContent='100 FERMÉES';
    $('hundredMessage').textContent='Touchez une porte pour la choisir.';
    $('reveal98').hidden=true;$('skip98').hidden=true;$('hundredDecision').hidden=true;$('hundredResults').hidden=true;
    const wall=$('hundredWall');wall.replaceChildren();hundreds.length=0;
    for(let i=0;i<N;i++){
      const b=document.createElement('button');b.type='button';b.className='tiny-door';b.textContent=String(i+1);
      b.setAttribute('aria-label','Choisir la porte '+(i+1));b.dataset.hundred=String(i);
      b.addEventListener('click',()=>chooseHundred(i));wall.append(b);hundreds.push(b);
    }
    updateNav();
  }
  function chooseHundred(index){
    if(state.hundred||state.hundredRunning)return;
    const car=math.randomIndex(N);
    state.hundred=math.roundWith(N,car,index);
    hundreds.forEach((b,i)=>{b.disabled=i!==index;b.classList.toggle('picked',i===index);});
    $('hundredCounter').textContent='UNE PORTE CHOISIE';
    $('hundredMessage').textContent='Porte '+(index+1)+' choisie ! Notre animateur sait où se trouve la voiture. Il va ouvrir 98 portes perdantes.';
    $('reveal98').hidden=false;musical('tap');
  }
  function exposeHundredDoor(index){
    const b=hundreds[index];
    if(!b||b.classList.contains('exposed'))return;
    b.classList.add('exposed');b.textContent='×';b.disabled=true;
    b.setAttribute('aria-label','Porte '+(index+1)+' : chèvre révélée');
    state.hundredOpened++;
    $('hundredCounter').textContent=state.hundredOpened+' / 98 CHÈVRES';
  }
  function finishHundredReveal(){
    if(state.hundredTimer){clearInterval(state.hundredTimer);state.hundredTimer=0;}
    if(!state.hundred)return;
    state.hundredRunning=false;
    state.hundred.opened.forEach(exposeHundredDoor);
    const alt=hundreds[state.hundred.alternative];
    alt.disabled=true;alt.classList.add('alternative');
    alt.setAttribute('aria-label','Porte '+(state.hundred.alternative+1)+' : autre porte encore fermée');
    $('hundredCounter').textContent='2 PORTES FERMÉES';
    $('hundredMessage').textContent='98 chèvres révélées ! Votre porte '+(state.hundred.chosen+1)+' ou l’autre porte '+(state.hundred.alternative+1)+' ?';
    $('skip98').hidden=true;$('reveal98').hidden=true;$('hundredDecision').hidden=false;
    musical('goat');
  }
  $('reveal98').addEventListener('click',()=>{
    if(!state.hundred||state.hundredRunning||state.hundredOpened)return;
    $('reveal98').hidden=true;$('skip98').hidden=false;
    state.hundredRunning=true;musical('suspense');
    if(quiet()){finishHundredReveal();return;}
    let i=0;
    state.hundredTimer=setInterval(()=>{
      for(let j=0;j<2&&i<98;j++,i++)exposeHundredDoor(state.hundred.opened[i]);
      if(i>=98)finishHundredReveal();
    },42);
  });
  $('skip98').addEventListener('click',finishHundredReveal);
  function resolveHundred(tactic){
    if(!state.hundred||state.hundredRunning||state.hundredOpened!==98||state.hundredFinished)return;
    state.hundredFinished=true;
    const r=state.hundred,choice=tactic==='stay'?r.chosen:r.alternative,won=choice===r.car;
    hundreds.forEach((b,i)=>{
      b.disabled=true;
      if(i===r.car){b.classList.remove('exposed');b.classList.add('winner');b.textContent='🚗';b.setAttribute('aria-label','Porte '+(i+1)+' : voiture');}
    });
    $('hundredDecision').hidden=true;
    $('hundredCounter').textContent=won?'VOITURE GAGNÉE !':'UNE CHÈVRE…';
    $('hundredMessage').textContent='Vous avez '+(tactic==='stay'?'gardé la porte':'changé de porte')+'. '+(won?'Bravo !':'Une autre décision aurait gagné cette fois.');
    $('hundredResultTitle').textContent=won?'JACKPOT SUR 100 PORTES !':'LA CHÈVRE PREND SA REVANCHE';
    $('hundredResultBody').textContent='Votre choix final : porte '+(choice+1)+'. Voiture : porte '+(r.car+1)+'. La probabilité de gagner en changeant était de 99 %, mais aucun tirage individuel n’est garanti.';
    $('hundredResults').hidden=false;
    musical(won?'win':'lose');updateNav();
  }
  $('stay100').addEventListener('click',()=>resolveHundred('stay'));
  $('switch100').addEventListener('click',()=>resolveHundred('switch'));
  $('replay100').addEventListener('click',()=>{setupHundred();$('hundredWall').scrollIntoView({block:'center',behavior:quiet()?'instant':'smooth'});});
  $('toBackstage').addEventListener('click',()=>{if(state.hundredFinished)advance(5);});

  document.querySelectorAll('[data-mode]').forEach(button=>button.addEventListener('click',()=>{
    state.mode=button.dataset.mode==='random'?'random':'classic';
    document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===state.mode)));
    $('modeDescription').textContent=state.mode==='classic'
      ?'Il sait où est la voiture et ouvre toujours une chèvre. Les deux stratégies peuvent toujours être comparées.'
      :'Il choisit une des deux autres portes au hasard. Il risque d’ouvrir la voiture ! On compare les stratégies seulement quand il révèle une chèvre.';
    $('rulesOutput').hidden=true;state.rulesCalculated=false;musical('tap');
  }));
  $('runRules').addEventListener('click',()=>{
    let result,eligible,spoiled,stay,switchWins;
    if(state.mode==='classic'){
      result=math.simulate(1000);
      eligible=result.count;spoiled=0;stay=result.stay;switchWins=result.switch;
    }else{
      result=math.simulateRandomHost(1000);
      eligible=result.eligible;spoiled=result.spoiled;stay=result.stay;switchWins=result.switch;
    }
    $('ruleEligible').textContent=eligible+' / 1 000';
    $('ruleSpoiled').textContent=String(spoiled);
    $('ruleStay').textContent=eligible?safePercent(stay/eligible):'—';
    $('ruleSwitch').textContent=eligible?safePercent(switchWins/eligible):'—';
    $('ruleInsight').textContent=state.mode==='classic'
      ?'La règle classique rend le changement avantageux : environ deux chances sur trois. Les résultats observés fluctuent autour de cette proportion.'
      :'L’animateur ignorant dévoile parfois la voiture et interrompt la manche. Parmi les manches où il a dévoilé une chèvre, conserver ou changer devient équivalent à long terme : environ 50 % chacun.';
    $('rulesOutput').hidden=false;state.rulesCalculated=true;musical('win');
  });

  $('restart').addEventListener('click',()=>{
    if(state.duelFrame)cancelAnimationFrame(state.duelFrame);
    if(state.hundredTimer)clearInterval(state.hundredTimer);
    state.unlocked=0;state.round=null;state.opened=false;state.history=[];
    state.duel=null;state.duelFinished=false;state.duelProgress=0;state.duelFrame=0;
    state.hundred=null;state.hundredOpened=0;state.hundredRunning=false;state.hundredFinished=false;state.hundredTimer=0;
    state.mode='classic';state.rulesCalculated=false;
    $('roundHistory').querySelector('#historyRows').textContent='Aucune manche pour l’instant.';
    $('pickMessage').textContent='« Faites votre choix, cher public ! Et surtout… faites-le avec conviction ! »';
    $('hostMessage').textContent='« Hmm… si j’ouvrais une petite porte, juste pour le spectacle ? »';
    $('hostOpen').hidden=false;$('decisionZone').hidden=true;
    $('simTheory').hidden=true;$('simStatus').textContent='L’ordinateur attend votre signal.';
    $('runSim').disabled=false;$('runSim').textContent='▶ SIMULER 100 PARTIES';$('skipSim').hidden=true;
    updateDuel(0);
    $('rulesOutput').hidden=true;
    document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode==='classic')));
    $('modeDescription').textContent='Il sait où est la voiture et ouvre toujours une chèvre. Les deux stratégies peuvent toujours être comparées.';
    renderFirstPick();renderRevealDoors();setupHundred();
    go(0);
  });
  setupHundred();
  renderFirstPick();
  renderRevealDoors();
  go(0,false);
})();

(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const screens = [...document.querySelectorAll('[data-stage]')];
  const jumpButtons = [...document.querySelectorAll('[data-jump]')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clues = {
    wass: {icon:'🧍',label:'Wass : squames humaines',copy:'Les êtres humains perdent des squames. Certains chiens ont présenté une réactivité à des extraits de squames humaines. Aucune preuve contre Wass.'},
    carpet: {icon:'🛋️',label:'Tapis : poussière et acariens',copy:'Les acariens sont une piste environnementale classique. Leur présence ne prouve pas qu’ils causent des symptômes.'},
    bowl: {icon:'🥣',label:'Gamelle : alimentation',copy:'Une réaction alimentaire peut être en cause. Un vétérinaire peut proposer un protocole alimentaire contrôlé.'},
    petbed: {icon:'🪳',label:'Panier : puces et parasites',copy:'Les puces et les parasites sont à rechercher avant de conclure à une maladie atopique.'},
    plant: {icon:'🪴',label:'Plante : pollens',copy:'Les pollens sont une piste possible, mais leur rôle dépend de l’histoire des symptômes.'}
  };
  let current=0,unlocked=0,pet='dog',sneezeCount=0,microAnswer='',scanned=false,quizAnswer='';
  let investigated=new Set(),tokens=new Set();
  document.body.classList.add('enhanced');

  function updateHud(){
    $('hudStep').textContent=String(current+1).padStart(2,'0')+' / 06';
    $('stepCounter').textContent=String(current+1).padStart(2,'0')+' / 06';
    $('hudClues').innerHTML=investigated.size+' <span>/ 5</span>';
    $('hudBar').style.width=(investigated.size*20)+'%';
    jumpButtons.forEach((b,i)=>{b.disabled=i>unlocked;if(i===current)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
    $('previous').disabled=current===0;
    $('next').hidden=current===screens.length-1;
    const requirements=[sneezeCount>0,investigated.size===5,microAnswer==='dander',scanned,quizAnswer==='sensitized',tokens.size===3];
    $('next').disabled=!requirements[current];
    $('next').title=requirements[current]?'Poursuivre':'Terminez cette interaction pour continuer';
  }
  function go(index,focus=true){
    if(!Number.isInteger(index)||index<0||index>=screens.length||index>unlocked)return;
    current=index;
    screens.forEach((screen,i)=>{screen.hidden=i!==index;screen.classList.toggle('active',i===index);});
    updateHud();
    if(focus){
      $('h-'+(index+1)).focus({preventScroll:true});
      const top=$('jeu').getBoundingClientRect().top+window.scrollY-(window.innerWidth<681?12:22);
      window.scrollTo({top,behavior:document.body.classList.contains('no-motion')||reducedMotion.matches?'instant':'smooth'});
    }
  }
  $('start').addEventListener('click',()=>go(0));
  $('previous').addEventListener('click',()=>go(current-1));
  $('next').addEventListener('click',()=>{if($('next').disabled||current===5)return;unlocked=Math.max(unlocked,current+1);go(current+1);});
  jumpButtons.forEach(b=>b.addEventListener('click',()=>go(Number(b.dataset.jump))));
  $('motionToggle').addEventListener('click',()=>{
    const quiet=document.body.classList.toggle('no-motion');
    $('motionToggle').setAttribute('aria-pressed',String(quiet));
    $('motionToggle').textContent=quiet?'EFFETS : OFF':'EFFETS : ON';
  });

  function selectPet(value){
    if(value!=='dog'&&value!=='cat')return;
    pet=value;
    document.querySelectorAll('[data-pet]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pet===value)));
    const animal=value==='dog'?'🐶':'🐱';
    $('animalFace').textContent=animal;
    $('animalFace').setAttribute('aria-label','Toma, représenté en '+(value==='dog'?'chien':'chat')+' cartoon');
    $('judgeAnimal').textContent=animal;
    $('speciesNote').textContent=value==='dog'?
      'Les études citées concernent des chiens : elles décrivent une réactivité à certains extraits, pas une allergie prouvée de Toma à Wass.':
      'Attention : la recherche citée concerne des chiens, pas des chats. Elle ne démontre pas que Toma est allergique aux squames humaines.';
  }
  document.querySelectorAll('[data-pet]').forEach(b=>b.addEventListener('click',()=>selectPet(b.dataset.pet)));
  $('sneeze').addEventListener('click',()=>{
    sneezeCount++;
    $('sneezeSpeech').textContent=['« ATCHOOOO !!! »','« ENCORE ??? »','« Très suspect, cet humain. »'][Math.min(2,sneezeCount-1)];
    const frame=document.querySelector('.sneeze-box');
    frame.classList.remove('has-sneezed');
    void frame.offsetWidth;
    frame.classList.add('has-sneezed');
    $('sneezeResult').textContent='ENQUÊTE DÉBLOQUÉE : Wass était là quand Toma a éternué. Ce n’est pas un diagnostic !';
    updateHud();
  });

  document.querySelectorAll('[data-clue]').forEach(b=>b.addEventListener('click',()=>{
    const key=b.dataset.clue;
    if(!Object.hasOwn(clues,key))return;
    investigated.add(key);
    b.setAttribute('aria-pressed','true');
    const clue=clues[key], target=$('clueOutput');
    target.replaceChildren();
    const badge=document.createElement('span');badge.className='sticker lemon';badge.textContent='INDICE '+investigated.size+' / 5';
    const heading=document.createElement('h3');heading.textContent=clue.icon+' '+clue.label;
    const body=document.createElement('p');body.textContent=clue.copy;
    target.append(badge,heading,body);
    if(investigated.size===5){const done=document.createElement('p');done.style.marginTop='10px';done.style.fontWeight='900';done.textContent='★ TOUS LES INDICES TROUVÉS ! Le microscope est débloqué.';target.append(done);}
    updateHud();
  }));
  $('zoom').addEventListener('input',()=>{
    const value=Number($('zoom').value);$('zoomValue').textContent='×'+value;
    document.querySelectorAll('.particle').forEach((p,i)=>{
      const offsets=[1,-1,.7,-.7];
      p.style.transform='scale('+(1+(value-1)*.23)+') translate('+((value-1)*offsets[i]*8)+'px,'+((value-1)*offsets[i]*-5)+'px)';
    });
  });
  document.querySelectorAll('[data-particle]').forEach(b=>b.addEventListener('click',()=>{
    microAnswer=b.dataset.particle;
    document.querySelectorAll('[data-particle]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    $('microFeedback').textContent=microAnswer==='dander'?
      'SCIENCE UNLOCKED ✳ Une squame est un fragment de peau. Certains extraits de squames humaines sont testés chez le chien.':
      'Pas tout à fait : le pollen vient des plantes et l’acarien est un animal microscopique. Cherche un fragment de peau.';
    updateHud();
  }));
  $('scan').addEventListener('click',()=>{
    scanned=true;$('archive').hidden=false;
    $('labStatus').textContent='RÉACTIVITÉ DOCUMENTÉE';
    $('scan').textContent='ARCHIVES CONSULTÉES ✓';$('scan').disabled=true;
    selectPet(pet);updateHud();
  });
  document.querySelectorAll('[data-answer]').forEach(b=>b.addEventListener('click',()=>{
    quizAnswer=b.dataset.answer;
    document.querySelectorAll('[data-answer]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    $('quizFeedback').textContent=quizAnswer==='sensitized'?
      '✓ BON RAISONNEMENT. Une réactivité à l’extrait est constatée ; la cause des symptômes reste à établir par l’examen clinique.':
      'NOT SO FAST ! Une réaction positive ne suffit pas à désigner Wass comme responsable. Tu peux modifier ta réponse.';
    updateHud();
  }));
  document.querySelectorAll('[data-token]').forEach(b=>b.addEventListener('click',()=>{
    const key=b.dataset.token;if(tokens.has(key))tokens.delete(key);else tokens.add(key);
    b.setAttribute('aria-pressed',String(tokens.has(key)));
    if(tokens.size===3){
      $('finalVerdict').innerHTML='<strong>WASS : INSUFFISANCE DE PREUVES.</strong><p>Une réactivité aux squames humaines est documentée chez certains chiens. Mais cela ne suffit pas à affirmer que Wass provoque les symptômes de Toma. CASE CLOSED… MAYBE !</p>';
      $('closingNote').hidden=false;
    }else{
      $('finalVerdict').innerHTML='<strong>VERDICT EN ATTENTE…</strong><p>Pièces examinées : '+tokens.size+' / 3. Le tribunal scientifique refuse les raccourcis.</p>';
      $('closingNote').hidden=true;
    }
    updateHud();
  }));
  $('restart').addEventListener('click',()=>{
    current=0;unlocked=0;sneezeCount=0;investigated=new Set();microAnswer='';scanned=false;quizAnswer='';tokens=new Set();
    document.querySelectorAll('[data-clue],[data-particle],[data-answer],[data-token]').forEach(b=>b.setAttribute('aria-pressed','false'));
    $('sneezeSpeech').textContent='« Rien à signaler. »';
    $('sneezeResult').textContent='Appuie sur le bouton : cet éternuement fictif déclenche l’enquête. Il ne prouve aucune allergie.';
    document.querySelector('.sneeze-box').classList.remove('has-sneezed');
    $('clueOutput').innerHTML='<span class="sticker lemon">NO CLUES YET</span><h3>Inspecte les cinq suspects.</h3><p>Chaque découverte complétera ton dossier.</p>';
    $('zoom').value='2';$('zoomValue').textContent='×2';
    document.querySelectorAll('.particle').forEach(p=>{p.style.transform='';});
    $('microFeedback').textContent='Choisis le bon élément pour ajouter l’indice scientifique.';
    $('archive').hidden=true;$('labStatus').textContent='EN ATTENTE…';$('scan').disabled=false;
    $('scan').textContent='LANCER LE SCANNER ⚡';
    $('quizFeedback').textContent='Le chat du labo attend une conclusion prudente…';
    $('finalVerdict').innerHTML='<strong>VERDICT EN ATTENTE…</strong><p>Réunis les trois pièces.</p>';
    $('closingNote').hidden=true;selectPet(pet);go(0);
  });
  selectPet('dog');
  go(0,false);
})();
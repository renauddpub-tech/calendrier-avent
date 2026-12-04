(() => {
  'use strict';
  const scenes = [...document.querySelectorAll('[data-scene]')];
  const byId = id => document.getElementById(id);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const states = [
    { date: '24 AVRIL 1974 · LISBONNE', time: '22:55', station: 'Une chanson. Un rendez-vous.', track: 'E Depois do Adeus', artist: 'Paulo de Carvalho', needle: 50, caption: 'Ouverture', next: 'Allumer le poste' },
    { date: '6 AVRIL 1974 · BRIGHTON', time: '3 PTS', station: 'Eurovision · finale', track: 'E Depois do Adeus', artist: 'Paulo de Carvalho', needle: 2, caption: 'Le concours', next: 'Dix-huit jours plus tard' },
    { date: '24 AVRIL 1974 · LISBONNE', time: '22:55', station: 'Emissores Associados de Lisboa', track: 'E Depois do Adeus', artist: 'Paulo de Carvalho', needle: 50, caption: 'Le premier signal', next: 'À 00 h 20' },
    { date: '25 AVRIL 1974 · LISBONNE', time: '00:20', station: 'Rádio Renascença · Limite', track: 'Grândola, Vila Morena', artist: 'José Afonso', needle: 98, caption: 'Le second signal', next: 'Dans les coulisses' },
    { date: '25 AVRIL 1974 · PORTUGAL', time: '25.04', station: 'Derrière les signaux, une organisation', track: 'Deux chansons, une nuit', artist: 'Le Mouvement des forces armées', needle: 98, caption: 'Dans les coulisses', next: 'Reconstituer la nuit' },
    { date: '24–25 AVRIL 1974', time: 'À VOUS', station: 'Retrouver les deux rendez-vous', track: 'Le message est passé', artist: 'Une chanson peut devenir un code', needle: 98, caption: 'Épilogue', next: 'Revenir au début' }
  ];
  let current = 0;
  const answers = new Set();
  function showScene(index, focus = true) {
    if (!Number.isInteger(index) || index < 0 || index >= scenes.length) return;
    current = index;
    document.body.dataset.chapter = String(index);
    scenes.forEach((scene, i) => {
      scene.hidden = i !== index;
      scene.classList.remove('is-entering');
    });
    scenes[index].classList.add('is-entering');
    const state = states[index];
    byId('readoutDate').textContent = state.date;
    byId('readoutTime').textContent = state.time;
    byId('station').textContent = state.station;
    byId('track').textContent = state.track;
    byId('artist').textContent = state.artist;
    byId('needle').style.left = `${state.needle}%`;
    byId('chapterCaption').textContent = state.caption;
    byId('stepCount').textContent = `${index + 1} / ${scenes.length}`;
    byId('next').textContent = state.next;
    byId('radio').classList.toggle('is-on', index > 0);
    byId('pilot').textContent = index > 0 ? 'EN MÉMOIRE' : 'EN VEILLE';
    byId('power').setAttribute('aria-label', index > 0 ? 'Revenir au début du récit' : 'Allumer le poste');
    byId('storyControls').hidden = index === 0;
    document.querySelectorAll('[data-go]').forEach(button => {
      if (Number(button.dataset.go) === index) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    if (focus) {
      byId(`title-${index}`).focus({ preventScroll: true });
      const top = window.innerWidth <= 650 ? byId('story').getBoundingClientRect().top + window.scrollY - 24 : document.querySelector('.experience').getBoundingClientRect().top + window.scrollY - 24;
      window.scrollTo({ top, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    }
  }
  byId('start').addEventListener('click', () => showScene(1));
  byId('power').addEventListener('click', () => showScene(current === 0 ? 1 : 0));
  byId('previous').addEventListener('click', () => showScene(current - 1));
  byId('next').addEventListener('click', () => showScene(current === scenes.length - 1 ? 0 : current + 1));
  document.querySelectorAll('[data-go]').forEach(button => button.addEventListener('click', () => showScene(Number(button.dataset.go))));
  document.querySelectorAll('[data-listener]').forEach(button => button.addEventListener('click', () => {
    const code = button.dataset.listener === 'code';
    document.querySelectorAll('[data-listener]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    byId('interpretation').classList.toggle('code', code);
    byId('listenerLabel').textContent = code ? 'CE QUI ÉTAIT CONVENU' : 'CE QUI EST DIFFUSÉ';
    byId('listenerText').textContent = code ? 'Pour les militaires prévenus, cette diffusion signifie que les unités concernées doivent se préparer. Le rendez-vous avait été fixé à l’avance.' : 'Une ballade romantique déjà connue. Rien, dans son apparence, n’annonce une opération militaire.';
    byId('listenerSignal').textContent = code ? 'Préparez-vous.' : 'Une chanson à l’antenne.';
    byId('interpretation').classList.remove('flash');
    requestAnimationFrame(() => byId('interpretation').classList.add('flash'));
  }));
  byId('revealSecond').addEventListener('click', () => {
    const open = byId('secondMessage').hidden;
    byId('secondMessage').hidden = !open;
    byId('revealSecond').setAttribute('aria-expanded', String(open));
    byId('revealSecond').textContent = open ? 'Masquer la consigne' : 'Révéler la consigne';
    if (open) byId('secondMessage').classList.add('flash');
  });
  function revealEnding() {
    byId('epilogue').hidden = false;
    byId('showEnding').hidden = true;
    byId('epilogue').classList.add('is-entering');
    byId('epilogue').querySelector('.scene-label').textContent = answers.size === 2 ? 'Vous avez retrouvé les deux signaux.' : 'Deux chansons, deux rendez-vous.';
  }
  document.querySelectorAll('[data-answer]').forEach(button => button.addEventListener('click', () => {
    const question = button.dataset.answer;
    const correct = button.dataset.song === (question === 'first' ? 'adeus' : 'grandola');
    document.querySelectorAll(`[data-answer="${question}"]`).forEach(b => {
      b.classList.remove('correct', 'incorrect');
      b.setAttribute('aria-pressed', String(b === button));
    });
    button.classList.add(correct ? 'correct' : 'incorrect');
    const feedback = byId(`feedback-${question}`);
    if (correct) {
      answers.add(question);
      feedback.textContent = question === 'first' ? 'Oui. À 22 h 55, la chanson de Paulo de Carvalho invite à se préparer.' : 'Oui. À 00 h 20, la chanson de José Afonso confirme l’opération.';
    } else {
      answers.delete(question);
      feedback.textContent = question === 'first' ? 'Ce morceau intervient ensuite, à 00 h 20. Essayez l’autre chanson.' : 'Ce morceau est le premier signal, à 22 h 55. Essayez l’autre chanson.';
    }
    if (answers.size === 2) revealEnding();
    else if (!byId('epilogue').hidden) byId('epilogue').querySelector('.scene-label').textContent = 'Deux chansons, deux rendez-vous.';
  }));
  byId('showEnding').addEventListener('click', revealEnding);
  const viewer = byId('archiveViewer');
  let archiveTrigger = null;
  document.querySelectorAll('[data-archive]').forEach(link => link.addEventListener('click', event => {
    if (!viewer || typeof viewer.showModal !== 'function') return;
    event.preventDefault();
    const figure = link.closest('figure');
    const image = link.querySelector('img');
    archiveTrigger = link;
    byId('viewerImage').src = link.href;
    byId('viewerImage').alt = image.alt;
    const caption = figure.querySelector('figcaption');
    byId('viewerCaption').replaceChildren(...Array.from(caption.childNodes).map(node => node.cloneNode(true)));
    viewer.showModal();
  }));
  byId('closeArchive').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
  viewer.addEventListener('close', () => { if (archiveTrigger) archiveTrigger.focus({preventScroll:true}); });
  byId('secondMessage').hidden = true;
  byId('epilogue').hidden = true;
  showScene(0, false);
})();

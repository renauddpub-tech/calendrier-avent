(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const scenes = [...document.querySelectorAll('[data-scene]')];
  const archives = [...$('archive-list').querySelectorAll('details')];
  const observationGroup = $('observations');
  const performanceGroup = $('performances');
  const montageGroup = $('montages');
  const evidenceGroup = $('evidence');
  const seen = new Set();
  const observations = {
    look: 'Le regard dure assez longtemps pour devenir un numéro à lui seul.',
    sweep: 'Le geste prend les proportions d’un grand final.',
    bow: 'La salle attend la fin. L’artiste joue avec cette attente.'
  };
  const evidence = {
    chronology: 'Oui. Les dates établissent leur proximité. Cette proximité a nourri le récit qui relie les deux événements.',
    causality: 'C’est la version que raconte la légende. Les historiens disposent de peu de traces contemporaines pour étayer ce lien. La proximité des dates, elle, est documentée.'
  };
  let firstChoice = '';
  let performance = '';
  let current = '1';
  let audio;
  let soundOn = false;

  if (window.AudioContext) {
    $('sound').hidden = false;
    $('sound').addEventListener('click', async () => {
      audio ??= new AudioContext();
      soundOn = !soundOn;
      try {
        if (soundOn) await audio.resume();
        else await audio.suspend();
      } catch {
        soundOn = false;
      }
      $('sound').setAttribute('aria-pressed', String(soundOn));
      $('sound-label').textContent = soundOn ? 'Son activé' : 'Son coupé';
    });
  }

  function applaud() {
    if (!soundOn || audio.state !== 'running') return;
    const duration = 1.35;
    const buffer = audio.createBuffer(1, Math.round(audio.sampleRate * duration), audio.sampleRate);
    const data = buffer.getChannelData(0);
    // Brief noise bursts with different offsets give the impression of several loose claps.
    for (let clap = 0; clap < 25; clap += 1) {
      const offset = Math.floor((clap * .045 + Math.random() * .16) * audio.sampleRate);
      const length = Math.min(data.length - offset, Math.floor(.047 * audio.sampleRate));
      for (let index = 0; index < length; index += 1) {
        const level = Math.exp(-5 * index / length) * .17 * (1 - clap / 36);
        data[offset + index] += (Math.random() * 2 - 1) * level;
      }
    }
    const source = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2600;
    source.buffer = buffer;
    source.connect(filter).connect(audio.destination);
    source.addEventListener('ended', () => { source.disconnect(); filter.disconnect(); });
    source.start();
  }

  const theatre = createTheatre($('stage'), {
    intertitle: $('intertitle'),
    caption: $('stage-label'),
    comparison: $('comparison-label'),
    frameButton: $('frame-next'),
    applaud
  });

  function press(group, selected) {
    for (const button of group.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button === selected));
    }
  }

  function play(view, options) {
    $('theatre').scrollIntoView({ block: 'nearest' });
    theatre.play(view, options);
  }

  function enter(number) {
    current = number;
    $('theatre').dataset.screen = number;
    const scene = $('scene-' + number);
    for (const panel of scenes) panel.hidden = panel !== scene;
    $('progress-label').textContent = number === 'bonus' ? 'En coulisses' : `Scène ${number} sur 6`;
    $('progress-bar').hidden = number === 'bonus';
    if (number !== 'bonus') $('progress-bar').value = Number(number);
    scene.querySelector('h1, h2').focus({ preventScroll: true });
    if (number === '2') theatre.show();
    if (number === '3') theatre.show('drag', 'look');
    if (number === '4') theatre.show('wide', 'base', seen.size, 3250);
    if (number === '5') {
      $('earlier-observation').textContent = firstChoice;
      press(montageGroup, montageGroup.querySelector('[data-clip="base"]'));
      play('base');
    }
    if (number === '6') play('reverse');
    if (number === 'bonus') theatre.show('reverse', 'base', 3, 1100);
    if (number === '2' || number === '3' || number === '4' || number === 'bonus') {
      scene.scrollIntoView({ block: 'nearest' });
    }
  }

  document.querySelectorAll('[data-go]').forEach((button) => {
    button.addEventListener('click', () => enter(button.dataset.go));
  });

  $('start').addEventListener('click', () => {
    $('start').hidden = $('cover').hidden = true;
    $('stage').hidden = $('progress').hidden = false;
    $('picture').classList.add('is-opening');
    $('title-1').focus({ preventScroll: true });
    play('base', { done: () => { $('first-choice').hidden = false; } });
  });
  $('first-replay').addEventListener('click', () => play('base'));
  observationGroup.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    firstChoice = button.textContent;
    press(observationGroup, button);
    $('past-next').disabled = false;
  });

  function insertCard() {
    if (current !== '2') return;
    $('drop-zone').textContent = 'Carte insérée';
    $('drop-zone').classList.add('is-inserted');
    $('bio-details').hidden = false;
    play('base', { card: true });
  }

  $('bio-card').addEventListener('click', insertCard);
  $('bio-replay').addEventListener('click', () => play('base', { card: true }));
  $('bio-card').addEventListener('dragstart', (event) => {
    event.dataTransfer.setData('text/plain', '1950');
    event.dataTransfer.effectAllowed = 'copy';
  });
  $('drop-zone').addEventListener('dragover', (event) => {
    event.preventDefault();
    $('drop-zone').classList.add('is-over');
  });
  $('drop-zone').addEventListener('dragleave', () => $('drop-zone').classList.remove('is-over'));
  $('drop-zone').addEventListener('drop', (event) => {
    event.preventDefault();
    $('drop-zone').classList.remove('is-over');
    if (event.dataTransfer.getData('text/plain') === '1950') insertCard();
  });

  performanceGroup.addEventListener('click', (event) => {
    const button = event.target.closest('[data-pose]');
    if (!button) return;
    performance = button.dataset.pose;
    press(performanceGroup, button);
    const label = $('pose-note');
    label.hidden = false;
    label.textContent = observations[performance];
    $('drag-details').hidden = false;
    play('drag', { pose: performance });
  });
  $('compare').addEventListener('click', () => play('compare', { pose: performance }));

  archives.forEach((card) => card.addEventListener('toggle', () => {
    if (!card.open || current !== '4') return;
    seen.add(card);
    theatre.show('wide', 'base', seen.size, 3320);
    $('review-next').disabled = seen.size !== archives.length;
  }));

  montageGroup.addEventListener('click', (event) => {
    const button = event.target.closest('[data-clip]');
    if (!button) return;
    press(montageGroup, button);
    const view = button.dataset.clip;
    if (view === 'bio') play('base', { card: true });
    else play(view, { pose: view === 'drag' ? performance : 'base' });
  });
  evidenceGroup.addEventListener('click', (event) => {
    const button = event.target.closest('[data-answer]');
    if (!button) return;
    press(evidenceGroup, button);
    const response = $('evidence-note');
    response.hidden = false;
    response.textContent = evidence[button.dataset.answer];
  });

  $('restart').addEventListener('click', () => {
    theatre.stop();
    current = '1';
    firstChoice = performance = '';
    seen.clear();
    for (const card of archives) card.open = false;
    for (const group of [observationGroup, performanceGroup, evidenceGroup]) press(group, null);
    for (const id of ['stage', 'first-choice', 'bio-details', 'drag-details', 'pose-note', 'evidence-note', 'progress', 'frame-next', 'comparison-label']) $(id).hidden = true;
    $('start').hidden = $('cover').hidden = false;
    $('past-next').disabled = $('review-next').disabled = true;
    $('drop-zone').textContent = 'Avant le salut';
    $('drop-zone').classList.remove('is-inserted');
    $('picture').classList.remove('is-opening');
    $('stage-label').textContent = 'Illustration originale';
    enter('1');
    window.scrollTo(0, 0);
  });
})();

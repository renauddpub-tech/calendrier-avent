(() => {
  'use strict';

  const chapters = Array.from(document.querySelectorAll('.chapter'));
  const stepButtons = Array.from(document.querySelectorAll('[data-step-to]'));
  const previous = document.getElementById('previous-step');
  const next = document.getElementById('next-step');
  const finish = document.getElementById('finish-link');
  const status = document.getElementById('step-status');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let currentStep = 0;

  function setPressed(selector, attribute, value) {
    document.querySelectorAll(selector).forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset[attribute] === value));
    });
  }

  function animateWords(element) {
    if (reducedMotion.matches || typeof element.animate !== 'function') return;
    element.querySelectorAll('.word').forEach((word, index) => {
      if (typeof word.getAnimations === 'function') word.getAnimations().forEach((animation) => animation.cancel());
      word.animate([
        { opacity: 0, transform: 'translateY(7px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 250, delay: index * 35, easing: 'ease-out', fill: 'backwards' });
    });
  }

  function renderTranslation(element, lines, markedIndices = [], shouldAnimate = true) {
    const fragment = document.createDocumentFragment();
    lines.forEach((text) => {
      const line = document.createElement('span');
      line.className = 'translation-line';
      text.split(' ').forEach((textWord, index, words) => {
        const word = document.createElement('span');
        word.className = 'word' + (markedIndices.includes(index) ? ' marked-word' : '');
        word.textContent = textWord;
        line.appendChild(word);
        if (index < words.length - 1) line.appendChild(document.createTextNode(' '));
      });
      fragment.appendChild(line);
    });
    element.replaceChildren(fragment);
    if (shouldAnimate) animateWords(element);
  }

  function renderNote(element, { label, title, text }) {
    const fragment = document.createDocumentFragment();
    if (label) {
      const tag = document.createElement('p');
      tag.className = 'definition-tag';
      tag.textContent = label;
      fragment.appendChild(tag);
    }
    if (title) {
      const heading = document.createElement('h3');
      heading.textContent = title;
      fragment.appendChild(heading);
    }
    const paragraph = document.createElement('p');
    text.split(/([\u0600-\u06FF]+)/).filter(Boolean).forEach((part) => {
      if (/[\u0600-\u06FF]/.test(part)) {
        const persian = document.createElement('span');
        persian.lang = 'fa';
        persian.dir = 'rtl';
        persian.textContent = part;
        paragraph.appendChild(persian);
      } else paragraph.appendChild(document.createTextNode(part));
    });
    fragment.appendChild(paragraph);
    element.replaceChildren(fragment);
  }

  function setStep(index, { focus = true, updateHash = true, animate = true } = {}) {
    if (!Number.isInteger(index) || index < 0 || index >= chapters.length) return;
    currentStep = index;
    chapters.forEach((chapter, chapterIndex) => {
      chapter.hidden = chapterIndex !== index;
      chapter.classList.remove('is-entering');
    });
    stepButtons.forEach((button, buttonIndex) => {
      if (buttonIndex === index) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    previous.disabled = index === 0;
    next.hidden = index === chapters.length - 1;
    finish.hidden = index !== chapters.length - 1;
    status.textContent = 'Étape ' + (index + 1) + ' sur ' + chapters.length;
    if (updateHash) {
      const url = new URL(window.location.href);
      url.hash = 'etape-' + (index + 1);
      window.history.replaceState(null, '', url.href);
    }
    const chapter = chapters[index];
    if (animate && !reducedMotion.matches) chapter.classList.add('is-entering');
    if (focus) {
      chapter.querySelector('h2').focus({ preventScroll: true });
      chapter.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
    }
  }

  function chooseFirst(value, animate = true) {
    const translation = document.getElementById('first-translation');
    const label = document.getElementById('first-translation-label');
    const feedback = document.getElementById('first-feedback');
    setPressed('[data-first-choice]', 'firstChoice', value);
    if (value === 'context') {
      label.textContent = 'Deux traductions possibles';
      translation.classList.add('translation-pair');
      renderTranslation(translation, ['Il est médecin.', 'Elle est médecin.'], [0], animate);
      renderNote(feedback, {
        title: 'Oui, il manque le contexte.',
        text: 'Ces deux traductions sont possibles. La forme du pronom persan ne permet pas, à elle seule, de choisir entre « il » et « elle ».'
      });
      return;
    }
    label.textContent = 'Votre traduction';
    translation.classList.remove('translation-pair');
    renderTranslation(translation, [value === 'elle' ? 'Elle est médecin.' : 'Il est médecin.'], [0], animate);
    renderNote(feedback, {
      title: 'Une possibilité, pas une certitude.',
      text: 'Cette traduction peut convenir. L’autre aussi : sans contexte, la phrase persane ne précise pas le genre de la personne. Essayez l’autre proposition.'
    });
  }

  const wordDefinitions = {
    u: {
      label: 'u · Le pronom',
      title: 'Une troisième personne.',
      text: 'او est un pronom de troisième personne du singulier. Il ne marque pas la distinction entre masculin et féminin. Selon le contexte, il peut se traduire par « il » ou « elle ».'
    },
    pezeshk: {
      label: 'pezeshk · Le métier',
      title: 'La personne est médecin.',
      text: 'پزشک signifie « médecin ». Dans cette phrase, le mot indique un métier, sans préciser le genre de la personne.'
    },
    ast: {
      label: 'ast · Le verbe',
      title: 'Le verbe « être ».',
      text: 'است signifie ici « est ». Les exemples de cet atelier suivent la forme écrite standard du persan.'
    }
  };

  function chooseWord(value) {
    const definition = wordDefinitions[value];
    if (!definition) return;
    setPressed('[data-word]', 'word', value);
    renderNote(document.getElementById('word-feedback'), definition);
  }

  function chooseAgreement(value, animate = true) {
    const feminine = value === 'elle';
    setPressed('[data-agreement]', 'agreement', value);
    renderTranslation(document.getElementById('agreement-translation'), [feminine ? 'Elle est venue.' : 'Il est venu.'], [0, 2], animate);
    renderNote(document.getElementById('agreement-feedback'), {
      title: feminine ? 'Elle · venue' : 'Il · venu',
      text: feminine
        ? 'Le pronom et le participe passé sont au féminin dans cette traduction française. La phrase persane n’a pas changé.'
        : 'Le pronom et le participe passé sont au masculin dans cette traduction française. La phrase persane n’a pas changé.'
    });
  }

  function chooseScene(value, animate = true) {
    const sceneA = value === 'a';
    setPressed('[data-scene]', 'scene', value);
    document.getElementById('context-translation-label').textContent = 'Traduction · Scène ' + (sceneA ? 'A' : 'B');
    renderTranslation(document.getElementById('context-translation'), [sceneA ? 'Elle est médecin.' : 'Il est médecin.'], [0], animate);
    renderNote(document.getElementById('scene-feedback'), {
      label: 'Scène ' + (sceneA ? 'A' : 'B') + ' · Fiction pédagogique',
      title: 'Le contexte précise « ' + (sceneA ? 'elle' : 'il') + ' ».',
      text: sceneA
        ? 'Dans cette scène, la personne dont on parle utilise « elle » en français. La traduction est donc : « Elle est médecin. »'
        : 'Dans cette autre scène, une autre personne utilise « il » en français. La traduction est donc : « Il est médecin. »'
    });
  }

  stepButtons.forEach((button) => button.addEventListener('click', () => setStep(Number(button.dataset.stepTo))));
  previous.addEventListener('click', () => setStep(currentStep - 1));
  next.addEventListener('click', () => setStep(currentStep + 1));
  document.querySelectorAll('[data-first-choice]').forEach((button) => button.addEventListener('click', () => chooseFirst(button.dataset.firstChoice)));
  document.querySelectorAll('[data-word]').forEach((button) => button.addEventListener('click', () => chooseWord(button.dataset.word)));
  document.querySelectorAll('[data-agreement]').forEach((button) => button.addEventListener('click', () => chooseAgreement(button.dataset.agreement)));
  document.querySelectorAll('[data-scene]').forEach((button) => button.addEventListener('click', () => chooseScene(button.dataset.scene)));

  document.getElementById('restart').addEventListener('click', () => {
    setPressed('[data-first-choice]', 'firstChoice', '');
    document.getElementById('first-translation-label').textContent = 'Votre traduction';
    const firstTranslation = document.getElementById('first-translation');
    firstTranslation.classList.remove('translation-pair');
    renderTranslation(firstTranslation, ['… est médecin.'], [], false);
    renderNote(document.getElementById('first-feedback'), { text: 'Faites un premier choix. Vous pourrez essayer les autres.' });
    setPressed('[data-word]', 'word', '');
    renderNote(document.getElementById('word-feedback'), {
      label: 'À explorer', title: 'Commencez par un mot.',
      text: 'Le pronom, le métier ou le verbe : chaque mot joue un rôle différent.'
    });
    chooseAgreement('il', false);
    chooseScene('a', false);
    setStep(0);
  });

  function revealSource(id, focus) {
    const target = document.getElementById(id);
    if (!target || !target.closest('#sources')) return false;
    document.getElementById('sources').open = true;
    if (focus) {
      target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
    }
    return true;
  }

  document.querySelectorAll('a[href^="#source-"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const id = link.getAttribute('href').slice(1);
      if (!revealSource(id, true)) return;
      event.preventDefault();
      const url = new URL(window.location.href);
      url.hash = id;
      window.history.replaceState(null, '', url.href);
    });
  });

  window.addEventListener('hashchange', () => {
    const match = window.location.hash.match(/^#etape-([1-5])$/);
    if (match) setStep(Number(match[1]) - 1, { updateHash: false });
    else revealSource(window.location.hash.slice(1), true);
  });

  document.querySelectorAll('[data-interactive]').forEach((element) => { element.hidden = false; });
  document.body.classList.add('enhanced');
  const initialStep = window.location.hash.match(/^#etape-([1-5])$/);
  setStep(initialStep ? Number(initialStep[1]) - 1 : 0, { focus: false, updateHash: false, animate: false });
  if (window.location.hash.startsWith('#source-')) revealSource(window.location.hash.slice(1), true);
})();

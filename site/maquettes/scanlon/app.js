(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const chapters = [...document.querySelectorAll('[data-chapter]')];
  const steps = [...document.querySelectorAll('[data-step]')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const experience = $('parcours');
  const decisions = {
    erase: {
      label: 'Effacer le souvenir',
      feedback: 'Vous privilégiez la réduction immédiate de la souffrance. Mais Camille pourrait objecter qu’on a modifié un aspect intime de sa vie sans lui demander.',
      score: '+95', comfort: 'TRÈS ÉLEVÉ', consent: 'NON DEMANDÉ', meter: 95
    },
    keep: {
      label: 'Ne rien effacer',
      feedback: 'Vous refusez d’intervenir sans autorisation. Cela évite de décider à la place de Camille, mais ne résout pas la souffrance qu’elle pourrait souhaiter atténuer.',
      score: '+10', comfort: 'FAIBLE', consent: 'PAS D’INTERVENTION', meter: 10
    },
    ask: {
      label: 'Demander son avis',
      feedback: 'Vous choisissez de rendre la décision à Camille. Ce choix ne garantit pas la disparition de sa souffrance, mais prend en compte son autonomie.',
      score: '+62', comfort: 'INCERTAIN', consent: 'À RECUEILLIR', meter: 62
    }
  };
  const voices = {
    camille: {
      quote: 'Si vous avez modifié ma mémoire sans me demander, comment puis-je encore vous faire confiance ?',
      label: '— Camille, objection possible',
      analysis: 'Une personne peut raisonnablement objecter qu’on modifie son histoire personnelle sans lui laisser de choix.'
    },
    agent: {
      quote: 'Si je pouvais éviter une souffrance importante, n’aurais-je pas une raison d’intervenir ?',
      label: '— L’agent du bonheur, justification possible',
      analysis: 'Le soulagement de la souffrance est une raison importante. Reste à savoir si elle permet de passer outre le consentement de la personne concernée.'
    },
    voisin: {
      quote: 'Je voudrais que l’on m’aide quand je souffre. Mais pas qu’on change ma mémoire en secret.',
      label: '— Une voisine, objection possible',
      analysis: 'L’enjeu n’oppose pas nécessairement aide et respect : une règle peut prévoir de proposer une aide et d’en discuter.'
    }
  };
  const rules = {
    score: 'Cette règle accorde tout le pouvoir au calcul. Une personne pourrait raisonnablement refuser qu’on modifie sa mémoire sans consentement, même si les chiffres annoncent davantage de bonheur.',
    never: 'Cette règle protège contre les interventions imposées. Mais une personne qui demande librement de l’aide pourrait objecter qu’on lui interdit toute possibilité d’être secourue.',
    consent: 'Cette règle protège la possibilité de consentir ou de refuser. Parmi les trois proposées, elle paraît ici la plus défendable. Mais un vrai raisonnement scanlonien comparerait les raisons de rejet dans des situations concrètes.',
  };
  const ruleLabels = {
    score: 'Effacer sans prévenir dès que le score de bonheur augmente.',
    never: 'Ne jamais intervenir, même si une personne demande de l’aide.',
    consent: 'Informer, proposer, respecter un choix libre quand il peut être exprimé.'
  };
  let current = 0;
  let unlocked = 0;
  let decision = null;
  let rule = null;

  document.body.classList.add('enhanced');
  function stateButton(group, value, attribute) {
    document.querySelectorAll('[' + attribute + ']').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset[attribute] === value));
    });
  }
  function updateDecision(value) {
    if (!Object.hasOwn(decisions, value)) return;
    decision = value;
    stateButton('decision', value, 'decision');
    $('decisionFeedback').textContent = decisions[value].feedback;
    $('happinessScore').textContent = decisions[value].score;
    $('comfortLevel').textContent = decisions[value].comfort;
    $('consentLevel').textContent = decisions[value].consent;
    $('scoreMeter').style.width = decisions[value].meter + '%';
    updateControls();
  }
  function updateRule(value) {
    if (!Object.hasOwn(rules, value)) return;
    rule = value;
    stateButton('rule', value, 'rule');
    $('ruleFeedback').textContent = rules[value];
    updateControls();
  }
  function updateVoice(value) {
    if (!Object.hasOwn(voices, value)) return;
    stateButton('voice', value, 'voice');
    $('voiceQuote').textContent = voices[value].quote;
    $('voiceLabel').textContent = voices[value].label;
    $('voiceAnalysis').textContent = voices[value].analysis;
  }
  function updateControls() {
    const ready = (current !== 1 || decision !== null) && (current !== 4 || rule !== null);
    $('next').disabled = !ready;
    $('next').hidden = current === chapters.length - 1;
    $('prev').disabled = current === 0;
    $('journeyCount').innerHTML = String(current + 1).padStart(2, '0') + ' <span>/ 06</span>';
    $('mobileCount').textContent = String(current + 1).padStart(2, '0') + ' / 06';
    $('progressBar').style.width = (100 * (current + 1) / chapters.length) + '%';
    steps.forEach((button, index) => {
      button.disabled = index > unlocked;
      if (index === current) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    if (current === 5) {
      $('resultChoice').textContent = decisions[decision]?.label || 'Aucune décision enregistrée';
      $('resultRule').textContent = ruleLabels[rule] || 'Aucun principe sélectionné';
    }
  }
  function go(index, focus = true) {
    if (!Number.isInteger(index) || index < 0 || index >= chapters.length || index > unlocked) return;
    current = index;
    chapters.forEach((section, i) => {
      const active = i === current;
      section.classList.toggle('is-current', active);
      section.hidden = !active;
    });
    updateControls();
    if (focus) {
      const target = $('titre-' + (current + 1));
      target.focus({preventScroll:true});
      const top = experience.getBoundingClientRect().top + window.scrollY - (window.innerWidth < 680 ? 12 : 28);
      window.scrollTo({top,behavior:reduced.matches?'instant':'smooth'});
    }
  }
  function next() {
    if (current === 1 && decision === null) return;
    if (current === 4 && rule === null) return;
    if (current >= chapters.length - 1) return;
    unlocked = Math.max(unlocked, current + 1);
    go(current + 1);
  }
  document.querySelectorAll('[data-decision]').forEach(button => {
    button.addEventListener('click', () => updateDecision(button.dataset.decision));
  });
  document.querySelectorAll('[data-rule]').forEach(button => {
    button.addEventListener('click', () => updateRule(button.dataset.rule));
  });
  document.querySelectorAll('[data-voice]').forEach(button => {
    button.addEventListener('click', () => updateVoice(button.dataset.voice));
  });
  steps.forEach(button => button.addEventListener('click', () => go(Number(button.dataset.step))));
  $('heroStart').addEventListener('click', () => go(0));
  $('prev').addEventListener('click', () => go(current - 1));
  $('next').addEventListener('click', next);
  $('restart').addEventListener('click', () => {
    decision = null;
    rule = null;
    unlocked = 0;
    current = 0;
    stateButton('decision', '', 'decision');
    stateButton('rule', '', 'rule');
    $('decisionFeedback').textContent = 'Choisissez une option pour poursuivre l’enquête.';
    $('ruleFeedback').textContent = 'Choisissez une règle, puis examinez la raison pour laquelle quelqu’un pourrait la contester.';
    $('happinessScore').textContent = '+0';
    $('comfortLevel').textContent = '—';
    $('consentLevel').textContent = '—';
    $('scoreMeter').style.width = '10%';
    updateVoice('camille');
    go(0);
  });
  const media = {
    welcome: {
      src: 'https://giphy.com/embed/WocDy1iZ3AudkEcg8g',
      title: 'The Good Place, GIF officiel : Everything Is Fine'
    },
    reaction: {
      src: 'https://giphy.com/embed/xUOxf60LnwVrh70jO8',
      title: 'The Good Place, réaction officielle d’Eleanor'
    },
    michael: {
      src: 'https://giphy.com/embed/iGvJo60YmnMnQZNkOp',
      title: 'The Good Place : Michael accueille, GIF officiel'
    },
    eleanorwow: {
      src: 'https://giphy.com/embed/ZB95y3XSFbljaNu7mT',
      title: 'The Good Place : réaction d’Eleanor, GIF officiel'
    },
    chidi: {
      src: 'https://www.youtube-nocookie.com/embed/5EnPCumxQqA?rel=0',
      title: 'The Good Place, Eleanor’s Sexy Mailman and Contractualism : extrait officiel'
    }
  };
  document.querySelectorAll('[data-load-media]').forEach(button => {
    button.addEventListener('click', () => {
      const id = button.dataset.loadMedia;
      if (!Object.hasOwn(media, id)) return;
      const slot = document.querySelector('[data-media-slot="' + id + '"]');
      if (!slot || slot.dataset.loaded === 'true') return;
      const iframe = document.createElement('iframe');
      iframe.src = media[id].src;
      iframe.title = media[id].title;
      iframe.allow = id === 'chidi' ? 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share' : 'fullscreen';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.loading = 'lazy';
      iframe.allowFullscreen = true;
      slot.replaceChildren(iframe);
      slot.dataset.loaded = 'true';
    });
  });
  updateVoice('camille');
  go(0, false);
})();

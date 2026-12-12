const roles = {
  judge: {
    name: 'Juge',
    opening: 'Tu présides la commission administrative. Interroge l’agent sur ce qui a conduit à l’ouverture du dossier.',
    questions: [
      {
        label: 'Qui a rédigé le signalement ?',
        answer: 'La note est anonyme. Son auteur et la source de l’information restent inconnus.'
      },
      {
        label: 'Sur quel incident se fonde l’enquête ?',
        answer: 'M. Mercer peut consulter des documents classifiés dans l’exercice de ses fonctions. Aucun incident de sécurité n’a été relevé dans ce dossier.'
      }
    ],
    exhibits: 'L’agent invoque ces deux textes. Ouvre les pièces pour voir ce que chacune permet d’établir dans ton audience.',
    hoeyNote: 'À consigner · Le rapport formule une présomption générale sur le chantage.',
    orderNote: 'À consigner · Le décret fixe des critères d’enquête. Le dossier Mercer doit encore établir les faits qui lui sont propres.',
    navy: 'Une commission de la Marine a réexaminé l’argument du risque pour la sécurité. Demande à en entendre la conclusion.',
    navyRequest: 'Faire lire la conclusion de la Marine',
    toDecision: 'Passer à l’avis de la commission',
    decisionTitle: 'Quel avis rends-tu ?',
    decisionIntro: 'La commission doit se prononcer sur l’habilitation. Choisis l’avis que tu fais inscrire au procès-verbal.',
    recordLabel: 'Avis inscrit au procès-verbal',
    decisions: [
      {
        label: 'Recommander le maintien de l’habilitation',
        record: '« Les pièces examinées n’établissent aucun incident de sécurité imputable à M. Mercer. Je recommande le maintien de son habilitation. »',
        verdict: 'Maintien recommandé',
        effect: 'Dans cette audition fictive, ton avis permet à Mercer de conserver son habilitation si l’agence le suit. La procédure fédérale demeure en vigueur pour les autres dossiers.'
      },
      {
        label: 'Différer l’avis et demander des faits de service',
        record: '« Je demande à l’agence de produire un fait de service précis, s’il en existe. La commission diffère son avis. »',
        verdict: 'Avis différé',
        effect: 'L’agence doit préciser le fait professionnel qu’elle entend examiner. Dans cette audition fictive, Mercer reste dans l’incertitude jusqu’au nouvel examen.'
      },
      {
        label: 'Recommander le retrait de l’habilitation',
        record: '« Je recommande le retrait au titre de la vulnérabilité au chantage présumée par l’administration. »',
        verdict: 'Retrait recommandé',
        effect: 'Dans cette audition fictive, ta recommandation repose sur une présomption. Si l’agence la suit, Mercer risque de perdre son poste. Aucun incident de sécurité n’a été établi pendant l’audition.'
      }
    ],
    switchLabel: 'Rejouer en tant qu’accusé'
  },
  accused: {
    name: 'Accusé',
    opening: 'Tu es Daniel Mercer. L’agent vient de lire le motif de ta convocation. Tu as la parole.',
    questions: [
      {
        label: 'Puis-je consulter le signalement qui me vise ?',
        answer: 'La note évoque vos fréquentations hors du service. Le dossier ne donne ni auteur ni source vérifiable.'
      },
      {
        label: 'Quel fait lié à mon travail me reprochez-vous ?',
        answer: 'Vous êtes habilité à consulter des documents classifiés. Aucun incident de sécurité vous concernant n’est consigné.'
      }
    ],
    exhibits: 'L’administration vient de verser deux textes au dossier. Consulte-les pour préparer tes observations.',
    hoeyNote: 'Argument de défense · Demander quel élément fait passer d’une présomption générale à un risque dans ton cas.',
    orderNote: 'Argument de défense · Demander précisément ce que l’agence te reproche dans l’exercice de tes fonctions.',
    navy: 'Tu peux demander à la commission d’entendre une pièce qui questionne son raisonnement.',
    navyRequest: 'Demander la lecture du rapport Crittenden',
    toDecision: 'Préparer ma déclaration finale',
    decisionTitle: 'Que veux-tu faire inscrire au dossier ?',
    decisionIntro: 'Avant que la commission rende son avis, choisis l’observation que tu veux laisser au procès-verbal.',
    recordLabel: 'Déclaration de Daniel Mercer',
    decisions: [
      {
        label: 'Faire consigner l’absence d’incident de sécurité',
        record: '« Je demande que le procès-verbal indique qu’aucun incident de sécurité ne m’est reproché. »',
        verdict: 'Retrait recommandé',
        effect: 'Dans cette audition fictive, la commission reprend la présomption de chantage et recommande le retrait. Ton objection sur l’absence d’incident figure désormais au procès-verbal.'
      },
      {
        label: 'Demander un avis écrit et motivé',
        record: '« Je demande à la commission de me remettre son avis par écrit et d’indiquer les faits sur lesquels elle s’appuie. »',
        verdict: 'Retrait recommandé',
        effect: 'Dans cette audition fictive, l’avis écrit invoque une vulnérabilité présumée au chantage. Le motif et ta demande figurent au dossier. Tu peux te référer à cette trace pour contester l’avis.'
      }
    ],
    switchLabel: 'Rejouer en tant que juge'
  }
};

const workspace = document.getElementById('experience');
const scenes = [...workspace.querySelectorAll('[data-scene]')];
const exhibits = [...workspace.querySelectorAll('[data-exhibit]')];
const file = document.getElementById('file');
const fileSteps = file.querySelectorAll('[data-file-step]');
const progress = document.getElementById('progress');
const stepLabel = document.getElementById('step-label');
const announcement = document.getElementById('announcement');
const transcript = document.getElementById('transcript');
const questionList = document.getElementById('questions');
const decisionList = document.getElementById('decisions');
const toExhibits = document.getElementById('to-exhibits');
const toNavy = document.getElementById('to-navy');
const navyRequest = document.getElementById('navy-request');
const comparison = document.getElementById('comparison');
const toDecision = document.getElementById('to-decision');
const record = document.getElementById('record');
const toVerdict = document.getElementById('to-verdict');
const switchRole = document.getElementById('switch-role');
let currentScene = scenes[0];
let currentRole = '';

function showScene(number) {
  const next = scenes[number - 1];
  currentScene.hidden = true;
  next.hidden = false;
  currentScene = next;

  const usesFile = number >= 2 && number <= 5;
  file.hidden = !usesFile;
  workspace.classList.toggle('with-file', usesFile);
  for (const step of fileSteps) {
    if (Number(step.dataset.fileStep) === number) {
      step.setAttribute('aria-current', 'step');
    } else {
      step.removeAttribute('aria-current');
    }
  }

  progress.value = Math.min(number, 6);
  stepLabel.textContent = number === 7 ? 'Complément' : `Écran ${number} sur 6`;
  announcement.textContent = '';
  window.scrollTo(0, 0);
  next.querySelector('h1, h2').focus({ preventScroll: true });
}

function renderActions(container, actions, activate) {
  container.replaceChildren();
  for (const action of actions) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'action';
    button.textContent = action.label;
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => activate(action, button));
    container.append(button);
  }
}

function examine(action, button) {
  if (button.getAttribute('aria-pressed') === 'true') return;
  button.setAttribute('aria-pressed', 'true');
  const exchange = document.createElement('article');
  exchange.className = 'exchange';
  const question = document.createElement('p');
  question.className = 'exchange-question';
  question.textContent = `« ${action.label} »`;
  const answer = document.createElement('p');
  answer.textContent = action.answer;
  exchange.append(question, answer);
  transcript.append(exchange);
  toExhibits.hidden = false;
}

function recordDecision(decision, button) {
  for (const option of decisionList.children) {
    option.setAttribute('aria-pressed', String(option === button));
  }
  document.getElementById('record-text').textContent = decision.record;
  document.getElementById('title-6').textContent = decision.verdict;
  document.getElementById('verdict-text').textContent = decision.effect;
  record.hidden = false;
  toVerdict.hidden = false;
  announcement.textContent = decision.record;
}

function startHearing(key) {
  const role = roles[key];
  currentRole = key;
  for (const element of workspace.querySelectorAll('[data-role-copy]')) {
    element.textContent = role[element.dataset.roleCopy];
  }
  document.getElementById('file-role').textContent = `Ton rôle · ${role.name}`;
  document.getElementById('file-last').textContent = key === 'judge' ? 'Avis de la commission' : 'Déclaration finale';
  switchRole.textContent = role.switchLabel;
  transcript.replaceChildren();
  renderActions(questionList, role.questions, examine);
  renderActions(decisionList, role.decisions, recordDecision);

  for (const exhibit of exhibits) {
    exhibit.open = false;
    delete exhibit.dataset.read;
  }
  for (const details of workspace.querySelectorAll('[data-scene="6"] details, [data-scene="7"] details')) {
    details.open = false;
  }
  navyRequest.setAttribute('aria-expanded', 'false');
  for (const element of [toExhibits, toNavy, comparison, toDecision, record, toVerdict]) {
    element.hidden = true;
  }
  showScene(2);
}

for (const control of workspace.querySelectorAll('[data-role]')) {
  control.addEventListener('click', () => startHearing(control.dataset.role));
}

for (const exhibit of exhibits) {
  exhibit.addEventListener('toggle', () => {
    if (exhibit.open) exhibit.dataset.read = 'true';
    if (toNavy.hidden && exhibits.every((piece) => piece.dataset.read)) {
      toNavy.hidden = false;
      announcement.textContent = 'Les deux pièces ont été consultées. Le rapport de la Marine est disponible.';
    }
  });
}

navyRequest.addEventListener('click', () => {
  comparison.hidden = !comparison.hidden;
  navyRequest.setAttribute('aria-expanded', String(!comparison.hidden));
  toDecision.hidden = comparison.hidden;
});

switchRole.addEventListener('click', () => startHearing(currentRole === 'judge' ? 'accused' : 'judge'));

workspace.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-go]');
  if (button) showScene(Number(button.dataset.go));
});

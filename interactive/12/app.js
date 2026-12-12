const workspace = document.getElementById('experience');
const scenes = [...workspace.querySelectorAll('[data-scene]')];
const file = document.getElementById('file');
const fileSteps = file.querySelectorAll('[data-file-step]');
const progress = document.getElementById('progress');
const stepLabel = document.getElementById('step-label');
const announcement = document.getElementById('announcement');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let currentScene = scenes[0];

function showScene(number) {
  const next = scenes[number - 1];
  currentScene.hidden = true;
  next.hidden = false;
  currentScene = next;

  const usesFile = number >= 2 && number <= 4;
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

const openButton = document.getElementById('open-file');

workspace.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-go]');
  if (!button) return;
  if (button === openButton && !reducedMotion.matches) {
    button.disabled = true;
    const cover = workspace.querySelector('.folder-front');
    const animation = cover.animate([
      { transform: 'rotate(-4deg)' },
      { transform: 'translateY(12%) rotate(-8deg) rotateX(-62deg)' }
    ], { duration: 300, easing: 'ease-in-out', fill: 'forwards' });
    await animation.finished;
    animation.cancel();
    button.disabled = false;
  }
  showScene(Number(button.dataset.go));
});

const examiners = [...workspace.querySelectorAll('[data-examine]')];
for (const examiner of examiners) {
  examiner.addEventListener('click', () => {
    const annotation = document.getElementById(examiner.getAttribute('aria-controls'));
    annotation.hidden = !annotation.hidden;
    examiner.setAttribute('aria-expanded', String(!annotation.hidden));
    examiner.dataset.examined = 'true';

    const next = document.getElementById('to-order');
    if (next.hidden && examiners.every((button) => button.dataset.examined)) {
      document.getElementById('hoey-evidence').hidden = false;
      next.hidden = false;
      announcement.textContent = 'Preuve du risque non établie dans ce rapport. Le décret de 1953 est disponible.';
    }
  });
}

const orderTerm = document.getElementById('order-term');
const category = document.getElementById('category-value');
orderTerm.addEventListener('click', () => {
  if (!category.hidden) return;
  category.hidden = false;
  orderTerm.setAttribute('aria-expanded', 'true');
  if (!reducedMotion.matches) {
    const from = orderTerm.getBoundingClientRect();
    const to = category.getBoundingClientRect();
    category.animate([
      { opacity: 0.05, transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` },
      { opacity: 1, transform: 'translate(0, 0)' }
    ], { duration: 250, easing: 'ease-out' });
  }
  document.getElementById('order-result').hidden = false;
  document.getElementById('to-navy').hidden = false;
  announcement.textContent = 'Catégorie relevée « perversion sexuelle ». Le rapport de la Marine est disponible.';
});

const compareButton = document.getElementById('compare');
compareButton.addEventListener('click', () => {
  const comparison = document.getElementById('comparison');
  const next = document.getElementById('to-kameny');
  comparison.hidden = !comparison.hidden;
  compareButton.setAttribute('aria-expanded', String(!comparison.hidden));
  next.hidden = comparison.hidden;
  if (!comparison.hidden) {
    announcement.textContent = 'Comparaison ouverte. Le risque systématique n’est pas établi par les pièces consultées.';
  }
});

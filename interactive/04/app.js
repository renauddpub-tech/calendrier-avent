(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const KEY = 'wassmas-calcaire-v1';
  const number = new Intl.NumberFormat('fr-FR');
  const decimal = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const percent = n => `${decimal.format(n)} %`;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (_) { /* Private browsing remains usable. */ }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (_) {} };

  // Reading is an ordinary document. Animation and memory are optional enhancements.
  const chapters = $$('.chapter');
  const dialog = $('#contents-dialog');
  let current = 0;
  let pendingFrame = false;
  let userHasScrolled = false;
  let lastMenuFocus = null;
  const previousChapter = chapters.find(c => c.id === saved.chapter);

  function navigate(id) {
    const target = document.getElementById(id);
    if (!target) return;
    const details = target.closest('details');
    if (details) details.open = true;
    if (target.id === 'sources') $('.sources-details').open = true;
    const focusTarget = target.querySelector?.('h1, h2') || target;
    if (!focusTarget.hasAttribute('tabindex')) focusTarget.setAttribute('tabindex', '-1');
    focusTarget.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: reduceMotion.matches ? 'instant' : 'smooth', block: 'start' });
    try { history.replaceState(null, '', `#${id}`); } catch (_) {}
  }

  function openMenu() {
    lastMenuFocus = document.activeElement;
    if (dialog.open) return;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    document.body.classList.add('menu-open');
  }
  function closeMenu() {
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
    document.body.classList.remove('menu-open');
    lastMenuFocus?.focus({ preventScroll: true });
  }
  $('#open-menu').addEventListener('click', openMenu);
  $('#dock-menu').addEventListener('click', openMenu);
  $('#close-menu').addEventListener('click', closeMenu);
  dialog.addEventListener('close', () => document.body.classList.remove('menu-open'));
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeMenu();
  });
  $$('a[href^="#"]').forEach(link => link.addEventListener('click', e => {
    const id = link.getAttribute('href').slice(1);
    if (!document.getElementById(id)) return;
    e.preventDefault();
    if (dialog.open) closeMenu();
    navigate(id);
  }));
  $('#next-chapter').addEventListener('click', () => navigate(chapters[current < chapters.length - 1 ? current + 1 : 0].id));

  function updateNavigation() {
    pendingFrame = false;
    let active = 0;
    const threshold = Math.min(window.innerHeight * .3, 250);
    chapters.forEach((section, i) => { if (section.getBoundingClientRect().top <= threshold) active = i; });
    current = active;
    $('#chapter-count').textContent = `${current + 1} / ${chapters.length}`;
    $('#chapter-label').textContent = chapters[current].dataset.title;
    $('#next-chapter').textContent = current === chapters.length - 1 ? 'Recommencer' : 'Continuer';
    $$('#contents-links a').forEach((a, i) => { if (i === current) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
    const denominator = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    $('#reading-progress').style.width = `${Math.max(0, Math.min(100, window.scrollY / denominator * 100))}%`;
    if (userHasScrolled && saved.chapter !== chapters[current].id) { saved.chapter = chapters[current].id; persist(); }
  }
  window.addEventListener('scroll', () => { userHasScrolled = true; if (!pendingFrame) { pendingFrame = true; requestAnimationFrame(updateNavigation); } }, { passive: true });
  window.addEventListener('resize', updateNavigation, { passive: true });
  if (previousChapter && previousChapter !== chapters[0] && !location.hash) {
    const resume = $('#resume'); resume.hidden = false;
    resume.textContent = `Reprendre : ${previousChapter.dataset.title}`;
    resume.addEventListener('click', () => navigate(previousChapter.id));
  }

  // An intuition is kept locally; it is not graded or sent anywhere.
  const hypotheses = { villes: 'Les grandes villes', sols: 'La nature des sols', histoire: 'L’histoire des populations', ensemble: 'Plusieurs facteurs ensemble' };
  function showHypothesis(id, announce = false) {
    if (!hypotheses[id]) return;
    $$('[data-hypothesis]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.hypothesis === id)));
    if (announce) $('#hypothesis-feedback').textContent = 'Hypothèse retenue. La suite va nous aider à comprendre comment ces facteurs peuvent se combiner.';
    const panel = $('#hypothesis-conclusion'); panel.hidden = false;
    panel.replaceChildren();
    const p = document.createElement('p'); p.textContent = `Votre hypothèse de départ : « ${hypotheses[id]} ». `;
    const followup = document.createElement('p'); followup.textContent = 'L’enquête montre comment plusieurs facteurs se combinent, sans déterminer le bulletin de chacun.';
    panel.append(p, followup);
  }
  $$('[data-hypothesis]').forEach(b => b.addEventListener('click', () => { saved.hypothesis = b.dataset.hypothesis; persist(); showHypothesis(saved.hypothesis, true); }));
  showHypothesis(saved.hypothesis);

  const comparisons = {
    habitat: ['Des exploitations dispersées dans le bocage.', 'Des villages plus regroupés dans la plaine.', 'L’organisation de l’habitat change les occasions de rencontre et les dépendances locales.'],
    propriete: ['Le poids de la grande propriété foncière.', 'Une propriété plus morcelée, de petits propriétaires.', 'Les rapports de propriété contribuent à des relations sociales différentes. Ce sont des configurations historiques, pas des propriétés de la roche.'],
    pouvoir: ['L’influence du propriétaire, du château et du clergé.', 'Plus d’autonomie et une sociabilité villageoise.', 'Dans l’interprétation de Siegfried, ces rapports de pouvoir font le lien entre le paysage et les orientations politiques.'],
    vote: ['Une tendance conservatrice dans les territoires étudiés.', 'Une tendance républicaine, souvent modérée.', 'Les mots « droite » et « gauche » renvoient ici à la Troisième République. Ils ne désignent pas les partis politiques d’aujourd’hui.']
  };
  $$('[data-compare]').forEach(b => b.addEventListener('click', () => {
    $$('[data-compare]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    const values = comparisons[b.dataset.compare];
    $('#granite-copy').textContent = values[0]; $('#limestone-copy').textContent = values[1]; $('#comparison-note').textContent = values[2];
  }));

  const geosteps = {
    mer: ['Des sédiments au fond de l’eau', 'Les restes d’organismes marins participent à l’accumulation de sédiments. Avec le temps, certains de ces dépôts formeront de la craie, une roche calcaire.', 'Mer peu profonde et dépôts calcaires'],
    craie: ['Une roche issue de la mer', 'Les formations crayeuses du groupe de Selma datent du Crétacé supérieur. Au fil du temps, le territoire émerge et ces roches participent à la formation des sols.', 'Craie : une roche calcaire'],
    sols: ['Des terres longtemps recherchées', 'Des sols argileux riches en nutriments se développent sur ces terrains. Leur couleur sombre vient notamment de l’humus. Leur fertilité historique attire les planteurs ; l’érosion a depuis appauvri de nombreux sols.', 'Sols argileux au-dessus de la craie']
  };
  $$('[data-geostep]').forEach(b => b.addEventListener('click', () => {
    $$('[data-geostep]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    const key = b.dataset.geostep, copy = geosteps[key];
    $('#geology-cut').dataset.stage = key; $('#geostep-title').textContent = copy[0]; $('#geostep-copy').textContent = copy[1];
    $('#geo-html-legend').textContent = copy[2];
  }));

  // One constrained variable proves that a collective result cannot identify individual votes.
  [60, 40].forEach((n, i) => {
    const container = $(i ? '#group-b' : '#group-a');
    for (let j = 0; j < n; j++) { const dot = document.createElement('span'); dot.className = 'person'; container.append(dot); }
  });
  function updateSimulation(value, announce = false) {
    const a = Math.max(20, Math.min(60, Math.round(Number(value) || 20))), b = 60 - a;
    $('#votes-a').value = a; $('#votes-a-value').textContent = a;
    $$('#group-a .person').forEach((d, i) => d.classList.toggle('dem', i < a));
    $$('#group-b .person').forEach((d, i) => d.classList.toggle('dem', i < b));
    $('#group-a-result').textContent = `${a} voix sur 60 pour D · ${percent(a / 60 * 100)}`;
    $('#group-b-result').textContent = `${b} voix sur 40 pour D · ${percent(b / 40 * 100)}`;
    $('#votes-a').setAttribute('aria-valuetext', `${a} voix pour D dans le groupe A ; ${b} dans le groupe B. Total : 60 voix.`);
    $$('[data-scenario]').forEach(x => { x.classList.toggle('active', +x.dataset.scenario === a); x.setAttribute('aria-pressed', String(+x.dataset.scenario === a)); });
    if (announce) $('#simulation-announcement').textContent = `Groupe A : ${a} voix pour D. Groupe B : ${b} voix pour D. Le total reste de 60 voix sur 100.`;
  }
  $('#votes-a').addEventListener('input', e => updateSimulation(e.target.value));
  $('#votes-a').addEventListener('change', e => updateSimulation(e.target.value, true));
  $$('[data-scenario]').forEach(b => b.addEventListener('click', () => updateSimulation(b.dataset.scenario, true)));
  updateSimulation(36);

  // Geographic data are local, frozen and attributed. No map tiles or tracking service.
  const data = window.WASSMAS_DATA;
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs = {}) => {
    const element = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => element.setAttribute(key, value));
    return element;
  };
  let selectedCounty = '01047';
  let currentLayer = 'vote';
  const hasGeology = Boolean(data?.geology?.length);
  const countyIndex = new Map((data?.counties || []).map(c => [c.fips, c]));
  const colorMix = (start, end, t) => '#' + [0, 1, 2].map(i => Math.round(start[i] + (end[i] - start[i]) * t).toString(16).padStart(2, '0')).join('');
  const voteFill = c => c.votes.harris > c.votes.trump ? '#3358be' : '#bd4d41';
  const populationFill = c => colorMix([235, 237, 248], [75, 35, 115], Math.min(1, Math.max(0, c.blackPct / 100)));

  function createMap(mode, interactive, id) {
    const svg = svgEl('svg', { viewBox: data.viewBox, role: 'img', 'aria-labelledby': `${id}-title ${id}-description` });
    const title = svgEl('title', { id: `${id}-title` }); title.textContent = mode === 'population' ? 'Part de la population noire estimée dans les 67 comtés de l’Alabama, 2024' : mode === 'geology' ? 'Formations crayeuses du Crétacé supérieur en Alabama' : 'Candidat arrivé en tête dans chaque comté de l’Alabama en 2024';
    const desc = svgEl('desc', { id: `${id}-description` }); desc.textContent = 'Les résultats par comté sont également accessibles dans la liste déroulante et dans les données téléchargeables.';
    svg.append(title, desc);
    const counties = svgEl('g', { class: 'county-layer' });
    data.counties.forEach(c => {
      const path = svgEl('path', { d: c.path, fill: mode === 'population' ? populationFill(c) : mode === 'geology' ? '#e2e4df' : voteFill(c), class: `county${c.fips === selectedCounty && interactive ? ' selected' : ''}`, 'data-fips': c.fips });
      const label = svgEl('title'); label.textContent = `${c.name} : ${mode === 'population' ? percent(c.blackPct) + ' de résidents noirs estimés' : 'Harris ' + percent(c.votes.harris / c.votes.total * 100) + ', Trump ' + percent(c.votes.trump / c.votes.total * 100)}`;
      path.append(label);
      if (interactive) path.addEventListener('click', () => selectCounty(c.fips));
      counties.append(path);
    });
    svg.append(counties);
    if (hasGeology) {
      const geology = svgEl('g', { class: 'geology-overlay-layer', opacity: mode === 'geology' ? '1' : '.45', display: mode === 'geology' ? 'inline' : 'none' });
      data.geology.forEach(unit => { const path = svgEl('path', { d: unit.path, fill: '#b88d32', class: 'geology-unit' }); const title = svgEl('title'); title.textContent = unit.label || unit.unit || 'Formation crayeuse'; path.append(title); geology.append(path); });
      svg.append(geology);
    }
    svg.append(svgEl('path', { d: data.outline, class: 'map-outline' }));
    return svg;
  }

  function selectCounty(fips) {
    const county = countyIndex.get(fips); if (!county) return;
    selectedCounty = fips;
    $('#county-select').value = fips;
    const layerSelect = $('#layer-county-select'); if (layerSelect) layerSelect.value = fips;
    $$('[data-county]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.county === fips)));
    $$('.map-canvas .county').forEach(p => p.classList.toggle('selected', p.dataset.fips === fips));
    const result = $('#county-result');
    result.style.borderLeftColor = voteFill(county);
    $('h3', result).textContent = `Comté de ${county.name}`;
    const stats = $$('.result-columns strong', result);
    stats[0].textContent = percent(county.votes.harris / county.votes.total * 100);
    stats[1].textContent = percent(county.votes.trump / county.votes.total * 100);
    $(':scope > p', result).textContent = `${number.format(county.votes.total)} suffrages. Autres candidats et votes écrits : ${percent(county.votes.other / county.votes.total * 100)}.`;
    updateLayerSelection();
  }

  function updateLayerSelection() {
    const c = countyIndex.get(selectedCounty); if (!c) return;
    const label = $('#layer-selected');
    label.hidden = currentLayer === 'geology';
    if (currentLayer === 'population') label.textContent = `${c.name} : ${percent(c.blackPct)} de résidents noirs estimés (${number.format(c.blackAlone)} sur ${number.format(c.population)} habitants).`;
    else label.textContent = `${c.name} : Harris ${percent(c.votes.harris / c.votes.total * 100)} ; Trump ${percent(c.votes.trump / c.votes.total * 100)}.`;
  }

  function sourceLink(container, label, url) {
    container.replaceChildren(); const link = document.createElement('a'); link.href = url; link.textContent = label; link.target = '_blank'; link.rel = 'noopener noreferrer'; container.append('Source : ', link);
  }
  function voteLegend(container) { container.innerHTML = '<span><i class="swatch dem"></i> Harris en tête</span><span><i class="swatch rep"></i> Trump en tête</span>'; }
  function updateOverlay() {
    const group = $('#layers-map .geology-overlay-layer'); if (!group || currentLayer === 'geology') return;
    group.setAttribute('display', $('#geology-overlay').checked ? 'inline' : 'none');
    group.setAttribute('opacity', String(+$('#overlay-opacity').value / 100));
    $('#opacity-control').hidden = !$('#geology-overlay').checked;
    $('#opacity-value').textContent = `${$('#overlay-opacity').value} %`;
  }

  function setLayer(layer) {
    currentLayer = layer;
    $$('[data-layer]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.layer === layer)));
    const container = $('#layers-map'); container.replaceChildren();
    const legend = $('#layer-legend'); legend.replaceChildren();
    const layerSelectLabel = $('#layer-county-label');
    $('#overlay-controls').hidden = !hasGeology || layer === 'geology';
    if (layerSelectLabel) layerSelectLabel.hidden = layer === 'geology';
    if ($('#layer-county-wrap')) $('#layer-county-wrap').hidden = layer === 'geology';
    if (layer === 'vote') {
      container.append(createMap('vote', true, 'layers-vote'));
      $('#layer-map-title').textContent = 'PRÉSIDENTIELLE 2024'; $('#layer-date').textContent = '5 NOVEMBRE 2024'; $('#layer-heading').textContent = 'Les résultats électoraux';
      $('#layer-description').textContent = 'Bleu : Harris arrive en tête. Rouge : Trump arrive en tête. Chaque comté est représenté par sa superficie, pas par son nombre d’électeurs.';
      $('#layer-precision').textContent = 'Tous les suffrages présidentiels, autres candidatures et votes écrits compris. Aucun résultat individuel n’est déduit de cette carte.';
      sourceLink($('#layer-source'), 'Alabama Secretary of State, résultats certifiés', data.source.election + '#page=5'); voteLegend(legend);
    } else if (layer === 'population') {
      container.append(createMap('population', true, 'layers-population'));
      $('#layer-map-title').textContent = 'POPULATION NOIRE'; $('#layer-date').textContent = 'ESTIMATION AU 1er JUILLET 2024'; $('#layer-heading').textContent = 'L’héritage démographique';
      $('#layer-description').textContent = 'Plus la couleur est foncée, plus la part de résidents noirs estimée dans le comté est élevée. Il s’agit de tous les habitants, y compris les enfants, et non du corps électoral.';
      $('#layer-precision').textContent = 'Catégorie du Census : « Black or African American alone », tous âges, origine hispanique incluse. Vintage 2024. Les personnes multiraciales sont comptées dans une autre catégorie.';
      sourceLink($('#layer-source'), 'U.S. Census Bureau, CC-EST2024-ALLDATA-01', data.source.population);
      legend.innerHTML = '<span class="gradient-legend"><i class="gradient-bar"></i><span class="gradient-labels"><span>0 %</span><span>50 %</span><span>100 %</span></span></span>';
    } else if (hasGeology) {
      container.append(createMap('geology', false, 'layers-geology'));
      $('#layer-map-title').textContent = 'FORMATIONS CRAYEUSES'; $('#layer-date').textContent = 'CRÉTACÉ SUPÉRIEUR'; $('#layer-heading').textContent = 'La trace des dépôts marins';
      $('#layer-description').textContent = 'Les zones dorées représentent les formations crayeuses sélectionnées dans la carte du Geological Survey of Alabama. Elles ne sont ni les frontières de la région culturelle Black Belt, ni celles d’un vote.';
      $('#layer-precision').textContent = data.methodology.geology || 'Contours simplifiés pour une comparaison régionale. Cette carte des formations géologiques ne mesure pas directement les sols actuels.';
      sourceLink($('#layer-source'), 'Geological Survey of Alabama, Special Map 220A (2006)', data.source.geology);
      legend.innerHTML = '<span><i class="swatch" style="background:#b88d32"></i> Formations crayeuses sélectionnées</span><span><i class="swatch neutral"></i> Autres terrains</span>';
    } else {
      const image = document.createElement('img'); image.className = 'map-photo'; image.src = 'assets/blackbelt-nasa.jpg'; image.alt = 'Mosaïque satellite NASA du Mississippi et de l’Alabama : une bande de terres agricoles plus claires se distingue des régions boisées voisines.'; image.width = 1400; image.loading = 'lazy'; container.append(image);
      $('#layer-map-title').textContent = 'PAYSAGE VU DU CIEL'; $('#layer-date').textContent = 'MOSAÏQUE SATELLITE 2015–2018'; $('#layer-heading').textContent = 'Un paysage agricole visible de l’espace';
      $('#layer-description').textContent = 'La bande claire traverse une partie du Mississippi et de l’Alabama. Elle correspond à un paysage agricole qui contraste avec les zones boisées voisines.';
      $('#layer-precision').textContent = 'Image satellite régionale, avec un cadrage différent des cartes de comtés. Ce n’est ni une carte du sous-sol ni une reconstitution du littoral ancien. Aucune superposition n’est effectuée.';
      sourceLink($('#layer-source'), 'NASA Earth Observatory / Joshua Stevens ; données MODIS, LAADS et LANCE', 'https://science.nasa.gov/earth/earth-observatory/black-belt-prairie-92321/');
      legend.innerHTML = '<span>Terres agricoles claires / régions boisées plus sombres</span>';
    }
    updateLayerSelection(); updateOverlay();
  }

  if (data?.counties?.length === 67) {
    $('#hero-map').append(createMap('vote', false, 'hero-alabama'));
    $('#election-map').replaceChildren(createMap('vote', true, 'election'));
    const select = $('#county-select'); select.replaceChildren();
    data.counties.slice().sort((a, b) => a.name.localeCompare(b.name)).forEach(c => { const option = document.createElement('option'); option.value = c.fips; option.textContent = c.name; select.append(option); });
    select.addEventListener('change', e => selectCounty(e.target.value));
    const layerSelect = $('#layer-county-select');
    if (layerSelect) { layerSelect.replaceChildren(...[...select.options].map(o => o.cloneNode(true))); layerSelect.addEventListener('change', e => selectCounty(e.target.value)); }
    $$('[data-county]').forEach(b => b.addEventListener('click', () => selectCounty(b.dataset.county)));
    if (!hasGeology) { $('[data-layer="geology"]').textContent = 'Paysage'; $('#cartes .section-intro').textContent = 'Comparez le vote et la population sur le même fond de carte, puis prenez du recul avec une image satellite de la région.'; }
    $$('[data-layer]').forEach(b => b.addEventListener('click', () => setLayer(b.dataset.layer)));
    $('#geology-overlay').addEventListener('change', updateOverlay); $('#overlay-opacity').addEventListener('input', updateOverlay);
    setLayer('vote'); selectCounty(selectedCounty);
    $('#population-method').textContent = 'La carte utilise les estimations de résidents au 1er juillet 2024 du U.S. Census Bureau (Vintage 2024). Calcul : (BA_MALE + BA_FEMALE) / TOT_POP × 100, tous âges. La catégorie « Black or African American alone » inclut les personnes d’origine hispanique qui y sont classées et exclut les personnes classées dans plusieurs groupes. Ce n’est pas une mesure du corps électoral ni de ses choix.';
  } else {
    $$('.map-loading').forEach(p => p.textContent = 'La carte n’a pas pu être chargée. Les données restent disponibles dans « Sources et méthode ».');
    $('#county-select').disabled = true; const layerSelect = $('#layer-county-select'); if (layerSelect) layerSelect.disabled = true;
    $$('[data-county], [data-layer]').forEach(b => b.disabled = true);
  }

  $('#reset-storage').addEventListener('click', e => {
    saved = {}; try { localStorage.removeItem(KEY); } catch (_) {}
    $$('[data-hypothesis]').forEach(b => b.setAttribute('aria-pressed', 'false'));
    $('#hypothesis-feedback').textContent = 'Une intuition suffit. On y revient à la fin de l’enquête.';
    $('#hypothesis-conclusion').hidden = true; $('#resume').hidden = true;
    e.target.textContent = 'Progression effacée';
  });
  if (location.hash) {
    const target = document.getElementById(location.hash.slice(1));
    const details = target?.closest('details'); if (details) details.open = true;
  }
  // This page is only published when day 4 is released by the build.
  try {
    const calendarKey = 'avent-2026-ouvertes';
    const stored = JSON.parse(localStorage.getItem(calendarKey) || '[]');
    const opened = new Set(Array.isArray(stored) ? stored : []);
    opened.add(4);
    localStorage.setItem(calendarKey, JSON.stringify([...opened]));
  } catch (_) {}

  // The next link appears only when the calendar's published index includes it.
  async function updateCalendarLinks() {
    try {
      const response = await fetch('../index.json', { cache: 'no-cache' });
      if (!response.ok) return;
      const index = await response.json();
      const next = index.days.filter(day => day.num > 4).sort((a, b) => a.num - b.num)[0];
      if (!next) return;
      const link = document.createElement('a');
      link.className = 'next-day';
      link.href = `../../#jour-${next.num}`;
      const label = document.createElement('small'); label.textContent = `Jour ${next.num} →`;
      const title = document.createElement('span');
      const plain = document.createElement('div'); plain.innerHTML = next.title;
      title.textContent = plain.textContent;
      link.append(label, title);
      $('#next-calendar-day').replaceWith(link);
    } catch (_) { /* Static return links remain available offline. */ }
  }
  updateCalendarLinks();
  updateNavigation();
})();

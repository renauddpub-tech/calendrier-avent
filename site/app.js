(() => {
  'use strict';
  const YEAR = 2026, MONTH = 12, TOTAL = 24;
  // Disposition façon calendrier de l'Avent : numéros mélangés, quelques grandes cases.
  const ORDER = [19, 5, 1, 15, 16, 23, 4, 24, 22, 12, 9, 13, 17, 7, 2, 18, 21, 3, 20, 14, 10, 6, 8, 11];
  const SIZES = { 24: 'big', 1: 'big', 6: 'wide', 12: 'wide', 19: 'wide', 9: 'tall', 15: 'tall', 21: 'tall' };
  const TONES = ['#a63a30', '#2f5d8a', '#a8741c', '#2e6b4f', '#7a3d6e', '#b4505f', '#4a5a9a', '#8a5a2b'];
  const STORE = 'avent-2026-ouvertes';

  const $ = (s) => document.querySelector(s);
  const doorsEl = $('#doors'), reader = $('#reader'), sheet = $('#sheet');
  let published = new Map();
  const cache = new Map();

  // ---------- mémoire locale (tolérante si le stockage est bloqué) ----------
  let memory = new Set();
  try { memory = new Set(JSON.parse(localStorage.getItem(STORE) || '[]')); } catch (e) {}
  const remember = (n) => {
    memory.add(n);
    try { localStorage.setItem(STORE, JSON.stringify([...memory])); } catch (e) {}
  };

  // ---------- temps de Paris ----------
  function parisNow() {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hour12: false
    }).formatToParts(new Date());
    const g = (t) => +parts.find((p) => p.type === t).value;
    return { y: g('year'), m: g('month'), d: g('day'), h: g('hour') % 24, min: g('minute') };
  }
  function dayIndex(p) { // nombre de jours écoulés dans le calendrier (0 avant le 1er déc.)
    if (p.y < YEAR || (p.y === YEAR && p.m < MONTH)) return 0;
    if (p.y > YEAR) return 99;
    return p.d;
  }
  function tone(disc) {
    let h = 0; for (const c of disc || '') h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return TONES[h % TONES.length];
  }
  const pad = (n) => String(n).padStart(2, '0');
  const strip = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent; };

  // ---------- rendu du calendrier ----------
  function lockedLabel(n, p) {
    const today = dayIndex(p);
    if (n <= today) return 'Bientôt';
    const days = n - today;
    if (days === 1) {
      const mins = (23 - p.h) * 60 + (60 - p.min);
      return mins >= 60 ? `dans ${Math.ceil(mins / 60)} h` : `dans ${mins} min`;
    }
    return `dans ${days} j`;
  }

  function renderDoors() {
    const p = parisNow();
    const lock = $('#tpl-lock').innerHTML;
    doorsEl.innerHTML = '';
    for (const n of ORDER) {
      const info = published.get(n);
      const li = document.createElement('li');
      if (SIZES[n]) li.className = SIZES[n];
      const state = !info ? 'locked' : memory.has(n) ? 'open' : 'ready';
      const t = info ? tone(info.discipline) : '';
      li.innerHTML = `
        <button class="door is-${state}" type="button" data-n="${n}" ${state === 'locked' ? 'aria-disabled="true"' : ''}
          style="${t ? `--tone:${t}` : ''}"
          aria-label="${state === 'locked' ? `Case ${n}, verrouillée, ${lockedLabel(n, p)}` : `Case ${n}${info ? ', ' + strip(info.title) : ''}${state === 'ready' ? ', à ouvrir' : ''}`}">
          <span class="inside">${info ? `
            ${info.cover ? `<span class="in-cover" style="background-image:url('days/${pad(n)}/${info.cover}')"></span>` : ''}
            <span class="in-num">${n}</span>
            <span class="in-disc">${info.discipline}</span>
            <span class="in-title">${info.title}</span>` : ''}
          </span>
          <span class="leaf">
            <span class="num">${n}</span>
            <span class="knob"></span>
            <span class="state">${state === 'locked' ? lock + `<span class="lbl">${lockedLabel(n, p)}</span>` : state === 'ready' ? 'À ouvrir' : ''}</span>
          </span>
        </button>`;
      doorsEl.appendChild(li);
    }
    const opened = [...memory].filter((n) => published.has(n)).length;
    $('#progress').innerHTML = `<span><b>${opened}</b> sur ${TOTAL} ouverte${opened > 1 ? 's' : ''}</span><span class="sep" aria-hidden="true"></span><span>${published.size} publiée${published.size > 1 ? 's' : ''}</span>`;
  }

  doorsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.door');
    if (!btn || btn.getAttribute('aria-disabled') === 'true') return;
    const n = +btn.dataset.n;
    if (btn.classList.contains('is-ready')) {
      btn.classList.remove('is-ready'); btn.classList.add('is-open');
      remember(n);
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setTimeout(() => openDay(n), reduce ? 150 : 850);
    } else {
      openDay(n);
    }
  });

  // ---------- lecteur ----------
  async function loadDay(n) {
    if (cache.has(n)) return cache.get(n);
    const r = await fetch(`days/${pad(n)}/fiche.json`, { cache: 'no-cache' });
    if (!r.ok) throw new Error('introuvable');
    const d = await r.json(); cache.set(n, d); return d;
  }

  function renderSheet(d) {
    const base = `days/${pad(d.num)}/`;
    let html = `<header class="sheet-head"><span class="disc">${d.discipline}</span>
      <h1 id="reader-title"><span class="n">Jour ${d.num}</span>${d.title}</h1></header>`;
    let section = null;
    const close = () => { if (section) { html += '</section>'; section = null; } };
    for (const b of d.blocks) {
      if (b.t === 'part') { close(); section = b.text.toLowerCase(); html += `<section class="${section.normalize('NFD').replace(/[\u0300-\u036f]/g, '')}"><h3 class="part">${b.text}</h3>`; }
      else if (b.t === 'h') html += `<h2><span class="rn">${b.n}.</span>${b.text}</h2>`;
      else if (b.t === 'p') html += `<p>${b.text}</p>`;
      else if (b.t === 'fig') {
        const max = Math.max(b.w * 1.8, 240);
        html += `<figure><div class="frame"><img src="${base}${b.src}" width="${b.w}" height="${b.h}" alt="${b.alt}" loading="lazy" style="max-width:min(100%, ${max}px); width:${b.w < 400 ? Math.min(max, 420) + 'px' : 'auto'}"></div><figcaption>${b.caption}</figcaption></figure>`;
      }
    }
    close();
    const nums = [...published.keys()].sort((a, b) => a - b);
    const i = nums.indexOf(d.num), prev = nums[i - 1], next = nums[i + 1];
    html += `<nav class="sheet-nav" aria-label="Autres jours">
      ${prev ? `<button class="prev" data-go="${prev}"><small>← Jour ${prev}</small><span>${published.get(prev).title}</span></button>` : ''}
      ${next ? `<button class="next" data-go="${next}"><small>Jour ${next} →</small><span>${published.get(next).title}</span></button>`
             : `<button class="next" disabled><small>Jour ${d.num + 1 <= TOTAL ? d.num + 1 : ''}</small><span>${d.num < TOTAL ? 'À découvrir demain' : 'Joyeux Noël'}</span></button>`}
    </nav>`;
    sheet.innerHTML = html;
    sheet.style.setProperty('--tone', tone(d.discipline));
    $('#reader-day').textContent = `${d.num} décembre`;
  }

  let lastFocus = null;
  let activeDay = null;
  async function openDay(n, fromHash) {
    // The published index is the authority: never load or route a locked day.
    if (!published.has(n)) return;
    activeDay = n;
    if (published.get(n).format === 'interactive') {
      remember(n);
      reader.hidden = true;
      document.body.classList.remove('reading');
      // Browser Back returns to the door instead of reopening the story in a loop.
      try { history.replaceState(null, '', `#case-${n}`); } catch (e) {}
      location.assign(`days/${pad(n)}/`);
      return;
    }
    lastFocus = document.activeElement;
    reader.hidden = false; document.body.classList.add('reading');
    sheet.innerHTML = '<p class="msg">Ouverture…</p>';
    try {
      const d = await loadDay(n);
      if (!memory.has(n)) remember(n);
      renderSheet(d);
      reader.scrollTop = 0;
      if (!fromHash) { try { history.replaceState(null, '', `#jour-${n}`); } catch (e) {} }
      $('#btn-back').focus({ preventScroll: true });
    } catch (e) {
      sheet.innerHTML = '<p class="msg">Cette case n’est pas encore disponible.</p>';
    }
  }
  function closeReader() {
    reader.hidden = true; document.body.classList.remove('reading');
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    renderDoors();
    const focusTarget = lastFocus?.isConnected ? lastFocus : $(`.door[data-n="${activeDay}"]`);
    focusTarget?.focus({ preventScroll: true });
  }
  $('#btn-back').addEventListener('click', closeReader);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !reader.hidden) closeReader(); });
  sheet.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (b) openDay(+b.dataset.go);
  });

  // ---------- neige ----------
  function snow() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = $('.snow'), count = window.innerWidth < 700 ? 28 : 55;
    for (let i = 0; i < count; i++) {
      const s = document.createElement('i');
      const size = 1.5 + Math.random() * 3;
      s.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size}px;opacity:${.25 + Math.random() * .6};` +
        `animation-duration:${9 + Math.random() * 14}s;animation-delay:${-Math.random() * 20}s;--drift:${(Math.random() - .5) * 80}px`;
      box.appendChild(s);
    }
  }

  // ---------- démarrage ----------
  function followCalendarHash() {
    const destination = /^#(jour|case)-(\d+)$/.exec(location.hash);
    if (!destination) return;
    const n = +destination[2];
    if (destination[1] === 'jour' && published.has(n)) {
      openDay(n, true);
      return;
    }
    const door = $(`.door[data-n="${n}"]`);
    if (door) {
      door.focus({ preventScroll: true });
      door.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  }
  async function refreshPublished() {
    try {
      const r = await fetch('days/index.json', { cache: 'no-cache' });
      if (!r.ok) return;
      const idx = await r.json();
      published = new Map(idx.days.map((d) => [d.num, d]));
    } catch (e) { /* Keep already published doors available if the network fails. */ }
  }
  async function init() {
    snow();
    await refreshPublished();
    renderDoors();
    followCalendarHash();
    setInterval(async () => {
      if (!reader.hidden) return;
      const expected = Math.min(TOTAL, Math.max(0, dayIndex(parisNow())));
      if (published.size < expected) await refreshPublished();
      renderDoors();
    }, 60000);
  }
  window.addEventListener('pageshow', async (e) => {
    if (e.persisted) {
      await refreshPublished();
      renderDoors();
      followCalendarHash();
    }
  });
  init();
})();

'use strict';

// Draw the performer from articulated poses so the original projection can be replayed exactly.
function createTheatre(canvas, { intertitle, caption, comparison, frameButton, applaud }) {
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const poses = ['Entrée', 'Pause', 'Salut'];
  const motionDuration = { base: 5000, look: 5700, sweep: 5000, bow: 6100 };
  const colors = { ink: '#21171e', gold: '#f2bf76', violet: '#8f60b4', paper: '#f6e9d1' };
  let animation = 0;
  let cardTimer = 0;
  let selectedFrame = 0;
  let clip = { view: 'base', pose: 'base' };

  const grain = document.createElement('canvas');
  grain.width = grain.height = 144;
  const grainCtx = grain.getContext('2d');
  const pixels = grainCtx.createImageData(144, 144);
  for (let i = 0, seed = 41; i < pixels.data.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const shade = (seed >>> 22) & 1 ? 245 : 20;
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = shade;
    pixels.data[i + 3] = seed >>> 27;
  }
  grainCtx.putImageData(pixels, 0, 0);
  const paperGrain = ctx.createPattern(grain, 'repeat');

  const path = (d, color) => {
    ctx.fillStyle = color;
    ctx.fill(new Path2D(d));
  };
  const stroke = (d, color, size) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke(new Path2D(d));
  };
  const oval = (x, y, rx, ry, color, rotation = 0) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  };
  const glow = (x, y, radius, light, edge = '#f2bf7600') => {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, light);
    gradient.addColorStop(1, edge);
    return gradient;
  };

  function drawSet() {
    ctx.fillStyle = '#160e19';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = glow(434, 300, 410, '#604035');
    ctx.fillRect(0, 0, width, height);
    path('M0 400 Q385 361 780 400 L780 520 H0Z', '#2f2027');
    const beam = ctx.createLinearGradient(380, 0, 435, 458);
    beam.addColorStop(0, '#ffdc9b70');
    beam.addColorStop(.68, '#f2bf7628');
    beam.addColorStop(1, '#f2bf764e');
    path('M347 0H411L625 436Q437 476 198 436Z', beam);
    oval(412, 430, 215, 30, glow(412, 424, 212, '#eab07681'));
    for (let y = 418; y < 510; y += 14) {
      stroke(`M124 ${y} Q400 ${y - 12} 668 ${y}`, '#e7aa691a', 1);
    }
    for (const x of [165, 246, 326, 403, 482, 562, 643]) {
      stroke(`M${x} 426 L${x + (x - 403) * .27} 520`, '#0e0b1459', 1);
    }
    for (let i = 0; i < 38; i += 1) {
      const x = 229 + (i * 73 % 365);
      const y = 47 + (i * 113 % 358);
      if (Math.abs(x - 384) < 38 + y * .44) oval(x, y, .9, .9, '#ffe4a96b');
    }
    for (const right of [false, true]) {
      ctx.save();
      if (right) { ctx.translate(width, 0); ctx.scale(-1, 1); }
      path('M0 0H166 Q139 136 100 252 Q71 343 109 474 Q60 490 0 477Z', '#4b1b32');
      path('M0 0H145 Q122 156 78 271 Q59 337 84 483H23Q70 361 32 278Z', '#65233d');
      path('M20 0H44Q58 176 36 306 Q24 408 41 483H0V0Z', '#2a1424');
      path('M89 0H120Q99 103 83 178 Q45 307 57 390 Q57 437 67 482H55 Q24 374 46 291 Q68 163 89 0Z', '#892e4e');
      stroke('M104 0 Q91 167 57 280 Q35 357 55 467', '#c6516752', 2);
      stroke('M8 12H154', '#c77a6366', 2);
      ctx.restore();
    }
    path('M0 0H780V22 Q720 12 650 30Q565 47 478 27Q387 5 293 27Q188 54 100 30Q40 15 0 30Z', '#351628');
  }

  function drawMic() {
    oval(477, 427, 26, 5, '#171019a0');
    stroke('M477 423V259 Q477 245 466 240', '#140e16', 6);
    stroke('M478 418V261 Q478 249 469 243', '#d2a67b', 1.5);
    path('M452 228Q461 217 474 226L485 234Q488 239 481 245L463 244Q455 240 452 228Z', '#271922');
    stroke('M459 227L481 234M457 232L480 238M460 238L478 242', '#dcb780', 1.1);
  }

  function drawHand(x, y, angle, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    path('M-6 3 Q-8 -7 -12 -13 Q-15 -19 -11 -19 Q-8 -18 -4 -13 L-5 -29 Q-4 -34 -1 -30 L1 -18 L2 -33 Q4 -37 6 -33 L6 -18 L9 -30 Q11 -33 13 -30 L12 -17 L15 -24 Q19 -26 18 -22 L16 -10 Q13 -1 7 6Z', color);
    stroke('M-1 -8 Q6 -13 10 -7', '#66364370', 1);
    ctx.restore();
  }

  const clamp = (x) => Math.max(0, Math.min(1, x));
  const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const tween = (low, high, value) => low + (high - low) * value;

  function drawPerformer(time, pose, view) {
    const drag = pose !== 'base';
    const step = ease(time / 1600);
    const elongated = pose === 'look' ? 1000 : 0;
    const moment = 2520 + elongated;
    let lift = ease((time - moment) / 650) * (1 - ease((time - (4200 + elongated * .55)) / 520));
    if (pose === 'bow') {
      lift = .47 * ease((time - 2500) / 360) * (1 - ease((time - 2950) / 470));
      lift += ease((time - 3880) / 610) * (1 - ease((time - 5480) / 500));
    }
    const bow = lift * (pose === 'bow' ? .23 : .13);
    const leave = view === 'wide' ? ease((time - 4850) / 850) : 0;
    const sway = Math.sin(time / 99) * (1 - step + leave) * 2.8;
    const skin = drag ? '#b97155' : '#e5a678';
    const lightSkin = drag ? '#efad7f' : '#f5bf91';
    const sleeve = drag ? '#784d9e' : '#802f48';
    const deepFabric = drag ? '#382648' : '#4d2238';
    const lightFabric = drag ? '#a870bd' : '#b95562';
    const elbowX = tween(-45, pose === 'sweep' ? -140 : -86, lift);
    const elbowY = tween(-19, pose === 'sweep' ? -135 : -102, lift);
    const wristX = tween(-49, pose === 'sweep' ? -203 : -114, lift);
    const wristY = tween(17, pose === 'sweep' ? -182 : -158, lift);
    ctx.save();
    ctx.translate(397 - 155 * (1 - step) - 340 * leave, 323 + sway);
    ctx.globalAlpha = 1 - ease((leave - .54) / .46);
    oval(0, 105, 53, 8, '#140b16b8');
    path('M-26 72L-23 96L-36 102Q-42 105 -31 107H-13L-8 73Z M15 71L13 96L30 101Q35 105 27 107H7L1 72Z', '#231620');
    path('M-26 -21Q-34 34 -61 91Q-38 109 60 92Q31 34 29 -21Z', deepFabric);
    path('M-17 -20Q-17 40 -42 95Q-22 98 -9 93Q3 45 4 -19Z', sleeve);
    path('M12 -18Q24 35 28 98L45 95Q29 36 24 -19Z', '#160f224c');
    stroke('M-32 89Q-22 53 -15 26 M20 11Q29 58 38 84', lightFabric + 'a0', 1.8);

    ctx.save();
    ctx.rotate(bow);
    const shoulderY = -99;
    if (drag && pose === 'sweep' && lift > .08) {
      stroke(`M-43 ${shoulderY} Q${elbowX - 18} ${elbowY + 27} ${wristX - 17} ${wristY + 13}`, '#b37ada89', 8);
      stroke(`M-43 ${shoulderY} Q${elbowX - 15} ${elbowY - 14} ${wristX - 13} ${wristY - 13}`, '#c68eed73', 4);
    }
    stroke(`M-35 ${shoulderY} Q${elbowX} ${elbowY} ${wristX} ${wristY}`, deepFabric, 20);
    stroke(`M-35 ${shoulderY - 3} Q${elbowX - 2} ${elbowY - 3} ${wristX} ${wristY}`, sleeve, 15);
    stroke(`M-37 ${shoulderY - 9} Q${elbowX - 7} ${elbowY - 8} ${wristX - 3} ${wristY}`, lightFabric, 2);
    drawHand(wristX, wristY, tween(3.03, pose === 'sweep' ? -.84 : -.2, lift), lightSkin);
    stroke('M38 -100Q74 -72 48 -30', deepFabric, 19);
    stroke('M38 -101Q70 -73 49 -32', sleeve, 14);
    drawHand(49, -30, 2.17, skin);
    path('M-13 -147L-15 -119Q-9 -103 10 -106L17 -122L13 -146Z', skin);
    path('M-14 -126L-39 -110Q-50 -106 -45 -97L-32 -67Q-24 -44 -28 -15Q0 -7 33 -21Q21 -43 34 -75L44 -100Q43 -109 15 -123Q7 -109 0 -107Q-7 -110 -14 -126Z', sleeve);
    path('M-45 -105Q-28 -99 -18 -63Q-13 -37 -17 -16H-26Q-21 -48 -37 -72Z', lightFabric);
    path('M-26 -29Q3 -22 31 -32L31 -20Q1 -10 -27 -17Z', deepFabric);
    stroke('M-26 -28Q3 -22 31 -30', '#deb07f', 1.35);
    if (drag) {
      path('M-21 -122Q-49 -143 -64 -108L-48 -90L-31 -103L-29 -77L-12 -103Z M22 -121Q48 -145 66 -105L50 -90L32 -104L30 -78L13 -103Z', lightFabric);
      stroke('M-20 -123L-32 -106L-28 -89M20 -123L31 -105L29 -88', '#f0d7b6', 1.8);
    }

    ctx.save();
    ctx.translate(0, -151);
    ctx.rotate(bow * .85);
    const hair = drag ? '#dfab6c' : '#3a202a';
    path('M-31 16Q-39 7 -34 -21Q-30 -54 -4 -50Q6 -59 17 -49Q35 -45 39 -24Q42 -8 30 17Q12 25 -31 16Z', hair);
    path('M-24 -31Q-13 -44 9 -41Q29 -38 28 -12Q28 2 17 11Q9 18 -2 17Q-24 11 -26 -12Z', lightSkin);
    path('M11 -38Q25 -31 21 -10Q23 -2 14 8Q9 14 1 17Q16 16 24 6Q30 -5 27 -23Z', skin);
    path('M-26 -9Q-25 -22 -12 -24Q6 -29 14 -40Q27 -32 29 -13Q38 -24 30 -38Q21 -57 -3 -48Q-24 -51 -33 -28Q-38 -18 -26 -9Z', hair);
    stroke('M-31 -25Q-23 -43 -3 -44M-30 -17Q-23 -32 -9 -34M8 -45Q28 -42 33 -24', drag ? '#ffe4a6' : '#af645e', 2);
    stroke('M-17 -16Q-11 -20 -6 -16M10 -16Q15 -20 20 -15', '#43252c', drag ? 3 : 1.7);
    stroke('M-16 -11Q-12 -9 -7 -11M10 -11Q14 -9 18 -11', '#382530', drag ? 2.4 : 1.5);
    if (bow < .1) {
      oval(-11.4, -10.2, 1.7, 2.15, '#382530');
      oval(14, -10.2, 1.7, 2.15, '#382530');
    }
    stroke('M3 -12L2 -1L6 0', '#8e4f43', 1.05);
    path('M-5 5Q0 3 4 5L12 3Q9 11 2 10Z', drag ? '#79285a' : '#a24753');
    oval(-23, 3, drag ? 3.8 : 2.6, drag ? 6.8 : 2.6, colors.paper);
    oval(25, 4, drag ? 3.6 : 2.4, drag ? 6.8 : 2.4, colors.paper);
    ctx.restore();
    ctx.restore();
    ctx.restore();
  }

  const audience = [
    [65, 341, .92, '#bd795c', '#732f4b'], [184, 314, .83, '#e7aa81', '#3e5149'],
    [297, 341, .96, '#99624d', '#655389'], [414, 315, .84, '#efbc90', '#794155'],
    [533, 336, .94, '#db9a79', '#886742'], [657, 315, .83, '#a46653', '#473854'],
    [750, 355, .89, '#e1ae8d', '#655389'], [123, 452, 1.22, '#eaba95', '#4f3d71'],
    [286, 470, 1.28, '#a76655', '#8e503f'], [484, 451, 1.24, '#ecb586', '#5b3e50'],
    [654, 473, 1.25, '#bd876a', '#4d6353']
  ];

  function drawAudienceFace(person, index, illumination, time) {
    const [x, y, scale, skin, clothing] = person;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    oval(0, 69, 62, 70, '#381e2b');
    ctx.globalAlpha = illumination;
    path('M-58 72Q-53 40 -21 38L-12 21H11L21 37Q50 40 56 70L50 95H-50Z', clothing);
    path('M-12 17L-14 40Q-6 51 3 48Q13 47 18 39L12 17Z', skin);
    oval(0, -8, 24, 34, skin);
    const hair = ['#2b202b', '#a96253', '#3b2633', '#57403b'][index % 4];
    path('M-22 1Q-31 -8 -29 -23Q-32 -38 -14 -42Q0 -53 17 -42Q34 -36 28 -19L23 3L18 -20Q-5 -21 -13 -30Q-24 -24 -22 1Z', hair);
    stroke('M-16 -29Q-3 -38 14 -31', '#f3bd8b79', 2.5);
    stroke('M-14 -6Q-10 -10 -5 -7M7 -7Q12 -10 17 -7', '#442b33', 1.7);
    stroke('M0 -4L-1 6L2 7M-7 14Q1 19 9 13', '#65333c', 1.35);
    if (index % 3 === 1) {
      stroke('M-25 -9L-19 -9Q-18 2 -8 1Q-2 0 -3 -8H6Q7 3 15 1Q23 0 23 -10L6 -8M-19 -9L-3 -8', '#402a32', 2);
    }
    if (index === 9 || index === 8) {
      const clap = Math.sin(time * .019 + index) * 7;
      stroke(`M-25 62L${-14 - clap} 29M24 64L${12 + clap} 29`, clothing, 12);
      drawHand(-14 - clap, 30, .71, skin);
      drawHand(12 + clap, 30, -.71, skin);
    }
    ctx.restore();
  }

  function drawHall(time, seen, reverse) {
    if (reverse) {
      ctx.fillStyle = '#1b141d';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = glow(430, 402, 490, '#b67952');
      ctx.fillRect(0, 0, width, height);
      for (const y of [145, 262, 391]) {
        path(`M0 ${y} Q381 ${y + 84} 780 ${y}V${y + 133}Q380 ${y + 174} 0 ${y + 133}Z`, '#3d2031');
        stroke(`M0 ${y} Q381 ${y + 84} 780 ${y}`, '#c98d6681', 3);
      }
      for (let i = 0; i < 14; i += 1) {
        const x = 15 + i * 58;
        const y = 203 + (i * 29 % 36);
        oval(x, y + 34, 30, 32, '#301c29');
        oval(x, y, 16, 22, i % 3 === 0 ? '#94654f' : '#6b4543');
      }
      audience.forEach((person, i) => drawAudienceFace(person, i, .95, time));
      ctx.fillStyle = glow(420, 470, 420, '#f8cc8036');
      ctx.fillRect(0, 0, width, height);
      return;
    }
    const rise = ease((time - 2600) / 850) * (1 - ease((time - 4620) / 650));
    for (let i = 0; i < 10; i += 1) {
      const x = 3 + i * 82;
      const y = 470 + (i * 37 % 56);
      const lit = i % 3 < seen;
      oval(x, y + 46, 61, 43, lit ? '#633852' : '#291b29');
      oval(x, y, 27 + i % 4, 33, lit ? '#815552' : '#2e202e', .14);
      if (lit) stroke(`M${x - 24} ${y - 8}Q${x - 20} ${y - 28} ${x + 7} ${y - 32}`, '#db99776b', 3);
    }
    if (rise > 0) {
      const y = 533 - rise * 89;
      stroke(`M644 533Q628 ${y + 22} 601 ${y}`, '#743c56', 18);
      drawHand(601, y, -.35, '#dba481');
    }
  }

  function projection(time, pose, view, seen) {
    if (view === 'reverse') {
      drawHall(time, 3, true);
      return;
    }
    drawSet();
    if (view === 'wide') {
      ctx.save();
      ctx.translate(43, -4);
      ctx.scale(.9, .9);
    }
    drawPerformer(time, pose, view);
    drawMic();
    if (view === 'wide') {
      ctx.restore();
      drawHall(time, seen, false);
    }
  }

  function draw(time) {
    if (clip.view === 'compare') {
      ctx.save();
      ctx.beginPath();
      ctx.rect(width / 2, 0, width / 2, height);
      ctx.clip();
      ctx.translate(216, 0);
      projection(time, clip.pose, 'base', 0);
      ctx.restore();
      // Center the performer in each crop and place the programme fold over the join.
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, width / 2, height);
      ctx.clip();
      ctx.translate(-197, 0);
      projection(Math.min(time, 5000), 'base', 'base', 0);
      ctx.restore();
      stroke('M390 0V520', '#e6bb8a', 2);
    } else {
      projection(time, clip.pose, clip.view, clip.seen);
    }
    if (clip.view === 'reverse' && time < 440) {
      ctx.fillStyle = `rgba(33, 23, 30, ${1 - ease(time / 440)})`;
      ctx.fillRect(0, 0, width, height);
    }
    ctx.fillStyle = paperGrain;
    ctx.fillRect(0, 0, width, height);
  }

  function describe() {
    const descriptions = {
      base: 'Une chanteuse s’avance vers un micro, marque une pause puis salue.',
      drag: 'Une artiste drag rejoue le salut et accentue le geste choisi.',
      compare: 'Le salut d’origine à gauche et la reprise drag à droite.',
      wide: 'Le cadre révèle les premiers rangs. Une personne reprend le salut.',
      reverse: 'Le projecteur éclaire les visages du public. Au premier rang, des personnes applaudissent.'
    };
    canvas.setAttribute('aria-label', descriptions[clip.view]);
    caption.textContent = clip.view === 'reverse' ? 'Vue depuis la scène' : 'Salut imaginé pour cette animation';
    comparison.hidden = clip.view !== 'compare';
    frameButton.hidden = !reduced.matches || clip.view === 'reverse';
  }

  function stop() {
    cancelAnimationFrame(animation);
    clearTimeout(cardTimer);
    intertitle.hidden = true;
  }

  function show(view = 'base', pose = 'base', seen = 3, at = 1900) {
    stop();
    clip = { view, pose, seen };
    selectedFrame = 1;
    describe();
    draw(at);
    frameButton.textContent = `Pose suivante · ${poses[selectedFrame]}`;
  }

  function drawFrame() {
    const images = [1250, 2180, clip.pose === 'bow' ? 4750 : clip.pose === 'look' ? 4330 : 3700];
    draw(images[selectedFrame]);
    frameButton.textContent = `Pose suivante · ${poses[selectedFrame]}`;
  }

  frameButton.addEventListener('click', () => {
    selectedFrame = (selectedFrame + 1) % poses.length;
    drawFrame();
  });

  function play(view = 'base', { pose = 'base', card = false, done } = {}) {
    stop();
    clip = { view, pose, seen: 3 };
    describe();
    const begin = () => {
      intertitle.hidden = true;
      if (reduced.matches) {
        selectedFrame = 0;
        drawFrame();
        if (view === 'reverse') draw(1200);
        done?.();
        return;
      }
      const duration = view === 'reverse' ? 1350 : view === 'wide' ? 6400 : motionDuration[pose];
      let start;
      let clapped = false;
      const tick = (now) => {
        start ??= now;
        const time = Math.min(now - start, duration);
        draw(time);
        if (!clapped && (view === 'wide' && time > 5550 || view === 'reverse' && time > 100)) {
          applaud();
          clapped = true;
        }
        if (time < duration) animation = requestAnimationFrame(tick);
        else done?.();
      };
      animation = requestAnimationFrame(tick);
    };
    if (card && !reduced.matches) {
      intertitle.hidden = false;
      cardTimer = setTimeout(begin, 1550);
    } else {
      begin();
    }
  }

  return { show, play, stop };
}

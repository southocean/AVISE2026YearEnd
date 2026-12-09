/* AVISE 2026 Year-End slideshows: shared deck engine.
   Keys: → / Space / PgDn next · ← / PgUp back · Home / End · P play/pause · F fullscreen.
   A clicker (PgUp/PgDn) works too. URL: #5 opens slide 5; ?auto starts autoplay, ?auto=0 stops it.
   <body data-autoplay="on" data-seconds="10"> sets the default; a slide can set its own data-seconds. */
(() => {
  const $ = id => document.getElementById(id);
  const q = new URLSearchParams(location.search);
  const body = document.body;
  const stage = $('stage');
  const slides = [...stage.querySelectorAll('.slide')];
  const N = slides.length;
  const BASE = +(body.dataset.seconds || 10) * 1000;
  let playing = q.has('auto') ? q.get('auto') !== '0' : body.dataset.autoplay === 'on';
  let i = -1, timer = null;

  // The logo's atom, as thin orbit lines with one slow electron
  const ATOM = `<svg viewBox="-400 -400 800 800" aria-hidden="true">
    ${[0, 60, 120].map(r => `<ellipse rx="135" ry="370" transform="rotate(${r})"/>`).join('')}
    <circle class="nucleus" r="38"/>
    <g transform="rotate(60)"><circle class="e" r="10"><animateMotion dur="16s" repeatCount="indefinite"
      path="M0,-370 A135,370 0 1,1 0,370 A135,370 0 1,1 0,-370"/></circle></g></svg>`;
  document.querySelectorAll('.atom').forEach(a => { a.innerHTML = ATOM; });

  // Full-bleed photo slides: blurred fill behind, the whole photo in front (portrait photos too)
  document.querySelectorAll('.slide.photo').forEach(s => {
    const src = s.dataset.src;
    s.insertAdjacentHTML('afterbegin', `<div class="p-bg" style="background-image:url('${src}')"></div><img class="p-fg" src="${src}" alt="">`);
  });

  // 1920×1080 stage, scaled to fit any screen
  function fit() {
    const k = Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.transform = `translate(-50%, -50%) scale(${k})`;
  }
  addEventListener('resize', fit); fit();

  // Numbers count up when their slide appears (Vietnamese formatting: 80.481 · 6.919,90)
  const fmt = (v, d) => v.toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d });
  function countUp(s) {
    s.querySelectorAll('[data-count]').forEach(el => {
      const to = +el.dataset.count, d = +(el.dataset.dec || 0), pre = el.dataset.pre || '', post = el.dataset.post || '';
      const t0 = performance.now(), dur = 1400;
      const step = t => {
        const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        el.textContent = pre + fmt(to * e, d) + post;
        if (p < 1 && s.classList.contains('on')) requestAnimationFrame(step); else el.textContent = pre + fmt(to, d) + post;
      };
      requestAnimationFrame(step);
    });
    s.querySelectorAll('[data-w]').forEach(el => { el.style.width = el.dataset.w + '%'; });
  }
  function reset(s) { s.querySelectorAll('[data-w]').forEach(el => { el.style.width = '0'; }); }

  // Back to the landing page: top-left, shown with the other controls when the mouse moves
  document.body.insertAdjacentHTML('beforeend', '<a id="home" href="./">← Trang chủ</a>');

  const bar = $('bar'), count = $('count'), playBtn = $('play');
  function go(n) {
    n = (n + N) % N;
    if (i >= 0 && i !== n) { slides[i].classList.remove('on'); const old = slides[i]; setTimeout(() => reset(old), 800); }
    i = n;
    slides[i].classList.add('on');
    countUp(slides[i]);
    history.replaceState(null, '', location.search + '#' + (i + 1));
    count.textContent = `${i + 1} / ${N}`;
    schedule();
  }
  function schedule() {
    clearTimeout(timer);
    bar.classList.remove('timed'); bar.style.transition = 'none';
    if (playing) {
      const ms = slides[i].dataset.seconds ? +slides[i].dataset.seconds * 1000 : BASE;
      bar.style.width = '0';
      void bar.offsetWidth;
      bar.style.transition = `width ${ms}ms linear`;
      bar.style.width = '100%';
      timer = setTimeout(() => go(i + 1), ms);
    } else {
      bar.style.transition = '';
      bar.style.width = ((i + 1) / N * 100) + '%';
    }
    playBtn.textContent = playing ? 'Pause' : 'Play';
  }
  function toggle() { playing = !playing; schedule(); }
  function full() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); }

  addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key;
    if (['ArrowRight', 'PageDown', ' ', 'Enter', 'ArrowDown'].includes(k)) { e.preventDefault(); go(i + 1); }
    else if (['ArrowLeft', 'PageUp', 'ArrowUp', 'Backspace'].includes(k)) { e.preventDefault(); go(i - 1); }
    else if (k === 'Home') go(0);
    else if (k === 'End') go(N - 1);
    else if (k === 'p' || k === 'P') toggle();
    else if (k === 'f' || k === 'F') full();
    else if (k === 's' || k === 'S') snow.toggle();
  });
  stage.addEventListener('click', e => { (e.clientX < innerWidth / 4) ? go(i - 1) : go(i + 1); });
  $('prev').onclick = () => go(i - 1);
  $('next').onclick = () => go(i + 1);
  playBtn.onclick = toggle;
  $('full').onclick = full;

  // Swipe on touch screens
  let sx = null;
  stage.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 40) { dx < 0 ? go(i + 1) : go(i - 1); }
  });

  // Hide the cursor and controls when the mouse rests
  let idle;
  const wake = () => { body.classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => body.classList.add('idle'), 2500); };
  addEventListener('mousemove', wake); wake();

  // Snow: a light fall over slides marked .snow (S turns it off and on; ?snow=0 starts with it off)
  const snow = (() => {
    const c = document.createElement('canvas'); c.id = 'snow'; c.width = 1920; c.height = 1080; stage.appendChild(c);
    const g = c.getContext('2d');
    let on = q.get('snow') !== '0';
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const flakes = Array.from({ length: 140 }, () => ({
      x: Math.random() * 1920, y: Math.random() * 1080, r: 1 + Math.random() * 3.2,
      v: .35 + Math.random() * .9, w: Math.random() * Math.PI * 2, a: .25 + Math.random() * .55 }));
    let alpha = 0;
    function frame() {
      const want = on && slides[i] && slides[i].classList.contains('snow') ? 1 : 0;
      alpha += (want - alpha) * .05;
      g.clearRect(0, 0, 1920, 1080);
      if (alpha > .01) {
        for (const f of flakes) {
          if (!still) { f.y += f.v; f.w += .01; f.x += Math.sin(f.w) * .35; }
          if (f.y > 1090) { f.y = -10; f.x = Math.random() * 1920; }
          g.globalAlpha = f.a * alpha; g.fillStyle = '#fff';
          g.beginPath(); g.arc(f.x, f.y, f.r, 0, Math.PI * 2); g.fill();
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return { toggle() { on = !on; } };
  })();

  const fromHash = () => Math.max(0, (parseInt(location.hash.slice(1), 10) || 1) - 1);
  addEventListener('hashchange', () => { const n = fromHash(); if (n !== i) go(n); });
  go(fromHash());
})();

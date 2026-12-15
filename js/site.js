(() => {
  const reduce = false; // the owner wants the motion on every device
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = typeof gsap !== 'undefined';
  const rtl = document.documentElement.dir === 'rtl';
  // while the services section is paused, its links lead to the contact form instead
  if (document.documentElement.classList.contains('hire-paused')) document.querySelectorAll('a[href="#hire"]').forEach((a) => { a.href = '#contact'; });
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- split section headings into words ---------- */
  $$('.reveal-words').forEach((el) => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w"><span>${w}</span></span>`).join(' ');
  });

  /* ---------- clock (Jazan time) ---------- */
  const clock = $('[data-clock]');
  const tick = () => { if (clock) clock.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Riyadh' }).format(new Date()); };
  tick(); setInterval(tick, 15000);

  /* ---------- hero particles: dots that assemble the name ---------- */
  const canvas = $('.hero__canvas');
  const ctx = canvas.getContext('2d');
  let W, H, DPR, dots = [], stars = [], mouse = { x: -9999, y: -9999 }, formed = false, startT = 0, lastMove = -1e9, bandY = 0, bandH = 0, bandX = 0, bandW = 0; const ghost = { x: 0, y: 0 };

  function build() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * DPR; canvas.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    // sample the word from an offscreen canvas
    const off = document.createElement('canvas'), o = off.getContext('2d');
    off.width = W; off.height = H;
    const word = rtl ? (W < 700 ? 'أحمد' : 'أحمد العزي') : (W < 700 ? 'AHMED' : 'AHMED ALIZZI');
    // fit the word in the free band between the tags and the headline
    const cr = canvas.getBoundingClientRect();
    const top = $('.hero__top').getBoundingClientRect().bottom - cr.top;
    const w0 = $('.hero__title .word');
    const bot = w0.getBoundingClientRect().top - cr.top - 6;
    const band = Math.max(40, bot - top);
    let fs = band * (rtl ? 0.7 : 0.78);
    o.font = rtl ? `800 ${fs}px "Alexandria", sans-serif` : `600 ${fs}px "Geist", sans-serif`;
    // leave room for the moon on wide screens
    let cx = W / 2, maxW = W * 0.9, edgeX = null;
    const mo = $('.moon'), ti = $('.hero__title');
    if (W >= 901 && ti) {
      // on wide screens the name sits right above the headline, clear of the astronaut
      const tr = ti.getBoundingClientRect();
      maxW = Math.min(tr.width, W * 0.38); edgeX = (rtl ? tr.right : tr.left) - cr.left;
    } else if (mo) {
      // on phones the astronaut sits beside the band, so the name may tuck a little under it
      const small = W < 700, edge = small ? 20 : 40;
      const mr = mo.getBoundingClientRect(), pad = small ? -mr.width * 0.12 : 20 + mr.width * 0.6;
      const L = rtl ? mr.right - cr.left + pad : edge, Rr = rtl ? W - edge : mr.left - cr.left - pad;
      if (Rr - L > W * 0.3) { cx = (L + Rr) / 2; maxW = Rr - L; }
    }
    const mw = o.measureText(word).width;
    if (mw > maxW) fs *= maxW / mw;
    o.font = rtl ? `800 ${fs}px "Alexandria", sans-serif` : `600 ${fs}px "Geist", sans-serif`;
    // line the name up with the headline's first letter
    if (edgeX !== null) { const fw = o.measureText(word).width; cx = rtl ? edgeX - fw / 2 : edgeX + fw / 2; }
    o.direction = rtl ? 'rtl' : 'ltr';
    o.textAlign = 'center'; o.textBaseline = 'middle';
    o.fillStyle = '#fff';
    const cy = top + band / 2; bandY = cy; bandH = fs; ghost.x = cx; ghost.y = cy;
    o.fillText(word, cx, cy); bandX = cx; bandW = maxW;
    const data = o.getImageData(0, 0, W, H).data;
    const gap = Math.max(2, Math.min(5, Math.round(fs / 26)));
    const pts = [];
    for (let y = 0; y < H; y += gap) for (let x = 0; x < W; x += gap) if (data[(y * W + x) * 4 + 3] > 128) pts.push([x, y]);
    dots = pts.map(([x, y]) => ({
      tx: x, ty: y,
      x: Math.random() * W, y: Math.random() * H,
      vx: 0, vy: 0,
      r: Math.random() * 0.8 + 0.8,
      a: Math.random() * 0.35 + 0.65,
      d: Math.random() * 600,
      tw: Math.random() * Math.PI * 2,
    }));
    stars = Array.from({ length: Math.round((W * H) / 9000) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.2 + 0.2, s: Math.random() * 0.25 + 0.05, tw: Math.random() * 6 }));
    if (reduce) dots.forEach((p) => { p.x = p.tx; p.y = p.ty; });
  }

  function frame(t) {
    ctx.clearRect(0, 0, W, H);
    // drifting star dust
    for (const s of stars) {
      s.y -= s.s; if (s.y < 0) { s.y = H; s.x = Math.random() * W; }
      ctx.globalAlpha = 0.25 + 0.25 * Math.sin(t / 900 + s.tw);
      ctx.fillStyle = '#cfe3da'; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill();
    }
    const el = t - startT;
    // physics in fixed 16ms steps, so slow devices still settle the name
    const steps = Math.min(20, Math.max(1, Math.round((t - (frame.last || t - 16)) / 16)));
    frame.last = t;
    // when nobody is touching the hero, a ghost pointer drifts through the name
    const idle = t - lastMove > 2200;
    if (idle && dots.length) {
      const gx = bandX + Math.sin(t / 2300) * bandW * 0.47, gy = bandY + Math.sin(t / 1300) * bandH * 0.45;
      ghost.x += (gx - ghost.x) * 0.08; ghost.y += (gy - ghost.y) * 0.08;
    }
    const px = idle ? ghost.x : mouse.x, py = idle ? ghost.y : mouse.y, R = idle ? Math.min(50, bandH * 0.45) : 120;
    for (let k = 0; k < steps; k++) for (const p of dots) {
      const live = el > p.d;
      const kk = live ? 0.06 : 0.004;
      // a soft wave keeps the letters breathing
      const wy = live ? Math.sin(t / 600 + p.tx / 38) * 1.6 : 0;
      p.vx += (p.tx - p.x) * kk; p.vy += (p.ty + wy - p.y) * kk;
      const dx = p.x - px, dy = p.y - py, d2 = dx * dx + dy * dy;
      if (d2 < R * R) { const d = Math.sqrt(d2) || 1, f = (1 - d / R) * (idle ? 1.6 : 7); p.vx += (dx / d) * f; p.vy += (dy / d) * f; }
      p.vx *= 0.82; p.vy *= 0.82; p.x += p.vx; p.y += p.vy;
    }
    for (const p of dots) {
      const dx = p.x - px, dy = p.y - py, d2 = dx * dx + dy * dy;
      const glow = 0.6 + 0.4 * Math.sin(t / 700 + p.tw);
      ctx.globalAlpha = p.a * glow;
      ctx.fillStyle = d2 < (R + 40) * (R + 40) ? '#5eead4' : '#e9f5ec';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (!reduce) requestAnimationFrame(frame);
  }

  const hero = $('.hero');
  const aim = (x, y) => { const r = canvas.getBoundingClientRect(); mouse.x = x - r.left; mouse.y = y - r.top; lastMove = performance.now(); };
  hero.addEventListener('pointermove', (e) => aim(e.clientX, e.clientY));
  hero.addEventListener('touchstart', (e) => aim(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  hero.addEventListener('touchmove', (e) => aim(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; lastMove = -1e9; });
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(build, 200); });

  /* ---------- loader, then the intro ---------- */
  document.body.classList.add('is-loading');
  const num = $('.loader__num'), arc = $('.loader__arc');
  const fontsReady = (document.fonts && document.fonts.ready) || Promise.resolve();
  let n = 0;
  const count = setInterval(() => {
    n = Math.min(100, n + Math.ceil(Math.random() * 9));
    num.textContent = n; arc.style.strokeDashoffset = 339.3 * (1 - n / 100);
    if (n >= 100) { clearInterval(count); const fonts = fontsReady.then(() => document.fonts && document.fonts.load(rtl ? '800 60px "Alexandria"' : '600 60px "Geist"', rtl ? 'أحمد' : 'AHMED')).catch(() => {}); Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]).then(start); }
  }, reduce ? 5 : 45);

  let started = false;
  function start() {
    if (started) return; started = true;
    build(); startT = performance.now(); requestAnimationFrame(frame);
    document.body.classList.remove('is-loading');
    if (!hasGsap) { $('.loader').remove(); return; }
    const tl = gsap.timeline();
    tl.to('.loader', { yPercent: -100, duration: reduce ? 0.01 : 1, ease: 'expo.inOut' })
      .set('.loader', { display: 'none' })
      // camera push: the moon surface settles in, the astronaut drifts into frame
      .fromTo('.hero__land', { scale: 1.15, filter: 'brightness(0.55) blur(3px)' }, { scale: 1, filter: 'brightness(1) blur(0px)', duration: reduce ? 0.01 : 2.2, ease: 'power2.out', clearProps: 'filter' }, '-=0.3')
      .fromTo('.moon.astro', { xPercent: rtl ? -35 : 35, yPercent: 12, rotate: rtl ? -14 : 14, opacity: 0, filter: 'blur(14px)' }, { xPercent: 0, yPercent: 0, rotate: 0, opacity: 1, filter: 'blur(0px)', duration: reduce ? 0.01 : 2.8, ease: 'power3.out', clearProps: 'filter' }, '<0.25')
      .from('.hero__title .word', { yPercent: 110, duration: 1.1, stagger: 0.1, ease: 'expo.out' }, '<0.5')
      .from('.hero__top .tag, .hero__side > *', { y: 24, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out' }, '-=0.8')
      .from('.nav', { y: -30, opacity: 0, duration: 0.8, ease: 'power3.out' }, '-=0.8');
    roles();
  }

  /* ---------- rotating words ---------- */
  function roles() {
    const items = $$('.roles span'); if (!items.length || reduce) return;
    let i = 0;
    gsap.set(items, { yPercent: 110 }); gsap.set(items[0], { yPercent: 0 }); $('.roles').classList.add('is-on');
    setInterval(() => {
      const a = items[i], b = items[(i + 1) % items.length];
      gsap.to(a, { yPercent: -110, duration: 0.6, ease: 'power3.inOut' });
      gsap.fromTo(b, { yPercent: 110 }, { yPercent: 0, duration: 0.6, ease: 'power3.inOut' });
      i = (i + 1) % items.length;
    }, 2000);
  }

  if (!hasGsap) return;
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!reduce && typeof Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.075, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.2 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href'); const tgt = id === '#top' ? 0 : $(id);
      if (tgt !== null) { e.preventDefault(); lenis.scrollTo(tgt, { offset: 0, duration: 1.4 }); }
    }));
  }

  /* ---------- nav hides on the way down ---------- */
  let lastY = 0; const nav = $('.nav');
  ScrollTrigger.create({ onUpdate: (s) => { const y = s.scroll(); nav.classList.toggle('is-hidden', y > lastY && y > 200); lastY = y; } });

  if (reduce) return;

  /* ---------- hero parallax out ---------- */
  gsap.to('.hero__body', { yPercent: -18, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.8 } });
  gsap.to('.hero__canvas', { yPercent: 25, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.8 } });
  // the lunar ground sinks slowly and the astronaut drifts up and away: depth on scroll
  // mirror through GSAP (a CSS `scale:-1 1` gets read as scale(-1) and turns the image upside down)
  if (rtl) gsap.set('.hero__land img, .moon.astro img', { scaleX: -1 });
  gsap.to('.hero__land img', { yPercent: -10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.8 } });
  ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.8, onUpdate: (st) => { const a = $('.moon.astro img'); if (a) gsap.set(a, { y: -st.progress * 260, x: (rtl ? -1 : 1) * st.progress * 120, rotate: st.progress * -10 }); } });
  gsap.fromTo('.contact__land img', { yPercent: 8, scale: 1.08 }, { yPercent: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'bottom bottom', scrub: 0.8 } });

  /* ---------- word reveals ---------- */
  $$('.reveal-words').forEach((el) => {
    gsap.from(el.querySelectorAll('.w > span'), { yPercent: 115, rotateX: -75, transformPerspective: 600, transformOrigin: '50% 100%', duration: 1.1, stagger: 0.06, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
  });
  $$('.eyebrow').forEach((el) => gsap.from(el, { x: -20, opacity: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));

  /* ---------- marquees that speed up with the scroll ---------- */
  function marquee(row, speed) {
    const track = row.querySelector('.marquee__track, .contact__track');
    row.appendChild(track.cloneNode(true));
    const tracks = row.children, dir = Number(row.dataset.dir || -1) * (rtl ? -1 : 1);
    // in RTL the copies sit to the left of the first track, so the loop runs between 0 and +100
    const a = rtl ? (dir < 0 ? 100 : 0) : (dir < 0 ? 0 : -100), b = rtl ? (dir < 0 ? 0 : 100) : (dir < 0 ? -100 : 0);
    const tw = gsap.fromTo(tracks, { xPercent: a }, { xPercent: b, duration: speed, ease: 'none', repeat: -1 });
    ScrollTrigger.create({ onUpdate: (s) => { const v = Math.min(Math.abs(s.getVelocity()) / 400, 4); gsap.to(tw, { timeScale: 1 + v, duration: 0.2, overwrite: true }); gsap.to(tw, { timeScale: 1, duration: 1, delay: 0.25 }); } });
  }
  $$('.marquee__row').forEach((r, i) => marquee(r, i ? 32 : 40));
  marquee($('.contact__big'), 26);

  /* ---------- the astronaut travels with the projects and changes kit for each one ---------- */
  (() => {
    const cards = $$('.proj'); if (!cards.length) return;
    const key = (c) => ((c.querySelector('.proj__art') || {}).getAttribute?.('src') || '').match(/art\/(\w+)\.webp/)?.[1];
    const src = (k) => `img/3d/guide-${k}.webp`;
    const gm = gsap.matchMedia();
    // desktop: one astronaut flies beside the stacked cards; each new mission he leaves and comes back in that project's kit
    gm.add('(min-width: 901px)', () => {
      const g = document.createElement('div'); g.className = 'guide'; g.setAttribute('aria-hidden', 'true');
      g.innerHTML = '<div class="guide__flip"><div class="guide__float"></div></div>';
      document.body.appendChild(g);
      const flip = g.firstChild, box = flip.firstChild;
      if (rtl) gsap.set(flip, { scaleX: -1 });
      const imgs = cards.map((c) => { const i = new Image(); i.src = src(key(c)); i.alt = ''; i.decoding = 'async'; box.appendChild(i); return i; });
      gsap.set(imgs, { autoAlpha: 0 });
      let cur = -1;
      const show = (n) => {
        if (n === cur) return;
        const prev = imgs[cur], next = imgs[n], down = n > cur; cur = n;
        if (prev) gsap.to(prev, { xPercent: 60, yPercent: down ? -45 : 45, rotate: down ? 24 : -24, scale: 0.7, autoAlpha: 0, filter: 'blur(10px)', duration: reduce ? 0.01 : 0.75, ease: 'power3.in', overwrite: true });
        if (next) gsap.fromTo(next, { xPercent: 70, yPercent: down ? 55 : -55, rotate: down ? -20 : 20, scale: 0.75, autoAlpha: 0, filter: 'blur(12px)' },
          { xPercent: 0, yPercent: 0, rotate: 0, scale: 1, autoAlpha: 1, filter: 'blur(0px)', duration: reduce ? 0.01 : 1.1, delay: prev ? 0.35 : 0, ease: 'expo.out', overwrite: true });
      };
      const hide = () => { if (cur < 0) return; gsap.to(imgs[cur], { xPercent: 60, autoAlpha: 0, duration: 0.5, ease: 'power2.in', overwrite: true }); cur = -1; };
      cards.forEach((c, i) => ScrollTrigger.create({ trigger: c, start: 'top 62%', onEnter: () => show(i), onLeaveBack: () => (i ? show(i - 1) : hide()) }));
      ScrollTrigger.create({ trigger: cards[cards.length - 1], start: 'bottom 40%', onEnter: hide, onLeaveBack: () => show(cards.length - 1) });
      // he also drifts a little with the scroll itself
      gsap.fromTo(box, { y: 40 }, { y: -40, ease: 'none', scrollTrigger: { trigger: '#work', start: 'top bottom', end: 'bottom top', scrub: 1 } });
      return () => g.remove();
    });
    // phones: each card gets its own astronaut over the key art, who flies in as the card arrives
    gm.add('(max-width: 900px)', () => {
      const added = cards.map((c) => {
        const i = new Image(); i.className = 'proj__guide'; i.src = src(key(c)); i.alt = ''; i.loading = 'lazy'; i.setAttribute('aria-hidden', 'true');
        c.appendChild(i); if (rtl) gsap.set(i, { scaleX: -1 });
        gsap.from(i, { xPercent: 50, yPercent: 30, rotate: 14, autoAlpha: 0, duration: reduce ? 0.01 : 1.1, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 75%' } });
        return i;
      });
      return () => added.forEach((i) => i.remove());
    });
  })();

  /* ---------- project cards stack and shrink ---------- */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    const cards = $$('.proj');
    cards.forEach((c, i) => {
      if (i === cards.length - 1) return;
      gsap.fromTo(c, { scale: 1, filter: 'brightness(1)' }, { scale: 0.94, filter: 'brightness(0.6)', ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top 45%', end: 'top 96px', scrub: 0.6 } });
    });
    // awards: sideways scroll while pinned
    const track = $('.awards__track');
    const dist = () => rtl ? Math.max(0, 40 - track.offsetLeft) : Math.max(0, track.offsetLeft + track.scrollWidth - innerWidth);
    gsap.to(track, { x: () => (rtl ? 1 : -1) * dist(), ease: 'none',
      scrollTrigger: { trigger: '.awards', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1.2, anticipatePin: 1, invalidateOnRefresh: true } });
  });
  $$('.proj__media img').forEach((img) => gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: img.parentNode, start: 'top bottom', end: 'bottom top', scrub: 0.8 } }));
  gsap.utils.toArray('.proj').forEach((p) => gsap.from(p.querySelectorAll('.proj__info > *'), { y: 30, opacity: 0, duration: 0.9, stagger: 0.06, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 75%' } }));

  /* ---------- scramble: letters decode into the word ---------- */
  const GLYPHS = rtl ? 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+<>/';
  function scramble(el) {
    const final = el.dataset.final || (el.dataset.final = el.textContent);
    let f = 0; const total = 22;
    clearInterval(el._sc);
    el._sc = setInterval(() => {
      f++;
      el.textContent = [...final].map((ch, i) => (ch === ' ' || i < (f / total) * final.length) ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0]).join('');
      if (f >= total) { clearInterval(el._sc); el.textContent = final; }
    }, 38);
  }
  $$('[data-scramble]').forEach((el) => {
    ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => scramble(el) });
    el.closest('a')?.addEventListener('pointerenter', () => scramble(el));
  });
  if ($('.do__list')) gsap.from('.do__list li', { y: 50, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '.do__list', start: 'top 85%' } });

  /* ---------- counters ---------- */
  $$('[data-count]').forEach((el) => {
    const end = +el.dataset.count, suf = el.dataset.suffix || '', o = { v: 0 };
    el.textContent = '0' + suf;
    gsap.to(o, { v: end, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' }, onUpdate: () => { el.textContent = Math.round(o.v) + suf; } });
  });

  /* ---------- cards rise in ---------- */
  gsap.from('.card', { y: 60, opacity: 0, duration: 1, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '.cards', start: 'top 80%' } });
  if ($('.soft')) gsap.from('.soft__item', { y: 50, opacity: 0, duration: 0.9, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: '.soft', start: 'top 80%' } });
  gsap.from('.award', { y: 40, opacity: 0, duration: 0.8, stagger: 0.05, ease: 'power3.out', scrollTrigger: { trigger: '.awards', start: 'top 70%' } });

  /* ---------- timeline draws itself ---------- */
  gsap.to('.timeline__line span', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.timeline', start: 'top 70%', end: 'bottom 60%', scrub: true } });
  $$('.timeline li:not(.timeline__line)').forEach((li) => gsap.from(li, { x: 40, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: li, start: 'top 85%' } }));

  /* ---------- terminal types itself ---------- */
  const term = $('.term__body');
  const lines = [
    ['<b>ahmed@jazan</b> ~/lunanav $ ', 'cat stack.txt'],
    ['', 'python · typescript · react · three.js'],
    ['<b>ahmed@jazan</b> ~/smart-parking $ ', 'npm test'],
    ['', '<i>✓ 146 passing</i>'],
    ['<b>ahmed@jazan</b> ~ $ ', 'echo $STATUS'],
    ['', 'open to work · graduating Jan 2027'],
  ];
  ScrollTrigger.create({ trigger: '.term', start: 'top 80%', once: true, onEnter: async () => {
    let html = '';
    for (const [pre, txt] of lines) {
      html += pre;
      if (txt.startsWith('<')) { html += txt + '\n'; term.innerHTML = html + '<span class="caret"></span>'; await new Promise((r) => setTimeout(r, 350)); continue; }
      for (const ch of txt) { html += ch; term.innerHTML = html + '<span class="caret"></span>'; await new Promise((r) => setTimeout(r, pre ? 45 : 12)); }
      html += '\n'; await new Promise((r) => setTimeout(r, 250));
    }
    term.innerHTML = html + '<b>ahmed@jazan</b> ~ $ <span class="caret"></span>';
  } });

  /* ---------- tilt + spotlight ---------- */
  if (fine) {
    $$('[data-tilt]').forEach((c) => {
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
        c.style.transform = `rotateX(${(0.5 - y) * 10}deg) rotateY(${(x - 0.5) * 12}deg) translateZ(0)`;
      });
      c.addEventListener('pointerleave', () => { c.style.transform = ''; });
    });
    $$('[data-spot]').forEach((c) => c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px');
    }));

    /* magnetic buttons */
    $$('[data-magnetic]').forEach((b) => {
      const xTo = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'elastic.out(1, 0.4)' }), yTo = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'elastic.out(1, 0.4)' });
      b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * 0.3); yTo((e.clientY - r.top - r.height / 2) * 0.4); });
      b.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });

    /* cursor */
    const cur = $('.cursor'), dot = $('.cursor__dot'), ring = $('.cursor__ring'), label = $('.cursor__ring em');
    const dx = gsap.quickTo(dot, 'x', { duration: 0.08 }), dy = gsap.quickTo(dot, 'y', { duration: 0.08 });
    const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
    addEventListener('pointermove', (e) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); });
    $$('a, button, [data-tilt]').forEach((el) => {
      el.addEventListener('pointerenter', () => { const l = el.dataset.cursor; cur.classList.add(l ? 'is-label' : 'is-hover'); if (l) label.textContent = l; });
      el.addEventListener('pointerleave', () => cur.classList.remove('is-hover', 'is-label'));
    });
  }

  /* ---------- living sky: stars that drift, link up, follow your finger and the phone's tilt ---------- */
  (() => {
    const c = document.createElement('canvas'); c.className = 'sky'; c.setAttribute('aria-hidden', 'true');
    document.body.prepend(c);
    const x = c.getContext('2d'); let w, h, dpr, pts = [], shoot = null;
    const ptr = { x: -9999, y: -9999, on: false }, tilt = { x: 0, y: 0 }, tiltT = { x: 0, y: 0 };
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5); w = innerWidth; h = innerHeight;
      c.width = w * dpr; c.height = h * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.max(34, Math.min(90, (w * h) / 13000)));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.4 + .5, z: Math.random() * .8 + .2, t: Math.random() * 6 }));
    };
    size(); addEventListener('resize', size);
    const set = (cx, cy) => { ptr.x = cx; ptr.y = cy; ptr.on = true; };
    addEventListener('pointermove', (e) => set(e.clientX, e.clientY), { passive: true });
    addEventListener('touchmove', (e) => set(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    addEventListener('touchstart', (e) => set(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    addEventListener('touchend', () => { ptr.on = false; });
    addEventListener('deviceorientation', (e) => { if (e.gamma == null) return; tiltT.x = Math.max(-1, Math.min(1, e.gamma / 30)); tiltT.y = Math.max(-1, Math.min(1, (e.beta - 40) / 30)); });
    let lastY = scrollY;
    const loop = (t) => {
      x.clearRect(0, 0, w, h);
      tilt.x += (tiltT.x - tilt.x) * .05; tilt.y += (tiltT.y - tilt.y) * .05;
      if (document.hidden) { requestAnimationFrame(loop); return; }
      const dy = scrollY - lastY; lastY = scrollY;
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy - dy * p.z * .15;
        if (ptr.on) { const ddx = ptr.x - p.x, ddy = ptr.y - p.y, d = Math.hypot(ddx, ddy); if (d < 180 && d > 1) { p.x += ddx / d * .6 * p.z; p.y += ddy / d * .6 * p.z; } }
        if (p.x < -20) p.x = w + 20; if (p.x > w + 20) p.x = -20; if (p.y < -20) p.y = h + 20; if (p.y > h + 20) p.y = -20;
        p.dx = p.x + tilt.x * 40 * p.z; p.dy = p.y + tilt.y * 40 * p.z;
      }
      // constellation lines
      x.lineWidth = .6;
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j], d = Math.hypot(a.dx - b.dx, a.dy - b.dy);
        if (d < 120) { x.strokeStyle = `rgba(94,234,212,${(1 - d / 120) * .22})`; x.beginPath(); x.moveTo(a.dx, a.dy); x.lineTo(b.dx, b.dy); x.stroke(); }
      }
      if (ptr.on) for (const p of pts) { const d = Math.hypot(p.dx - ptr.x, p.dy - ptr.y); if (d < 170) { x.strokeStyle = `rgba(163,230,53,${(1 - d / 170) * .5})`; x.beginPath(); x.moveTo(p.dx, p.dy); x.lineTo(ptr.x, ptr.y); x.stroke(); } }
      for (const p of pts) { x.globalAlpha = (.45 + .45 * Math.sin(t / 700 + p.t)) * p.z + .15; x.fillStyle = '#e6f6ee'; x.beginPath(); x.arc(p.dx, p.dy, p.r, 0, 6.283); x.fill(); }
      x.globalAlpha = 1;
      // a shooting star every few seconds
      if (!shoot && Math.random() < .006) shoot = { x: Math.random() * w * .8 + w * .2, y: Math.random() * h * .4, l: 0 };
      if (shoot) {
        shoot.l += 1; const sx = shoot.x - shoot.l * 9, sy = shoot.y + shoot.l * 4.5;
        const g = x.createLinearGradient(sx, sy, sx + 120, sy - 60); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        x.strokeStyle = g; x.lineWidth = 1.6; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + 120, sy - 60); x.stroke();
        if (shoot.l > 70) shoot = null;
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);

    // a photoreal astronaut drifts beside the headline and leans with the phone
    const hero = $('.hero');
    if (hero) {
      const m = document.createElement('div'); m.className = 'moon astro'; m.setAttribute('aria-hidden', 'true');
      m.innerHTML = '<img src="img/3d/astronaut.webp" alt="">';
      hero.insertBefore(m, hero.querySelector('.hero__glow'));
      if (rtl && window.gsap) gsap.set(m.firstChild, { scaleX: -1 });
      const lean = () => { m.style.translate = `${tilt.x * 22}px ${tilt.y * 22}px`; requestAnimationFrame(lean); };
      lean();
    }

  })();

  /* ---------- 3D: things swing in from depth and lean toward the pointer or the phone's tilt ---------- */
  (() => {
    const enter = (sel, from) => $$(sel).forEach((el) => gsap.fromTo(el, { transformPerspective: 1000, ...from }, { rotateX: 0, rotateY: 0, z: 0, y: 0, opacity: 1, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 55%', scrub: 0.8 } }));
    enter('.proj__media', { rotateX: 22, rotateY: rtl ? 14 : -14, z: -120, y: 40 });
    enter('.app', { rotateX: 28, z: -160, y: 80, opacity: 0.2 });
    enter('.card', { rotateX: -24, y: 60, opacity: 0.2 });
    enter('.offer', { rotateY: rtl ? -22 : 22, y: 50, opacity: 0.2 });
    enter('.soft__item', { rotateY: rtl ? -30 : 30, opacity: 0.2 });
    enter('.timeline li', { rotateY: rtl ? 35 : -35, opacity: 0.1 });
    if ($('.num')) enter('.num', { rotateX: 60, opacity: 0.1 });
    // lean toward the mouse
    const lean = (el, max) => {
      el.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        gsap.to(el, { rotateY: px * max, rotateX: -py * max, transformPerspective: 900, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
        el.style.setProperty('--gx', (px + 0.5) * 100 + '%'); el.style.setProperty('--gy', (py + 0.5) * 100 + '%');
      });
      el.addEventListener('pointerleave', () => gsap.to(el, { rotateY: 0, rotateX: 0, duration: 0.8, ease: 'elastic.out(1, .5)' }));
    };
    $$('.proj__media').forEach((el) => lean(el, 12));
    $$('.app, .award, .soft__item').forEach((el) => lean(el, 9));
    // phones: the whole page leans a little with the tilt
    let tx = 0, ty = 0;
    addEventListener('deviceorientation', (e) => { if (e.gamma == null) return; tx = Math.max(-1, Math.min(1, e.gamma / 25)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 25)); });
    if (matchMedia('(hover: none)').matches) {
      const root = document.documentElement; let cx = 0, cy = 0;
      const tick = () => { cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08; root.style.setProperty('--tx', cx.toFixed(3)); root.style.setProperty('--ty', cy.toFixed(3)); requestAnimationFrame(tick); };
      tick();
    }
  })();

  /* ---------- the "what I do" rows light up one by one on their own ---------- */
  (() => {
    const rows = $$('.do__list a'); if (!rows.length) return;
    const list = $('.do__list'); let i = 0, seen = false, hover = false;
    list.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hover = true; rows.forEach((r) => r.classList.remove('is-live')); } });
    list.addEventListener('pointerleave', () => { hover = false; });
    new IntersectionObserver((es) => { seen = es[0].isIntersecting; }, { threshold: 0.2 }).observe(list);
    setInterval(() => {
      if (!seen || hover) return;
      rows.forEach((r) => r.classList.remove('is-live'));
      const r = rows[i++ % rows.length]; r.classList.add('is-live');
      const b = r.querySelector('[data-scramble]'); if (b && typeof scramble === 'function') scramble(b);
    }, 2400);
  })();

  addEventListener('load', () => ScrollTrigger.refresh());
})();

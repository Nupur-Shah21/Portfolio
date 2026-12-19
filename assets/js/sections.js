/* ──────────────────────────────────────────────
   03 Projects · 04 Gallery · 05 Process · 06 Contact
   GSAP 3 + ScrollTrigger + SplitText (same patterns as about.js)
   ────────────────────────────────────────────── */
(function () {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!window.gsap || reduce) { root.classList.remove('js'); return; }

  gsap.registerPlugin(ScrollTrigger, SplitText);

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const canHover = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const wide = () => innerWidth > 1000;

  /* ───────── shared helpers ───────── */
  const initLines = sec => {
    gsap.set($$('[data-draw="x"]', sec), { scaleX: 0, transformOrigin: '0% 50%' });
    gsap.set($$('[data-draw="y"]', sec), { scaleY: 0, transformOrigin: '50% 0%' });
  };

  const draw = (sec, group, tl, at) => {
    const q = t => $$(`[data-draw="${t}"][data-g="${group}"]`, sec);
    const xs = q('x'), ys = q('y');
    if (xs.length) tl.to(xs, { scaleX: 1, duration: 1.5, ease: 'power2.inOut', stagger: 0.1 }, at);
    if (ys.length) tl.to(ys, { scaleY: 1, duration: 1.8, ease: 'power2.inOut', stagger: 0.12 }, at);
  };

  const mkTL = (trigger, start) => gsap.timeline({
    defaults: { ease: 'power3.out' },
    scrollTrigger: { trigger, start, once: true }
  });

  const scrub = (el, trigger, from, to) =>
    gsap.fromTo(el, from, { ...to, ease: 'none', scrollTrigger: { trigger, start: 'top bottom', end: 'bottom top', scrub: true } });

  /* badge → title words → script → lede (identical choreography for every section) */
  function head(sec) {
    const headEl = $('.sx__head', sec);
    const badge = $('.badge', sec), t1 = $('.t1', sec), t3 = $('.t3', sec);
    const script = $('.sx__title .script', sec);
    const lede = $('.lede', headEl);
    const parts = [badge, t1, t3, script, lede].filter(Boolean);
    gsap.set(parts, { autoAlpha: 1 });

    const sTitle = SplitText.create([t1, t3].filter(Boolean), { type: 'words', mask: 'words' });
    const sLede = lede ? SplitText.create(lede, { type: 'lines', mask: 'lines' }) : null;
    const w1 = sTitle.words.filter(w => t1.contains(w));
    const w3 = t3 ? sTitle.words.filter(w => t3.contains(w)) : [];

    const tl = mkTL($('.sx__frame', sec), 'top 72%');
    tl.eventCallback('onComplete', () => {
      sTitle.revert(); sLede && sLede.revert();
      gsap.set(script, { clearProps: 'clipPath,transform' });
      $$('[data-reveal]', headEl).forEach(e => e.removeAttribute('data-reveal'));
    });

    draw(sec, 'head', tl, 0);
    tl.from(badge, { autoAlpha: 0, y: 18, scale: 0.8, duration: 0.9, ease: 'back.out(2)' }, 0.3)
      .from(w1, { yPercent: 115, rotate: 4, transformOrigin: '0% 100%', duration: 1.1, stagger: 0.08, ease: 'power4.out' }, 0.5);
    if (w3.length) tl.from(w3, { yPercent: 115, rotate: 4, transformOrigin: '0% 100%', duration: 1.1, stagger: 0.08, ease: 'power4.out' }, '-=0.9');
    tl.fromTo(script,
      { clipPath: 'inset(-25% 100% -25% 0%)', y: 20 },
      { clipPath: 'inset(-25% -8% -25% -8%)', y: 0, duration: 1.3, ease: 'power2.inOut' }, '-=0.6');
    if (sLede) tl.from(sLede.lines, { yPercent: 110, duration: 1, stagger: 0.1 }, '-=0.9');
  }

  /* ═════════ 03 · PROJECTS ═════════ */
  function projects(sec) {
    initLines(sec);
    head(sec);

    const body = $('.px__body', sec);
    const cards = $$('.px__card', sec);
    const imgs = $$('.px__card img', sec);

    const tl = mkTL(body, 'top 78%');
    draw(sec, 'body', tl, 0);
    tl.fromTo(cards,
        { autoAlpha: 0, y: 60, scale: 0.94 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 1.1, stagger: { each: 0.12, from: 'center' } }, 0.15)
      .fromTo(cards,
        { clipPath: 'inset(100% 0% 0% 0% round 20px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 1.4, ease: 'power4.inOut', stagger: { each: 0.12, from: 'center' } }, 0.15)
      .fromTo(imgs, { scale: 1.3 }, { scale: 1, duration: 1.8, ease: 'expo.out', stagger: { each: 0.12, from: 'center' } }, 0.15)
      .eventCallback('onComplete', () => { gsap.set(cards, { clearProps: 'clipPath' }); hover(); });

    // scroll-linked drift inside every card
    cards.forEach(c => {
      const img = $('img', c);
      if (img) scrub(img, c, { yPercent: -5 }, { yPercent: 5 });
    });

    function hover() {
      if (!canHover) return;
      cards.forEach(card => {
        const img = $('img', card);
        card.addEventListener('mouseenter', () => {
          gsap.to(card, { y: -8, duration: 0.5, overwrite: 'auto' });
          img && gsap.to(img, { scale: 1.06, duration: 0.8, overwrite: 'auto' });
        });
        card.addEventListener('mouseleave', () => {
          gsap.to(card, { y: 0, duration: 0.6, overwrite: 'auto' });
          img && gsap.to(img, { scale: 1, duration: 0.8, overwrite: 'auto' });
        });
      });
    }

    // footer: title chars + arrow button
    const foot = $('.px__foot', sec);
    const name = $('.px__name', foot), sub = $('.px__sub', foot), btn = $('.gbtn', foot);
    gsap.set([name, sub, btn], { autoAlpha: 1 });
    const sName = SplitText.create(name, { type: 'chars', mask: 'chars' });
    const ft = mkTL(foot, 'top 92%');
    ft.from(sName.chars, { yPercent: 110, duration: 0.9, stagger: 0.03, ease: 'power4.out' }, 0)
      .from(sub, { autoAlpha: 0, y: 14, duration: 0.9 }, 0.35)
      .from(btn, { autoAlpha: 0, scale: 0.3, rotate: -90, duration: 1, ease: 'back.out(2.4)' }, 0.4)
      .eventCallback('onComplete', () => {
        sName.revert();
        $$('[data-reveal]', foot).forEach(e => e.removeAttribute('data-reveal'));
        if (!canHover) return;
        const link = $('.px__foot-in', foot), arrow = $('svg', btn);
        link.addEventListener('mouseenter', () => { gsap.to(btn, { scale: 1.1, duration: 0.4 }); gsap.fromTo(arrow, { x: -6, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45 }); });
        link.addEventListener('mouseleave', () => gsap.to(btn, { scale: 1, duration: 0.5 }));
      });
  }

  /* ═════════ 04 · GALLERY (clothesline) ═════════ */
  function gallery(sec) {
    initLines(sec);
    head(sec);

    const stage = $('.gx__stage', sec);
    const wire = $('.gx__wire path', sec);
    const pols = $$('.pol', sec);
    const ins = $$('.pol__in', sec);
    const rot = el => parseFloat(el.dataset.rot) || 0;
    const bg = $('.sx__bgimg', sec);

    // phones/tablets: the strip scrolls sideways — start on the centre card
    const centre = () => { stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) / 2; };
    centre();

    gsap.set(pols, { rotation: (i, el) => rot(el), transformOrigin: '50% 0%' });
    gsap.set(wire, { strokeDashoffset: 1 });
    gsap.set(pols, { autoAlpha: 0 });

    const tl = mkTL(stage, 'top 82%');
    tl.to(wire, { strokeDashoffset: 0, duration: 1.7, ease: 'power2.inOut' }, 0)
      .to(pols, { autoAlpha: 1, duration: 0.4, stagger: { each: 0.15, from: 'center' } }, 0.55)
      .fromTo(pols,
        { y: -140, rotation: (i, el) => rot(el) + (i % 2 ? 22 : -22) },
        { y: 0, rotation: (i, el) => rot(el), duration: 2, ease: 'elastic.out(1,0.42)', stagger: { each: 0.15, from: 'center' } }, 0.55)
      .eventCallback('onComplete', () => {
        // idle sway — runs on the inner wrapper so hover can own the outer card
        ins.forEach((el, i) => gsap.to(el, {
          rotation: i % 2 ? 1.3 : -1.3, duration: 2.8 + i * 0.45, ease: 'sine.inOut',
          repeat: -1, yoyo: true, transformOrigin: '50% 0%', delay: i * 0.2
        }));
        if (!canHover) return;
        pols.forEach(p => {
          const base = rot(p);
          p.addEventListener('mouseenter', () => gsap.to(p, { y: -14, scale: 1.05, rotation: 0, duration: 0.6, ease: 'power3.out', zIndex: 5, overwrite: 'auto' }));
          p.addEventListener('mouseleave', () => gsap.to(p, { y: 0, scale: 1, rotation: base, duration: 0.8, ease: 'power3.out', zIndex: 0, overwrite: 'auto' }));
        });
      });

    if (bg) scrub(bg, sec, { yPercent: -5 }, { yPercent: 5 });
  }

  /* ═════════ 05 · PROCESS ═════════ */
  function process(sec) {
    initLines(sec);
    head(sec);

    const body = $('.tx__body', sec);
    const cardsL = $$('.tcard[data-side="l"]', sec);
    const cardsR = $$('.tcard[data-side="r"]', sec);
    const cards = [...cardsL, ...cardsR];
    const media = $('.tx__media', sec);
    const poster = $('.poster', sec);
    const pimg = $('.poster__img', sec), img = $('.poster__img img', sec);
    const hi = $('.poster__hi', sec), nm = $('.poster__name', sec), role = $('.poster__role', sec);
    const notes = $$('.poster__note span', sec);
    const nums = $$('.tcard__no', sec), phases = $$('.tcard__phase', sec);

    gsap.set([hi, nm, role, ...notes], { autoAlpha: 0 });

    const tl = mkTL(body, 'top 78%');
    draw(sec, 'body', tl, 0);
    tl.fromTo(poster, { autoAlpha: 0, y: 70, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.2 }, 0)
      .fromTo(pimg,
        { clipPath: 'inset(100% 0% 0% 0% round 20px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 1.5, ease: 'power4.inOut' }, 0.1)
      .fromTo(img, { scale: 1.3 }, { scale: 1, duration: 1.9, ease: 'expo.out' }, 0.1)

      .fromTo(cardsL,
        { autoAlpha: 0, x: () => wide() ? -48 : 0, y: () => wide() ? 0 : 36 },
        { autoAlpha: 1, x: 0, y: 0, duration: 1, stagger: 0.18 }, 0.35)
      .fromTo(cardsR,
        { autoAlpha: 0, x: () => wide() ? 48 : 0, y: () => wide() ? 0 : 36 },
        { autoAlpha: 1, x: 0, y: 0, duration: 1, stagger: 0.18 }, 0.45)
      .from(nums, { scale: 0, rotate: -90, duration: 0.9, ease: 'back.out(2.4)', stagger: 0.15 }, 0.8)
      .from(phases, { autoAlpha: 0, x: 16, duration: 0.8, stagger: 0.15 }, 0.9)

      // poster typography
      .fromTo(hi, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.9 }, 1.1)
      .fromTo(nm,
        { autoAlpha: 1, clipPath: 'inset(-30% 100% -30% 0%)' },
        { clipPath: 'inset(-30% -8% -30% -8%)', duration: 1.3, ease: 'power2.inOut' }, 1.25)
      .fromTo(role, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 1.9)
      .fromTo(notes, { autoAlpha: 0, scale: 0.6, y: 14 },
        { autoAlpha: 1, scale: 1, y: 0, duration: 0.9, ease: 'back.out(2)', stagger: 0.22 }, 1.5)
      .eventCallback('onComplete', () => {
        gsap.set(pimg, { clearProps: 'clipPath' });
        gsap.set(nm, { clearProps: 'clipPath' });
        $$('[data-reveal]', sec).forEach(e => e.removeAttribute('data-reveal'));
        // gentle float on the hand-written notes
        notes.forEach((n, i) => gsap.to(n, { y: i % 2 ? 5 : -5, duration: 2.4 + i * 0.5, ease: 'sine.inOut', repeat: -1, yoyo: true }));
        tilt(); lift();
      });

    scrub(img, media, { yPercent: -3 }, { yPercent: 3 });

    function tilt() {
      if (!canHover) return;
      gsap.set(poster, { transformPerspective: 1000 });
      const rx = gsap.quickTo(poster, 'rotationX', { duration: 0.7, ease: 'power3.out' });
      const ry = gsap.quickTo(poster, 'rotationY', { duration: 0.7, ease: 'power3.out' });
      media.addEventListener('pointermove', e => {
        const r = media.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 12);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 12);
      });
      media.addEventListener('pointerleave', () => { rx(0); ry(0); });
    }
    function lift() {
      if (!canHover) return;
      cards.forEach(c => {
        c.addEventListener('mouseenter', () => gsap.to(c, { y: -8, duration: 0.45, overwrite: 'auto' }));
        c.addEventListener('mouseleave', () => gsap.to(c, { y: 0, duration: 0.6, overwrite: 'auto' }));
      });
    }
  }

  /* ═════════ 06 · CONTACT ═════════ */
  function contact(sec) {
    initLines(sec);
    head(sec);

    const body = $('.cx__body', sec);
    const lede = $('.cx__lede', sec);
    const cards = $$('.ccard', sec);
    const icos = $$('.ccard__ico', sec);
    const btns = $$('.ccard .gbtn', sec);
    const bg = $('.sx__bgimg', sec);

    gsap.set(lede, { autoAlpha: 1 });
    const sLede = SplitText.create(lede, { type: 'lines', mask: 'lines' });

    const tl = mkTL(body, 'top 86%');
    draw(sec, 'body', tl, 0);
    tl.from(sLede.lines, { yPercent: 110, duration: 1, stagger: 0.12 }, 0.1)
      .fromTo(cards,
        { autoAlpha: 0, y: 50, scale: 0.95 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 1, stagger: 0.14 }, 0.35)
      .from(icos, { scale: 0, rotate: -90, duration: 0.9, ease: 'back.out(2.4)', stagger: 0.14 }, 0.6)
      .from(btns, { scale: 0.4, autoAlpha: 0, duration: 0.8, ease: 'back.out(2.4)', stagger: 0.14 }, 0.7)
      .eventCallback('onComplete', () => {
        sLede.revert();
        lede.removeAttribute('data-reveal');
        if (!canHover) return;
        cards.forEach(c => {
          const arrow = $('.gbtn svg', c), btn = $('.gbtn', c);
          c.addEventListener('mouseenter', () => {
            gsap.to(c, { y: -6, duration: 0.45, overwrite: 'auto' });
            gsap.to(btn, { scale: 1.1, duration: 0.4 });
            gsap.fromTo(arrow, { x: -5, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45 });
          });
          c.addEventListener('mouseleave', () => {
            gsap.to(c, { y: 0, duration: 0.6, overwrite: 'auto' });
            gsap.to(btn, { scale: 1, duration: 0.5 });
          });
        });
      });

    // footer line
    const foot = $('.cx__foot', sec);
    gsap.set(foot, { autoAlpha: 1 });
    const ft = mkTL(foot, 'top 99%');
    draw(sec, 'foot', ft, 0);
    ft.from(foot, { autoAlpha: 0, y: 16, duration: 1 }, 0.3);

    if (bg) scrub(bg, $('.cx__stage', sec), { yPercent: -4 }, { yPercent: 4 });
  }

  /* boot after fonts so SplitText measures real line breaks */
  const boot = () => {
    const run = (sel, fn) => { const s = $(sel); if (s) fn(s); };
    run('#projects', projects);
    run('#gallery', gallery);
    run('#process', process);
    run('#contact', contact);
    window.addEventListener('load', () => ScrollTrigger.refresh());
  };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(boot);
})();

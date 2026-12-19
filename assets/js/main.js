/* ──────────────────────────────────────────────
   Hero animations — GSAP 3 (+ ScrollTrigger, SplitText)
   ────────────────────────────────────────────── */
(function () {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Fail-safe: no GSAP or reduced motion → show everything, static.
  if (!window.gsap || reduce) { root.classList.remove('js'); return; }

  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.defaults({ ease: 'power3.out' });

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  const hero = $('.hero');
  const bg = $('.hero__bg');
  const nameEl = $('[data-in="name"]');
  const profile = $('[data-in="profile"]');
  const h1 = $('[data-in="title"]');
  const script = $('[data-in="script"]');
  const chips = $$('[data-in="chip"]');
  const quote = $('[data-in="quote"]');
  const dock = $('[data-in="dock"]');
  const icons = $$('.dock .ico');
  const featured = $('[data-in="featured"]');
  const titleWrap = $('[data-parallax="title"]');

  const canHover = window.matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* ───────── 1. INTRO TIMELINE ───────── */
  function intro() {
    const split = SplitText.create(h1, {
      type: 'lines,words',
      linesClass: 'line',
      mask: 'lines'
    });

    // un-hide the containers; the children carry the motion
    gsap.set([h1, script, quote], { autoAlpha: 1 });

    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      onComplete: () => {
        split.revert();               // clean DOM → no resize issues later
        gsap.set([h1, script], { clearProps: 'clipPath,transform,opacity,visibility' });
        $$('[data-in]').forEach(e => e.removeAttribute('data-in')); // lift the CSS pre-hide
        afterIntro();
      }
    });

    tl.fromTo(bg, { scale: 1.22 }, { scale: 1, duration: 2.4, ease: 'expo.out' }, 0)

      .fromTo(nameEl,
        { autoAlpha: 0, y: -24, letterSpacing: '0.6em' },
        { autoAlpha: 1, y: 0, letterSpacing: '0.22em', duration: 1.4 }, 0.25)

      .fromTo(profile,
        { autoAlpha: 0, y: -48, scale: 0.94 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 1.1 }, 0.45)

      .from(split.words, {
        yPercent: 115, rotate: 4, transformOrigin: '0% 100%',
        duration: 1.15, stagger: 0.08, ease: 'power4.out'
      }, 0.55)

      .fromTo(script,
        { clipPath: 'inset(-25% 100% -25% 0%)', y: 24 },
        { clipPath: 'inset(-25% -6% -25% -6%)', y: 0, duration: 1.5, ease: 'power2.inOut' }, '-=0.55')

      .fromTo(chips,
        { autoAlpha: 0, scale: 0, rotate: -22 },
        { autoAlpha: 1, scale: 1, rotate: 0, duration: 1, ease: 'back.out(2.4)', stagger: 0.18 }, '-=0.7')

      .fromTo(quote,
        { autoAlpha: 0, y: 24 },
        { autoAlpha: 1, y: 0, duration: 1 }, '-=0.9')

      .fromTo(featured,
        { autoAlpha: 0, x: 90 },
        { autoAlpha: 1, x: 0, duration: 1.1 }, '<0.1')

      .fromTo(dock,
        { autoAlpha: 0, y: 90 },
        { autoAlpha: 1, y: 0, duration: 1 }, '<-0.1')

      .from(icons, {
        scale: 0.3, y: 36, opacity: 0, duration: 0.9, ease: 'back.out(2.6)', stagger: 0.09
      }, '<0.25');

    return tl;
  }

  /* ───────── 2. IDLE FLOAT on chips ───────── */
  function floatChips() {
    chips.forEach((chip, i) => {
      gsap.to(chip, {
        yPercent: i ? 16 : -16,
        rotate: i ? 2.5 : -2.5,
        duration: 2.6 + i * 0.7,
        ease: 'sine.inOut',
        repeat: -1, yoyo: true
      });
    });
  }

  /* ───────── 3. DOCK MAGNIFICATION ───────── */
  function dockMagnify() {
    if (!canHover) return;
    const setters = icons.map(el => ({
      el,
      s: gsap.quickTo(el, 'scale', { duration: 0.35, ease: 'power3.out' }),
      y: gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' })
    }));
    gsap.set(icons, { transformOrigin: '50% 100%' });

    dock.addEventListener('pointermove', e => {
      setters.forEach(({ el, s, y }) => {
        const r = el.getBoundingClientRect();
        const d = Math.abs(e.clientX - (r.left + r.width / 2));
        const k = Math.exp(-Math.pow(d / 70, 2));   // gaussian falloff
        s(1 + 0.5 * k);
        y(-14 * k);
      });
    });
    dock.addEventListener('pointerleave', () => setters.forEach(({ s, y }) => { s(1); y(0); }));
  }

  /* ───────── 4. MOUSE PARALLAX ───────── */
  function mouseParallax() {
    if (!canHover) return;
    const layers = [
      { el: bg, depth: -22 },
      { el: titleWrap, depth: 14 },
      { el: profile, depth: 8 },
      { el: featured, depth: 8 },
      ...chips.map(el => ({ el, depth: 12 * parseFloat(el.dataset.depth || 1) }))
    ].map(l => ({
      ...l,
      x: gsap.quickTo(l.el, 'x', { duration: 0.9, ease: 'power3.out' }),
      y: gsap.quickTo(l.el, 'y', { duration: 0.9, ease: 'power3.out' })
    }));

    hero.addEventListener('pointermove', e => {
      const nx = e.clientX / innerWidth - 0.5;
      const ny = e.clientY / innerHeight - 0.5;
      layers.forEach(l => { l.x(nx * l.depth * 2); l.y(ny * l.depth * 2); });
    });
    hero.addEventListener('pointerleave', () => layers.forEach(l => { l.x(0); l.y(0); }));
  }

  /* ───────── 5. SCROLL (parallax out + dock state) ───────── */
  function scrollFX() {
    const st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
    gsap.to(bg, { yPercent: 14, ease: 'none', scrollTrigger: st });
    gsap.to(titleWrap, { yPercent: -22, opacity: 0.15, ease: 'none', scrollTrigger: st });
    gsap.to([profile, nameEl], { yPercent: -60, opacity: 0, ease: 'none', scrollTrigger: { ...st, end: '45% top' } });
    gsap.to([quote, featured], { opacity: 0, y: 40, ease: 'none', scrollTrigger: { ...st, end: '55% top' } });

    // dock: highlight the section in view (works once those sections exist)
    $$('.dock a').forEach(a => {
      const target = $(a.getAttribute('href'));
      if (!target) return;
      ScrollTrigger.create({
        trigger: target, start: 'top 55%', end: 'bottom 55%',
        onToggle: self => {
          if (!self.isActive) return;
          $$('.dock a').forEach(x => x.classList.toggle('is-active', x === a));
        }
      });
    });
  }

  /* ───────── 6. CARD HOVER LIFT ───────── */
  function hoverLift() {
    if (!canHover) return;
    [profile, featured].forEach(card => {
      card.addEventListener('mouseenter', () => gsap.to(card, { scale: 1.03, duration: 0.4, overwrite: 'auto' }));
      card.addEventListener('mouseleave', () => gsap.to(card, { scale: 1, duration: 0.5, overwrite: 'auto' }));
    });
  }

  function afterIntro() {
    floatChips();
    dockMagnify();
    mouseParallax();
    hoverLift();
  }

  /* ───────── boot ───────── */
  const start = () => { intro(); scrollFX(); };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(start);

  // safety: never leave content hidden if something throws
  window.addEventListener('error', () => root.classList.remove('js'));
})();

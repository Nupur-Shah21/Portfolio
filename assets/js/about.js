/* ──────────────────────────────────────────────
   02 · About — GSAP + ScrollTrigger + SplitText
   ────────────────────────────────────────────── */
(function () {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!window.gsap || reduce) { root.classList.remove('js'); return; }

  gsap.registerPlugin(ScrollTrigger, SplitText);

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const sec = $('#about');
  if (!sec) return;

  const canHover = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const wide = () => innerWidth > 1000;

  /* ── element refs ── */
  const badge = $('.badge', sec);
  const t1 = $('.t1', sec), script = $('.script', sec), t3 = $('.t3', sec);
  const lede = $('.lede', sec);
  const statsL = $$('.stat[data-side="l"]', sec);
  const statsR = $$('.stat[data-side="r"]', sec);
  const stats = [...statsL, ...statsR];
  const media = $('.about__media', sec);
  const portrait = $('.portrait', sec);
  const clip = $('.portrait__clip', sec);
  const img = $('.portrait img', sec);
  const role = $('.sign__role', sec), nameEl = $('.sign__name', sec), co = $('.sign__co', sec);
  const glow = $('.about__glow', sec);

  /* dashed lines start undrawn */
  gsap.set($$('[data-draw="x"]', sec), { scaleX: 0, transformOrigin: '0% 50%' });
  gsap.set($$('[data-draw="y"]', sec), { scaleY: 0, transformOrigin: '50% 0%' });

  const draw = (group, tl, at) => {
    const q = t => $$(`[data-draw="${t}"][data-g="${group}"]`, sec);
    const xs = q('x'), ys = q('y');
    if (xs.length) tl.to(xs, { scaleX: 1, duration: 1.5, ease: 'power2.inOut', stagger: 0.1 }, at);
    if (ys.length) tl.to(ys, { scaleY: 1, duration: 1.8, ease: 'power2.inOut', stagger: 0.12 }, at);
  };

  const mkTL = (trigger, start) => gsap.timeline({
    defaults: { ease: 'power3.out' },
    scrollTrigger: { trigger, start, once: true }
  });

  /* ───────── HEAD ───────── */
  function head() {
    gsap.set([badge, t1, script, t3, lede], { autoAlpha: 1 });
    const sTitle = SplitText.create([t1, t3], { type: 'words', mask: 'words' });
    const sLede = SplitText.create(lede, { type: 'lines', mask: 'lines' });
    const w1 = sTitle.words.filter(w => t1.contains(w));
    const w3 = sTitle.words.filter(w => t3.contains(w));

    const tl = mkTL($('.about__frame', sec), 'top 72%');
    tl.eventCallback('onComplete', () => {
      sTitle.revert(); sLede.revert();
      gsap.set(script, { clearProps: 'clipPath,transform' });
      $$('[data-reveal]', $('.about__head', sec)).forEach(e => e.removeAttribute('data-reveal'));
    });

    draw('head', tl, 0);
    tl.from(badge, { autoAlpha: 0, y: 18, scale: 0.8, duration: 0.9, ease: 'back.out(2)' }, 0.3)
      .from(w1, { yPercent: 115, rotate: 4, transformOrigin: '0% 100%', duration: 1.1, stagger: 0.08, ease: 'power4.out' }, 0.5)
      .fromTo(script,
        { clipPath: 'inset(-25% 100% -25% 0%)', y: 20 },
        { clipPath: 'inset(-25% -8% -25% -8%)', y: 0, duration: 1.3, ease: 'power2.inOut' }, '-=0.6')
      .from(w3, { yPercent: 115, rotate: 4, transformOrigin: '0% 100%', duration: 1.1, stagger: 0.08, ease: 'power4.out' }, '-=0.9')
      .from(sLede.lines, { yPercent: 110, duration: 1, stagger: 0.1 }, '-=0.9');
  }

  /* ───────── BODY ───────── */
  function countUp(tl, el, at) {
    const end = +el.dataset.count, suf = el.dataset.suffix || '';
    const o = { v: 0 };
    el.textContent = '0' + suf;
    tl.to(o, { v: end, duration: 1.8, ease: 'power2.out', snap: { v: 1 },
      onUpdate: () => { el.textContent = o.v + suf; } }, at);
  }

  function body() {
    const tl = mkTL($('.about__body', sec), 'top 78%');
    draw('body', tl, 0);

    tl.fromTo(portrait, { autoAlpha: 0, y: 70, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.2 }, 0)
      .fromTo(clip,
        { clipPath: 'inset(100% 0% 0% 0% round 20px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 1.5, ease: 'power4.inOut' }, 0.1)
      .fromTo(img, { scale: 1.4 }, { scale: 1, duration: 1.9, ease: 'expo.out' }, 0.1)

      .fromTo(statsL,
        { autoAlpha: 0, x: () => wide() ? -48 : 0, y: () => wide() ? 0 : 36 },
        { autoAlpha: 1, x: 0, y: 0, duration: 1, stagger: 0.18 }, 0.35)
      .fromTo(statsR,
        { autoAlpha: 0, x: () => wide() ? 48 : 0, y: () => wide() ? 0 : 36 },
        { autoAlpha: 1, x: 0, y: 0, duration: 1, stagger: 0.18 }, 0.45);

    // numbers count up; ∞ spins in
    $$('.stat__num[data-count]', sec).forEach((el, i) => countUp(tl, el, 0.7 + i * 0.12));
    const inf = $('.stat__num--inf', sec);
    tl.fromTo(inf, { scale: 0, rotate: -180 }, { scale: 1, rotate: 0, duration: 1.2, ease: 'back.out(2)' }, 0.8);

    tl.eventCallback('onComplete', () => {
      gsap.set(clip, { clearProps: 'clipPath' });
      gsap.to(inf, { scale: 1.14, duration: 1.6, ease: 'sine.inOut', repeat: -1, yoyo: true });
      tilt();
    });

    // scroll-linked image drift (independent of the reveal)
    gsap.fromTo(img, { yPercent: -4 }, {
      yPercent: 4, ease: 'none',
      scrollTrigger: { trigger: media, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  }

  /* 3D tilt on the portrait */
  function tilt() {
    if (!canHover) return;
    gsap.set(portrait, { transformPerspective: 1000 });
    const rx = gsap.quickTo(portrait, 'rotationX', { duration: 0.7, ease: 'power3.out' });
    const ry = gsap.quickTo(portrait, 'rotationY', { duration: 0.7, ease: 'power3.out' });
    media.addEventListener('pointermove', e => {
      const r = media.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 12);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 12);
    });
    media.addEventListener('pointerleave', () => { rx(0); ry(0); });
  }

  /* ───────── FOOT ───────── */
  function foot() {
    gsap.set([role, nameEl, co], { autoAlpha: 1 });
    const sName = SplitText.create(nameEl, { type: 'chars', mask: 'chars' });
    const tl = mkTL($('.about__foot', sec), 'top 92%');
    draw('foot', tl, 0);
    tl.from(role, { autoAlpha: 0, y: 16, duration: 0.9 }, 0.15)
      .from(sName.chars, { yPercent: 110, duration: 0.9, stagger: 0.04, ease: 'power4.out' }, 0.3)
      .from(co, { autoAlpha: 0, y: 16, duration: 0.9 }, 0.8)
      .eventCallback('onComplete', () => {
        sName.revert();
        $$('[data-reveal]', $('.about__foot', sec)).forEach(e => e.removeAttribute('data-reveal'));
      });
  }

  /* ───────── AMBIENT ───────── */
  function ambient() {
    gsap.to(glow, { x: 70, y: -36, scale: 1.1, duration: 9, ease: 'sine.inOut', repeat: -1, yoyo: true });
    gsap.fromTo(glow, { yPercent: 10 }, {
      yPercent: -10, ease: 'none',
      scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  }

  /* boot after fonts so SplitText measures real line breaks */
  const boot = () => {
    head(); body(); foot(); ambient();
    // stat cards: drop the CSS pre-hide once they've played
    ScrollTrigger.addEventListener('refreshInit', () => {});
    window.addEventListener('load', () => ScrollTrigger.refresh());
  };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(boot);
})();

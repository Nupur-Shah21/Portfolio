'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { ABOUT_DATA } from '@/data/portfolio';
import {
  $$,
  awaitFonts,
  canHoverPointer,
  drawLines,
  getGsap,
  initLines,
  makeTimeline,
  prefersReducedMotion,
} from '@/lib/gsap';

export function AboutSection() {
  const secRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const sec = secRef.current;
    if (!sec) return;

    const root = document.documentElement;
    if (prefersReducedMotion()) {
      root.classList.remove('js');
      return;
    }

    const { gsap, ScrollTrigger, SplitText } = getGsap();
    const ac = new AbortController();
    const ctx = gsap.context(() => {}, sec);
    let cancelled = false;

    const canHover = canHoverPointer();
    const wide = () => window.innerWidth > 1000;

    const run = () => {
      const badge = sec.querySelector<HTMLElement>('.badge');
      const t1 = sec.querySelector<HTMLElement>('.t1');
      const script = sec.querySelector<HTMLElement>('.script');
      const t3 = sec.querySelector<HTMLElement>('.t3');
      const lede = sec.querySelector<HTMLElement>('.lede');
      const statsL = $$('.stat[data-side="l"]', sec);
      const statsR = $$('.stat[data-side="r"]', sec);
      const media = sec.querySelector<HTMLElement>('.about__media');
      const portrait = sec.querySelector<HTMLElement>('.portrait');
      const clip = sec.querySelector<HTMLElement>('.portrait__clip');
      const img = sec.querySelector<HTMLElement>('.portrait img');
      const role = sec.querySelector<HTMLElement>('.sign__role');
      const nameEl = sec.querySelector<HTMLElement>('.sign__name');
      const co = sec.querySelector<HTMLElement>('.sign__co');
      const glow = sec.querySelector<HTMLElement>('.about__glow');
      const frame = sec.querySelector<HTMLElement>('.about__frame');
      const bodyEl = sec.querySelector<HTMLElement>('.about__body');
      const footEl = sec.querySelector<HTMLElement>('.about__foot');
      const headEl = sec.querySelector<HTMLElement>('.about__head');

      if (!badge || !t1 || !script || !t3 || !lede || !media || !portrait || !clip || !img || !role || !nameEl || !co || !glow || !frame || !bodyEl || !footEl || !headEl) {
        return;
      }

      initLines(sec);

      // Head
      gsap.set([badge, t1, script, t3, lede], { autoAlpha: 1 });
      const sTitle = SplitText.create([t1, t3], { type: 'words', mask: 'words' });
      const sLede = SplitText.create(lede, { type: 'lines', mask: 'lines' });
      const w1 = sTitle.words.filter((w) => t1.contains(w));
      const w3 = sTitle.words.filter((w) => t3.contains(w));

      const headTL = makeTimeline(frame, 'top 72%');
      headTL.eventCallback('onComplete', () => {
        sTitle.revert();
        sLede.revert();
        gsap.set(script, { clearProps: 'clipPath,transform' });
        $$('[data-reveal]', headEl).forEach((e) => e.removeAttribute('data-reveal'));
      });

      drawLines(sec, 'head', headTL, 0);
      headTL
        .from(badge, { autoAlpha: 0, y: 18, scale: 0.8, duration: 0.9, ease: 'back.out(2)' }, 0.3)
        .from(w1, { yPercent: 115, rotate: 4, transformOrigin: '0% 100%', duration: 1.1, stagger: 0.08, ease: 'power4.out' }, 0.5)
        .fromTo(
          script,
          { clipPath: 'inset(-25% 100% -25% 0%)', y: 20 },
          { clipPath: 'inset(-25% -8% -25% -8%)', y: 0, duration: 1.3, ease: 'power2.inOut' },
          '-=0.6'
        )
        .from(w3, { yPercent: 115, rotate: 4, transformOrigin: '0% 100%', duration: 1.1, stagger: 0.08, ease: 'power4.out' }, '-=0.9')
        .from(sLede.lines, { yPercent: 110, duration: 1, stagger: 0.1 }, '-=0.9');

      // Body
      const tilt = () => {
        if (!canHover) return;
        gsap.set(portrait, { transformPerspective: 1000 });
        const rx = gsap.quickTo(portrait, 'rotationX', { duration: 0.7, ease: 'power3.out' });
        const ry = gsap.quickTo(portrait, 'rotationY', { duration: 0.7, ease: 'power3.out' });
        media.addEventListener(
          'pointermove',
          (e) => {
            const r = media.getBoundingClientRect();
            ry(((e.clientX - r.left) / r.width - 0.5) * 12);
            rx(-((e.clientY - r.top) / r.height - 0.5) * 12);
          },
          { signal: ac.signal }
        );
        media.addEventListener(
          'pointerleave',
          () => {
            rx(0);
            ry(0);
          },
          { signal: ac.signal }
        );
      };

      const countUp = (tl: gsap.core.Timeline, el: HTMLElement, at: number) => {
        const end = Number(el.dataset.count);
        const suf = el.dataset.suffix || '';
        const o = { v: 0 };
        el.textContent = '0' + suf;
        tl.to(
          o,
          {
            v: end,
            duration: 1.8,
            ease: 'power2.out',
            snap: { v: 1 },
            onUpdate: () => {
              el.textContent = o.v + suf;
            },
          },
          at
        );
      };

      const bodyTL = makeTimeline(bodyEl, 'top 78%');
      drawLines(sec, 'body', bodyTL, 0);

      bodyTL
        .fromTo(portrait, { autoAlpha: 0, y: 70, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.2 }, 0)
        .fromTo(
          clip,
          { clipPath: 'inset(100% 0% 0% 0% round 20px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 1.5, ease: 'power4.inOut' },
          0.1
        )
        .fromTo(img, { scale: 1.4 }, { scale: 1, duration: 1.9, ease: 'expo.out' }, 0.1)
        .fromTo(
          statsL,
          { autoAlpha: 0, x: () => (wide() ? -48 : 0), y: () => (wide() ? 0 : 36) },
          { autoAlpha: 1, x: 0, y: 0, duration: 1, stagger: 0.18 },
          0.35
        )
        .fromTo(
          statsR,
          { autoAlpha: 0, x: () => (wide() ? 48 : 0), y: () => (wide() ? 0 : 36) },
          { autoAlpha: 1, x: 0, y: 0, duration: 1, stagger: 0.18 },
          0.45
        );

      $$('.stat__num[data-count]', sec).forEach((el, i) => countUp(bodyTL, el, 0.7 + i * 0.12));
      const inf = sec.querySelector<HTMLElement>('.stat__num--inf');
      if (inf) {
        bodyTL.fromTo(inf, { scale: 0, rotate: -180 }, { scale: 1, rotate: 0, duration: 1.2, ease: 'back.out(2)' }, 0.8);
      }

      bodyTL.eventCallback('onComplete', () => {
        gsap.set(clip, { clearProps: 'clipPath' });
        ctx.add(() => {
          if (inf) {
            gsap.to(inf, { scale: 1.14, duration: 1.6, ease: 'sine.inOut', repeat: -1, yoyo: true });
          }
          tilt();
        });
      });

      gsap.fromTo(
        img,
        { yPercent: -4 },
        {
          yPercent: 4,
          ease: 'none',
          scrollTrigger: { trigger: media, start: 'top bottom', end: 'bottom top', scrub: true },
        }
      );

      // Foot
      gsap.set([role, nameEl, co], { autoAlpha: 1 });
      const sName = SplitText.create(nameEl, { type: 'chars', mask: 'chars' });
      const footTL = makeTimeline(footEl, 'top 92%');
      drawLines(sec, 'foot', footTL, 0);
      footTL
        .from(role, { autoAlpha: 0, y: 16, duration: 0.9 }, 0.15)
        .from(sName.chars, { yPercent: 110, duration: 0.9, stagger: 0.04, ease: 'power4.out' }, 0.3)
        .from(co, { autoAlpha: 0, y: 16, duration: 0.9 }, 0.8)
        .eventCallback('onComplete', () => {
          sName.revert();
          $$('[data-reveal]', footEl).forEach((e) => e.removeAttribute('data-reveal'));
        });

      // Ambient glow
      gsap.to(glow, { x: 70, y: -36, scale: 1.1, duration: 9, ease: 'sine.inOut', repeat: -1, yoyo: true });
      gsap.fromTo(
        glow,
        { yPercent: 10 },
        {
          yPercent: -10,
          ease: 'none',
          scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true },
        }
      );

      window.addEventListener('load', () => ScrollTrigger.refresh(), { signal: ac.signal });
    };

    awaitFonts().then(() => {
      if (cancelled) return;
      ctx.add(run);
    });

    return () => {
      cancelled = true;
      ac.abort();
      ctx.revert();
    };
  }, []);

  const leftStats = ABOUT_DATA.stats.filter((s) => s.side === 'l');
  const rightStats = ABOUT_DATA.stats.filter((s) => s.side === 'r');

  return (
    <section className="about" id="about" aria-labelledby="about-title" ref={secRef}>
      <div className="about__rail">
        <i className="hl hl--top" data-draw="x" data-g="head" aria-hidden="true" />
        <i className="hl hl--bot" data-draw="x" data-g="foot" aria-hidden="true" />

        <div className="about__frame">
          <i className="vl vl--a" data-draw="y" data-g="head" aria-hidden="true" />
          <i className="vl vl--b" data-draw="y" data-g="head" aria-hidden="true" />
          <i className="vl vl--c" data-draw="y" data-g="head" aria-hidden="true" />
          <i className="vl vl--d" data-draw="y" data-g="head" aria-hidden="true" />
          <div className="about__bg" aria-hidden="true">
            <div className="about__glow" />
          </div>

          <div className="about__row about__head">
            <div className="about__head-l">
              <span className="badge" data-reveal="">
                {ABOUT_DATA.badge}
              </span>
              <h2 className="about__title" id="about-title">
                <span className="t1" data-reveal="">
                  {ABOUT_DATA.titleLine1}
                </span>
                <span className="t2">
                  <span className="script" data-reveal="">
                    {ABOUT_DATA.scriptWord}
                  </span>{' '}
                  <span className="t3" data-reveal="">
                    {ABOUT_DATA.titleLine2After}
                  </span>
                </span>
              </h2>
            </div>
            <div className="about__head-r">
              <p className="lede" data-reveal="">
                {ABOUT_DATA.lede}
              </p>
            </div>
            <i className="hl" data-draw="x" data-g="head" aria-hidden="true" />
          </div>

          <div className="about__row about__body">
            <div className="about__col about__col--l">
              {leftStats.map((stat) => (
                <article
                  key={stat.label}
                  className="stat"
                  style={{ '--c': stat.color } as CSSProperties}
                  data-reveal=""
                  data-side="l"
                >
                  <div
                    className={stat.isInfinity ? 'stat__num stat__num--inf' : 'stat__num'}
                    data-count={stat.count}
                    data-suffix={stat.suffix}
                  >
                    {stat.value}
                  </div>
                  <div className="stat__label">{stat.label}</div>
                  <p>{stat.description}</p>
                </article>
              ))}
            </div>

            <div className="about__media">
              <figure className="portrait" data-reveal="">
                <div className="portrait__clip">
                  <img
                    src={ABOUT_DATA.portraitSrc}
                    alt={ABOUT_DATA.portraitAlt}
                    width={1070}
                    height={1068}
                    loading="lazy"
                  />
                </div>
              </figure>
            </div>

            <div className="about__col about__col--r">
              {rightStats.map((stat) => (
                <article
                  key={stat.label}
                  className="stat"
                  style={{ '--c': stat.color } as CSSProperties}
                  data-reveal=""
                  data-side="r"
                >
                  <div
                    className={stat.isInfinity ? 'stat__num stat__num--inf' : 'stat__num'}
                    data-count={stat.count}
                    data-suffix={stat.suffix}
                  >
                    {stat.value}
                  </div>
                  <div className="stat__label">{stat.label}</div>
                  <p>{stat.description}</p>
                </article>
              ))}
            </div>
            <i className="hl" data-draw="x" data-g="body" aria-hidden="true" />
          </div>

          <div className="about__row about__foot">
            <div className="sign">
              <div className="sign__role" data-reveal="">
                {ABOUT_DATA.signature.role}
              </div>
              <div className="sign__name" data-reveal="">
                {ABOUT_DATA.signature.name}
              </div>
              <div className="sign__co" data-reveal="">
                {ABOUT_DATA.signature.companyPrefix}{' '}
                <b>{ABOUT_DATA.signature.companyName}</b>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

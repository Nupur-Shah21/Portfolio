'use client';

import { Fragment, useEffect, useRef } from 'react';
import { PROCESS_DATA } from '@/data/portfolio';
import { SectionFrame } from '@/components/ui/SectionFrame';
import { SectionHead } from '@/components/ui/SectionHead';
import {
  $$,
  animateSectionHead,
  awaitFonts,
  canHoverPointer,
  drawLines,
  getGsap,
  initLines,
  makeTimeline,
  prefersReducedMotion,
  scrubParallax,
} from '@/lib/gsap';

export function ProcessSection() {
  const secRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const sec = secRef.current;
    if (!sec) return;

    if (prefersReducedMotion()) {
      document.documentElement.classList.remove('js');
      return;
    }

    const { gsap, ScrollTrigger } = getGsap();
    const ac = new AbortController();
    const ctx = gsap.context(() => {}, sec);
    let cancelled = false;
    const canHover = canHoverPointer();
    const wide = () => window.innerWidth > 1000;

    const run = () => {
      initLines(sec);
      animateSectionHead(sec);

      const body = sec.querySelector<HTMLElement>('.tx__body');
      const cardsL = $$('.tcard[data-side="l"]', sec);
      const cardsR = $$('.tcard[data-side="r"]', sec);
      const cards = [...cardsL, ...cardsR];
      const media = sec.querySelector<HTMLElement>('.tx__media');
      const poster = sec.querySelector<HTMLElement>('.poster');
      const pimg = sec.querySelector<HTMLElement>('.poster__img');
      const img = sec.querySelector<HTMLElement>('.poster__img img');
      const hi = sec.querySelector<HTMLElement>('.poster__hi');
      const nm = sec.querySelector<HTMLElement>('.poster__name');
      const role = sec.querySelector<HTMLElement>('.poster__role');
      const notes = $$('.poster__note span', sec);
      const nums = $$('.tcard__no', sec);
      const phases = $$('.tcard__phase', sec);

      if (!body || !media || !poster || !pimg || !img || !hi || !nm || !role) return;

      const tilt = () => {
        if (!canHover) return;
        gsap.set(poster, { transformPerspective: 1000 });
        const rx = gsap.quickTo(poster, 'rotationX', { duration: 0.7, ease: 'power3.out' });
        const ry = gsap.quickTo(poster, 'rotationY', { duration: 0.7, ease: 'power3.out' });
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

      const lift = () => {
        if (!canHover) return;
        cards.forEach((c) => {
          c.addEventListener(
            'mouseenter',
            () => gsap.to(c, { y: -8, duration: 0.45, overwrite: 'auto' }),
            { signal: ac.signal }
          );
          c.addEventListener(
            'mouseleave',
            () => gsap.to(c, { y: 0, duration: 0.6, overwrite: 'auto' }),
            { signal: ac.signal }
          );
        });
      };

      gsap.set([hi, nm, role, ...notes], { autoAlpha: 0 });

      const tl = makeTimeline(body, 'top 78%');
      drawLines(sec, 'body', tl, 0);
      drawLines(sec, 'foot', tl, 0.2);
      tl.fromTo(poster, { autoAlpha: 0, y: 70, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.2 }, 0)
        .fromTo(
          pimg,
          { clipPath: 'inset(100% 0% 0% 0% round 20px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 1.5, ease: 'power4.inOut' },
          0.1
        )
        .fromTo(img, { scale: 1.3 }, { scale: 1, duration: 1.9, ease: 'expo.out' }, 0.1)
        .fromTo(
          cardsL,
          { autoAlpha: 0, x: () => (wide() ? -48 : 0), y: () => (wide() ? 0 : 36) },
          { autoAlpha: 1, x: 0, y: 0, duration: 1, stagger: 0.18 },
          0.35
        )
        .fromTo(
          cardsR,
          { autoAlpha: 0, x: () => (wide() ? 48 : 0), y: () => (wide() ? 0 : 36) },
          { autoAlpha: 1, x: 0, y: 0, duration: 1, stagger: 0.18 },
          0.45
        )
        .from(nums, { scale: 0, rotate: -90, duration: 0.9, ease: 'back.out(2.4)', stagger: 0.15 }, 0.8)
        .from(phases, { autoAlpha: 0, x: 16, duration: 0.8, stagger: 0.15 }, 0.9)
        .fromTo(hi, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.9 }, 1.1)
        .fromTo(
          nm,
          { autoAlpha: 1, clipPath: 'inset(-30% 100% -30% 0%)' },
          { clipPath: 'inset(-30% -8% -30% -8%)', duration: 1.3, ease: 'power2.inOut' },
          1.25
        )
        .fromTo(role, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 1.9)
        .fromTo(
          notes,
          { autoAlpha: 0, scale: 0.6, y: 14 },
          { autoAlpha: 1, scale: 1, y: 0, duration: 0.9, ease: 'back.out(2)', stagger: 0.22 },
          1.5
        )
        .eventCallback('onComplete', () => {
          gsap.set(pimg, { clearProps: 'clipPath' });
          gsap.set(nm, { clearProps: 'clipPath' });
          $$('[data-reveal]', sec).forEach((e) => e.removeAttribute('data-reveal'));
          ctx.add(() => {
            notes.forEach((n, i) =>
              gsap.to(n, {
                y: i % 2 ? 5 : -5,
                duration: 2.4 + i * 0.5,
                ease: 'sine.inOut',
                repeat: -1,
                yoyo: true,
              })
            );
            tilt();
            lift();
          });
        });

      scrubParallax(img, media, { yPercent: -3 }, { yPercent: 3 });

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

  const leftPhases = PROCESS_DATA.phases.filter((p) => p.side === 'l');
  const rightPhases = PROCESS_DATA.phases.filter((p) => p.side === 'r');

  return (
    <section className="sx sx--process" id="process" aria-labelledby="process-title" ref={secRef}>
      <SectionFrame glowStyle={{ left: '34%', top: '17%', width: '32%', height: '81%' }}>
        <SectionHead
          badge={PROCESS_DATA.badge}
          titleId="process-title"
          titleLine1={PROCESS_DATA.titleLine1}
          titleLine2Before={PROCESS_DATA.titleLine2Before}
          scriptWord={PROCESS_DATA.scriptWord}
          lede={PROCESS_DATA.lede}
        />

        <div className="sx__row tx__body">
          <div className="tx__col">
            {leftPhases.map((phase) => (
              <article
                key={phase.number}
                className={`tcard ${phase.modifier}`}
                data-reveal=""
                data-side="l"
              >
                <div className="tcard__top">
                  <span className="tcard__no">{phase.number}</span>
                  <span className="tcard__phase">{phase.phaseLabel}</span>
                </div>
                <h3>{phase.title}</h3>
                <p>{phase.description}</p>
              </article>
            ))}
          </div>

          <div className="tx__media">
            <figure className="poster" data-reveal="">
              <div className="poster__img">
                <img src={PROCESS_DATA.poster.src} alt={PROCESS_DATA.poster.alt} loading="lazy" />
              </div>
              <div className="poster__hello" aria-hidden="true">
                <span className="poster__hi">{PROCESS_DATA.poster.greeting}</span>
                <div className="poster__row">
                  <span className="poster__name">{PROCESS_DATA.poster.name}</span>
                  <span className="poster__role">{PROCESS_DATA.poster.role}</span>
                </div>
              </div>
              {PROCESS_DATA.poster.notes.map((note) => (
                <p className={note.className} key={note.className}>
                  <span>
                    {note.lines.map((line, i) => (
                      <Fragment key={line}>
                        {i > 0 && <br />}
                        {line}
                      </Fragment>
                    ))}
                  </span>
                </p>
              ))}
            </figure>
          </div>

          <div className="tx__col">
            {rightPhases.map((phase) => (
              <article
                key={phase.number}
                className={`tcard ${phase.modifier}`}
                data-reveal=""
                data-side="r"
              >
                <div className="tcard__top">
                  <span className="tcard__no">{phase.number}</span>
                  <span className="tcard__phase">{phase.phaseLabel}</span>
                </div>
                <h3>{phase.title}</h3>
                <p>{phase.description}</p>
              </article>
            ))}
          </div>
        </div>
      </SectionFrame>
    </section>
  );
}

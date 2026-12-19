'use client';

import { useEffect, useRef } from 'react';
import { PROJECTS_DATA } from '@/data/portfolio';
import { ActionIcon } from '@/components/ui/Icons';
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

export function ProjectsSection() {
  const secRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const sec = secRef.current;
    if (!sec) return;

    if (prefersReducedMotion()) {
      document.documentElement.classList.remove('js');
      return;
    }

    const { gsap, ScrollTrigger, SplitText } = getGsap();
    const ac = new AbortController();
    const ctx = gsap.context(() => {}, sec);
    let cancelled = false;
    const canHover = canHoverPointer();

    const run = () => {
      initLines(sec);
      animateSectionHead(sec);

      const body = sec.querySelector<HTMLElement>('.px__body');
      const cards = $$('.px__card', sec);
      const imgs = $$('.px__card img', sec);
      const foot = sec.querySelector<HTMLElement>('.px__foot');
      const name = foot?.querySelector<HTMLElement>('.px__name');
      const sub = foot?.querySelector<HTMLElement>('.px__sub');
      const btn = foot?.querySelector<HTMLElement>('.gbtn');

      if (!body || !foot || !name || !sub || !btn) return;

      const hover = () => {
        if (!canHover) return;
        cards.forEach((card) => {
          const img = card.querySelector<HTMLElement>('img');
          card.addEventListener(
            'mouseenter',
            () => {
              gsap.to(card, { y: -8, duration: 0.5, overwrite: 'auto' });
              if (img) gsap.to(img, { scale: 1.06, duration: 0.8, overwrite: 'auto' });
            },
            { signal: ac.signal }
          );
          card.addEventListener(
            'mouseleave',
            () => {
              gsap.to(card, { y: 0, duration: 0.6, overwrite: 'auto' });
              if (img) gsap.to(img, { scale: 1, duration: 0.8, overwrite: 'auto' });
            },
            { signal: ac.signal }
          );
        });
      };

      const tl = makeTimeline(body, 'top 78%');
      drawLines(sec, 'body', tl, 0);
      tl.fromTo(
        cards,
        { autoAlpha: 0, y: 60, scale: 0.94 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 1.1, stagger: { each: 0.12, from: 'center' } },
        0.15
      )
        .fromTo(
          cards,
          { clipPath: 'inset(100% 0% 0% 0% round 20px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 1.4, ease: 'power4.inOut', stagger: { each: 0.12, from: 'center' } },
          0.15
        )
        .fromTo(
          imgs,
          { scale: 1.3 },
          { scale: 1, duration: 1.8, ease: 'expo.out', stagger: { each: 0.12, from: 'center' } },
          0.15
        )
        .eventCallback('onComplete', () => {
          gsap.set(cards, { clearProps: 'clipPath' });
          ctx.add(hover);
        });

      cards.forEach((c) => {
        const img = c.querySelector<HTMLElement>('img');
        if (img) scrubParallax(img, c, { yPercent: -5 }, { yPercent: 5 });
      });

      gsap.set([name, sub, btn], { autoAlpha: 1 });
      const sName = SplitText.create(name, { type: 'chars', mask: 'chars' });
      const ft = makeTimeline(foot, 'top 92%');
      drawLines(sec, 'foot', ft, 0);
      ft.from(sName.chars, { yPercent: 110, duration: 0.9, stagger: 0.03, ease: 'power4.out' }, 0)
        .from(sub, { autoAlpha: 0, y: 14, duration: 0.9 }, 0.35)
        .from(btn, { autoAlpha: 0, scale: 0.3, rotate: -90, duration: 1, ease: 'back.out(2.4)' }, 0.4)
        .eventCallback('onComplete', () => {
          sName.revert();
          $$('[data-reveal]', foot).forEach((e) => e.removeAttribute('data-reveal'));
          if (!canHover) return;
          const link = foot.querySelector<HTMLElement>('.px__foot-in');
          const arrow = btn.querySelector<SVGElement>('svg');
          if (!link || !arrow) return;
          link.addEventListener(
            'mouseenter',
            () => {
              gsap.to(btn, { scale: 1.1, duration: 0.4 });
              gsap.fromTo(arrow, { x: -6, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45 });
            },
            { signal: ac.signal }
          );
          link.addEventListener('mouseleave', () => gsap.to(btn, { scale: 1, duration: 0.5 }), {
            signal: ac.signal,
          });
        });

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

  return (
    <section className="sx sx--projects" id="projects" aria-labelledby="projects-title" ref={secRef}>
      <SectionFrame>
        <SectionHead
          badge={PROJECTS_DATA.badge}
          titleId="projects-title"
          titleLine1={PROJECTS_DATA.titleLine1}
          scriptWord={PROJECTS_DATA.scriptWord}
          lede={PROJECTS_DATA.lede}
        />

        <div className="sx__row px__body">
          <div className="px__col">
            {PROJECTS_DATA.leftColumn.map((card, i) => (
              <div className="px__cell" key={`l-${i}`}>
                <a
                  className={card.glow ? 'px__card px__card--glow' : 'px__card'}
                  href={card.href}
                  data-reveal=""
                  aria-label={card.ariaLabel}
                >
                  <img src={card.src} alt={card.alt} loading="lazy" />
                </a>
              </div>
            ))}
          </div>

          <div className="px__media">
            <a
              className="px__card"
              href={PROJECTS_DATA.centerCard.href}
              data-reveal=""
              aria-label={PROJECTS_DATA.centerCard.ariaLabel}
            >
              <img
                src={PROJECTS_DATA.centerCard.src}
                alt={PROJECTS_DATA.centerCard.alt}
                loading="lazy"
                style={{ objectPosition: PROJECTS_DATA.centerCard.objectPosition }}
              />
            </a>
          </div>

          <div className="px__col">
            {PROJECTS_DATA.rightColumn.map((card, i) => (
              <div className="px__cell" key={`r-${i}`}>
                <a className="px__card" href={card.href} data-reveal="" aria-label={card.ariaLabel}>
                  <img src={card.src} alt={card.alt} loading="lazy" />
                </a>
              </div>
            ))}
          </div>
          <i className="hl" data-draw="x" data-g="body" aria-hidden="true" />
        </div>

        <div className="sx__row px__foot">
          <a
            className="px__foot-in"
            href={PROJECTS_DATA.footer.href}
            aria-label={PROJECTS_DATA.footer.ariaLabel}
          >
            <div>
              <div className="px__name" data-reveal="">
                {PROJECTS_DATA.footer.name}
              </div>
              <div className="px__sub" data-reveal="">
                {PROJECTS_DATA.footer.subtitle}
              </div>
            </div>
            <span className="gbtn g-about" data-reveal="">
              <ActionIcon type="arrow" />
            </span>
          </a>
        </div>
      </SectionFrame>
    </section>
  );
}

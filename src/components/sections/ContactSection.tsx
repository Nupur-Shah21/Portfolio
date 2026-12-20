'use client';

import { useEffect, useRef } from 'react';
import { CONTACT_DATA, SITE_META } from '@/data/portfolio';
import { ActionIcon, ContactIcon } from '@/components/ui/Icons';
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

export function ContactSection() {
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

      const body = sec.querySelector<HTMLElement>('.cx__body');
      const lede = sec.querySelector<HTMLElement>('.cx__lede');
      const cards = $$('.ccard', sec);
      const icos = $$('.ccard__ico', sec);
      const btns = $$('.ccard .gbtn', sec);
      const bg = sec.querySelector<HTMLElement>('.sx__bgimg');
      const stage = sec.querySelector<HTMLElement>('.cx__stage');
      const foot = sec.querySelector<HTMLElement>('.cx__foot');

      if (!body || !lede || !stage || !foot) return;

      gsap.set(lede, { autoAlpha: 1 });
      const sLede = SplitText.create(lede, { type: 'lines', mask: 'lines' });

      const tl = makeTimeline(body, 'top 86%');
      drawLines(sec, 'body', tl, 0);
      tl.from(sLede.lines, { yPercent: 110, duration: 1, stagger: 0.12 }, 0.1)
        .fromTo(
          cards,
          { autoAlpha: 0, y: 50, scale: 0.95 },
          { autoAlpha: 1, y: 0, scale: 1, duration: 1, stagger: 0.14 },
          0.35
        )
        .from(icos, { scale: 0, rotate: -90, duration: 0.9, ease: 'back.out(2.4)', stagger: 0.14 }, 0.6)
        .from(btns, { scale: 0.4, autoAlpha: 0, duration: 0.8, ease: 'back.out(2.4)', stagger: 0.14 }, 0.7)
        .eventCallback('onComplete', () => {
          sLede.revert();
          lede.removeAttribute('data-reveal');
          if (!canHover) return;
          cards.forEach((c) => {
            const arrow = c.querySelector<SVGElement>('.gbtn svg');
            const btn = c.querySelector<HTMLElement>('.gbtn');
            if (!arrow || !btn) return;
            c.addEventListener(
              'mouseenter',
              () => {
                gsap.to(c, { y: -6, duration: 0.45, overwrite: 'auto' });
                gsap.to(btn, { scale: 1.1, duration: 0.4 });
                gsap.fromTo(arrow, { x: -5, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45 });
              },
              { signal: ac.signal }
            );
            c.addEventListener(
              'mouseleave',
              () => {
                gsap.to(c, { y: 0, duration: 0.6, overwrite: 'auto' });
                gsap.to(btn, { scale: 1, duration: 0.5 });
              },
              { signal: ac.signal }
            );
          });
        });

      gsap.set(foot, { autoAlpha: 1 });
      const ft = makeTimeline(foot, 'top 99%');
      drawLines(sec, 'foot', ft, 0);
      ft.from(foot, { autoAlpha: 0, y: 16, duration: 1 }, 0.3);

      if (bg) scrubParallax(bg, stage, { yPercent: -4 }, { yPercent: 4 });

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
    <section className="sx sx--contact" id="contact" aria-labelledby="contact-title" ref={secRef}>
      <div className="sx__rail">
        <i className="hl hl--top" data-draw="x" data-g="head" aria-hidden="true" />

        <div className="cx__stage">
          <div className="sx__bg" aria-hidden="true">
            <img className="sx__bgimg" src={CONTACT_DATA.bgSrc} alt="" loading="lazy" />
          </div>
          <i className="hl" data-draw="x" data-g="body" aria-hidden="true" />

          <div className="sx__frame">
            <i className="vl vl--a" data-draw="y" data-g="head" aria-hidden="true" />
            <i className="vl vl--d" data-draw="y" data-g="head" aria-hidden="true" />

            <div className="sx__row sx__head" style={{ display: 'block' }}>
              <div className="cx__head">
                <span className="badge" data-reveal="">
                  {CONTACT_DATA.badge}
                </span>
                <h2 className="sx__title" id="contact-title">
                  <span className="t1" data-reveal="">
                    {CONTACT_DATA.titleLine1}
                  </span>
                  <span className="t2">
                    <span className="t3" data-reveal="">
                      {CONTACT_DATA.titleLine2Before}
                    </span>{' '}
                    <span className="script" data-reveal="">
                      {CONTACT_DATA.scriptWord}
                    </span>
                  </span>
                </h2>
              </div>
              <i className="hl" data-draw="x" data-g="head" aria-hidden="true" />
            </div>

            <div className="cx__body">
              <p className="cx__lede" data-reveal="">
                {CONTACT_DATA.lede}
              </p>
              <div className="cx__grid">
                {CONTACT_DATA.cards.map((card) => (
                  <a
                    key={card.label}
                    className="ccard"
                    href={card.href}
                    target={card.external ? '_blank' : undefined}
                    rel={card.external ? 'noopener noreferrer' : undefined}
                    download={card.download ? 'Nupur-Shah-Resume.pdf' : undefined}
                    data-reveal=""
                  >
                    <span className="ccard__main">
                      <span className={card.iconModifier ? `ccard__ico ${card.iconModifier}` : 'ccard__ico'}>
                        <ContactIcon type={card.icon} />
                      </span>
                      <span className="ccard__txt">
                        <span className="ccard__label">{card.label}</span>
                        <span className="ccard__val">{card.value}</span>
                      </span>
                    </span>
                    <span className="gbtn g-contact">
                      <ActionIcon type={card.actionIcon} />
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="cx__foot-frame">
          <i className="vl vl--a" data-draw="y" data-g="foot" aria-hidden="true" />
          <i className="vl vl--d" data-draw="y" data-g="foot" aria-hidden="true" />
          <p className="cx__foot" data-reveal="">
            © <span suppressHydrationWarning>{new Date().getFullYear()}</span> {SITE_META.author} · Designed with curiosity &amp; intention.
          </p>
        </div>
      </div>
    </section>
  );
}

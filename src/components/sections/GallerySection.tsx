'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { GALLERY_DATA } from '@/data/portfolio';
import { SectionHead } from '@/components/ui/SectionHead';
import {
  $$,
  animateSectionHead,
  awaitFonts,
  canHoverPointer,
  getGsap,
  initLines,
  makeTimeline,
  prefersReducedMotion,
  scrubParallax,
} from '@/lib/gsap';

export function GallerySection() {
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

    const run = () => {
      initLines(sec);
      animateSectionHead(sec);

      const stage = sec.querySelector<HTMLElement>('.gx__stage');
      const wire = sec.querySelector<SVGPathElement>('.gx__wire path');
      const pols = $$('.pol', sec);
      const ins = $$('.pol__in', sec);
      const bg = sec.querySelector<HTMLElement>('.sx__bgimg');
      const rot = (el: HTMLElement) => parseFloat(el.dataset.rot || '0') || 0;

      if (!stage || !wire) return;

      stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) / 2;

      gsap.set(pols, { rotation: (_i, el) => rot(el as HTMLElement), transformOrigin: '50% 0%' });
      gsap.set(wire, { strokeDashoffset: 1 });
      gsap.set(pols, { autoAlpha: 0 });

      const tl = makeTimeline(stage, 'top 82%');
      tl.to(wire, { strokeDashoffset: 0, duration: 1.7, ease: 'power2.inOut' }, 0)
        .to(pols, { autoAlpha: 1, duration: 0.4, stagger: { each: 0.15, from: 'center' } }, 0.55)
        .fromTo(
          pols,
          { y: -140, rotation: (i, el) => rot(el as HTMLElement) + (i % 2 ? 22 : -22) },
          {
            y: 0,
            rotation: (_i, el) => rot(el as HTMLElement),
            duration: 2,
            ease: 'elastic.out(1,0.42)',
            stagger: { each: 0.15, from: 'center' },
          },
          0.55
        )
        .eventCallback('onComplete', () => {
          ctx.add(() => {
            ins.forEach((el, i) =>
              gsap.to(el, {
                rotation: i % 2 ? 1.3 : -1.3,
                duration: 2.8 + i * 0.45,
                ease: 'sine.inOut',
                repeat: -1,
                yoyo: true,
                transformOrigin: '50% 0%',
                delay: i * 0.2,
              })
            );
            if (!canHover) return;
            pols.forEach((p) => {
              const base = rot(p);
              p.addEventListener(
                'mouseenter',
                () =>
                  gsap.to(p, {
                    y: -14,
                    scale: 1.05,
                    rotation: 0,
                    duration: 0.6,
                    ease: 'power3.out',
                    zIndex: 5,
                    overwrite: 'auto',
                  }),
                { signal: ac.signal }
              );
              p.addEventListener(
                'mouseleave',
                () =>
                  gsap.to(p, {
                    y: 0,
                    scale: 1,
                    rotation: base,
                    duration: 0.8,
                    ease: 'power3.out',
                    zIndex: 0,
                    overwrite: 'auto',
                  }),
                { signal: ac.signal }
              );
            });
          });
        });

      if (bg) scrubParallax(bg, sec, { yPercent: -5 }, { yPercent: 5 });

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
    <section className="sx sx--gallery" id="gallery" aria-labelledby="gallery-title" ref={secRef}>
      <div className="sx__rail">
        <i className="hl hl--top" data-draw="x" data-g="head" aria-hidden="true" />
        <i className="hl hl--bot" data-draw="x" data-g="foot" aria-hidden="true" />
        <div className="sx__bg" aria-hidden="true">
          <div className="gx__bgwash" />
          <img className="sx__bgimg" src={GALLERY_DATA.bgSrc} alt="" loading="lazy" />
        </div>

        <div className="sx__frame">
          <i className="vl vl--a" data-draw="y" data-g="head" aria-hidden="true" />
          <i className="vl vl--d" data-draw="y" data-g="head" aria-hidden="true" />

          <SectionHead
            badge={GALLERY_DATA.badge}
            titleId="gallery-title"
            titleLine1={GALLERY_DATA.titleLine1}
            titleLine2Before={GALLERY_DATA.titleLine2Before}
            scriptWord={GALLERY_DATA.scriptWord}
            lede={GALLERY_DATA.lede}
            includeInnerRails
          />

          <div className="gx__stage" role="region" aria-label="Illustration gallery" tabIndex={0}>
            <div className="gx__track">
              <svg className="gx__wire" viewBox="0 0 1000 50" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 6 Q500 54 1000 4" pathLength={1} strokeDasharray={1} strokeDashoffset={0} />
              </svg>
              <div className="gx__row">
                {GALLERY_DATA.items.map((item) => (
                  <figure
                    key={item.title}
                    className={item.isHero ? 'pol pol--hero' : 'pol'}
                    style={{ '--r': `${item.rotation}deg` } as CSSProperties}
                    data-rot={item.rotation}
                    data-reveal=""
                  >
                    <div className="pol__in">
                      <span className="pol__clip" aria-hidden="true" />
                      <div className="pol__body">
                        <div className="pol__img" style={{ '--bg': item.bg } as CSSProperties}>
                          <img src={item.src} alt={item.alt} loading="lazy" />
                        </div>
                        <figcaption className="pol__meta">
                          <h3>{item.title}</h3>
                          <p>{item.subtitle}</p>
                        </figcaption>
                      </div>
                    </div>
                  </figure>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

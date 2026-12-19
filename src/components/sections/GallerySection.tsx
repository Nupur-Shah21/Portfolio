'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { GALLERY_DATA } from '@/data/portfolio';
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

// Cubic Bezier rope matching Figma node 13:664 (normalized to viewBox 0 0 1000 50)
const WIRE_P0 = { x: 0, y: 4 };
const WIRE_P1 = { x: 382, y: 54.5 };
const WIRE_P2 = { x: 584, y: 56.5 };
const WIRE_P3 = { x: 1000, y: 4 };
const WIRE_VIEW_H = 50;
const CLIP_ANCHOR_Y = 10; // where the rope crosses behind the 32px green clip (above the white pinhole)

function wireYAtRatio(ratio: number): number {
  const targetX = Math.max(0, Math.min(1, ratio)) * 1000;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) / 2;
    const mt = 1 - mid;
    const bx =
      mt * mt * mt * WIRE_P0.x +
      3 * mt * mt * mid * WIRE_P1.x +
      3 * mt * mid * mid * WIRE_P2.x +
      mid * mid * mid * WIRE_P3.x;
    if (bx < targetX) lo = mid;
    else hi = mid;
  }
  const t = (lo + hi) / 2;
  const mt = 1 - t;
  return (
    mt * mt * mt * WIRE_P0.y +
    3 * mt * mt * t * WIRE_P1.y +
    3 * mt * t * t * WIRE_P2.y +
    t * t * t * WIRE_P3.y
  );
}

export function GallerySection() {
  const secRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const sec = secRef.current;
    if (!sec) return;

    const track = sec.querySelector<HTMLElement>('.gx__track');
    const row = sec.querySelector<HTMLElement>('.gx__row');
    const wireSvg = sec.querySelector<SVGSVGElement>('.gx__wire');
    const alignCardsToWire = () => {
      if (!track || !row) return;
      const trackW = track.offsetWidth;
      if (!trackW) return;
      const wireH = wireSvg ? wireSvg.getBoundingClientRect().height : WIRE_VIEW_H;
      const scaleY = wireH / WIRE_VIEW_H;
      $$('.pol', sec).forEach((card) => {
        const centerX = row.offsetLeft + card.offsetLeft + card.offsetWidth / 2;
        const yOnWire = wireYAtRatio(centerX / trackW) * scaleY;
        card.style.marginTop = `${Math.max(0, yOnWire - CLIP_ANCHOR_Y).toFixed(2)}px`;
      });
    };

    alignCardsToWire();
    const ro = new ResizeObserver(alignCardsToWire);
    if (track) ro.observe(track);
    if (row) ro.observe(row);

    if (prefersReducedMotion()) {
      document.documentElement.classList.remove('js');
      return () => ro.disconnect();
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
      const wireWrap = sec.querySelector<SVGSVGElement>('.gx__wire');
      const pols = $$('.pol', sec);
      const ins = $$('.pol__in', sec);
      const bg = sec.querySelector<HTMLElement>('.sx__bgimg');
      const rot = (el: HTMLElement) => parseFloat(el.dataset.rot || '0') || 0;

      if (!stage || !wireWrap) return;

      stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) / 2;

      gsap.set(pols, { rotation: (_i, el) => rot(el as HTMLElement), transformOrigin: '50% 10px' });
      gsap.set(wireWrap, { clipPath: 'inset(0% 100% 0% 0%)' });
      gsap.set(pols, { autoAlpha: 0 });

      const tl = makeTimeline(stage, 'top 82%');
      drawLines(sec, 'foot', tl, 0.2);
      tl.to(wireWrap, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'power2.inOut' }, 0)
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
          gsap.set(wireWrap, { clearProps: 'clipPath' });
          ctx.add(() => {
            const idleTweens: (gsap.core.Tween | null)[] = ins.map((el, i) =>
              gsap.to(el, {
                rotation: i % 2 ? 1.3 : -1.3,
                duration: 2.8 + i * 0.45,
                ease: 'sine.inOut',
                repeat: -1,
                yoyo: true,
                transformOrigin: '50% 10px',
                delay: i * 0.2,
              })
            );
            if (!canHover) return;
            pols.forEach((p, idx) => {
              const base = rot(p);
              const inner = ins[idx];
              gsap.set(p, { transformPerspective: 900, transformOrigin: '50% 10px' });

              let swayTl: gsap.core.Timeline | null = null;

              p.addEventListener(
                'pointerenter',
                (e) => {
                  const r = p.getBoundingClientRect();
                  const dir = e.clientX < r.left + r.width / 2 ? 1 : -1;
                  swayTl?.kill();
                  idleTweens[idx]?.pause();
                  gsap.set(p, { zIndex: 5 });
                  if (inner) gsap.to(inner, { rotation: 0, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
                  swayTl = gsap.timeline();
                  swayTl
                    .to(
                      p,
                      {
                        rotation: base + dir * 5.5,
                        rotationX: -7,
                        duration: 0.18,
                        ease: 'power2.out',
                        overwrite: 'auto',
                      },
                      0
                    )
                    .to(p, {
                      rotation: 0,
                      duration: 2.2,
                      ease: 'elastic.out(1.15, 0.25)',
                    });
                },
                { signal: ac.signal }
              );

              p.addEventListener(
                'pointerleave',
                (e) => {
                  const r = p.getBoundingClientRect();
                  const dir = e.clientX < r.left + r.width / 2 ? -1 : 1;
                  swayTl?.kill();
                  swayTl = gsap.timeline({
                    onComplete: () => {
                      gsap.set(p, { zIndex: 0 });
                      if (inner) {
                        idleTweens[idx] = gsap.to(inner, {
                          rotation: idx % 2 ? 1.3 : -1.3,
                          duration: 2.8 + idx * 0.45,
                          ease: 'sine.inOut',
                          repeat: -1,
                          yoyo: true,
                          transformOrigin: '50% 10px',
                        });
                      }
                    },
                  });
                  swayTl
                    .to(
                      p,
                      {
                        rotation: base + dir * 4,
                        rotationX: 0,
                        duration: 0.2,
                        ease: 'power2.out',
                        overwrite: 'auto',
                      },
                      0
                    )
                    .to(p, {
                      rotation: base,
                      duration: 1.8,
                      ease: 'elastic.out(1, 0.3)',
                    });
                },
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
      ro.disconnect();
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
                <path
                  d={`M${WIRE_P0.x} ${WIRE_P0.y} C${WIRE_P1.x} ${WIRE_P1.y} ${WIRE_P2.x} ${WIRE_P2.y} ${WIRE_P3.x} ${WIRE_P3.y}`}
                />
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
                          <img
                            src={item.src}
                            alt={item.alt}
                            loading="lazy"
                            style={item.objectPosition ? { objectPosition: item.objectPosition } : undefined}
                          />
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

'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

let registered = false;

export function getGsap() {
  if (!registered && typeof window !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger, SplitText);
    gsap.defaults({ ease: 'power3.out' });
    registered = true;
  }
  return { gsap, ScrollTrigger, SplitText };
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function canHoverPointer(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(hover:hover) and (pointer:fine)').matches;
}

export function awaitFonts(): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
    return document.fonts.ready.then(() => undefined);
  }
  return Promise.resolve();
}

export const $$ = (selector: string, scope: ParentNode = document): HTMLElement[] =>
  Array.from(scope.querySelectorAll<HTMLElement>(selector));

export function initLines(sec: HTMLElement) {
  const { gsap } = getGsap();
  gsap.set($$('[data-draw="x"]', sec), { scaleX: 0, transformOrigin: '0% 50%' });
  gsap.set($$('[data-draw="y"]', sec), { scaleY: 0, transformOrigin: '50% 0%' });
}

export function drawLines(sec: HTMLElement, group: string, tl: gsap.core.Timeline, at: number) {
  const q = (t: string) => $$(`[data-draw="${t}"][data-g="${group}"]`, sec);
  const xs = q('x');
  const ys = q('y');
  if (xs.length) tl.to(xs, { scaleX: 1, duration: 1.5, ease: 'power2.inOut', stagger: 0.1 }, at);
  if (ys.length) tl.to(ys, { scaleY: 1, duration: 1.8, ease: 'power2.inOut', stagger: 0.12 }, at);
}

export function makeTimeline(trigger: Element, start: string) {
  const { gsap } = getGsap();
  return gsap.timeline({
    defaults: { ease: 'power3.out' },
    scrollTrigger: { trigger, start, once: true },
  });
}

export function scrubParallax(
  el: Element,
  trigger: Element,
  from: gsap.TweenVars,
  to: gsap.TweenVars
) {
  const { gsap } = getGsap();
  return gsap.fromTo(el, from, {
    ...to,
    ease: 'none',
    scrollTrigger: { trigger, start: 'top bottom', end: 'bottom top', scrub: true },
  });
}

export function animateSectionHead(sec: HTMLElement) {
  const { gsap, SplitText } = getGsap();
  const headEl = sec.querySelector<HTMLElement>('.sx__head');
  if (!headEl) return;

  const badge = sec.querySelector<HTMLElement>('.badge');
  const t1 = sec.querySelector<HTMLElement>('.t1');
  const t3 = sec.querySelector<HTMLElement>('.t3');
  const script = sec.querySelector<HTMLElement>('.sx__title .script');
  const lede = headEl.querySelector<HTMLElement>('.lede');
  const parts = [badge, t1, t3, script, lede].filter((el): el is HTMLElement => Boolean(el));
  gsap.set(parts, { autoAlpha: 1 });

  const titleTargets = [t1, t3].filter((el): el is HTMLElement => Boolean(el));
  const sTitle = SplitText.create(titleTargets, { type: 'words', mask: 'words' });
  const sLede = lede ? SplitText.create(lede, { type: 'lines', mask: 'lines' }) : null;
  const w1 = t1 ? sTitle.words.filter((w) => t1.contains(w)) : [];
  const w3 = t3 ? sTitle.words.filter((w) => t3.contains(w)) : [];

  const frame = sec.querySelector<HTMLElement>('.sx__frame') ?? sec;
  const tl = makeTimeline(frame, 'top 72%');
  tl.eventCallback('onComplete', () => {
    sTitle.revert();
    sLede?.revert();
    if (script) gsap.set(script, { clearProps: 'clipPath,transform' });
    $$('[data-reveal]', headEl).forEach((e) => e.removeAttribute('data-reveal'));
  });

  drawLines(sec, 'head', tl, 0);
  if (badge) {
    tl.from(badge, { autoAlpha: 0, y: 18, scale: 0.8, duration: 0.9, ease: 'back.out(2)' }, 0.3);
  }
  if (w1.length) {
    tl.from(w1, { yPercent: 115, rotate: 4, transformOrigin: '0% 100%', duration: 1.1, stagger: 0.08, ease: 'power4.out' }, 0.5);
  }
  if (w3.length) {
    tl.from(w3, { yPercent: 115, rotate: 4, transformOrigin: '0% 100%', duration: 1.1, stagger: 0.08, ease: 'power4.out' }, '-=0.9');
  }
  if (script) {
    tl.fromTo(
      script,
      { clipPath: 'inset(-25% 100% -25% 0%)', y: 20 },
      { clipPath: 'inset(-25% -8% -25% -8%)', y: 0, duration: 1.3, ease: 'power2.inOut' },
      '-=0.6'
    );
  }
  if (sLede) {
    tl.from(sLede.lines, { yPercent: 110, duration: 1, stagger: 0.1 }, '-=0.9');
  }
}

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { getGsap, prefersReducedMotion } from '@/lib/gsap';

const P_WORDS = ['eek!', 'oof!', 'whoa!', 'slip!', 'bonk!'];
const WALK_SPEED = 28; // px/sec — slow, cozy left-to-right waddle
const PENGUIN_W = 114;
const WALK_FRAMES = [
  '/assets/img/penguin-walk-1.png',
  '/assets/img/penguin-walk-2.png',
  '/assets/img/penguin-walk-3.png',
  '/assets/img/penguin-walk-4.png',
] as const;
const SLIP_FRAME = '/assets/img/penguin-slip.png';
const BELLY_FRAME = '/assets/img/penguin-belly.png';
const ALL_FRAMES = [...WALK_FRAMES, SLIP_FRAME, BELLY_FRAME] as const;

type FrameIndex = 0 | 1 | 2 | 3 | 4 | 5; // 0..3 = walk, 4 = slip, 5 = belly-flop
type WalkMode = 'walk' | 'pause' | 'jump' | 'fall';
type Surface = 'floor-left' | 'dock' | 'floor-right';

export function WalkingPenguin() {
  const walkerRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLButtonElement>(null);
  const shadowRef = useRef<HTMLSpanElement>(null);
  const starsRef = useRef<HTMLSpanElement>(null);
  const heartRef = useRef<HTMLSpanElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);

  const posXRef = useRef(24);
  const baseYRef = useRef(0); // 0 = bottom floor, negative = elevated on top of dock
  const surfaceRef = useRef<Surface>('floor-left');
  const modeRef = useRef<WalkMode>('walk');
  const pausedOnDockRef = useRef(false);
  const pauseElapsedRef = useRef(0);
  const pauseDurRef = useRef(2.6);
  const nextFloorPauseAtRef = useRef(7.5);
  const stepPhaseRef = useRef(0);
  const frameRef = useRef<FrameIndex>(0);
  const elapsedRef = useRef(0);
  const activeTlRef = useRef<gsap.core.Timeline | null>(null);

  const [word, setWord] = useState(P_WORDS[0]);
  const [frame, setFrame] = useState<FrameIndex>(0);
  const [isReady, setIsReady] = useState(false);

  const showFrame = useCallback((next: FrameIndex) => {
    if (frameRef.current === next) return;
    frameRef.current = next;
    setFrame(next);
  }, []);

  const handleTap = useCallback(() => {
    const body = bodyRef.current;
    const shadow = shadowRef.current;
    const stars = starsRef.current;
    const heart = heartRef.current;
    const wordEl = wordRef.current;
    if (!body || !shadow) return;

    // Ignore tap mid-air during a dock jump so landing stays clean
    if (modeRef.current === 'jump') return;

    const { gsap } = getGsap();

    // Bonus cute wiggle if tapped again while flat on his belly
    if (modeRef.current === 'fall') {
      if (!prefersReducedMotion()) {
        gsap.fromTo(
          body,
          { scaleX: 1.07, scaleY: 0.9 },
          { scaleX: 1, scaleY: 1, duration: 0.35, ease: 'elastic.out(1.2, 0.4)' }
        );
      }
      return;
    }

    modeRef.current = 'fall';
    setWord(P_WORDS[Math.floor(Math.random() * P_WORDS.length)]);
    activeTlRef.current?.kill();

    if (prefersReducedMotion()) {
      showFrame(5);
      window.setTimeout(() => {
        showFrame(3);
        modeRef.current = 'pause';
      }, 900);
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        showFrame(0);
        modeRef.current = 'walk';
        nextFloorPauseAtRef.current = elapsedRef.current + 6.5 + Math.random() * 3.5;
      },
    });
    activeTlRef.current = tl;

    // Cute comic caption pop
    if (wordEl) {
      gsap.killTweensOf(wordEl);
      tl.fromTo(
        wordEl,
        { opacity: 0, y: 8, scale: 0.65, rotate: -10 },
        { opacity: 1, y: -14, scale: 1, rotate: -6, duration: 0.22, ease: 'back.out(2.2)' },
        0
      ).to(wordEl, { opacity: 0, y: -28, duration: 0.3, ease: 'power2.in' }, 0.72);
    }

    // 1. REAL surprised mid-slip frame (open beak, flippers flung high, webbed feet in the air!)
    tl.call(() => showFrame(4))
      .to(body, {
        y: -16,
        rotation: -6,
        scaleX: 0.98,
        scaleY: 1.04,
        duration: 0.2,
        ease: 'power2.out',
      })
      .to(shadow, { scaleX: 0.78, opacity: 0.22, duration: 0.2, ease: 'power2.out' }, '<')
      .to(body, { duration: 0.16 })

      // 2. REAL flat belly-flop plop onto whatever surface he's standing on (floor OR dock!)
      .call(() => showFrame(5))
      .fromTo(
        body,
        { y: -10, rotation: 0, scaleX: 1.08, scaleY: 0.88 },
        { y: 2, rotation: 0, scaleX: 1, scaleY: 1, duration: 0.42, ease: 'bounce.out' }
      )
      .to(shadow, { scaleX: 1.55, opacity: 0.36, duration: 0.25, ease: 'power2.out' }, '<')

      // 3. Dizzy stars twinkle above his fluffy head while lying flat
      .fromTo(
        stars,
        { opacity: 0, scale: 0.4, y: 34 },
        { opacity: 1, scale: 1, y: 28, duration: 0.22, ease: 'back.out(2)' },
        '-=0.14'
      )
      .to(body, {
        scaleY: 0.94,
        scaleX: 1.04,
        duration: 0.18,
        repeat: 3,
        yoyo: true,
        ease: 'sine.inOut',
      })
      .to(body, { duration: 0.28 })

      // 4. Push back upright + happy shimmy shake + tiny floating heart!
      .to(stars, { opacity: 0, scale: 0.4, duration: 0.18, ease: 'power2.in' })
      .call(() => showFrame(2))
      .fromTo(
        body,
        { y: 8, scaleX: 1.04, scaleY: 0.84, rotation: 8 },
        { y: -6, scaleX: 0.98, scaleY: 1.04, rotation: -4, duration: 0.3, ease: 'back.out(1.7)' }
      )
      .to(shadow, { scaleX: 0.95, opacity: 0.3, duration: 0.26, ease: 'power2.out' }, '<')
      .call(() => showFrame(1))
      .to(body, { y: 0, scaleX: 1, scaleY: 1, rotation: 6, duration: 0.12, ease: 'sine.inOut' })
      .to(body, { rotation: -5, duration: 0.11, ease: 'sine.inOut' })
      .to(body, { rotation: 0, duration: 0.1, ease: 'sine.out' })
      .to(shadow, { scaleX: 1, opacity: 0.34, duration: 0.14, ease: 'sine.out' }, '<');

    if (heart) {
      tl.fromTo(
        heart,
        { opacity: 0, y: 8, scale: 0.4 },
        { opacity: 1, y: -16, scale: 1.1, duration: 0.28, ease: 'back.out(2.2)' },
        '-=0.35'
      ).to(heart, { opacity: 0, y: -34, scale: 0.85, duration: 0.42, ease: 'power2.in' }, '+=0.1');
    }
  }, [showFrame]);

  useEffect(() => {
    const walker = walkerRef.current;
    const body = bodyRef.current;
    const shadow = shadowRef.current;
    if (!walker || !body || !shadow) return;

    const { gsap } = getGsap();
    const setWX = gsap.quickSetter(walker, 'x', 'px');
    const setWY = gsap.quickSetter(walker, 'y', 'px');
    const setBY = gsap.quickSetter(body, 'y', 'px');
    const setRot = gsap.quickSetter(body, 'rotation', 'deg');
    const setSX = gsap.quickSetter(body, 'scaleX');
    const setSY = gsap.quickSetter(body, 'scaleY');
    const setShSX = gsap.quickSetter(shadow, 'scaleX');
    const setShOp = gsap.quickSetter(shadow, 'opacity');

    const getDockMetrics = () => {
      const dock = document.querySelector<HTMLElement>('.dock');
      if (!dock) return null;
      const r = dock.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return null;
      // How far above bottom:0 the penguin's feet should stand to rest cleanly on top of the dock glass rim
      const topOffset = Math.max(0, window.innerHeight - r.top - 10);
      return {
        left: r.left,
        right: r.right,
        center: (r.left + r.right) / 2,
        topOffset,
      };
    };

    const getPW = () => walker.offsetWidth || PENGUIN_W;

    const startJump = (
      fromX: number,
      fromY: number,
      toX: number,
      toY: number,
      peakExtra: number,
      nextSurface: Surface
    ) => {
      modeRef.current = 'jump';
      activeTlRef.current?.kill();
      const proxy = { t: 0 };
      const peakY = Math.min(fromY, toY) - peakExtra;

      const tl = gsap.timeline({
        onComplete: () => {
          posXRef.current = toX;
          baseYRef.current = toY;
          surfaceRef.current = nextSurface;
          setWX(toX);
          setWY(toY);
          modeRef.current = 'walk';
          showFrame(3);
        },
      });
      activeTlRef.current = tl;

      // Tiny crouch anticipation before jumping
      tl.call(() => showFrame(3))
        .to(body, { scaleX: 1.09, scaleY: 0.86, y: 4, rotation: 4, duration: 0.14, ease: 'power2.out' })
        // Smooth parabolic jump arc!
        .call(() => showFrame(0))
        .to(body, { scaleX: 0.94, scaleY: 1.08, y: 0, rotation: -6, duration: 0.18, ease: 'power2.out' })
        .to(shadow, { scaleX: 0.45, opacity: 0.12, duration: 0.2, ease: 'power2.out' }, '<')
        .to(
          proxy,
          {
            t: 1,
            duration: 0.56,
            ease: 'none',
            onUpdate: () => {
              const t = proxy.t;
              const x = fromX + (toX - fromX) * t;
              // Quadratic Bezier vertical arc for natural gravity feel
              const u = 1 - t;
              const y = u * u * fromY + 2 * u * t * peakY + t * t * toY;
              posXRef.current = x;
              baseYRef.current = y;
              setWX(x);
              setWY(y);
              setRot(-10 + t * 20);
            },
          },
          '<'
        )
        // Soft squishy landing on dock/floor
        .call(() => showFrame(3))
        .to(body, { scaleX: 1.08, scaleY: 0.9, y: 3, rotation: 0, duration: 0.12, ease: 'power2.out' })
        .to(shadow, { scaleX: 1.15, opacity: 0.38, duration: 0.12, ease: 'power2.out' }, '<')
        .to(body, { scaleX: 1, scaleY: 1, y: 0, duration: 0.24, ease: 'elastic.out(1.2, 0.5)' })
        .to(shadow, { scaleX: 1, opacity: 0.34, duration: 0.2, ease: 'sine.out' }, '<');
    };

    let rafId = 0;
    let loadTimer: number | null = null;
    let cancelled = false;
    let last = performance.now();

    // Start gently off the left edge so he walks cleanly into view instead of spawning on-screen
    const isMobile = window.innerWidth <= 640;
    posXRef.current = isMobile ? -getPW() - 16 : 20;
    baseYRef.current = 0;
    setWX(posXRef.current);
    setWY(0);

    if (prefersReducedMotion()) {
      posXRef.current = 20;
      setWX(20);
      setSX(1);
      showFrame(3);
      setIsReady(true);
      return;
    }

    const startWalk = () => {
      if (cancelled) return;
      setIsReady(true);
      last = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsedRef.current += dt;

      if (modeRef.current === 'walk') {
        const w = window.innerWidth;
        const pw = getPW();
        const centerX = posXRef.current + pw / 2;
        const dock = getDockMetrics();

        // Always walk strictly LEFT -> RIGHT!
        posXRef.current += WALK_SPEED * dt;

        // Cozy slow 4-frame photorealistic waddle (~4.1 fps)
        stepPhaseRef.current += dt * 4.1;
        const fIdx = (Math.floor(stepPhaseRef.current) % 4) as FrameIndex;
        showFrame(fIdx);

        const s = Math.sin(stepPhaseRef.current * (Math.PI / 2));
        const hop = Math.abs(s);

        setWX(posXRef.current);
        setWY(baseYRef.current);
        setBY(-hop * 2.8);
        setRot(s * 3.8);
        setSX(1); // Always faces right while traveling!
        setSY(1 + (0.5 - hop) * 0.02);
        setShSX(1 - hop * 0.09);
        setShOp(0.36 - hop * 0.05);

        // Keep feet smoothly aligned on top of dock even if window resizes or dock icons magnify
        if (surfaceRef.current === 'dock' && dock) {
          baseYRef.current = -dock.topOffset;
          setWY(baseYRef.current);

          // Pause once right around the middle of the dock to look around curiously!
          if (!pausedOnDockRef.current && centerX >= dock.center - 6) {
            pausedOnDockRef.current = true;
            modeRef.current = 'pause';
            pauseElapsedRef.current = 0;
            pauseDurRef.current = 2.6;
            showFrame(3);
          } else if (centerX >= dock.right - 22) {
            // Hop right back down onto the bottom floor on the right side of the dock!
            const targetX = dock.right - 10;
            startJump(posXRef.current, baseYRef.current, targetX, 0, 32, 'floor-right');
          }
        } else if (surfaceRef.current === 'floor-left' && dock) {
          baseYRef.current = 0;
          // Jump cleanly UP onto the left edge of the dock when reaching it!
          if (centerX >= dock.left - 24) {
            const landX = dock.left - pw * 0.22;
            startJump(posXRef.current, 0, landX, -dock.topOffset, 42, 'dock');
          } else if (elapsedRef.current >= nextFloorPauseAtRef.current) {
            modeRef.current = 'pause';
            pauseElapsedRef.current = 0;
            pauseDurRef.current = 2.5;
            showFrame(3);
          }
        } else if (surfaceRef.current === 'floor-right') {
          baseYRef.current = 0;
          // Once past the right edge of the screen, loop back smoothly from the left edge!
          if (posXRef.current > w + 18) {
            posXRef.current = -pw - 12;
            surfaceRef.current = 'floor-left';
            pausedOnDockRef.current = false;
            nextFloorPauseAtRef.current = elapsedRef.current + 7 + Math.random() * 4;
          } else if (
            posXRef.current < w - pw - 110 &&
            elapsedRef.current >= nextFloorPauseAtRef.current
          ) {
            modeRef.current = 'pause';
            pauseElapsedRef.current = 0;
            pauseDurRef.current = 2.5;
            showFrame(3);
          }
        } else if (posXRef.current > w + 18) {
          // Fallback if no dock present
          posXRef.current = -pw - 12;
          surfaceRef.current = 'floor-left';
          pausedOnDockRef.current = false;
        }
      } else if (modeRef.current === 'pause') {
        pauseElapsedRef.current += dt;
        const p = pauseElapsedRef.current;
        const d = pauseDurRef.current;

        // Look forward -> turn & peek left -> look forward again -> cute tiny hop to resume left-to-right!
        let lookDir: 1 | -1 = 1;
        let tilt = 0;
        let bounceY = 0;

        if (p < 0.65) {
          lookDir = 1;
          tilt = Math.sin((p / 0.65) * Math.PI) * 5;
          showFrame(3);
        } else if (p < 1.55) {
          lookDir = -1;
          tilt = Math.sin(((p - 0.65) / 0.9) * Math.PI) * -5.5;
          showFrame(1);
        } else if (p < d - 0.35) {
          lookDir = 1;
          tilt = Math.sin(((p - 1.55) / (d - 1.9)) * Math.PI) * 4.5;
          showFrame(3);
        } else {
          const k = (p - (d - 0.35)) / 0.35;
          lookDir = 1;
          bounceY = -Math.sin(k * Math.PI) * 7.5;
          tilt = Math.sin(k * Math.PI) * 4;
          showFrame(0);
        }

        setBY(bounceY);
        setRot(tilt);
        setSX(lookDir);
        setSY(1);
        setShSX(1 + bounceY * 0.025);
        setShOp(0.36 + bounceY * 0.01);

        if (p >= d) {
          modeRef.current = 'walk';
          setSX(1);
          nextFloorPauseAtRef.current = elapsedRef.current + 7 + Math.random() * 4;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    const onPageLoaded = () => {
      // Wait for full page load (+ short breather on mobile) before walking in
      const delay = isMobile ? 900 : 180;
      loadTimer = window.setTimeout(startWalk, delay);
    };

    if (document.readyState === 'complete') {
      onPageLoaded();
    } else {
      window.addEventListener('load', onPageLoaded, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener('load', onPageLoaded);
      if (loadTimer) window.clearTimeout(loadTimer);
      cancelAnimationFrame(rafId);
      activeTlRef.current?.kill();
    };
  }, [showFrame]);

  return (
    <div
      className="pgn-track"
      aria-hidden={!isReady}
      style={{ opacity: isReady ? 1 : 0, transition: 'opacity .35s ease' }}
    >
      <div className="pgn-walker" ref={walkerRef}>
        <span className="pgn-shadow" ref={shadowRef} aria-hidden="true" />
        <span className="pgn-word" ref={wordRef} aria-hidden="true">
          {word}
        </span>
        <span className="pgn-heart" ref={heartRef} aria-hidden="true">
          ♥
        </span>
        <span className="pgn-stars" ref={starsRef} aria-hidden="true">
          <svg viewBox="0 0 64 26" fill="none">
            <path d="M16 4 L18 10 L24 12 L18 14 L16 20 L14 14 L8 12 L14 10 Z" fill="#fde047" stroke="#0f172a" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M48 6 L49.6 10.5 L54 12 L49.6 13.5 L48 18 L46.4 13.5 L42 12 L46.4 10.5 Z" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round" />
          </svg>
        </span>
        <button
          type="button"
          ref={bodyRef}
          className="pgn-btn"
          onClick={handleTap}
          aria-label="Tap the walking penguin to make it slip and get back up"
        >
          {ALL_FRAMES.map((src, idx) => (
            <img
              key={src}
              src={src}
              alt={idx === 0 ? 'Real baby Emperor penguin walking along the bottom and over the nav bar' : ''}
              aria-hidden={idx !== 0}
              draggable={false}
              className={frame === idx ? 'pgn-frame is-on' : 'pgn-frame'}
            />
          ))}
        </button>
      </div>
    </div>
  );
}

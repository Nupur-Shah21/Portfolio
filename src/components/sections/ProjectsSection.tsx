'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { PROJECTS_DATA } from '@/data/portfolio';
import { ProjectFolder } from '@/components/ui/ProjectFolder';
import { NupurMascot, type NupurMascotHandle } from '@/components/ui/NupurMascot';
import { DeskCursor, type DeskCursorMode } from '@/components/ui/DeskCursor';
import { PuzzleBackground, type PuzzleBackgroundHandle } from '@/components/ui/PuzzleBackground';
import { CaseStudySheet } from '@/components/ui/CaseStudySheet';
import {
  $$,
  awaitFonts,
  canHoverPointer,
  getGsap,
  prefersReducedMotion,
} from '@/lib/gsap';

const ITEMS = PROJECTS_DATA.items;
const COUNT = ITEMS.length;

// Subtle pastel floating sparkles over assembled lavender puzzle
const SPARKLES = [
  { x: '6%', y: '18%', c: '#fde047', s: 5 },
  { x: '11%', y: '74%', c: '#ffffff', s: 4 },
  { x: '19%', y: '28%', c: '#38bdf8', s: 6 },
  { x: '27%', y: '86%', c: '#fbcfe8', s: 5 },
  { x: '37%', y: '14%', c: '#ffffff', s: 4 },
  { x: '48%', y: '84%', c: '#fde047', s: 5 },
  { x: '58%', y: '12%', c: '#ffffff', s: 5 },
  { x: '69%', y: '82%', c: '#bae6fd', s: 4 },
  { x: '77%', y: '24%', c: '#fde047', s: 6 },
  { x: '85%', y: '76%', c: '#ffffff', s: 4 },
  { x: '91%', y: '34%', c: '#fbcfe8', s: 5 },
  { x: '94%', y: '62%', c: '#ffffff', s: 4 },
  { x: '24%', y: '56%', c: '#fde047', s: 3 },
  { x: '73%', y: '52%', c: '#ffffff', s: 3 },
];

function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}

function shortestDelta(index: number, pos: number, total: number) {
  let d = (index - pos) % total;
  if (d > total / 2) d -= total;
  if (d < -total / 2) d += total;
  return d;
}

export function ProjectsSection() {
  const secRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const nameStickerRef = useRef<HTMLSpanElement>(null);
  const puzzleRef = useRef<PuzzleBackgroundHandle>(null);
  const headRef = useRef<NupurMascotHandle>(null);

  const posRef = useRef(0);
  const activeRef = useRef(0);
  const draggedRef = useRef(false);
  const phaseRef = useRef<'intro' | 'browse'>('intro');
  const mixRef = useRef(0); // 0 = centered 360° orbit ring (dragging/spinning), 1 = settled left-Nupur + right-showcase
  const mixTweenRef = useRef<gsap.core.Tween | null>(null);
  const wheelSettleRef = useRef<number | null>(null);
  const puzzleProgressRef = useRef(0);
  const snapTweenRef = useRef<gsap.core.Tween | null>(null);
  const layoutRef = useRef<((pos?: number) => void) | null>(null);

  const [phase, setPhase] = useState<'intro' | 'browse'>('intro');
  const [isSpinning, setIsSpinning] = useState(false);
  const [puzzleReady, setPuzzleReady] = useState(false);
  const [lidOpen, setLidOpen] = useState(false);
  const [showSnacks, setShowSnacks] = useState(false);
  const [snackRound, setSnackRound] = useState(0);
  const snackTimerRef = useRef<number | null>(null);
  const [mascotHover, setMascotHover] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [mood, setMood] = useState<'idle' | 'happy' | 'wow' | 'squint'>('idle');
  const [cursorMode, setCursorMode] = useState<DeskCursorMode>('arrow');
  const [cursorLabel, setCursorLabel] = useState<string | null>(null);
  const [cursorVisible, setCursorVisible] = useState(false);
  const [openProjectId, setOpenProjectId] = useState<string | null>(null);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    return () => {
      if (snackTimerRef.current) window.clearTimeout(snackTimerRef.current);
      if (wheelSettleRef.current) window.clearTimeout(wheelSettleRef.current);
    };
  }, []);

  const flashMood = useCallback((next: 'happy' | 'wow', ms = 900) => {
    setMood(next);
    window.setTimeout(() => setMood('idle'), ms);
  }, []);

  const popBubble = useCallback(() => {
    if (prefersReducedMotion() || !bubbleRef.current) return;
    const { gsap } = getGsap();
    gsap.fromTo(
      bubbleRef.current,
      { scale: 0.9, rotate: -5 },
      { scale: 1, rotate: -2.2, duration: 0.55, ease: 'back.out(2.2)', overwrite: 'auto' }
    );
  }, []);

  // Two-state layout blending smoothly via `mixRef`:
  // - mix = 0 (Spinning / Dragging): Centered 360° tilted elliptical ring around Nupur's head!
  // - mix = 1 (Settled Showcase): Nupur left-center, active folder right-center with card ALWAYS open!
  const computeFolderTransform = useCallback(
    (el: HTMLElement, i: number, pos: number, stageW: number, mix = mixRef.current) => {
      const delta = shortestDelta(i, pos, COUNT);
      const theta = delta * ((Math.PI * 2) / COUNT);
      const isMobile = stageW <= 760;

      if (isMobile) {
        const rx = stageW * 0.44;
        const ry = 88;
        const x = Math.sin(theta) * rx;
        const y = Math.cos(theta) * ry + 18;
        const z = Math.cos(theta) * 100 - 20;
        const rotY = -Math.sin(theta) * 52;
        const scale = 0.52 + ((Math.cos(theta) + 1) / 2) * 0.42;
        const zIndex = Math.cos(theta) < -0.15 ? 10 : Math.cos(theta) > 0.65 ? 34 : 24;
        el.style.transform = `perspective(950px) translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), ${z.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        el.style.zIndex = String(zIndex);
        el.style.opacity = '1';
        return;
      }

      // Pose A: Pure EQUAL 360° elliptical ring strictly centered on Nupur (50%, 41%)!
      // All 5 items stay exactly 72° apart and rotate continuously in a full 360° loop.
      const rx = Math.min(stageW * 0.27, 360);
      const ry = 158;
      const depth = 175;
      const rX = Math.sin(theta) * rx;
      const rY = Math.cos(theta) * ry;
      const rZ = Math.cos(theta) * depth - 35;
      const rRotY = -Math.sin(theta) * 54;
      const rRotZ = Math.sin(theta) * -5;
      const rScale = 0.68 + ((Math.cos(theta) + 1) / 2) * 0.32;
      const rZIdx = Math.cos(theta) < -0.15 ? 12 : Math.cos(theta) > 0.65 ? 32 : 26;
      const rOp = 0.9 + ((Math.cos(theta) + 1) / 2) * 0.1;

      // Pose B: Settled showcase with Nupur 100% visible dead-center,
      // open active folder to her RIGHT, and description bubble beside it on the RIGHT!
      let sX = 0;
      let sY = 0;
      let sZ = 0;
      let sRotY = 0;
      let sRotZ = 0;
      let sScale = 0.78;
      let sZIdx = 16;
      let sOp = 0.96;

      if (Math.abs(delta) < 0.5) {
        // Active open folder positioned neatly to the RIGHT of centered Nupur
        sX = Math.min(stageW * 0.185, 265);
        sY = 122;
        sZ = 100;
        sRotY = -6;
        sRotZ = 1.5;
        sScale = 1.02;
        sZIdx = 34;
        sOp = 1;
      } else if (delta > 0 && delta < 1.5) {
        // Right edge-on peeking behind active folder / description
        sX = Math.min(stageW * 0.34, 480);
        sY = 12;
        sZ = -20;
        sRotY = -70;
        sRotZ = -4;
        sScale = 0.76;
        sZIdx = 18;
        sOp = 0.92;
      } else if (delta >= 1.5) {
        // Upper-right back behind Nupur / open card
        sX = Math.min(stageW * 0.22, 300);
        sY = -105;
        sZ = -130;
        sRotY = -52;
        sRotZ = 6;
        sScale = 0.68;
        sZIdx = 12;
        sOp = 0.86;
      } else if (delta < 0 && delta > -1.5) {
        // Left-front balanced symmetrically opposite the right active card
        sX = -Math.min(stageW * 0.24, 340);
        sY = 82;
        sZ = -20;
        sRotY = 44;
        sRotZ = -4;
        sScale = 0.82;
        sZIdx = 20;
        sOp = 0.94;
      } else {
        // Upper-left back behind Nupur
        sX = -Math.min(stageW * 0.26, 360);
        sY = -88;
        sZ = -125;
        sRotY = 58;
        sRotZ = -6;
        sScale = 0.7;
        sZIdx = 12;
        sOp = 0.88;
      }

      const x = rX + (sX - rX) * mix;
      const y = rY + (sY - rY) * mix;
      const z = rZ + (sZ - rZ) * mix;
      const rotY = rRotY + (sRotY - rRotY) * mix;
      const rotZ = rRotZ + (sRotZ - rRotZ) * mix;
      const scale = rScale + (sScale - rScale) * mix;
      const opacity = rOp + (sOp - rOp) * mix;
      const zIndex = mix >= 0.55 ? sZIdx : rZIdx;

      el.style.transform = `perspective(1150px) translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), ${z.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      el.style.zIndex = String(zIndex);
      el.style.opacity = opacity.toFixed(3);
    },
    []
  );

  const animateMix = useCallback(
    (target: 0 | 1, duration = 0.55, ease = 'power3.out') => {
      mixTweenRef.current?.kill();
      const stage = stageRef.current;
      const ring = ringRef.current;
      if (!stage || !ring) return;
      const folders = $$('.cf', ring);

      if (prefersReducedMotion()) {
        mixRef.current = target;
        setIsSpinning(target === 0);
        folders.forEach((el, i) => computeFolderTransform(el, i, posRef.current, stage.clientWidth || 1200, target));
        return;
      }

      setIsSpinning(target === 0);
      const proxy = { m: mixRef.current };
      mixTweenRef.current = getGsap().gsap.to(proxy, {
        m: target,
        duration,
        ease,
        onUpdate: () => {
          mixRef.current = proxy.m;
          const w = stage.clientWidth || 1200;
          folders.forEach((el, i) => computeFolderTransform(el, i, posRef.current, w, proxy.m));
        },
        onComplete: () => {
          mixRef.current = target;
          const w = stage.clientWidth || 1200;
          folders.forEach((el, i) => computeFolderTransform(el, i, posRef.current, w, target));
        },
      });
    },
    [computeFolderTransform]
  );

  // Burst all 5 folders physically UP and OUT of Nupur's open 3D head portal one by one!
  const handleHeadPoke = useCallback(() => {
    const ring = ringRef.current;
    const stage = stageRef.current;
    if (!ring || !stage) return;
    const { gsap } = getGsap();

    if (phaseRef.current === 'browse') {
      if (snackTimerRef.current) window.clearTimeout(snackTimerRef.current);
      setLidOpen(true);
      setShowSnacks(true);
      setSnackRound((r) => r + 1);
      flashMood('wow', 1350);
      popBubble();
      snackTimerRef.current = window.setTimeout(() => {
        setShowSnacks(false);
        setLidOpen(false);
        snackTimerRef.current = null;
      }, 1550);
      return;
    }

    // Flip the 3D hair lid wide open first so the glowing portal is clearly visible!
    setLidOpen(true);
    setMood('wow');

    const folders = $$('.cf', ring);
    const w = stage.clientWidth || 1200;
    const stageRect = stage.getBoundingClientRect();
    const portal = headRef.current?.getPortalPoint() ?? {
      x: stageRect.left + stageRect.width / 2,
      y: stageRect.top + stageRect.height * 0.48,
    };
    const originX = portal.x - (stageRect.left + stageRect.width / 2);
    const originY = portal.y - (stageRect.top + stageRect.height * 0.52);

    if (prefersReducedMotion()) {
      mixRef.current = 1;
      setIsSpinning(false);
      setPhase('browse');
      phaseRef.current = 'browse';
      folders.forEach((el, i) => computeFolderTransform(el, i, posRef.current, w, 1));
      setLidOpen(false);
      setMood('idle');
      return;
    }

    // Start in 360° ring (mix=0) so user sees folders burst around her centered head!
    mixRef.current = 0;
    setIsSpinning(true);

    // Wait 180ms for lid to swing open, then visibly pop each folder straight UP out of her head!
    gsap.set(ring, { autoAlpha: 1, opacity: 1 });
    folders.forEach((el) => {
      el.style.transform = `perspective(1150px) translate3d(calc(-50% + ${originX.toFixed(1)}px), calc(-50% + ${originY.toFixed(1)}px), 40px) scale(0.18)`;
      el.style.opacity = '0';
      el.style.zIndex = '24';
    });

    // Launch folders staggered straight out of the glowing vortex inside her head into the 360° ring
    folders.forEach((el, i) => {
      const proxy = { t: 0 };
      const staggerDelay = 0.2 + i * 0.11;
      gsap.to(proxy, {
        t: 1,
        duration: 0.92,
        delay: staggerDelay,
        ease: 'power3.out',
        onUpdate: () => {
          const k = proxy.t;
          const delta = shortestDelta(i, posRef.current, COUNT);
          const theta = delta * ((Math.PI * 2) / COUNT);
          const isMobile = w <= 760;
          const rx = isMobile ? w * 0.44 : Math.min(w * 0.27, 360);
          const ry = isMobile ? 88 : 158;
          const depth = isMobile ? 100 : 175;

          const tx = Math.sin(theta) * rx;
          const ty = Math.cos(theta) * ry + (isMobile ? 18 : 0);
          const tz = Math.cos(theta) * depth - (isMobile ? 20 : 35);
          const rotY = -Math.sin(theta) * (isMobile ? 52 : 54);
          const rotZ = Math.sin(theta) * -5;
          const tScale = isMobile
            ? 0.52 + ((Math.cos(theta) + 1) / 2) * 0.42
            : 0.68 + ((Math.cos(theta) + 1) / 2) * 0.32;
          const targetOp = isMobile ? 1 : 0.9 + ((Math.cos(theta) + 1) / 2) * 0.1;

          // Pronounced vertical fountain pop straight UP out of the glowing open vortex, then fan into the 360° ring!
          const launchX = Math.pow(k, 1.35);
          const fountainY = Math.sin(k * Math.PI) * -170;
          const curX = originX + (tx - originX) * launchX;
          const curY = originY + (ty - originY) * k + fountainY;
          const curZ = 40 + (tz - 40) * k;
          const curRotY = rotY * k + Math.sin((1 - k) * Math.PI * 1.4) * 38 * (i % 2 ? 1 : -1);
          const curRotZ = rotZ * k + (1 - k) * ((i - 2) * 12);
          const curScale = 0.28 + (tScale - 0.28) * Math.min(1, k * 1.15);

          el.style.transform = `perspective(1150px) translate3d(calc(-50% + ${curX.toFixed(1)}px), calc(-50% + ${curY.toFixed(1)}px), ${curZ.toFixed(1)}px) rotateY(${curRotY.toFixed(1)}deg) rotateZ(${curRotZ.toFixed(1)}deg) scale(${curScale.toFixed(3)})`;
          el.style.opacity = String(Math.min(targetOp, k * 4.5));
          el.style.zIndex = String(
            k < 0.35 ? 24 : Math.cos(theta) < -0.15 ? 12 : Math.cos(theta) > 0.65 ? 32 : 26
          );
        },
        onComplete: () => {
          computeFolderTransform(el, i, posRef.current, stage.clientWidth || 1200, 0);
        },
      });
    });

    // Show the 360° ring around Nupur briefly, then close lid and settle smoothly into Showcase Mode (Nupur left, active card open right!)
    window.setTimeout(() => {
      setPhase('browse');
      phaseRef.current = 'browse';
      setLidOpen(false);
      setMood('happy');
      animateMix(1, 0.72, 'power3.inOut');
      window.setTimeout(() => {
        setMood('idle');
        popBubble();
      }, 680);
    }, 1350);
  }, [animateMix, computeFolderTransform, flashMood, popBubble]);

  const goToIndex = useCallback(
    (targetIdx: number) => {
      const { gsap } = getGsap();
      const current = posRef.current;
      const delta = shortestDelta(targetIdx, current, COUNT);
      const targetPos = current + delta;
      snapTweenRef.current?.kill();
      flashMood('happy', 850);

      if (prefersReducedMotion()) {
        posRef.current = targetPos;
        mixRef.current = 1;
        setIsSpinning(false);
        layoutRef.current?.(targetPos);
        activeRef.current = mod(targetIdx, COUNT);
        setActiveIdx(activeRef.current);
        return;
      }

      // Smoothly pull back to 360° ring during spin, then settle back into Showcase on arrival!
      if (Math.abs(delta) > 0.01) {
        animateMix(0, 0.22, 'power2.out');
      }

      const proxy = { v: current };
      snapTweenRef.current = gsap.to(proxy, {
        v: targetPos,
        duration: 0.72,
        ease: 'power3.inOut',
        onUpdate: () => {
          posRef.current = proxy.v;
          layoutRef.current?.(proxy.v);
          const nextIdx = mod(Math.round(proxy.v), COUNT);
          if (nextIdx !== activeRef.current) {
            activeRef.current = nextIdx;
            setActiveIdx(nextIdx);
          }
        },
        onComplete: () => {
          posRef.current = targetPos;
          activeRef.current = mod(targetIdx, COUNT);
          setActiveIdx(activeRef.current);
          animateMix(1, 0.56, 'power3.out');
          popBubble();
        },
      });
    },
    [animateMix, flashMood, popBubble]
  );

  const stepBy = useCallback(
    (dir: number) => {
      goToIndex(mod(Math.round(posRef.current) + dir, COUNT));
    },
    [goToIndex]
  );

  const openProject = useCallback(
    (id: string) => {
      if (draggedRef.current) return;
      const proj = ITEMS.find((item) => item.id === id);
      if (proj?.liveUrl?.startsWith('http')) {
        flashMood('wow', 650);
        window.open(proj.liveUrl, '_blank', 'noopener,noreferrer');
        return;
      }
      if (proj?.liveUrl?.startsWith('#')) {
        flashMood('happy', 650);
        const targetEl = document.querySelector(proj.liveUrl);
        targetEl?.scrollIntoView({ behavior: 'smooth' });
        return;
      }
      flashMood('wow', 700);
      setOpenProjectId(id);
      if (typeof window !== 'undefined') {
        window.history.replaceState(null, '', `#project=${id}`);
      }
    },
    [flashMood]
  );

  const closeProject = useCallback(() => {
    setOpenProjectId(null);
    if (typeof window !== 'undefined' && window.location.hash.startsWith('#project=')) {
      window.history.replaceState(null, '', '#projects');
    }
  }, []);

  const handleNextInSheet = useCallback(
    (nextId: string) => {
      const idx = ITEMS.findIndex((item) => item.id === nextId);
      if (idx >= 0) goToIndex(idx);
      setOpenProjectId(nextId);
      if (typeof window !== 'undefined') {
        window.history.replaceState(null, '', `#project=${nextId}`);
      }
    },
    [goToIndex]
  );

  // Deep-link support skips intro straight to open case study
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const match = window.location.hash.match(/^#project=([a-z0-9-]+)$/i);
    if (match) {
      const idx = ITEMS.findIndex((item) => item.id === match[1]);
      if (idx >= 0) {
        posRef.current = idx;
        activeRef.current = idx;
        mixRef.current = 1;
        setActiveIdx(idx);
        setPuzzleReady(true);
        setPhase('browse');
        phaseRef.current = 'browse';
        setOpenProjectId(ITEMS[idx].id);
        puzzleProgressRef.current = 1;
        puzzleRef.current?.setProgress(1);
      }
    }
  }, []);

  useEffect(() => {
    const sec = secRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    const ring = ringRef.current;
    if (!sec || !track || !stage || !ring) return;

    const folders = $$('.cf', ring);

    const layout = (pos = posRef.current) => {
      if (phaseRef.current !== 'browse') return;
      const w = stage.clientWidth || 1200;
      folders.forEach((el, i) => computeFolderTransform(el, i, pos, w));
    };

    layoutRef.current = layout;
    if (phaseRef.current === 'browse') layout(posRef.current);

    const ro = new ResizeObserver(() => layout(posRef.current));
    ro.observe(stage);

    // Drag with velocity / inertia & snap
    let dragging = false;
    let pointerId = -1;
    let startX = 0;
    let startY = 0;
    let startPos = 0;
    let lastX = 0;
    let lastTime = 0;
    let velocity = 0;
    let lockedHorizontal = false;

    const onPointerDown = (e: PointerEvent) => {
      if (phaseRef.current !== 'browse') return;
      if ((e.target as HTMLElement).closest('button, a')) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      snapTweenRef.current?.kill();
      dragging = true;
      draggedRef.current = false;
      lockedHorizontal = false;
      pointerId = e.pointerId;
      startX = lastX = e.clientX;
      startY = e.clientY;
      startPos = posRef.current;
      lastTime = performance.now();
      velocity = 0;
      stage.classList.add('is-dragging');
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging || e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!lockedHorizontal) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
          dragging = false;
          stage.classList.remove('is-dragging');
          return;
        }
        if (Math.abs(dx) > 6) {
          lockedHorizontal = true;
          draggedRef.current = true;
          stage.setPointerCapture(pointerId);
          // Instantly pull Nupur to center & fold active card into 360° orbit ring while dragging!
          animateMix(0, 0.24, 'power2.out');
        } else {
          return;
        }
      }

      const sensitivity = Math.max(190, stage.clientWidth * 0.19);
      const nextPos = startPos - dx / sensitivity;
      posRef.current = nextPos;
      layout(nextPos);

      const now = performance.now();
      const dt = Math.max(8, now - lastTime);
      velocity = -(e.clientX - lastX) / sensitivity / (dt / 1000);
      lastX = e.clientX;
      lastTime = now;

      const idx = mod(Math.round(nextPos), COUNT);
      if (idx !== activeRef.current) {
        activeRef.current = idx;
        setActiveIdx(idx);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragging || e.pointerId !== pointerId) return;
      dragging = false;
      stage.classList.remove('is-dragging');
      if (stage.hasPointerCapture(pointerId)) stage.releasePointerCapture(pointerId);

      if (draggedRef.current) {
        const clampedVel = Math.max(-4, Math.min(4, velocity));
        const projected = Math.round(posRef.current + clampedVel * 0.16);
        const { gsap } = getGsap();
        const proxy = { v: posRef.current };
        snapTweenRef.current = gsap.to(proxy, {
          v: projected,
          duration: 0.78,
          ease: 'back.out(1.2)',
          onUpdate: () => {
            posRef.current = proxy.v;
            layout(proxy.v);
            const idx = mod(Math.round(proxy.v), COUNT);
            if (idx !== activeRef.current) {
              activeRef.current = idx;
              setActiveIdx(idx);
            }
          },
          onComplete: () => {
            posRef.current = projected;
            activeRef.current = mod(projected, COUNT);
            setActiveIdx(activeRef.current);
            // Smoothly settle back into Showcase: Nupur slides left, new active folder pops open right!
            animateMix(1, 0.58, 'power3.out');
            flashMood('happy', 700);
            popBubble();
          },
        });
        window.setTimeout(() => {
          draggedRef.current = false;
        }, 60);
      }
    };

    // Smooth horizontal trackpad / shift-wheel spinning through the 360° ring
    const onWheel = (e: WheelEvent) => {
      if (phaseRef.current !== 'browse') return;
      const horiz = Math.abs(e.deltaX) > Math.abs(e.deltaY) * 0.6;
      if (!horiz && !e.shiftKey) return;
      e.preventDefault();
      snapTweenRef.current?.kill();
      if (mixRef.current > 0.05) animateMix(0, 0.22, 'power2.out');
      const raw = horiz ? e.deltaX : e.deltaY;
      const nextPos = posRef.current + raw / 280;
      posRef.current = nextPos;
      layout(nextPos);
      const idx = mod(Math.round(nextPos), COUNT);
      if (idx !== activeRef.current) {
        activeRef.current = idx;
        setActiveIdx(idx);
      }
      if (wheelSettleRef.current) window.clearTimeout(wheelSettleRef.current);
      wheelSettleRef.current = window.setTimeout(() => {
        const target = Math.round(posRef.current);
        const { gsap } = getGsap();
        const proxy = { v: posRef.current };
        snapTweenRef.current = gsap.to(proxy, {
          v: target,
          duration: 0.48,
          ease: 'back.out(1.2)',
          onUpdate: () => {
            posRef.current = proxy.v;
            layout(proxy.v);
          },
          onComplete: () => {
            posRef.current = target;
            activeRef.current = mod(target, COUNT);
            setActiveIdx(activeRef.current);
            animateMix(1, 0.52, 'power3.out');
            popBubble();
          },
        });
      }, 180);
    };

    stage.addEventListener('pointerdown', onPointerDown);
    stage.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    // Draggable [NUPUR] sticker pill with silky quickTo damping & smooth elastic snap-back!
    const sticker = nameStickerRef.current;
    let stickerDrag: { id: number; startX: number; startY: number } | null = null;
    const stickerGsap = getGsap().gsap;
    let sxTo: ReturnType<typeof stickerGsap.quickTo> | null = null;
    let syTo: ReturnType<typeof stickerGsap.quickTo> | null = null;
    let srTo: ReturnType<typeof stickerGsap.quickTo> | null = null;
    const onStickerDown = (e: PointerEvent) => {
      if (!sticker || phaseRef.current !== 'intro') return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      e.stopPropagation();
      // Kill any in-flight spring-back, then create fresh quickTo drivers so repeated drags always work!
      stickerGsap.killTweensOf(sticker);
      sxTo = stickerGsap.quickTo(sticker, 'x', { duration: 0.16, ease: 'power3.out' });
      syTo = stickerGsap.quickTo(sticker, 'y', { duration: 0.16, ease: 'power3.out' });
      srTo = stickerGsap.quickTo(sticker, 'rotate', { duration: 0.22, ease: 'power3.out' });
      sticker.setPointerCapture(e.pointerId);
      stickerDrag = { id: e.pointerId, startX: e.clientX, startY: e.clientY };
      sticker.classList.add('is-held');
      setCursorMode('grabbing');
      if (!prefersReducedMotion()) {
        stickerGsap.to(sticker, { scale: 1.07, duration: 0.22, ease: 'power3.out' });
      }
    };
    const onStickerMove = (e: PointerEvent) => {
      if (!sticker || !stickerDrag || e.pointerId !== stickerDrag.id) return;
      const dx = e.clientX - stickerDrag.startX;
      const dy = e.clientY - stickerDrag.startY;
      const tilt = -5 + Math.max(-14, Math.min(14, dx * 0.06));
      if (prefersReducedMotion()) {
        stickerGsap.set(sticker, { x: dx, y: dy, rotate: tilt });
      } else {
        sxTo?.(dx);
        syTo?.(dy);
        srTo?.(tilt);
      }
    };
    const onStickerUp = (e: PointerEvent) => {
      if (!sticker || !stickerDrag || e.pointerId !== stickerDrag.id) return;
      if (sticker.hasPointerCapture(stickerDrag.id)) {
        sticker.releasePointerCapture(stickerDrag.id);
      }
      stickerDrag = null;
      sticker.classList.remove('is-held');
      setCursorMode('hand');
      sxTo = null;
      syTo = null;
      srTo = null;
      stickerGsap.killTweensOf(sticker);
      if (prefersReducedMotion()) {
        stickerGsap.set(sticker, { x: 0, y: 0, rotate: -5, scale: 1 });
      } else {
        stickerGsap.to(sticker, {
          x: 0,
          y: 0,
          rotate: -5,
          scale: 1,
          duration: 0.95,
          ease: 'elastic.out(0.95, 0.48)',
        });
      }
    };
    if (sticker) {
      sticker.addEventListener('pointerdown', onStickerDown);
      sticker.addEventListener('pointermove', onStickerMove);
      sticker.addEventListener('pointerup', onStickerUp);
      sticker.addEventListener('pointercancel', onStickerUp);
    }

    const canHover = canHoverPointer();
    const tilts = folders.map((f) => f.querySelector<HTMLElement>('.cf__tilt'));
    const ac = new AbortController();

    if (prefersReducedMotion()) {
      document.documentElement.classList.remove('js');
      puzzleProgressRef.current = 1;
      puzzleRef.current?.setProgress(1);
      setPuzzleReady(true);
      return () => {
        ro.disconnect();
        stage.removeEventListener('pointerdown', onPointerDown);
        stage.removeEventListener('wheel', onWheel);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);
        if (sticker) {
          sticker.removeEventListener('pointerdown', onStickerDown);
          sticker.removeEventListener('pointermove', onStickerMove);
          sticker.removeEventListener('pointerup', onStickerUp);
          sticker.removeEventListener('pointercancel', onStickerUp);
        }
      };
    }

    const { gsap, ScrollTrigger } = getGsap();
    const ctx = gsap.context(() => {}, sec);
    let cancelled = false;

    const run = () => {
      // Scroll-scrubbed full-viewport jigsaw puzzle assembly!
      // Locks to 100% right as the sticky stage fills the top of the screen (top -> top)
      // so the user gets a full 95vh pinned window to admire Nupur & explore folders!
      const st = ScrollTrigger.create({
        trigger: track,
        start: 'top 85%',
        end: 'top top',
        scrub: 0.3,
        onUpdate: (self) => {
          puzzleProgressRef.current = self.progress;
          puzzleRef.current?.setProgress(self.progress);
          // Let the puzzle pieces fully lock into place first before revealing text & character!
          if (self.progress >= 0.99) setPuzzleReady(true);
          else if (phaseRef.current === 'intro') setPuzzleReady(false);
        },
        onEnterBack: () => {
          if (phaseRef.current === 'intro' && puzzleProgressRef.current >= 0.99) {
            setPuzzleReady(true);
          }
        },
        onLeave: () => {
          puzzleProgressRef.current = 1;
          puzzleRef.current?.setProgress(1);
          setPuzzleReady(true);
        },
      });

      // Immediately sync state only when already scrolled completely past puzzle assembly
      if (st.progress >= 0.99 || track.getBoundingClientRect().top <= 0) {
        puzzleProgressRef.current = 1;
        puzzleRef.current?.setProgress(1);
        setPuzzleReady(true);
      }

      const dots = $$('.desk-dot', sec);
      dots.forEach((d, i) =>
        gsap.to(d, {
          y: i % 2 ? -8 : 8,
          x: i % 3 === 0 ? 5 : -5,
          opacity: 0.32,
          duration: 2.6 + (i % 4) * 0.6,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        })
      );

      if (canHover) {
        folders.forEach((f, i) => {
          const tilt = tilts[i];
          if (!tilt) return;
          const rx = gsap.quickTo(tilt, 'rotationX', { duration: 0.4, ease: 'power3.out' });
          const ry = gsap.quickTo(tilt, 'rotationY', { duration: 0.4, ease: 'power3.out' });
          f.addEventListener(
            'pointermove',
            (e) => {
              if (!f.classList.contains('is-active') || phaseRef.current !== 'browse') return;
              const r = f.getBoundingClientRect();
              ry(((e.clientX - r.left) / r.width - 0.5) * 14);
              rx(-((e.clientY - r.top) / r.height - 0.5) * 12);
            },
            { signal: ac.signal }
          );
          f.addEventListener(
            'pointerleave',
            () => {
              rx(0);
              ry(0);
            },
            { signal: ac.signal }
          );
        });
      }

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
      snapTweenRef.current?.kill();
      mixTweenRef.current?.kill();
      stage.removeEventListener('pointerdown', onPointerDown);
      stage.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      if (sticker) {
        sticker.removeEventListener('pointerdown', onStickerDown);
        sticker.removeEventListener('pointermove', onStickerMove);
        sticker.removeEventListener('pointerup', onStickerUp);
        sticker.removeEventListener('pointercancel', onStickerUp);
      }
      ctx.revert();
    };
  }, [animateMix, computeFolderTransform, flashMood, popBubble]);

  const active = ITEMS[activeIdx];
  const openProjectData = openProjectId ? ITEMS.find((item) => item.id === openProjectId) ?? null : null;
  const nextProjectData = openProjectData
    ? ITEMS[mod(ITEMS.findIndex((item) => item.id === openProjectData.id) + 1, COUNT)]
    : null;

  const effectiveMood = phase === 'intro' && mascotHover ? 'squint' : mood;

  return (
    <section
      className="proj-full"
      id="projects"
      aria-label="Selected projects interactive desk"
      ref={secRef}
      style={{ '--glow': active.colors.glow } as CSSProperties}
    >
      {/* Hidden SVG hand-drawn boil filter for sketchbook vibe */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <filter id="sketch-boil">
            <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="3" result="noise">
              <animate attributeName="seed" values="1;4;7;2;1" dur="0.8s" repeatCount="indefinite" calcMode="discrete" />
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.4" />
          </filter>
          <filter id="mascot-pencil-drop" x="-30%" y="-30%" width="160%" height="160%">
            <feMorphology in="SourceAlpha" operator="dilate" radius="4" result="d" />
            <feFlood floodColor="#ffffff" result="w" />
            <feComposite in="w" in2="d" operator="in" result="edge" />
            <feMerge>
              <feMergeNode in="edge" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      </svg>

      {/* Full-screen 100vw scroll track (NO blueprint grid box!) */}
      <div className="px__scroll-track" ref={trackRef}>
        <div
          className={`desk-stage desk-sticky ${phase === 'browse' ? 'is-browsing' : 'is-intro'} ${isSpinning ? 'is-spinning' : ''} ${lidOpen ? 'is-opening' : ''} ${puzzleReady ? 'is-ready' : ''}`}
          ref={stageRef}
          role="region"
          aria-roledescription="carousel"
          aria-label="Interactive project desk"
          tabIndex={0}
          onPointerEnter={() => setCursorVisible(true)}
          onPointerLeave={() => {
            setCursorVisible(false);
            setCursorMode('arrow');
            setCursorLabel(null);
          }}
          onPointerMove={(e) => {
            const target = e.target as HTMLElement;
            if (
              stageRef.current?.classList.contains('is-dragging') ||
              nameStickerRef.current?.classList.contains('is-held')
            ) {
              setCursorMode('grabbing');
              setCursorLabel(null);
            } else if (target.closest('.mascot, .mascot3d__hit')) {
              setCursorMode('poke');
              setCursorLabel(null);
            } else if (
              phaseRef.current === 'browse' &&
              !isSpinning &&
              target.closest('.cf.is-active')
            ) {
              setCursorMode('pointer');
              const cur = ITEMS[activeRef.current];
              setCursorLabel(cur?.liveUrl?.startsWith('http') ? 'visit live ↗' : 'check it ↗');
            } else if (target.closest('.cf, .desk-name-sticker')) {
              setCursorMode('hand');
              setCursorLabel(null);
            } else if (target.closest('button, a')) {
              setCursorMode('pointer');
              setCursorLabel(null);
            } else {
              setCursorMode('arrow');
              setCursorLabel(null);
            }
          }}
          onKeyDown={(e) => {
            if (phase !== 'browse') return;
            if (e.key === 'ArrowLeft') {
              e.preventDefault();
              stepBy(-1);
            } else if (e.key === 'ArrowRight') {
              e.preventDefault();
              stepBy(1);
            }
          }}
        >
          {/* Edge-to-edge full-screen interlocking jigsaw puzzle canvas */}
          <PuzzleBackground ref={puzzleRef} className="pz-canvas" />

          {/* Minimal floating hint in top-right corner */}
          <div className="proj-topbar">
            <span className="proj-topbar__hint">
              {phase === 'browse'
                ? 'drag to spin · click folder to open'
                : puzzleReady
                ? 'poke Nupur’s head!'
                : 'scroll to assemble'}
            </span>
          </div>

          {/* Floating sparkles over assembled puzzle */}
          <div className="desk-dust" aria-hidden="true">
            {SPARKLES.map((s, idx) => (
              <span
                key={idx}
                className="desk-dot"
                style={{ left: s.x, top: s.y, background: s.c, width: s.s, height: s.s }}
              />
            ))}
          </div>

          {/* Intro Headline */}
          <div className="desk-intro-copy" aria-hidden={phase === 'browse'}>
            <p>
              what&rsquo;s{' '}
              <span
                ref={nameStickerRef}
                className="desk-name-sticker"
                role="presentation"
              >
                NUPUR
              </span>{' '}
              cooking
              <br />
              in her head these days?
            </p>
          </div>

          {/* Beloved Nupur Character with 3D Extruded Depth, Cursor Turn & Hinged Lid */}
          <div className="desk-mascot">
            <NupurMascot
              ref={headRef}
              mood={effectiveMood}
              lidOpen={lidOpen}
              showPencil={phase === 'browse'}
              showSnacks={showSnacks}
              snackRound={snackRound}
              showPokeTag={mascotHover && !lidOpen}
              pokeLabel={phase === 'browse' ? 'peek?' : 'poke?'}
              lookTargetRef={stageRef}
              onHoverChange={setMascotHover}
              onPoke={handleHeadPoke}
            />

            <div className="poke-hint" aria-hidden={phase === 'browse'}>
              <svg viewBox="0 0 92 46" fill="none">
                <path
                  d="M84 13 C58 5, 32 14, 12 31"
                  stroke="#fde047"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d="M27 32 L10 33 L16 17"
                  stroke="#fde047"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>poke head?</span>
            </div>
          </div>

          {/* 3D Orbiting Cartoon Sticker Folders */}
          <div className="desk-ring" ref={ringRef} aria-hidden={phase === 'intro'}>
            {ITEMS.map((project, idx) => (
              <ProjectFolder
                key={project.id}
                project={project}
                isActive={idx === activeIdx}
                onSelect={() => {
                  if (!draggedRef.current) goToIndex(idx);
                }}
                onOpen={() => openProject(project.id)}
              />
            ))}
          </div>

          {/* Handwritten Graph-Paper Speech Bubble */}
          <div className="note-bubble" ref={bubbleRef}>
            <span className="note-bubble__name" style={{ background: active.colors.accent }}>
              Nupur
            </span>
            <p className="note-bubble__text">{active.tagline.toLowerCase()}</p>
            <div className="note-bubble__foot">
              <button
                type="button"
                className="note-bubble__cta"
                style={{ color: active.colors.accent }}
                onClick={() => openProject(active.id)}
              >
                check it ↗
              </button>
              <span className="note-bubble__meta">
                ({active.year} · {active.liveUrl?.startsWith('http') ? 'external link' : 'case study'})
              </span>
            </div>
          </div>
        </div>
      </div>

      <DeskCursor
        scopeRef={stageRef}
        mode={cursorMode}
        visible={cursorVisible && !openProjectData}
        label={cursorLabel}
      />

      <CaseStudySheet
        project={openProjectData}
        nextProject={nextProjectData}
        onClose={closeProject}
        onNext={handleNextInSheet}
      />
    </section>
  );
}

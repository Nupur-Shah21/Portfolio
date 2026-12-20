'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { getGsap, prefersReducedMotion } from '@/lib/gsap';

export interface NupurMascotHandle {
  /** Returns the current viewport pixel coordinates of the glowing head portal opening. */
  getPortalPoint: () => { x: number; y: number };
}

interface NupurMascotProps {
  mood: 'idle' | 'happy' | 'wow' | 'squint';
  lidOpen: boolean;
  showPencil: boolean;
  showSnacks?: boolean;
  snackRound?: number;
  showPokeTag?: boolean;
  pokeLabel?: string;
  onPoke?: () => void;
  onHoverChange?: (hovering: boolean) => void;
  lookTargetRef?: React.RefObject<HTMLElement | null>;
}

const SNACK_CAPTIONS = ['shhh! snacks', 'fuel for pixels', 'craving mode!'];

function FastFoodStickers() {
  return (
    <>
      {/* Pizza slice */}
      <span className="mascot__snack mascot__snack--1" aria-hidden="true">
        <svg viewBox="0 0 64 64" fill="none">
          <path d="M10 18 C24 8, 42 8, 54 18 L32 56 Z" fill="#fde047" stroke="#0f172a" strokeWidth="4" strokeLinejoin="round" />
          <path d="M10 18 C24 8, 42 8, 54 18 L50 25 C39 16, 25 16, 14 25 Z" fill="#d97706" stroke="#0f172a" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="26" cy="30" r="4.5" fill="#ef4444" stroke="#0f172a" strokeWidth="2.5" />
          <circle cx="38" cy="33" r="4" fill="#ef4444" stroke="#0f172a" strokeWidth="2.5" />
          <circle cx="31" cy="43" r="3.6" fill="#ef4444" stroke="#0f172a" strokeWidth="2.5" />
          <circle cx="34" cy="24" r="2.2" fill="#22c55e" />
        </svg>
      </span>

      {/* Classic burger */}
      <span className="mascot__snack mascot__snack--2" aria-hidden="true">
        <svg viewBox="0 0 64 64" fill="none">
          <path d="M10 30 C10 14, 54 14, 54 30 Z" fill="#f59e0b" stroke="#0f172a" strokeWidth="4" strokeLinejoin="round" />
          <ellipse cx="24" cy="21" rx="2.5" ry="1.4" transform="rotate(-15 24 21)" fill="#fef3c7" />
          <ellipse cx="34" cy="19" rx="2.5" ry="1.4" transform="rotate(10 34 19)" fill="#fef3c7" />
          <ellipse cx="43" cy="23" rx="2.4" ry="1.4" transform="rotate(20 43 23)" fill="#fef3c7" />
          <path d="M8 31 Q14 26 20 31 T32 31 T44 31 T56 31 L55 37 L9 37 Z" fill="#22c55e" stroke="#0f172a" strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M11 35 L53 35 L46 43 L38 38 L24 41 L11 35 Z" fill="#fde047" stroke="#0f172a" strokeWidth="2.8" strokeLinejoin="round" />
          <rect x="9" y="38" width="46" height="9" rx="4.5" fill="#7c2d12" stroke="#0f172a" strokeWidth="3.8" />
          <path d="M11 47 H53 C53 54, 49 56, 32 56 C15 56, 11 54, 11 47 Z" fill="#f59e0b" stroke="#0f172a" strokeWidth="4" strokeLinejoin="round" />
        </svg>
      </span>

      {/* French fries */}
      <span className="mascot__snack mascot__snack--3" aria-hidden="true">
        <svg viewBox="0 0 64 64" fill="none">
          <rect x="17" y="12" width="7" height="24" rx="3" transform="rotate(-10 17 12)" fill="#fde047" stroke="#0f172a" strokeWidth="3.2" />
          <rect x="26" y="7" width="7" height="28" rx="3" fill="#facc15" stroke="#0f172a" strokeWidth="3.2" />
          <rect x="35" y="9" width="7" height="27" rx="3" transform="rotate(8 35 9)" fill="#fde047" stroke="#0f172a" strokeWidth="3.2" />
          <rect x="43" y="15" width="6.5" height="21" rx="3" transform="rotate(14 43 15)" fill="#facc15" stroke="#0f172a" strokeWidth="3" />
          <path d="M13 28 Q32 34 51 28 L46 56 Q32 60 18 56 Z" fill="#ef4444" stroke="#0f172a" strokeWidth="4" strokeLinejoin="round" />
          <path d="M25 32 L27 55" stroke="#fef08a" strokeWidth="3" strokeLinecap="round" />
          <path d="M39 32 L37 55" stroke="#fef08a" strokeWidth="3" strokeLinecap="round" />
          <circle cx="32" cy="43" r="4.5" fill="#facc15" stroke="#0f172a" strokeWidth="2.5" />
        </svg>
      </span>

      {/* Sprinkled pink donut */}
      <span className="mascot__snack mascot__snack--4" aria-hidden="true">
        <svg viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="22" fill="#f59e0b" stroke="#0f172a" strokeWidth="4" />
          <path d="M12 31 C12 18, 52 18, 52 31 C52 37, 46 39, 43 35 C40 32, 37 39, 32 38 C27 37, 25 33, 21 36 C17 39, 12 36, 12 31 Z" fill="#f472b6" stroke="#0f172a" strokeWidth="3.2" strokeLinejoin="round" />
          <circle cx="32" cy="30" r="8" fill="#fef3c7" stroke="#0f172a" strokeWidth="3.5" />
          <rect x="20" y="21" width="5.5" height="2.6" rx="1.3" transform="rotate(-25 20 21)" fill="#fde047" />
          <rect x="40" y="21" width="5.5" height="2.6" rx="1.3" transform="rotate(28 40 21)" fill="#38bdf8" />
          <rect x="30" y="16" width="5" height="2.6" rx="1.3" transform="rotate(8 30 16)" fill="#ffffff" />
          <rect x="17" y="29" width="5" height="2.4" rx="1.2" transform="rotate(15 17 29)" fill="#34d399" />
          <rect x="43" y="29" width="5" height="2.4" rx="1.2" transform="rotate(-18 43 29)" fill="#fde047" />
        </svg>
      </span>

      {/* Boba tea cup */}
      <span className="mascot__snack mascot__snack--5" aria-hidden="true">
        <svg viewBox="0 0 64 64" fill="none">
          <path d="M35 6 L31 24" stroke="#ec4899" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M35 6 L31 24" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" strokeDasharray="3 5" opacity="0.28" />
          <path d="M18 22 H46 L42 54 C41.6 56.5, 39.5 58, 37 58 H27 C24.5 58, 22.4 56.5, 22 54 Z" fill="#fef3c7" stroke="#0f172a" strokeWidth="4" strokeLinejoin="round" />
          <path d="M20.5 34 H43.5 L41.5 53.5 C41 55, 39.5 56.5, 37 56.5 H27 C24.5 56.5, 23 55, 22.5 53.5 Z" fill="#d97706" opacity="0.55" />
          <rect x="15" y="18" width="34" height="6" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="3.8" />
          <circle cx="26" cy="51" r="3" fill="#1e1b4b" />
          <circle cx="33" cy="52.5" r="3" fill="#1e1b4b" />
          <circle cx="39" cy="49.5" r="3" fill="#1e1b4b" />
          <circle cx="29" cy="46" r="2.6" fill="#1e1b4b" />
          <circle cx="35.5" cy="45" r="2.4" fill="#1e1b4b" />
        </svg>
      </span>
    </>
  );
}

const GLB_PATH = '/models/nupur-head.glb';

function makePortalTexture(): THREE.CanvasTexture {
  const s = 512;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const ctx = c.getContext('2d');
  if (ctx) {
    const cx = s / 2;
    const cy = s / 2;
    const bg = ctx.createRadialGradient(cx, cy, 8, cx, cy, s * 0.5);
    bg.addColorStop(0, '#fde047');
    bg.addColorStop(0.28, '#f472b6');
    bg.addColorStop(0.62, '#9333ea');
    bg.addColorStop(1, '#3b0764');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, s, s);

    const rings = [
      { r: 52, w: 12, color: '#fef08a', dash: [24, 18] },
      { r: 98, w: 14, color: '#ffffff', dash: [38, 22] },
      { r: 148, w: 12, color: '#fbcfe8', dash: [42, 26] },
      { r: 196, w: 10, color: '#c084fc', dash: [30, 20] },
    ];
    rings.forEach((ring, idx) => {
      ctx.save();
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = ring.w;
      ctx.lineCap = 'round';
      ctx.setLineDash(ring.dash);
      ctx.beginPath();
      ctx.arc(cx, cy, ring.r, idx * 0.6, idx * 0.6 + Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Displays `/models/nupur-head.glb` in full Three.js 3D (with auto-sliced hinged lid)
 * once you drop your exported GLB into `public/models/nupur-head.glb`.
 * Until then, cleanly displays the exact beloved `nupur-mascot.png` sticker with
 * cursor-tracking 3D tilt, hinged lid opening, swirling portal, and floating pencil.
 */
export const NupurMascot = forwardRef<NupurMascotHandle, NupurMascotProps>(
  function NupurMascot(
    {
      mood,
      lidOpen,
      showPencil,
      showSnacks = false,
      snackRound = 0,
      showPokeTag = false,
      pokeLabel = 'poke?',
      onPoke,
      onHoverChange,
      lookTargetRef,
    },
    ref
  ) {
    const [hasGlb, setHasGlb] = useState(false);

    // 2D sticker fallback refs
    const wrapRef = useRef<HTMLButtonElement>(null);
    const tiltRef = useRef<HTMLSpanElement>(null);
    const lid2dRef = useRef<HTMLSpanElement>(null);
    const lidOpenRef = useRef<HTMLSpanElement>(null);
    const snacksRef = useRef<HTMLSpanElement>(null);
    const swirl2dRef = useRef<SVGGElement>(null);
    const portal2dRef = useRef<HTMLSpanElement>(null);
    const pencil2dRef = useRef<SVGSVGElement>(null);

    // 3D GLB refs
    const mountRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const portalWorldRef = useRef<THREE.Object3D | null>(null);
    const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
    const stateRef = useRef({
      mood,
      lidOpen,
      showPencil,
      pointerX: 0,
      pointerY: 0,
      boopVel: 0,
      boopVal: 0,
    });

    useEffect(() => {
      stateRef.current.mood = mood;
      stateRef.current.lidOpen = lidOpen;
      stateRef.current.showPencil = showPencil;
    }, [mood, lidOpen, showPencil]);

    // Check once whether the user dropped /models/nupur-head.glb
    useEffect(() => {
      let alive = true;
      fetch(GLB_PATH, { method: 'HEAD' })
        .then((res) => {
          if (alive && res.ok) setHasGlb(true);
        })
        .catch(() => {});
      return () => {
        alive = false;
      };
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        getPortalPoint: () => {
          if (hasGlb && mountRef.current && portalWorldRef.current && cameraRef.current) {
            const r = mountRef.current.getBoundingClientRect();
            const v = new THREE.Vector3();
            portalWorldRef.current.getWorldPosition(v);
            v.project(cameraRef.current);
            return {
              x: r.left + ((v.x + 1) / 2) * r.width,
              y: r.top + ((-v.y + 1) / 2) * r.height,
            };
          }
          const el = portal2dRef.current ?? wrapRef.current;
          if (!el) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
          const r = el.getBoundingClientRect();
          return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        },
      }),
      [hasGlb]
    );

    // ── Mode A: Crisp beloved `nupur-mascot.png` sticker (straight-back flip lid!) ──
    useEffect(() => {
      if (hasGlb) return;
      const { gsap } = getGsap();
      const dur = prefersReducedMotion() ? 0 : 1;

      if (lid2dRef.current) {
        gsap.to(lid2dRef.current, {
          scaleY: lidOpen ? 0.08 : 1,
          y: lidOpen ? -14 : 0,
          opacity: lidOpen ? 0 : 1,
          transformOrigin: '50% 33%',
          duration: dur * (lidOpen ? 0.22 : 0.34),
          delay: lidOpen ? 0 : dur * 0.16,
          ease: lidOpen ? 'power2.in' : 'back.out(1.6)',
        });
      }

      if (lidOpenRef.current) {
        gsap.to(lidOpenRef.current, {
          scaleY: lidOpen ? 1 : 0.12,
          scaleX: lidOpen ? 1 : 0.72,
          y: lidOpen ? -10 : 16,
          opacity: lidOpen ? 1 : 0,
          transformOrigin: '50% 100%',
          duration: dur * (lidOpen ? 0.48 : 0.3),
          delay: lidOpen ? dur * 0.08 : 0,
          ease: lidOpen ? 'back.out(1.5)' : 'power2.in',
        });
      }
    }, [hasGlb, lidOpen]);

    // Playful fast-food stash popping out of her open vortex on re-poke!
    useEffect(() => {
      if (hasGlb || !snacksRef.current) return;
      const items = snacksRef.current.querySelectorAll('.mascot__snack');
      const { gsap } = getGsap();
      const dur = prefersReducedMotion() ? 0 : 1;
      const targets = [
        { x: -64, y: -56, r: -18, s: 1.0 }, // pizza left
        { x: 0, y: -74, r: 4, s: 1.12 },   // burger center-high
        { x: 66, y: -58, r: 16, s: 1.0 },  // fries right
        { x: -34, y: -28, r: -12, s: 0.92 }, // donut lower-left
        { x: 36, y: -26, r: 14, s: 0.94 },   // boba lower-right
      ];

      items.forEach((el, idx) => {
        const t = targets[idx] ?? { x: 0, y: -50, r: 0, s: 1 };
        if (showSnacks && lidOpen) {
          gsap.fromTo(
            el,
            { x: 0, y: 18, scale: 0.15, rotation: (idx % 2 ? 1 : -1) * 28, opacity: 0 },
            {
              x: t.x,
              y: t.y,
              scale: t.s,
              rotation: t.r,
              opacity: 1,
              duration: dur * 0.56,
              delay: dur * (0.08 + idx * 0.05),
              ease: 'back.out(1.9)',
              overwrite: 'auto',
            }
          );
        } else {
          gsap.to(el, {
            x: 0,
            y: 16,
            scale: 0.1,
            opacity: 0,
            duration: dur * 0.22,
            ease: 'power2.in',
            overwrite: 'auto',
          });
        }
      });
    }, [hasGlb, showSnacks, lidOpen, snackRound]);

    useEffect(() => {
      if (hasGlb || !swirl2dRef.current || prefersReducedMotion()) return;
      const { gsap } = getGsap();
      const tw = gsap.to(swirl2dRef.current, {
        rotation: 360,
        transformOrigin: '50% 50%',
        duration: 2.0,
        ease: 'none',
        repeat: -1,
      });
      return () => {
        tw.kill();
      };
    }, [hasGlb, lidOpen]);

    useEffect(() => {
      if (hasGlb || prefersReducedMotion()) return;
      const { gsap } = getGsap();
      const ctx = gsap.context(() => {
        if (wrapRef.current) {
          gsap.to(wrapRef.current, { y: -8, duration: 2.7, ease: 'sine.inOut', repeat: -1, yoyo: true });
        }
        if (pencil2dRef.current) {
          gsap.to(pencil2dRef.current, {
            rotation: 8,
            y: -5,
            transformOrigin: '50% 60%',
            duration: 2.2,
            ease: 'sine.inOut',
            repeat: -1,
            yoyo: true,
          });
        }
      }, wrapRef);
      return () => ctx.revert();
    }, [hasGlb]);

    useEffect(() => {
      if (hasGlb || prefersReducedMotion() || !tiltRef.current) return;
      const scope = lookTargetRef?.current ?? window;
      const { gsap } = getGsap();
      const el = tiltRef.current;
      const rx = gsap.quickTo(el, 'rotationX', { duration: 0.45, ease: 'power3.out' });
      const ry = gsap.quickTo(el, 'rotationY', { duration: 0.45, ease: 'power3.out' });
      const rz = gsap.quickTo(el, 'rotation', { duration: 0.5, ease: 'power3.out' });

      const onMove = (e: Event) => {
        const pe = e as PointerEvent;
        if (!wrapRef.current) return;
        const r = wrapRef.current.getBoundingClientRect();
        const nx = Math.max(-1, Math.min(1, (pe.clientX - (r.left + r.width / 2)) / (window.innerWidth * 0.36)));
        const ny = Math.max(-1, Math.min(1, (pe.clientY - (r.top + r.height / 2)) / (window.innerHeight * 0.36)));
        ry(nx * 20);
        rx(-ny * 14);
        rz(nx * 4.5);
      };
      scope.addEventListener('pointermove', onMove, { passive: true });
      return () => scope.removeEventListener('pointermove', onMove);
    }, [hasGlb, lookTargetRef]);

    // ── Mode B: Real sculpted `.glb` 3D model when `/models/nupur-head.glb` exists ──
    useEffect(() => {
      if (!hasGlb) return;
      const mount = mountRef.current;
      const canvas = canvasRef.current;
      if (!mount || !canvas) return;

      let disposed = false;
      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.localClippingEnabled = true;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
      camera.position.set(0, 0.12, 6.2);
      camera.lookAt(0, 0.04, 0);
      cameraRef.current = camera;

      scene.add(new THREE.HemisphereLight('#fffaf5', '#c4b5fd', 1.45));
      const key = new THREE.DirectionalLight('#ffffff', 1.4);
      key.position.set(-2.5, 4.2, 6);
      scene.add(key);
      const rimLight = new THREE.DirectionalLight('#e9d5ff', 0.9);
      rimLight.position.set(3.5, 2.0, -3.5);
      scene.add(rimLight);

      const portalTex = makePortalTexture();
      const headGroup = new THREE.Group();
      scene.add(headGroup);

      const cutLocalY = 0.42;
      const lowerPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), cutLocalY);
      const upperPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -cutLocalY);

      const lidPivot = new THREE.Group();
      lidPivot.position.set(0, cutLocalY, -0.68);
      headGroup.add(lidPivot);

      const portalDisc = new THREE.Mesh(
        new THREE.CircleGeometry(0.76, 48),
        new THREE.MeshBasicMaterial({ map: portalTex })
      );
      portalDisc.rotation.x = -Math.PI / 2;
      portalDisc.position.set(0, cutLocalY - 0.01, 0);
      portalDisc.visible = false;
      headGroup.add(portalDisc);
      portalWorldRef.current = portalDisc;

      new GLTFLoader().load(GLB_PATH, (gltf) => {
        if (disposed) return;
        const raw = gltf.scene;
        const box = new THREE.Box3().setFromObject(raw);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const scale = 2.55 / (Math.max(size.x, size.y, size.z) || 1);
        raw.scale.setScalar(scale);
        raw.position.sub(center.multiplyScalar(scale));

        const lowerClone = raw.clone(true);
        const upperClone = raw.clone(true);
        const applyClip = (obj: THREE.Object3D, plane: THREE.Plane) => {
          obj.traverse((child) => {
            const m = child as THREE.Mesh;
            if (!m.isMesh) return;
            const mats = Array.isArray(m.material) ? m.material : [m.material];
            const nextMats = mats.map((mat) => {
              const cloned = mat.clone();
              cloned.clippingPlanes = [plane];
              cloned.side = THREE.DoubleSide;
              return cloned;
            });
            m.material = nextMats.length === 1 ? nextMats[0] : nextMats;
          });
        };
        applyClip(lowerClone, lowerPlane);
        applyClip(upperClone, upperPlane);

        headGroup.add(lowerClone);
        const lidOffset = new THREE.Group();
        lidOffset.position.set(0, -cutLocalY, 0.68);
        lidOffset.add(upperClone);
        lidPivot.add(lidOffset);
      });

      const resize = () => {
        const w = mount.clientWidth || 340;
        const h = mount.clientHeight || 340;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(mount);

      const scope = lookTargetRef?.current ?? window;
      const onPointerMove = (e: Event) => {
        const pe = e as PointerEvent;
        const r = mount.getBoundingClientRect();
        stateRef.current.pointerX = THREE.MathUtils.clamp((pe.clientX - (r.left + r.width / 2)) / (window.innerWidth * 0.4), -1, 1);
        stateRef.current.pointerY = THREE.MathUtils.clamp((pe.clientY - (r.top + r.height / 2)) / (window.innerHeight * 0.4), -1, 1);
      };
      scope.addEventListener('pointermove', onPointerMove, { passive: true });

      let rafId = 0;
      let last = performance.now();
      let lidAngle = 0;
      const reduced = prefersReducedMotion();

      const animate = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const st = stateRef.current;
        const damp = reduced ? 1 : 1 - Math.exp(-dt * 8);
        headGroup.rotation.y += (st.pointerX * 0.56 - headGroup.rotation.y) * damp;
        headGroup.rotation.x += (-st.pointerY * 0.32 - headGroup.rotation.x) * damp;
        if (!reduced) headGroup.position.y = Math.sin(now / 1000 * 2.1) * 0.055;

        st.boopVel += (-145 * st.boopVal - 12 * st.boopVel) * dt;
        st.boopVal += st.boopVel * dt;
        const hs = st.mood === 'squint' ? 0.96 : 1;
        headGroup.scale.set(hs * (1 + st.boopVal * 0.14), hs * (1 - st.boopVal * 0.12), 1 + st.boopVal * 0.08);

        lidAngle += ((st.lidOpen ? -1.78 : 0) - lidAngle) * (reduced ? 1 : 1 - Math.exp(-dt * (st.lidOpen ? 10 : 7)));
        lidPivot.rotation.x = lidAngle;
        portalDisc.visible = Math.abs(lidAngle) > 0.04;
        portalTex.center.set(0.5, 0.5);
        portalTex.rotation += dt * (st.lidOpen ? 3.5 : 0.6);

        renderer.render(scene, camera);
        rafId = requestAnimationFrame(animate);
      };
      rafId = requestAnimationFrame(animate);

      return () => {
        disposed = true;
        cancelAnimationFrame(rafId);
        ro.disconnect();
        scope.removeEventListener('pointermove', onPointerMove);
        renderer.dispose();
        portalTex.dispose();
      };
    }, [hasGlb, lookTargetRef]);

    const handlePoke2d = () => {
      if (!prefersReducedMotion() && wrapRef.current) {
        const { gsap } = getGsap();
        gsap.fromTo(
          wrapRef.current,
          { scaleX: 1.13, scaleY: 0.87, rotate: -5 },
          { scaleX: 1, scaleY: 1, rotate: 0, duration: 0.65, ease: 'elastic.out(1.25, 0.35)' }
        );
      }
      onPoke?.();
    };

    if (hasGlb) {
      return (
        <div ref={mountRef} className="mascot3d">
          <canvas ref={canvasRef} className="mascot3d__canvas" aria-hidden="true" />
          <button
            type="button"
            className="mascot3d__hit"
            onClick={() => {
              stateRef.current.boopVel = 7.5;
              onPoke?.();
            }}
            onPointerEnter={() => onHoverChange?.(true)}
            onPointerLeave={() => onHoverChange?.(false)}
            aria-label="Poke Nupur's head to see projects"
          >
            {showPokeTag && (
              <span className="mascot__poke-tag" aria-hidden="true">
                {pokeLabel}
              </span>
            )}
          </button>
        </div>
      );
    }

    return (
      <button
        type="button"
        ref={wrapRef}
        className={`mascot mascot--photo is-${mood} ${lidOpen ? 'is-open' : ''}`}
        onClick={handlePoke2d}
        onPointerEnter={() => onHoverChange?.(true)}
        onPointerLeave={() => onHoverChange?.(false)}
        aria-label="Poke Nupur's head to see projects"
      >
        {showPokeTag && (
          <span className="mascot__poke-tag" aria-hidden="true">
            {pokeLabel}
          </span>
        )}
        <span className="mascot__tilt" ref={tiltRef}>
          <svg
            ref={pencil2dRef}
            className={showPencil ? 'mascot__pencil is-visible' : 'mascot__pencil'}
            viewBox="0 0 36 104"
            fill="none"
            aria-hidden="true"
          >
            <g filter="url(#mascot-pencil-drop)">
              <rect x="7" y="4" width="22" height="16" rx="6" fill="#fb7185" stroke="#0f172a" strokeWidth="4.5" />
              <rect x="7" y="16" width="22" height="10" fill="#e2e8f0" stroke="#0f172a" strokeWidth="4" />
              <rect x="7" y="26" width="22" height="54" fill="#fde047" stroke="#0f172a" strokeWidth="4.5" />
              <polygon points="7,80 29,80 18,100" fill="#fed7aa" stroke="#0f172a" strokeWidth="4.5" strokeLinejoin="round" />
              <polygon points="13.5,92 22.5,92 18,100" fill="#0f172a" />
            </g>
          </svg>

          <span
            ref={portal2dRef}
            className={lidOpen ? 'mascot__portal is-open' : 'mascot__portal'}
            aria-hidden="true"
          >
            <svg viewBox="0 0 180 68" fill="none">
              <defs>
                <radialGradient id="nupur-portal-grad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fde047" />
                  <stop offset="32%" stopColor="#f472b6" />
                  <stop offset="72%" stopColor="#9333ea" />
                  <stop offset="100%" stopColor="#3b0764" />
                </radialGradient>
              </defs>
              <ellipse cx="90" cy="34" rx="82" ry="28" fill="url(#nupur-portal-grad)" stroke="#0f172a" strokeWidth="6" />
              <g ref={swirl2dRef}>
                <ellipse cx="90" cy="34" rx="56" ry="17" fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="20 12" opacity="0.88" />
                <ellipse cx="90" cy="34" rx="28" ry="8" fill="none" stroke="#fde047" strokeWidth="4" strokeDasharray="12 8" />
              </g>
            </svg>
          </span>

          {/* Secret fast-food stash popping out when poked again after folders are out! */}
          <span
            ref={snacksRef}
            className={showSnacks && lidOpen ? 'mascot__snacks is-open' : 'mascot__snacks'}
            aria-hidden="true"
          >
            <FastFoodStickers />
            <span className="mascot__snack-note">
              {SNACK_CAPTIONS[snackRound % SNACK_CAPTIONS.length]}
            </span>
          </span>

          {/* Flipped-open upper hair lid standing straight UP behind the glowing vortex (matches reference!) */}
          <span className="mascot__lid-open" ref={lidOpenRef} aria-hidden="true">
            <span className="mascot__lid-ring" />
          </span>

          <img
            src="/assets/img/nupur-mascot.png"
            alt="Illustrated sticker portrait of Nupur Shah"
            draggable={false}
            className="mascot__img mascot__img--base"
          />
          <span className="mascot__lid" ref={lid2dRef} aria-hidden="true">
            <img
              src="/assets/img/nupur-mascot.png"
              alt=""
              draggable={false}
              className="mascot__img mascot__img--lid"
            />
          </span>
        </span>
      </button>
    );
  }
);

'use client';

import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';

export interface PuzzleBackgroundHandle {
  setProgress: (p: number) => void;
}

interface Piece {
  col: number;
  row: number;
  x: number;
  y: number;
  w: number;
  h: number;
  path: Path2D;
  // Scattered start offsets (normalized)
  startX: number;
  startY: number;
  startRot: number;
  startScale: number;
  // Stagger window [delay, end] inside 0..1
  t0: number;
  t1: number;
}

function seeded(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function easeOutBack(t: number): number {
  const c1 = 1.45;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Generates exact symmetric cubic Bezier segments for an interlocking jigsaw tab/slot
 * from (x0,y0) -> (x1,y1). Reversing the edge simply emits the exact same curve backwards,
 * guaranteeing mathematically ZERO gaps between adjacent puzzle pieces!
 */
function traceEdge(
  p: Path2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  dir: number
) {
  if (dir === 0) {
    p.lineTo(x1, y1);
    return;
  }

  // Always parameterize canonically from (ax,ay) to (bx,by) so forward & reverse match identically
  const isReversed = x1 < x0 || (x1 === x0 && y1 < y0);
  const ax = isReversed ? x1 : x0;
  const ay = isReversed ? y1 : y0;
  const bx = isReversed ? x0 : x1;
  const by = isReversed ? y0 : y1;
  // Flip normal sign when swapping endpoints so world-space protrusion direction stays identical
  const canonicalDir = isReversed ? -dir : dir;

  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const nx = uy * canonicalDir;
  const ny = -ux * canonicalDir;

  const pt = (t: number, n: number): [number, number] => [
    ax + dx * t + nx * len * n,
    ay + dy * t + ny * len * n,
  ];

  // Symmetric tab control points around t=0.5
  const s = pt(0.0, 0.0);
  const e = pt(1.0, 0.0);
  const k1 = pt(0.36, 0.0);
  const k1c1 = pt(0.38, -0.02);
  const k1c2 = pt(0.41, 0.04);
  const k2 = pt(0.35, 0.14);
  const k2c1 = pt(0.31, 0.22);
  const k2c2 = pt(0.40, 0.26);
  const tip = pt(0.50, 0.26);
  const k3c1 = pt(0.60, 0.26);
  const k3c2 = pt(0.69, 0.22);
  const k3 = pt(0.65, 0.14);
  const k4c1 = pt(0.59, 0.04);
  const k4c2 = pt(0.62, -0.02);
  const k4 = pt(0.64, 0.0);

  if (!isReversed) {
    p.lineTo(k1[0], k1[1]);
    p.bezierCurveTo(k1c1[0], k1c1[1], k1c2[0], k1c2[1], k2[0], k2[1]);
    p.bezierCurveTo(k2c1[0], k2c1[1], k2c2[0], k2c2[1], tip[0], tip[1]);
    p.bezierCurveTo(k3c1[0], k3c1[1], k3c2[0], k3c2[1], k3[0], k3[1]);
    p.bezierCurveTo(k4c1[0], k4c1[1], k4c2[0], k4c2[1], k4[0], k4[1]);
    p.lineTo(e[0], e[1]);
  } else {
    p.lineTo(k4[0], k4[1]);
    p.bezierCurveTo(k4c2[0], k4c2[1], k4c1[0], k4c1[1], k3[0], k3[1]);
    p.bezierCurveTo(k3c2[0], k3c2[1], k3c1[0], k3c1[1], tip[0], tip[1]);
    p.bezierCurveTo(k2c2[0], k2c2[1], k2c1[0], k2c1[1], k2[0], k2[1]);
    p.bezierCurveTo(k1c2[0], k1c2[1], k1c1[0], k1c1[1], k1[0], k1[1]);
    p.lineTo(s[0], s[1]);
  }
}

/**
 * Generates our signature vibrant lavender -> violet -> orchid -> rose silk gradient artwork
 * (matching the fluid vertical sheen texture from the reference, adapted to Nupur's palette).
 */
function buildArtworkCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  // Base rich lavender-violet gradient
  const base = ctx.createLinearGradient(0, 0, w, h);
  base.addColorStop(0, '#7c3aed');
  base.addColorStop(0.32, '#9333ea');
  base.addColorStop(0.65, '#c084fc');
  base.addColorStop(1, '#ec4899');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  // Soft glowing fluid blobs for lush editorial depth
  const blobs = [
    { x: 0.18, y: 0.25, r: 0.42, color: 'rgba(244, 114, 182, 0.58)' },
    { x: 0.52, y: 0.58, r: 0.48, color: 'rgba(139, 92, 246, 0.65)' },
    { x: 0.84, y: 0.24, r: 0.44, color: 'rgba(56, 189, 248, 0.42)' },
    { x: 0.78, y: 0.78, r: 0.42, color: 'rgba(251, 113, 133, 0.55)' },
    { x: 0.22, y: 0.82, r: 0.36, color: 'rgba(251, 191, 36, 0.32)' },
  ];
  blobs.forEach((b) => {
    const gx = b.x * w;
    const gy = b.y * h;
    const gr = b.r * Math.max(w, h);
    const rg = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
    rg.addColorStop(0, b.color);
    rg.addColorStop(1, 'rgba(147, 51, 234, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);
  });

  // Subtle vertical pleated/ribbed light texture like reference Screenshot 5–6
  for (let x = 0; x < w; x += 6) {
    const wave = Math.sin(x * 0.045) * 0.5 + 0.5;
    ctx.fillStyle = `rgba(255, 255, 255, ${(0.015 + wave * 0.032).toFixed(3)})`;
    ctx.fillRect(x, 0, 2, h);
  }

  return c;
}

function buildPuzzlePieces(w: number, h: number, cols: number, rows: number): Piece[] {
  const rand = seeded(2104);
  const pw = w / cols;
  const ph = h / rows;

  // Shared edge polarities so adjacent pieces interlock seamlessly
  const hEdges: number[][] = Array.from({ length: rows + 1 }, (_, r) =>
    Array.from({ length: cols }, () => (r === 0 || r === rows ? 0 : rand() > 0.5 ? 1 : -1))
  );
  const vEdges: number[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols + 1 }, (_, c) => (c === 0 || c === cols ? 0 : rand() > 0.5 ? 1 : -1))
  );

  const pieces: Piece[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * pw;
      const y = r * ph;
      const path = new Path2D();
      path.moveTo(x, y);
      // Top edge (left -> right): outward is UP, matching bottom of row-1
      traceEdge(path, x, y, x + pw, y, -hEdges[r][c]);
      // Right edge (top -> bottom): outward is RIGHT
      traceEdge(path, x + pw, y, x + pw, y + ph, vEdges[r][c + 1]);
      // Bottom edge (right -> left): outward is DOWN (opposite of top of row+1)
      traceEdge(path, x + pw, y + ph, x, y + ph, hEdges[r + 1][c]);
      // Left edge (bottom -> top): outward is LEFT
      traceEdge(path, x, y + ph, x, y, -vEdges[r][c]);
      path.closePath();

      // Scatter organically with bottom-heavy early arrival like reference!
      const scatterX = (rand() - 0.5) * w * 0.92;
      const scatterY = (0.35 + rand() * 0.75) * h * (rand() > 0.25 ? 1 : -0.6);
      const rowBias = (rows - 1 - r) / rows; // bottom rows land slightly earlier
      const t0 = Math.max(0, Math.min(0.56, rowBias * 0.34 + rand() * 0.28));
      const t1 = Math.min(1, t0 + 0.36 + rand() * 0.14);

      pieces.push({
        col: c,
        row: r,
        x,
        y,
        w: pw,
        h: ph,
        path,
        startX: scatterX,
        startY: scatterY,
        startRot: (rand() - 0.5) * 1.1,
        startScale: 0.22 + rand() * 0.42,
        t0,
        t1,
      });
    }
  }
  return pieces;
}

export const PuzzleBackground = forwardRef<PuzzleBackgroundHandle, { className?: string }>(
  function PuzzleBackground({ className }, ref) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const stateRef = useRef({
      progress: 0,
      w: 0,
      h: 0,
      dpr: 1,
      art: null as HTMLCanvasElement | null,
      pieces: [] as Piece[],
    });

    const draw = (rawProgress: number) => {
      const canvas = canvasRef.current;
      const st = stateRef.current;
      if (!canvas || !st.art || !st.w || !st.h) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const p = Math.max(0, Math.min(1, rawProgress));
      st.progress = p;

      ctx.save();
      ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);

      // Clean white/lavender paper canvas behind assembling puzzle
      ctx.fillStyle = '#fdfaff';
      ctx.fillRect(0, 0, st.w, st.h);

      // Once fully assembled, draw crisp full artwork seamlessly with subtle embossed puzzle lines
      if (p > 0.94) {
        ctx.drawImage(st.art, 0, 0, st.w, st.h);
        const seamAlpha = Math.max(0.16, 0.42 * (1 - (p - 0.94) / 0.06));
        ctx.strokeStyle = `rgba(255, 255, 255, ${seamAlpha.toFixed(3)})`;
        ctx.lineWidth = 1;
        for (const piece of st.pieces) {
          ctx.stroke(piece.path);
        }
        ctx.restore();
        return;
      }

      // Draw landed pieces first, flying pieces on top with soft lift shadows
      const flying: { piece: Piece; local: number }[] = [];
      for (const piece of st.pieces) {
        if (p <= piece.t0) continue;
        const local = Math.min(1, (p - piece.t0) / (piece.t1 - piece.t0));
        if (local >= 0.999) {
          ctx.save();
          ctx.clip(piece.path);
          ctx.drawImage(st.art, 0, 0, st.w, st.h);
          ctx.restore();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.46)';
          ctx.lineWidth = 1.2;
          ctx.stroke(piece.path);
        } else {
          flying.push({ piece, local });
        }
      }

      for (const { piece, local } of flying) {
        const e = easeOutCubic(local);
        const es = easeOutBack(local);
        const cx = piece.x + piece.w / 2;
        const cy = piece.y + piece.h / 2;
        const ox = piece.startX * (1 - e);
        const oy = piece.startY * (1 - e);
        const rot = piece.startRot * (1 - e);
        const scale = piece.startScale + (1 - piece.startScale) * Math.min(1.06, es);

        ctx.save();
        ctx.globalAlpha = Math.min(1, local * 2.4);
        ctx.translate(cx + ox, cy + oy);
        ctx.rotate(rot);
        ctx.scale(scale, scale);
        ctx.translate(-cx, -cy);

        // Soft floating shadow while flying
        ctx.shadowColor = 'rgba(76, 29, 149, 0.28)';
        ctx.shadowBlur = (1 - e) * 18 + 3;
        ctx.shadowOffsetY = (1 - e) * 12 + 2;

        ctx.fillStyle = '#a855f7';
        ctx.fill(piece.path);

        // Reset shadow before clipping & drawing artwork
        ctx.shadowColor = 'transparent';
        ctx.save();
        ctx.clip(piece.path);
        ctx.drawImage(st.art, 0, 0, st.w, st.h);
        ctx.restore();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.lineWidth = 1.4;
        ctx.stroke(piece.path);
        ctx.restore();
      }

      ctx.restore();
    };

    useImperativeHandle(ref, () => ({ setProgress: draw }), []);

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const parent = canvas.parentElement;
      if (!parent) return;

      const rebuild = () => {
        const w = parent.clientWidth || 1200;
        const h = parent.clientHeight || 680;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;

        const cols = w < 640 ? 6 : w < 1024 ? 8 : 11;
        const rows = w < 640 ? 8 : 6;
        const st = stateRef.current;
        st.w = w;
        st.h = h;
        st.dpr = dpr;
        st.art = buildArtworkCanvas(w, h);
        st.pieces = buildPuzzlePieces(w, h, cols, rows);
        draw(st.progress);
      };

      rebuild();
      const ro = new ResizeObserver(rebuild);
      ro.observe(parent);
      return () => ro.disconnect();
    }, []);

    return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
  }
);

'use client';

import { useEffect, useRef } from 'react';
import { canHoverPointer } from '@/lib/gsap';

export type DeskCursorMode = 'arrow' | 'poke' | 'hand' | 'grabbing' | 'pointer';

interface DeskCursorProps {
  scopeRef: React.RefObject<HTMLElement | null>;
  mode: DeskCursorMode;
  visible: boolean;
  label?: string | null;
}

/**
 * Custom chunky cartoon cursor matching shubhangrajput.com:
 * - Default: crisp white-outlined black arrow
 * - Hover head / active open card: cartoon gloved pointing finger (+ floating tape label!)
 * - Hover folder: open grabbing hand
 * - Dragging: closed grabbing fist
 */
export function DeskCursor({ scopeRef, mode, visible, label }: DeskCursorProps) {
  const elRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!canHoverPointer()) return;
    const scope = scopeRef.current;
    const el = elRef.current;
    if (!scope || !el) return;

    const onMove = (e: PointerEvent) => {
      el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    };

    scope.addEventListener('pointermove', onMove, { passive: true });
    return () => scope.removeEventListener('pointermove', onMove);
  }, [scopeRef]);

  return (
    <div
      ref={elRef}
      className={visible ? `desk-cursor is-visible is-${mode}` : 'desk-cursor'}
      aria-hidden="true"
    >
      {mode === 'poke' || mode === 'pointer' ? (
        /* Chunky cartoon pointing hand (matches Screenshots 2 & 5!) */
        <svg viewBox="0 0 36 36" width="34" height="34" fill="none">
          <path
            d="M14 5c-1.8 0-3 1.4-3 3v10.5l-2.6-2.2c-1.4-1.2-3.5-.9-4.5.6-.8 1.2-.5 2.9.6 3.9l7.7 7.9c1.2 1.2 2.8 1.9 4.5 1.9H23c4.2 0 7-3.1 7-7.2V16c0-1.7-1.3-3-3-3-1 0-1.8.4-2.4 1.1-.4-1.3-1.6-2.2-3-2.2-1 0-1.8.4-2.4 1.1-.3-1.4-1.5-2.4-2.9-2.4-.5 0-.9.1-1.3.3V8c0-1.6-1.2-3-3-3z"
            fill="#ffffff"
            stroke="#0f172a"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M17.5 19.5v5M21.5 19v5.5M25.5 19.5v4.5" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      ) : mode === 'hand' ? (
        /* Open cartoon hand hovering folders */
        <svg viewBox="0 0 36 36" width="34" height="34" fill="none">
          <path
            d="M12 16V8.5a2 2 0 0 1 4 0V15m0-8a2 2 0 0 1 4 0v8m0-6.5a2 2 0 0 1 4 0V16m0-4.5a2 2 0 0 1 4 0V22a8 8 0 0 1-8 8h-3a7 7 0 0 1-6.2-3.8l-3.6-7a2.2 2.2 0 0 1 3.7-2.4L12 20"
            fill="#ffffff"
            stroke="#0f172a"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : mode === 'grabbing' ? (
        /* Closed grabbing fist while dragging ring */
        <svg viewBox="0 0 36 36" width="34" height="34" fill="none">
          <path
            d="M9 17c0-2 1.5-3.5 3.5-3.5.8 0 1.5.3 2 .7.5-.9 1.5-1.5 2.7-1.5 1.1 0 2 .5 2.6 1.3.6-.8 1.5-1.3 2.6-1.3 1.5 0 2.7 1 3 2.4.4-.2.8-.3 1.3-.3 1.8 0 3.3 1.5 3.3 3.3v3.5c0 4.6-3.7 8.4-8.3 8.4h-3.4C12.8 30 9 26.2 9 21.6V17z"
            fill="#ffffff"
            stroke="#0f172a"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M14 19v3M18.5 18v4M23 18.5v3.5" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      ) : (
        /* Crisp chunky white-outlined black arrow (matches Screenshot 3!) */
        <svg viewBox="0 0 32 32" width="30" height="30" fill="none">
          <path
            d="M6 4l19 10.5-8.4 2.2L12.8 25 6 4z"
            fill="#0f172a"
            stroke="#ffffff"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
        </svg>
      )}
      {label && <span className="desk-cursor__tag">{label}</span>}
    </div>
  );
}

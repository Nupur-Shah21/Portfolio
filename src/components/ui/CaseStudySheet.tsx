'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import type { ProjectFolderItem } from '@/data/portfolio';
import { ActionIcon } from '@/components/ui/Icons';

interface CaseStudySheetProps {
  project: ProjectFolderItem | null;
  nextProject: ProjectFolderItem | null;
  onClose: () => void;
  onNext: (nextId: string) => void;
}

export function CaseStudySheet({ project, nextProject, onClose, onNext }: CaseStudySheetProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [project, onClose]);

  if (!project) return null;

  const vars = {
    '--cs-accent': project.colors.accent,
    '--cs-tint': project.colors.tint,
    '--cs-border': project.colors.border,
    '--cs-ink': project.colors.ink,
    '--cs-front': project.colors.front,
    '--cs-front-end': project.colors.frontEnd,
  } as CSSProperties;

  const realImages = project.previews.filter((p) => p.kind === 'image' && p.src);

  return createPortal(
    <div
      className="csheet"
      style={vars}
      role="dialog"
      aria-modal="true"
      aria-labelledby="csheet-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="csheet__panel" ref={panelRef} tabIndex={-1}>
        <div className="csheet__bar">
          <span className="csheet__badge">
            {project.index} / {project.category}
          </span>
          <button type="button" className="csheet__close" onClick={onClose} aria-label="Close case study">
            <ActionIcon type="close" />
          </button>
        </div>

        <div className="csheet__scroll">
          <header className="csheet__hero">
            <span className="csheet__sticker" aria-hidden="true">
              {project.sticker}
            </span>
            <h2 id="csheet-title">{project.title}</h2>
            <p className="csheet__sub">{project.subtitle}</p>
            <p className="csheet__tagline">{project.tagline}</p>

            <dl className="csheet__meta">
              <div>
                <dt>Role</dt>
                <dd>{project.role}</dd>
              </div>
              <div>
                <dt>Team</dt>
                <dd>{project.company}</dd>
              </div>
              <div>
                <dt>Year</dt>
                <dd>{project.year}</dd>
              </div>
              <div>
                <dt>Tools</dt>
                <dd>{project.tools.join(' · ')}</dd>
              </div>
            </dl>
          </header>

          {realImages.length > 0 && (
            <div className={realImages.length === 1 ? 'csheet__media csheet__media--single' : 'csheet__media'}>
              {realImages.map((img, i) => (
                <figure key={`${project.id}-img-${i}`} className="csheet__fig">
                  <img src={img.src} alt={img.alt || project.title} />
                </figure>
              ))}
            </div>
          )}

          <div className="csheet__metrics">
            {project.caseStudy.metrics.map((m) => (
              <div className="csheet__metric" key={m.label}>
                <strong>{m.value}</strong>
                <span>{m.label}</span>
              </div>
            ))}
          </div>

          <section className="csheet__grid">
            <article className="csheet__card">
              <h3>Overview</h3>
              <p>{project.caseStudy.overview}</p>
            </article>
            <article className="csheet__card">
              <h3>Challenge</h3>
              <p>{project.caseStudy.challenge}</p>
            </article>
            <article className="csheet__card csheet__card--wide">
              <h3>Approach &amp; Solution</h3>
              <p>{project.caseStudy.solution}</p>
              <ul>
                {project.caseStudy.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </article>
          </section>

          <footer className="csheet__foot">
            {project.liveUrl && (
              <a
                className="csheet__link"
                href={project.liveUrl}
                onClick={(e) => {
                  if (project.liveUrl?.startsWith('#')) onClose();
                }}
              >
                {project.liveUrl.startsWith('#') ? 'Jump to Gallery' : 'Visit Live Project'}
                <ActionIcon type="arrow" />
              </a>
            )}
            {nextProject && (
              <button
                type="button"
                className="csheet__next"
                onClick={() => onNext(nextProject.id)}
              >
                <span>
                  <small>Next folder</small>
                  <strong>{nextProject.title}</strong>
                </span>
                <span className="gbtn g-about" aria-hidden="true">
                  <ActionIcon type="arrow" />
                </span>
              </button>
            )}
          </footer>
        </div>
      </div>
    </div>,
    document.body
  );
}

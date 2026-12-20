'use client';

import type { CSSProperties } from 'react';
import type { ProjectFolderItem, ProjectPreviewItem } from '@/data/portfolio';

function BigPreviewCard({ item, project }: { item: ProjectPreviewItem; project: ProjectFolderItem }) {
  if (item.kind === 'image' && item.src) {
    return (
      <img
        src={item.src}
        alt={item.alt || project.title}
        draggable={false}
        loading="lazy"
        className="comic-shot__img"
      />
    );
  }

  switch (item.kind) {
    case 'ui-tv':
      return (
        <div className="cui cui--dark">
          <div className="cui__bar">
            <span className="cui__pill" style={{ background: project.colors.accent }}>
              4K UHD
            </span>
            <span className="cui__url">onyxtv.app</span>
          </div>
          <div className="cui__tv-hero" style={{ background: `linear-gradient(135deg, ${project.colors.frontEnd}99, #0f172a)` }}>
            <span className="cui__play" />
            <strong>ONYX BOX</strong>
          </div>
          <div className="cui__chips">
            <i />
            <i />
            <i />
          </div>
        </div>
      );
    case 'ui-shop':
      return (
        <div className="cui cui--light">
          <div className="cui__bar cui__bar--light">
            <span className="cui__pill" style={{ background: project.colors.accent }}>
              NEW
            </span>
            <span className="cui__url cui__url--light">globaltrend.us</span>
          </div>
          <div className="cui__shop-grid">
            <div className="cui__shop-card" style={{ background: 'linear-gradient(145deg,#d1fae5,#6ee7b7)' }}>
              <span>Vanity Set</span>
            </div>
            <div className="cui__shop-card" style={{ background: 'linear-gradient(145deg,#a7f3d0,#34d399)' }}>
              <span>Fixtures</span>
            </div>
          </div>
          <div className="cui__btn" style={{ background: project.colors.frontEnd }}>
            Add to cart →
          </div>
        </div>
      );
    case 'ui-components':
      return (
        <div className="cui cui--light">
          <div className="cui__bar cui__bar--light">
            <span className="cui__pill" style={{ background: project.colors.accent }}>
              UI KIT
            </span>
            <span className="cui__url cui__url--light">design-system.fig</span>
          </div>
          <div className="cui__swatches">
            <span style={{ background: '#c084fc' }} />
            <span style={{ background: '#38bdf8' }} />
            <span style={{ background: '#34d399' }} />
            <span style={{ background: '#fb7185' }} />
          </div>
          <div className="cui__comp-row">
            <span className="cui__chip-btn" style={{ background: project.colors.frontEnd }}>
              Primary
            </span>
            <span className="cui__chip-btn cui__chip-btn--ghost" style={{ borderColor: project.colors.frontEnd, color: project.colors.ink }}>
              Ghost
            </span>
          </div>
          <div className="cui__bar-line" />
        </div>
      );
    default:
      return (
        <div className="cui cui--light">
          <div className="cui__bar cui__bar--light">
            <span className="cui__pill" style={{ background: project.colors.accent }}>
              {project.badge}
            </span>
            <span className="cui__url cui__url--light">{project.title}</span>
          </div>
          <div className="cui__big-stat">↑ 42%</div>
          <div className="cui__bars">
            <span style={{ height: '38%', background: project.colors.front }} />
            <span style={{ height: '66%', background: project.colors.accent }} />
            <span style={{ height: '48%', background: project.colors.front }} />
            <span style={{ height: '84%', background: project.colors.frontEnd }} />
            <span style={{ height: '100%', background: project.colors.accent }} />
          </div>
        </div>
      );
  }
}

interface ProjectFolderProps {
  project: ProjectFolderItem;
  isActive: boolean;
  onSelect: () => void;
  onOpen: () => void;
}

export function ProjectFolder({ project, isActive, onSelect, onOpen }: ProjectFolderProps) {
  const vars = {
    '--cf-front': project.colors.front,
    '--cf-front-end': project.colors.frontEnd,
    '--cf-back': project.colors.back,
    '--cf-tab': project.colors.tab,
    '--cf-accent': project.colors.accent,
    '--cf-ink': project.colors.ink,
    '--cf-glow': project.colors.glow,
  } as CSSProperties;

  // Use the centerpiece preview card (index 1) for the big popped-up comic card
  const heroPreview = project.previews[1] ?? project.previews[0];
  const sideLeft = project.previews[0];
  const sideRight = project.previews[2];

  return (
    <div
      className={isActive ? 'cf is-active' : 'cf'}
      style={vars}
      data-id={project.id}
      role="group"
      aria-roledescription="slide"
      aria-label={`${project.index}: ${project.title}`}
      tabIndex={isActive ? 0 : -1}
      onClick={() => (isActive ? onOpen() : onSelect())}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (isActive) onOpen();
          else onSelect();
        }
      }}
    >
      <div className="cf__tilt">
        {/* Comic burst lines popping out on active folder */}
        <svg className="cf__burst cf__burst--tl" viewBox="0 0 40 40" aria-hidden="true">
          <path d="M28 32 L14 14 M36 22 L28 4 M16 36 L2 28" stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M28 32 L14 14 M36 22 L28 4 M16 36 L2 28" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <svg className="cf__burst cf__burst--tr" viewBox="0 0 40 40" aria-hidden="true">
          <path d="M10 30 L26 12 M4 18 L14 4 M22 36 L38 28" stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M10 30 L26 12 M4 18 L14 4 M22 36 L38 28" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
        </svg>

        {/* Chunky back panel + tab */}
        <div className="cf__back" aria-hidden="true">
          <div className="cf__tab" />
          <div className="cf__back-body" />
        </div>

        {/* Tiny side peek cards when closed/active */}
        <div className="cf__peeks" aria-hidden="true">
          {sideLeft && (
            <div className="cf__peek cf__peek--l">
              {sideLeft.kind === 'image' && sideLeft.src ? (
                <img src={sideLeft.src} alt="" draggable={false} />
              ) : (
                <span style={{ background: sideLeft.accent || project.colors.accent }} />
              )}
            </div>
          )}
          {sideRight && (
            <div className="cf__peek cf__peek--r">
              {sideRight.kind === 'image' && sideRight.src ? (
                <img src={sideRight.src} alt="" draggable={false} />
              ) : (
                <span style={{ background: sideRight.accent || project.colors.front }} />
              )}
            </div>
          )}
        </div>

        {/* Big chunky comic preview popping straight UP out of the folder */}
        {heroPreview && (
          <div className="comic-shot" aria-hidden="true">
            <div className="comic-shot__frame">
              <BigPreviewCard item={heroPreview} project={project} />
            </div>
            {/* Tilted cream tape CTA pill shown on hover of the open active card (matches reference!) */}
            {isActive && (
              <span className="cf__check">
                {project.liveUrl?.startsWith('http') ? 'visit live ↗' : 'check it ↗'}
              </span>
            )}
          </div>
        )}

        {/* Tape tooltip for inactive side folders on hover (matches Screenshot 10) */}
        {!isActive && (
          <span className="cf__tape" aria-hidden="true">
            {project.title.toLowerCase()}
          </span>
        )}

        {/* Thick inked cartoon front pocket */}
        <div className="cf__pocket">
          <div className="cf__pocket-top">
            <span className="cf__year">{project.year}</span>
          </div>
          <div className="cf__sticker" aria-hidden="true">
            <span>{project.sticker}</span>
          </div>
          <h3 className="cf__title">{project.title}</h3>
        </div>
      </div>
    </div>
  );
}

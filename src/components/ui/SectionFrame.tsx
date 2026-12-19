import type { CSSProperties, ReactNode } from 'react';

interface SectionFrameProps {
  children: ReactNode;
  glowStyle?: CSSProperties;
}

export function SectionFrame({ children, glowStyle }: SectionFrameProps) {
  return (
    <div className="sx__rail">
      <i className="hl hl--top" data-draw="x" data-g="head" aria-hidden="true" />
      <i className="hl hl--bot" data-draw="x" data-g="foot" aria-hidden="true" />

      <div className="sx__frame">
        <i className="vl vl--a" data-draw="y" data-g="head" aria-hidden="true" />
        <i className="vl vl--b" data-draw="y" data-g="head" aria-hidden="true" />
        <i className="vl vl--c" data-draw="y" data-g="head" aria-hidden="true" />
        <i className="vl vl--d" data-draw="y" data-g="head" aria-hidden="true" />
        <div className="sx__bg" aria-hidden="true">
          <div className="sx__glow" style={glowStyle} />
        </div>
        {children}
      </div>
    </div>
  );
}

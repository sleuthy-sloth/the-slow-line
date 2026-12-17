import type { ReactNode } from 'react';

/**
 * The stage: a fixed 1600×900 design box, scaled uniformly into whatever
 * space it gets and letterboxed on deep navy. The painted backgrounds are
 * authored in these design units, so nothing needs the viewport size.
 */
export const STAGE_W = 1600;
export const STAGE_H = 900;

export function Stage({
  children,
  overlay,
  className,
}: {
  children: ReactNode;
  /** HTML that sits in the same 16:9 box as the scene (bubbles, chrome). */
  overlay?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`stage ${className ?? ''}`}>
      <svg
        className="stage-svg"
        viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
        preserveAspectRatio="none"
        role="presentation"
      >
        {children}
      </svg>
      {overlay && <div className="stage-overlay">{overlay}</div>}
    </div>
  );
}

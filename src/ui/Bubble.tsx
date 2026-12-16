import type { ReactNode } from 'react';
import { STAGE_H, STAGE_W } from '../art/Stage';

/**
 * A cloud-shaped speech/thought bubble, as in the reference: a wobbly white
 * blob with a tail pointing at whoever is speaking. HTML rather than SVG so
 * the words stay legible on a phone.
 */
export function Bubble({
  children,
  x = 0,
  y = 0,
  width = 200,
  height = 78,
  tone = 'reference',
  rotate = -1,
  className,
  onClick,
}: {
  children?: ReactNode;
  /** Position and size in diorama units (1600 × 900). */
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  tail?: 'down' | 'left' | 'right' | 'none';
  tone?: 'reference' | 'muted';
  rotate?: number;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <div
      className={`bubble bubble-${tone} ${onClick ? 'bubble-click' : ''} ${className ?? ''}`}
      style={{
        left: `${(x / STAGE_W) * 100}%`,
        top: `${(y / STAGE_H) * 100}%`,
        width: `${(width / STAGE_W) * 100}%`,
        minHeight: `${(height / STAGE_H) * 100}%`,
        transform: `rotate(${rotate}deg)`,
      }}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
    >
      <div className="bubble-inner">{children}</div>
    </div>
  );
}

/** A paper panel: the reference's torn cream sheet for menus and cards. */
export function Paper({
  children,
  tone = 'cream',
  className,
  pad = true,
}: {
  children: ReactNode;
  tone?: 'cream' | 'navy' | 'deep';
  className?: string;
  pad?: boolean;
}) {
  return (
    <div className={`paper paper-${tone} ${pad ? 'paper-pad' : ''} ${className ?? ''}`}>{children}</div>
  );
}

/** The blue scrap of paper that hangs off a heading, e.g. "In Shop". */
export function Tag({ children, tone = 'blue' }: { children: ReactNode; tone?: 'blue' | 'gold' }) {
  return <span className={`tag tag-${tone}`}>{children}</span>;
}
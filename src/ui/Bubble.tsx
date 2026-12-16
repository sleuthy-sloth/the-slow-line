import { useMemo, type ReactNode } from 'react';
import { C, ink } from '../art/palette';

/**
 * A cloud-shaped speech/thought bubble, as in the reference: a wobbly white
 * blob with a tail pointing at whoever is speaking. Text inside stays left
 * aligned and comfortable.
 */
export function Bubble({
  children,
  width = 200,
  height = 78,
  tail = 'down',
  tone = 'reference',
  rotate = -1,
  className,
  onClick,
  x = 0,
  y = 0,
}: {
  children?: ReactNode;
  width?: number;
  height?: number;
  tail?: 'down' | 'left' | 'right' | 'none';
  tone?: 'reference' | 'muted';
  rotate?: number;
  className?: string;
  onClick?: () => void;
  x?: number;
  y?: number;
}) {
  const w = width;
  const h = height;
  const r = Math.min(w, h) * 0.42;

  const d = useMemo(() => {
    const t = 1.6;
    return [
      `M ${r} ${t}`,
      `Q ${w * 0.32} ${-t * 1.8}, ${w * 0.58} ${t * 0.6}`,
      `Q ${w * 0.84} ${-t * 1.2}, ${w - r} ${t * 0.8}`,
      `Q ${w + t} ${h * 0.3}, ${w - t * 0.6} ${h * 0.56}`,
      `Q ${w + t * 1.6} ${h - r * 0.6}, ${w - r * 0.7} ${h - t * 0.6}`,
      tail === 'down'
        ? `L ${w * 0.24} ${h - t * 0.2} L ${w * 0.2} ${h + h * 0.26} L ${w * 0.42} ${h - t}`
        : `Q ${w * 0.6} ${h + t} ${(w - r) * 0.6} ${h - t * 0.4}`,
      `Q ${w * 0.28} ${h + t * 1.3}, ${r} ${h - t * 0.5}`,
      `Q ${-t} ${h * 0.68}, ${t * 0.8} ${h * 0.4}`,
      `Q ${-t * 1.4} ${r * 0.8}, ${r} ${t}`,
      'Z',
    ].join(' ');
  }, [w, h, r, tail]);

  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate} ${w / 2} ${h / 2})`} className={className}>
      <g filter="url(#bubbleShadow)" onClick={onClick} style={onClick ? { cursor: 'pointer' } : undefined}>
        <path
          d={d}
          fill={tone === 'muted' ? C.paperDeep : C.paper}
          stroke={ink(0.06)}
          strokeWidth="1.2"
        />
        {tail === 'left' && (
          <path d={`M -2 ${h * 0.52} L -h * 0.3 ${h * 0.7} L ${t * 3} ${h * 0.72} Z`} fill={C.paper} />
        )}
      </g>
      <foreignObject
        x={r * 0.55}
        y={h * 0.14}
        width={w - r * 1.1}
        height={h * 0.78}
        pointerEvents={onClick ? 'none' : 'auto'}
      >
        <div className="bubble-content">{children}</div>
      </foreignObject>
    </g>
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
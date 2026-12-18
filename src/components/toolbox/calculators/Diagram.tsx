import { useId } from 'react';
import { factor, unitLabel, type Estimate } from './measurement';
export default function Diagram({
  diagram: d,
  metric,
}: {
  diagram: NonNullable<Estimate['diagram']>;
  metric: boolean;
}) {
  const id = useId();
  const label = (n: number) =>
    Number((n * factor('length', metric)).toPrecision(5)) + ' ' + unitLabel('length', metric, '');
  const scale = Math.min(300 / d.width, 124 / Math.max(d.height, 0.001));
  const w = d.width * scale,
    h = d.height * scale;
  const grid = d.stepX && d.stepY;
  const dense = grid && Math.min(d.stepX!, d.stepY!) * scale < 2;
  return (
    <figure className="calc-diagram">
      <figcaption>
        {d.label} · {label(d.width)} × {label(d.height)}
        {d.pitch !== undefined ? ' · ' + d.pitch + ':12 pitch' : ''}
      </figcaption>
      {dense ? (
        <p>Grid too dense to draw at this scale.</p>
      ) : (
        <svg viewBox="0 0 320 140" aria-hidden="true">
          <g transform={`translate(${(320 - w) / 2},${(140 - h) / 2})`} stroke="currentColor" fill="none">
            {grid && (
              <defs>
                <pattern
                  id={id}
                  patternUnits="userSpaceOnUse"
                  width={d.stepX! * scale}
                  height={d.stepY! * scale}
                >
                  <path d={`M0 ${d.stepY! * scale}V0H${d.stepX! * scale}`} strokeWidth="2" />
                </pattern>
              </defs>
            )}
            {d.ellipse ? (
              <ellipse cx={w / 2} cy={h / 2} rx={w / 2} ry={h / 2} />
            ) : d.pitch !== undefined ? (
              <path d={`M0 ${h}L${w / 2} 0L${w} ${h}Z`} strokeWidth="2" />
            ) : (
              <rect width={w} height={h} fill={grid ? 'url(#' + id + ')' : 'none'} />
            )}
          </g>
        </svg>
      )}
      {grid && (
        <small>
          Grid spacing {label(d.stepX!)} × {label(d.stepY!)}
        </small>
      )}
    </figure>
  );
}

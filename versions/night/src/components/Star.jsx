import { stars } from '../site.js';

// One four point star with softly curved sides, like the ones in the logo.
export function starPath(x, y, r, angle = 0, pinch = 0.2) {
  const at = (deg, len) => {
    const a = ((angle + deg) * Math.PI) / 180;
    return `${(x + Math.cos(a) * len).toFixed(1)} ${(y + Math.sin(a) * len).toFixed(1)}`;
  };
  let d = `M${at(0, r)}`;
  for (let k = 0; k < 4; k++) d += `Q${at(45 + k * 90, r * pinch)} ${at(90 + k * 90, r)}`;
  return `${d}Z`;
}

export const Star = ({ className = '' }) => (
  <svg className={`sky-star ${className}`} viewBox="-12 -12 24 24" aria-hidden="true"><path d={starPath(0, 0, 12, 0, 0.18)} /></svg>
);

export const ToothSymbol = () => (
  <svg className="sky-defs" aria-hidden="true" width="0" height="0">
    <symbol id="sky-tooth" viewBox="-222 -290 444 580">
      <path d={stars.map(([x, y, size, angle]) => starPath(x, y, size * 0.62, angle)).join('')} />
    </symbol>
    {/* The same tooth with fuller stars, so it stays clear at logo size */}
    <symbol id="sky-tooth-small" viewBox="-222 -290 444 580">
      <path d={stars.map(([x, y, size, angle]) => starPath(x, y, 9 + size * 0.86, angle, 0.34)).join('')} />
    </symbol>
  </svg>
);

export const Tooth = ({ className = '', small = false }) => (
  <svg className={`sky-tooth ${className}`} viewBox="0 0 444 580" aria-hidden="true"><use href={small ? '#sky-tooth-small' : '#sky-tooth'} /></svg>
);

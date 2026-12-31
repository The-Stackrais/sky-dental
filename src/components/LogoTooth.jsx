import { stars } from '../site.js';

// The tooth of the clinic's own logo. This is the only place where the logo stars are used.
function starPath(x, y, r, angle, pinch) {
  const at = (deg, len) => {
    const a = ((angle + deg) * Math.PI) / 180;
    return `${(x + Math.cos(a) * len).toFixed(1)} ${(y + Math.sin(a) * len).toFixed(1)}`;
  };
  let d = `M${at(0, r)}`;
  for (let k = 0; k < 4; k++) d += `Q${at(45 + k * 90, r * pinch)} ${at(90 + k * 90, r)}`;
  return `${d}Z`;
}

export const LogoSymbol = () => (
  <svg className="sky-defs" aria-hidden="true" width="0" height="0">
    <symbol id="sky-tooth" viewBox="-222 -290 444 580">
      <path d={stars.map(([x, y, size, angle]) => starPath(x, y, 9 + size * 0.86, angle, 0.34)).join('')} />
    </symbol>
  </svg>
);

export const LogoTooth = () => <svg className="sky-tooth" viewBox="0 0 444 580" aria-hidden="true"><use href="#sky-tooth" /></svg>;

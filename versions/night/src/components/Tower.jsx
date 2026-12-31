import { photo } from '../site.js';
import { starPath } from './Star.jsx';
import { seeded } from './Drawings.jsx';

const FLOOR_H = 46;
const BASE = 832;
const top = (floor) => BASE - floor * FLOOR_H;

// Noor Tower as a night drawing, until tower.webp arrives. Floors 6 to 10 light up while you scroll.
export function Tower({ alt }) {
  const src = photo('tower.webp');
  if (src) return <img className="sky-tower__photo" src={src} alt={alt} decoding="async" />;
  const r = seeded(4242);
  const sky = Array.from({ length: 90 }, () => starPath(r() * 1600, r() * 640, 1.2 + r() * 3.4, r() * 90)).join('');
  const city = [];
  for (let x = -10; x < 1610;) {
    const w = 46 + r() * 74;
    if (x + w < 610 || x > 1040) city.push([x, w, 30 + r() ** 1.6 * 190]);
    x += w + r() * 16;
  }
  const cityLights = city.flatMap(([x, w, h]) => Array.from({ length: Math.round(h / 26) }, () => [x + 8 + r() * (w - 20), BASE - 12 - r() * (h - 26)]));
  const windows = (floor) => Array.from({ length: 8 }, (_, k) => <rect key={k} x={654 + k * 37} y={top(floor) + 8} width="25" height="31" rx="8" />);
  return (
    <svg className="sky-tower" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" role="img" aria-label={alt}>
      <defs>
        <linearGradient id="tw-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#12132a" /><stop offset=".4" stopColor="#1A1B38" /><stop offset=".72" stopColor="#2C2D54" /><stop offset="1" stopColor="#50619B" /></linearGradient>
        <linearGradient id="tw-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#343a68" /><stop offset="1" stopColor="#15162f" /></linearGradient>
        <linearGradient id="tw-face" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#20213f" /><stop offset="1" stopColor="#292b50" /></linearGradient>
        <linearGradient id="tw-side" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#16172e" /><stop offset="1" stopColor="#1d1f3d" /></linearGradient>
        <radialGradient id="tw-glow"><stop offset="0" stopColor="#8FA0C5" stopOpacity=".5" /><stop offset="1" stopColor="#8FA0C5" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="1600" height="840" fill="url(#tw-sky)" />
      <path d={sky} fill="#fff" opacity=".75" />
      <g fill="#20223f">{city.map(([x, w, h], i) => <rect key={i} x={x} y={BASE - h} width={w} height={h} rx="5" />)}</g>
      <g fill="#8FA0C5" opacity=".5">{cityLights.map(([x, y], i) => <rect key={i} x={x} y={y} width="5" height="7" rx="2" />)}</g>
      <rect y={BASE} width="1600" height="170" fill="url(#tw-sea)" />
      <ellipse className="sky-tower__glow" cx="806" cy={top(8) + 23} rx="470" ry="270" fill="url(#tw-glow)" />
      <path d={`M954 ${top(15) - 14}L1024 ${top(15) + 22}V${BASE}H954Z`} fill="url(#tw-side)" />
      {Array.from({ length: 15 }, (_, i) => i + 1).map((floor) => {
        const tilt = floor / 15; // the side face leans towards the horizon
        return (
          <path key={floor} fill={floor > 5 && floor < 11 ? '#6E7FAE' : '#262848'}
            d={[0, 1, 2].map((k) => `M${962 + k * 20} ${top(floor) + 9 + tilt * (4 + k * 10)}l13 ${tilt * 6.6}v27l-13 ${-tilt * 6.6}z`).join('')} />
        );
      })}
      <rect x="640" y={top(15) - 14} width="314" height={BASE - top(15) + 14} rx="10" fill="url(#tw-face)" />
      <rect x="700" y={top(15) - 40} width="194" height="30" rx="8" fill="#20213f" />
      <path d={`M797 ${top(15) - 40}V${top(15) - 104}`} stroke="#8FA0C5" strokeWidth="2" />
      <path d={starPath(797, top(15) - 112, 13)} fill="#fff" />
      {Array.from({ length: 15 }, (_, i) => i + 1).map((floor) => (
        <g key={floor} fill="#363a63">{windows(floor)}</g>
      ))}
      {[6, 7, 8, 9, 10].map((floor) => (
        <g className="sky-tower__lit" data-floor={floor} key={floor}>
          <g fill="#E8EDF8">{windows(floor)}</g>
          <g fill="#50619B" opacity=".55">{[(floor * 3) % 8, (floor * 5 + 2) % 8].map((k) => <rect key={k} x={654 + k * 37} y={top(floor) + 8} width="25" height="14" rx="7" />)}</g>
          <path d={`M626 ${top(floor) + 23}H590`} stroke="#8FA0C5" strokeWidth="1.5" />
          <text x="578" y={top(floor) + 34} textAnchor="end" className="sky-tower__num">{floor}</text>
          <g fill="#DDE4F3" opacity=".5">{Array.from({ length: 5 }, (_, k) => <rect key={k} x={672 + k * 52 + (floor % 3) * 9} y={BASE + 14 + (floor - 6) * 24} width={34 - k * 2} height="3" rx="1.5" />)}</g>
        </g>
      ))}
    </svg>
  );
}

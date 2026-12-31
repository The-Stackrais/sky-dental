// One line drawing per machine. The films of the floors are in Treatment.jsx.
import { molar, path } from './Dental.jsx';

const ARCH = [[-128, 130], [-136, -50], [-80, -150], [0, -150], [80, -150], [136, -50], [128, 130]];
// solid: white shapes, deep: dark shapes, lines: drawn by hand when they come into view, faint: dotted help lines
const Drawing = ({ size: [w, h], solid = [], deep = [], lines = [], faint = [], className = '', children }) => (
  <svg className={`sky-drawing ${className}`} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {faint.map((d, i) => <path className="sky-drawing__faint" d={d} key={`f${i}`} />)}
    {solid.map((d, i) => <path className="sky-drawing__line sky-drawing__line--solid" d={d} pathLength="1" key={`s${i}`} />)}
    {deep.map((d, i) => <path className="sky-drawing__deep" d={d} key={`d${i}`} />)}
    {lines.map((d, i) => <path className="sky-drawing__line" d={d} pathLength="1" key={i} />)}
    {children}
  </svg>
);

// The scan: the jaw in thin slices, like a 3D X-ray shows it
const scan = () => ({ lines: Array.from({ length: 13 }, (_, k) => path(ARCH.map(([x, y]) => [240 + x * (1.36 - Math.abs(k - 5) * 0.035), 176 + k * 25 + y * 0.5]))) });
// The water laser: a handpiece, its light and a fine spray over a tooth
const laser = () => {
  const drops = Array.from({ length: 26 }, (_, i) => {
    const [a, d] = [-Math.PI * (0.1 + ((i * 0.618) % 1) * 0.8), 46 + ((i * 0.381) % 1) * 150];
    const [x, y, r] = [232 + Math.cos(a) * d, 418 + Math.sin(a) * d * 0.8, 1.6 + ((i * 0.27) % 1) * 3.6];
    return `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(r * 2).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-r * 2).toFixed(1)} 0Z`;
  });
  return { solid: [molar(232, 560, 1.1).tooth, 'M500 -30L322 236Q300 270 282 300L258 346L272 354L306 312Q330 284 356 258L560 40Z'], lines: ['M264 352L236 436', 'M330 226L364 252'], faint: [60, 110, 160].map((d) => `M${232 - d} 444A${d} ${d * 0.8} 0 0 1 ${232 + d} 444`), deep: [drops.join('')] };
};
const EQUIPMENT = { scan, laser };
export const EquipmentDrawing = ({ id }) => (EQUIPMENT[id] ? (
  <Drawing size={[480, 600]} className={`sky-drawing--${id}`} {...EQUIPMENT[id]()}>
    {id === 'scan' ? <rect className="sky-drawing__sweep" x="0" y="0" width="480" height="70" fill="url(#sky-sweep)" /> : null}
  </Drawing>
) : null);

export const DrawingDefs = () => (
  <svg className="sky-defs" width="0" height="0" aria-hidden="true">
    <defs>
      <linearGradient id="sky-sweep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C6D1EA" stopOpacity="0" /><stop offset=".94" stopColor="#C6D1EA" stopOpacity=".2" /><stop offset="1" stopColor="#fff" stopOpacity=".8" /></linearGradient>
    </defs>
  </svg>
);

// One line drawing per floor and one per machine. The shapes come from Dental.jsx.
import { at, FRONT, molar, path, place } from './Dental.jsx';

const CAP = [[-104, -8], [-114, -60], [-96, -96], [-70, -96], [-40, -96], [-25, -80], [0, -80], [25, -80], [40, -96], [70, -96], [96, -96], [114, -60], [104, -8], [90, 12], [60, -6], [0, 6], [-60, -6], [-90, 12], [-104, -8]];
const STUMP = [[-78, 74], [-76, 42], [-58, 26], [-38, 26], [-14, 26], [14, 26], [38, 26], [58, 26], [76, 42], [78, 74], [92, 84], [94, 104], [86, 126], [78, 164], [72, 236], [50, 236], [30, 236], [28, 172], [0, 172], [-28, 172], [-30, 236], [-50, 236], [-72, 236], [-78, 164], [-86, 126], [-94, 104], [-92, 84], [-78, 74]];
const ARCH = [[-128, 130], [-136, -50], [-80, -150], [0, -150], [80, -150], [136, -50], [128, 130]];
const ARCH_IN = [[-66, 130], [-70, -20], [-46, -88], [0, -88], [46, -88], [70, -20], [66, 130]];

// solid: white shapes, deep: dark shapes, lines: drawn by hand when they come into view, faint: dotted help lines
const crown = () => ({ solid: [path(place(CAP, 180, 235, 1.12), true), path(place(STUMP, 180, 290, 1.12), true)], faint: ['M96 262V350', 'M264 262V350'] });
const rootCanal = () => {
  const { tooth, pulp } = molar(180, 265, 1.36);
  return { solid: [tooth], deep: [pulp] };
};
const implant = () => ({
  solid: [path(place(CAP, 180, 205, 0.98), true)],
  deep: ['M156 224L154 296L164 482Q180 500 196 482L206 296L204 224Z'],
  lines: [path(place([[-180, 34], [-120, 60], [-70, 6], [-26, 26]], 180, 250)), path(place([[26, 26], [70, 6], [120, 60], [180, 34]], 180, 250)),
    ...Array.from({ length: 8 }, (_, k) => `M${146 + k * 2.2} ${312 + k * 21}L${214 - k * 2.2} ${321 + k * 21}`)],
});
const smile = () => ({
  solid: [[-140, -24, 44, 88], [-91, -7, 50, 102], [-33, 4, 62, 126], [33, 4, 62, 126], [91, -7, 50, 102], [140, -24, 44, 88]].map(([x, y, w, h]) => path(FRONT.map(([a, b]) => [180 + (x + a * w) * 0.9, 270 + (y + b * h) * 0.9]), true)),
  lines: [path(place([[-176, -70], [-110, -110], [-60, -118], [0, -96], [60, -118], [110, -110], [176, -70]], 180, 270, 0.9)), path(place([[-176, -70], [-130, 90], [-60, 132], [0, 132], [60, 132], [130, 90], [176, -70]], 180, 270, 0.9))],
});
const aligner = () => {
  const [out, inn] = [place(ARCH, 180, 310, 1.12), place(ARCH_IN, 180, 310, 1.12)];
  const cuts = Array.from({ length: 13 }, (_, k) => `M${at(out, (k + 0.5) / 13).map((n) => n.toFixed(1)).join(' ')}L${at(inn, (k + 0.5) / 13).map((n) => n.toFixed(1)).join(' ')}`);
  return { solid: [`${path(out)}L${inn.at(-1).join(' ')}${path([...inn].reverse()).replace(/^M[^C]*/, '')}Z`], lines: cuts, faint: [path(place(ARCH, 180, 268, 1.2))] };
};

const Drawing = ({ size: [w, h], solid = [], deep = [], lines = [], faint = [], className = '', children }) => (
  <svg className={`sky-drawing ${className}`} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {faint.map((d, i) => <path className="sky-drawing__faint" d={d} key={`f${i}`} />)}
    {solid.map((d, i) => <path className="sky-drawing__line sky-drawing__line--solid" d={d} pathLength="1" key={`s${i}`} />)}
    {deep.map((d, i) => <path className="sky-drawing__deep" d={d} key={`d${i}`} />)}
    {lines.map((d, i) => <path className="sky-drawing__line" d={d} pathLength="1" key={i} />)}
    {children}
  </svg>
);

const FLOORS = { 6: crown, 7: rootCanal, 8: implant, 9: smile, 10: aligner };
export const FloorDrawing = ({ floor }) => <Drawing size={[360, 600]} {...FLOORS[floor]()} />;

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

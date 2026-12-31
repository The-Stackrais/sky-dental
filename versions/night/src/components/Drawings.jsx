// Line drawings that stand in the windows until the clinic sends photos.
// A curve is a start point and a list of cubic segments, so stars can sit exactly on the line.
import { starPath } from './Star.jsx';

const move = ([x, y], cx, cy, s) => [cx + x * s, cy + y * s];
const place = (curve, cx = 0, cy = 0, s = 1) => curve.map((p) => move(p, cx, cy, s));
const path = (pts, closed) => {
  let d = `M${pts[0].map((n) => n.toFixed(1)).join(' ')}`;
  for (let i = 1; i < pts.length; i += 3) d += `C${pts.slice(i, i + 3).map((p) => p.map((n) => n.toFixed(1)).join(' ')).join(' ')}`;
  return closed ? `${d}Z` : d;
};
const at = (pts, t) => {
  const n = (pts.length - 1) / 3;
  const k = Math.min(n - 1, Math.floor(t * n));
  const u = t * n - k;
  const [a, b, c, e] = pts.slice(k * 3, k * 3 + 4);
  return [0, 1].map((j) => (1 - u) ** 3 * a[j] + 3 * (1 - u) ** 2 * u * b[j] + 3 * (1 - u) * u * u * c[j] + u ** 3 * e[j]);
};
const along = (pts, count, sizes = [9, 5, 7], from = 0, to = 1) =>
  Array.from({ length: count }, (_, i) => {
    const [x, y] = at(pts, Math.min(0.9999, from + ((to - from) * i) / count));
    return [x, y, sizes[i % sizes.length], (i * 37) % 90];
  });
export const seeded = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const dust = (seed, count, w, h) => {
  const r = seeded(seed);
  return Array.from({ length: count }, () => [r() * w, r() * h, 1 + r() * 2.4, r() * 90]);
};

const TOOTH = [[-70, -90], [-95, -90], [-112, -60], [-106, -20], [-100, 20], [-85, 40], [-80, 80], [-76, 120], [-72, 175], [-50, 175], [-28, 175], [-32, 95], [0, 95], [32, 95], [28, 175], [50, 175], [72, 175], [76, 120], [80, 80], [85, 40], [100, 20], [106, -20], [112, -60], [95, -90], [70, -90], [40, -90], [25, -74], [0, -74], [-25, -74], [-40, -90], [-70, -90]];
const CAP = [[-104, -8], [-114, -60], [-96, -96], [-70, -96], [-40, -96], [-25, -80], [0, -80], [25, -80], [40, -96], [70, -96], [96, -96], [114, -60], [104, -8], [90, 12], [60, -6], [0, 6], [-60, -6], [-90, 12], [-104, -8]];
const STUMP = [[-78, 74], [-76, 42], [-58, 26], [-38, 26], [-14, 26], [14, 26], [38, 26], [58, 26], [76, 42], [78, 74], [92, 84], [94, 104], [86, 126], [78, 164], [72, 236], [50, 236], [30, 236], [28, 172], [0, 172], [-28, 172], [-30, 236], [-50, 236], [-72, 236], [-78, 164], [-86, 126], [-94, 104], [-92, 84], [-78, 74]];
const FRONT = [[-0.38, -0.38], [-0.3, -0.54], [0.3, -0.54], [0.38, -0.38], [0.5, 0], [0.52, 0.2], [0.46, 0.42], [0.42, 0.52], [-0.42, 0.52], [-0.46, 0.42], [-0.52, 0.2], [-0.5, 0], [-0.38, -0.38]];
const ARCH = [[-128, 130], [-136, -50], [-80, -150], [0, -150], [80, -150], [136, -50], [128, 130]];
const ARCH_IN = [[-66, 130], [-70, -20], [-46, -88], [0, -88], [46, -88], [70, -20], [66, 130]];

function crown() {
  const cap = place(CAP, 180, 235, 1.12);
  const stump = place(STUMP, 180, 290, 1.12);
  return { lines: [path(cap, true), path(stump, true)], faint: ['M96 262V350', 'M264 262V350', 'M180 262V300'], stars: [...along(cap, 12), ...along(stump, 13)] };
}
function rootCanal() {
  const tooth = place(TOOTH, 180, 265, 1.36);
  const left = place([[-20, -18], [-46, 36], [-56, 96], [-51, 150]], 180, 265, 1.36);
  const right = place([[20, -18], [46, 36], [56, 96], [51, 150]], 180, 265, 1.36);
  const pulp = place([[-20, -18], [-14, -46], [14, -46], [20, -18], [12, 4], [-12, 4], [-20, -18]], 180, 265, 1.36);
  return { lines: [path(tooth, true), path(left), path(right)], faint: [path(pulp, true)], stars: [...along(tooth, 19), ...along(left, 5, [6, 4]), ...along(right, 5, [6, 4])] };
}
function implant() {
  const cap = place(CAP, 180, 205, 0.98);
  const gum = place([[-180, 34], [-120, 60], [-70, 6], [-26, 26]], 180, 250, 1);
  const gum2 = place([[26, 26], [70, 6], [120, 60], [180, 34]], 180, 250, 1);
  const threads = Array.from({ length: 8 }, (_, k) => {
    const w = 34 - k * 2.2;
    const y = 312 + k * 21;
    return `M${180 - w} ${y}L${180 + w} ${y + 9}`;
  });
  return {
    lines: [path(cap, true), path(gum), path(gum2), 'M156 224L154 296L164 482Q180 500 196 482L206 296L204 224', ...threads],
    faint: [],
    stars: [...along(cap, 12), ...along(gum, 4, [6, 4]), ...along(gum2, 4, [4, 6]), ...threads.flatMap((_, k) => [[180 + (34 - k * 2.2) * (k % 2 ? -1 : 1), 312 + k * 21 + (k % 2 ? 0 : 9), 5, k * 20]]), [180, 494, 9, 0]],
  };
}
function smile() {
  const teeth = [[-140, -24, 44, 88], [-91, -7, 50, 102], [-33, 4, 62, 126], [33, 4, 62, 126], [91, -7, 50, 102], [140, -24, 44, 88]]
    .map(([x, y, w, h]) => FRONT.map(([a, b]) => [180 + (x + a * w) * 0.9, 270 + (y + b * h) * 0.9]));
  const lipTop = place([[-176, -70], [-110, -110], [-60, -118], [0, -96], [60, -118], [110, -110], [176, -70]], 180, 270, 0.9);
  const lipLow = place([[-176, -70], [-130, 90], [-60, 132], [0, 132], [60, 132], [130, 90], [176, -70]], 180, 270, 0.9);
  return { lines: teeth.map((t) => path(t, true)), faint: [path(lipTop), path(lipLow)], stars: [...teeth.flatMap((t, i) => along(t, 5, [i === 3 ? 10 : 6, 4, 5])), ...along(lipLow, 9, [4, 3])] };
}
function aligner() {
  const out = place(ARCH, 180, 310, 1.12);
  const inn = place(ARCH_IN, 180, 310, 1.12);
  const shell = place(ARCH, 180, 268, 1.2);
  const cuts = Array.from({ length: 13 }, (_, k) => {
    const [a, b] = [at(out, (k + 0.5) / 13), at(inn, (k + 0.5) / 13)];
    return `M${a.map((n) => n.toFixed(1)).join(' ')}L${b.map((n) => n.toFixed(1)).join(' ')}`;
  });
  return { lines: [path(out), path(inn), ...cuts], faint: [path(shell)], stars: [...along(out, 14, [9, 6]), ...along(inn, 9, [4, 3]), ...along(shell, 10, [3, 4])] };
}

const Drawing = ({ size: [w, h], seed, lines, faint = [], stars, className = '', children, ...rest }) => (
  <svg className={`sky-drawing ${className}`} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" {...rest}>
    <path className="sky-drawing__dust" d={dust(seed, 46, w, h).map((s) => starPath(...s)).join('')} />
    {faint.map((d, i) => <path className="sky-drawing__faint" d={d} key={`f${i}`} />)}
    {lines.map((d, i) => <path className="sky-drawing__line" d={d} pathLength="1" key={i} />)}
    {children}
    <g className="sky-drawing__stars">{stars.map((s, i) => <path d={starPath(...s)} key={i} />)}</g>
  </svg>
);

const FLOORS = { 6: crown, 7: rootCanal, 8: implant, 9: smile, 10: aligner };
export const FloorDrawing = ({ floor }) => <Drawing size={[360, 600]} seed={floor * 91} {...FLOORS[floor]()} />;

function scan() {
  const slices = Array.from({ length: 11 }, (_, k) => ARCH.map(([x, y]) => [240 + x * (1.36 - Math.abs(k - 4) * 0.035), 196 + k * 25 + y * 0.5]));
  return { lines: slices.map((s) => path(s)), faint: [], stars: [...along(slices[0], 16, [9, 6, 7]), ...along(slices[5], 11, [4, 3]), ...along(slices[10], 12, [6, 4])] };
}
function microscope() {
  const ring = (r) => `M${240 - r} 300A${r} ${r} 0 1 1 ${240 + r} 300A${r} ${r} 0 1 1 ${240 - r} 300Z`;
  const ticks = Array.from({ length: 48 }, (_, k) => {
    const a = (k / 48) * Math.PI * 2;
    const [r1, r2] = [k % 4 ? 186 : 180, 194];
    return `M${(240 + Math.cos(a) * r1).toFixed(1)} ${(300 + Math.sin(a) * r1).toFixed(1)}L${(240 + Math.cos(a) * r2).toFixed(1)} ${(300 + Math.sin(a) * r2).toFixed(1)}`;
  }).join('');
  const main = place([[-10, -160], [-40, -80], [30, -20], [0, 40], [-20, 90], [10, 130], [4, 164]], 240, 300, 1);
  const b1 = place([[2, 34], [40, 60], [60, 90], [66, 140]], 240, 300, 1);
  const b2 = place([[-6, -36], [-50, -10], [-80, 40], [-84, 104]], 240, 300, 1);
  const b3 = place([[-60, 14], [-96, 20], [-120, 36], [-136, 66]], 240, 300, 1);
  const b4 = place([[48, 72], [84, 76], [110, 66], [138, 40]], 240, 300, 1);
  return { lines: [ring(172), path(main), path(b1), path(b2), path(b3), path(b4)], faint: [ticks, ring(108), 'M240 92V508', 'M32 300H448'], stars: [...along(main, 9, [11, 6, 8]), ...along(b1, 5, [6, 4]), ...along(b2, 6, [7, 4]), ...along(b3, 4, [5, 3]), ...along(b4, 4, [5, 3])] };
}
function laser() {
  const r = seeded(77);
  const drops = Array.from({ length: 46 }, () => {
    const a = -Math.PI * (0.08 + r() * 0.84);
    const d = 40 + r() ** 0.7 * 210;
    return [240 + Math.cos(a) * d, 430 + Math.sin(a) * d * 0.9, 2.5 + r() * 8 * (1 - d / 300), r() * 90];
  });
  const gum = [[0, 470], [90, 430], [160, 450], [240, 436], [320, 450], [390, 430], [480, 470]];
  return { lines: ['M392 40L246 424', 'M420 52L250 428', path(gum)], faint: ['M364 30L240 426', ...[70, 120, 175].map((d) => `M${240 - d} 430A${d} ${d * 0.9} 0 0 1 ${240 + d} 430`)], stars: [[240, 430, 30, 0], ...drops, ...along(gum, 9, [5, 4])] };
}
const EQUIPMENT = { scan, microscope, laser };
export const EquipmentDrawing = ({ id }) => (
  <Drawing size={[480, 600]} seed={id.length * 313} className={`sky-drawing--${id}`} {...EQUIPMENT[id]()}>
    {id === 'scan' ? <rect className="sky-drawing__sweep" x="0" y="0" width="480" height="70" fill="url(#sky-sweep)" /> : null}
  </Drawing>
);

export function CoffeeDrawing() {
  const cup = [[132, 372], [134, 440], [160, 486], [200, 486], [212, 486], [220, 486], [232, 486], [272, 486], [298, 440], [300, 372]];
  const steam = [170, 216, 262].map((x, k) => [[x, 340], [x - 40, 290 - k * 6], [x + 44, 236], [x + 4, 176 - (k % 2) * 34], [x - 26, 130], [x + 20, 96], [x + 8, 60 - (k % 2) * 20]]);
  return (
    <Drawing size={[432, 620]} seed={1234} faint={steam.map((s) => path(s))}
      lines={[path(cup), 'M132 372A84 16 0 1 1 300 372A84 16 0 1 1 132 372Z', 'M298 392C346 384 350 446 284 450', 'M96 500A120 18 0 1 0 336 500', 'M0 540H432']}
      stars={steam.flatMap((s, k) => along(s, 8, k === 1 ? [10, 6, 8] : [6, 4, 7]))} />
  );
}

export function DoctorDrawing({ index, letter }) {
  const r = seeded(index * 577 + 13);
  const pts = Array.from({ length: 6 }, (_, k) => [40 + r() * 260, 44 + k * 27 + r() * 34, 4 + r() * 8, r() * 90]);
  return (
    <svg className="sky-drawing" viewBox="0 0 340 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path className="sky-drawing__dust" d={dust(index * 71 + 5, 34, 340, 460).map((s) => starPath(...s)).join('')} />
      <path className="sky-drawing__line" d={`M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`} pathLength="1" />
      <g className="sky-drawing__stars">{pts.map((s, i) => <path d={starPath(...s)} key={i} />)}</g>
      <text className="sky-drawing__letter" x="170" y="340" textAnchor="middle">{letter}</text>
    </svg>
  );
}

export const DrawingDefs = () => (
  <svg className="sky-defs" width="0" height="0" aria-hidden="true">
    <defs>
      <linearGradient id="sky-sweep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#DDE4F3" stopOpacity="0" /><stop offset=".94" stopColor="#DDE4F3" stopOpacity=".34" /><stop offset="1" stopColor="#fff" stopOpacity=".9" /></linearGradient>
    </defs>
  </svg>
);

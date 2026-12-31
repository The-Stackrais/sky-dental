// The dental drawings behind the sections: the inside of a tooth, the chart of 32 teeth, a panoramic X-ray and a smile.
// A curve is a start point and a list of cubic segments.

const n1 = (n) => +n.toFixed(1);
export const at = (pts, t) => {
  const n = (pts.length - 1) / 3;
  const k = Math.min(n - 1, Math.floor(t * n));
  const u = t * n - k;
  const [a, b, c, e] = pts.slice(k * 3, k * 3 + 4);
  return [0, 1].map((j) => (1 - u) ** 3 * a[j] + 3 * (1 - u) ** 2 * u * b[j] + 3 * (1 - u) * u * u * c[j] + u ** 3 * e[j]);
};
export const place = (curve, cx = 0, cy = 0, sx = 1, sy = sx) => curve.map(([x, y]) => [cx + x * sx, cy + y * sy]);
export const path = (pts, closed) => {
  let d = `M${pts[0].map(n1).join(' ')}`;
  for (let i = 1; i < pts.length; i += 3) d += `C${pts.slice(i, i + 3).map((p) => p.map(n1).join(' ')).join(' ')}`;
  return closed ? `${d}Z` : d;
};
// One segment cut in two at t
const cut = ([a, b, c, d], t) => {
  const m = (p, q) => [0, 1].map((j) => p[j] + (q[j] - p[j]) * t);
  const [ab, bc, cd] = [m(a, b), m(b, c), m(c, d)];
  const [x, y] = [m(ab, bc), m(bc, cd)];
  const mid = m(x, y);
  return [[a, ab, x, mid], [mid, y, cd, d]];
};

// A molar from the side, crown on top
export const TOOTH = [[-70, -90], [-95, -90], [-112, -60], [-106, -20], [-100, 20], [-85, 40], [-80, 80], [-76, 120], [-72, 175], [-50, 175], [-28, 175], [-32, 95], [0, 95], [32, 95], [28, 175], [50, 175], [72, 175], [76, 120], [80, 80], [85, 40], [100, 20], [106, -20], [112, -60], [95, -90], [70, -90], [40, -90], [25, -74], [0, -74], [-25, -74], [-40, -90], [-70, -90]];
const PULP = [[0, -14], [10, -14], [14, -24], [22, -30], [32, -36], [37, -16], [35, 4], [36, 44], [56, 90], [53, 158], [44, 110], [30, 66], [18, 38], [10, 26], [-10, 26], [-18, 38], [-30, 66], [-44, 110], [-53, 158], [-56, 90], [-36, 44], [-35, 4], [-37, -16], [-32, -36], [-22, -30], [-14, -24], [-10, -14], [0, -14]];
const INNER = [[88, -20], [92, -44], [84, -62], [68, -64], [44, -66], [28, -46], [0, -46], [-28, -46], [-44, -66], [-68, -64], [-84, -62], [-92, -44], [-88, -20]];
// A tooth with one root, and an eye tooth
const SINGLE = [[0, -90], [24, -90], [50, -86], [52, -50], [54, -10], [40, 20], [34, 60], [28, 110], [14, 170], [0, 172], [-14, 170], [-28, 110], [-34, 60], [-40, 20], [-54, -10], [-52, -50], [-50, -86], [-24, -90], [0, -90]];
const CANINE = [[0, -102], [14, -100], [50, -74], [52, -46], [54, -10], [40, 20], [34, 60], [28, 120], [14, 196], [0, 198], [-14, 196], [-28, 120], [-34, 60], [-40, 20], [-54, -10], [-52, -46], [-50, -74], [-14, -100], [0, -102]];
export const FRONT = [[-0.38, -0.38], [-0.3, -0.54], [0.3, -0.54], [0.38, -0.38], [0.5, 0], [0.52, 0.2], [0.46, 0.42], [0.42, 0.52], [-0.42, 0.52], [-0.46, 0.42], [-0.52, 0.2], [-0.5, 0], [-0.38, -0.38]];

// Outline, dentine and pulp of a molar
export function molar(cx, cy, s) {
  const seg = (k) => TOOTH.slice(k * 3, k * 3 + 4);
  const left = cut(seg(1), 0.42)[1];
  const right = cut(seg(6), 0.58)[0];
  const [r, l] = [right[3], left[0]];
  const dentine = [...left, ...TOOTH.slice(7, 19), ...right.slice(1), [r[0] - 4, r[1] - 14], [90, 0], ...INNER, [-90, 0], [l[0] + 4, l[1] - 14], l];
  return { tooth: path(place(TOOTH, cx, cy, s), true), dentine: path(place(dentine, cx, cy, s), true), pulp: path(place(PULP, cx, cy, s), true) };
}

// The inside of a tooth. Its four names stand in their own layer, on the side that the doctor leaves free.
const NAMES = [['enamel', -70, -76], ['dentine', -62, 4], ['nerve', -15, 10], ['root', -64, 98]];
export function Anatomy({ names, rtl }) {
  const hand = rtl ? -1 : 1; // the names stand on the side of the text
  const [cx, cy, s] = [222, 206, 1.92];
  const { tooth, dentine, pulp } = molar(cx, cy, s);
  return (
    <svg className="sky-anatomy" viewBox="0 0 444 580" aria-hidden="true">
      <defs>
        <linearGradient id="sky-enamel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#DCE6F7" /></linearGradient>
        <linearGradient id="sky-dentine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D3DFF4" /><stop offset="1" stopColor="#B4C6EA" /></linearGradient>
        <linearGradient id="sky-pulp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1C8E9D" /><stop offset="1" stopColor="#2F5C95" /></linearGradient>
      </defs>
      <path className="sky-anatomy__enamel" d={tooth} pathLength="1" />
      <path className="sky-anatomy__dentine" d={dentine} />
      <path className="sky-anatomy__pulp" d={pulp} />
      {names ? NAMES.map(([key, x, y]) => <text className={`sky-anatomy__name sky-anatomy__name--${key}`} x={n1(cx + hand * x * s)} y={n1(cy + y * s + 5)} key={key}>{names[key]}</text>) : null}
    </svg>
  );
}

// ---- The chart of 32 teeth, seen from above, with the numbers dentists use
const WIDTHS = { up: [8.5, 6.6, 7.6, 7, 6.8, 10.2, 9.8, 8.8], low: [5.6, 6, 6.9, 7, 7.1, 11, 10.5, 9.8] };
const DEPTHS = { up: [6.6, 6, 8, 9, 9, 11, 11, 10], low: [5.6, 6, 7.6, 7.8, 8, 10.4, 10, 9.4] };
const ROUND = [0.72, 0.72, 0.56, 0.62, 0.62, 0.8, 0.8, 0.74];

function arch(jaw, a, b, cy) {
  const sign = jaw === 'up' ? -1 : 1;
  const spot = (th) => [a * Math.sin(th), cy + sign * b * Math.cos(th)];
  // Length along the curve, so the teeth stand side by side
  const steps = 400;
  const len = [0];
  for (let i = 1; i <= steps; i++) {
    const [p, q] = [spot(((i - 1) / steps) * (Math.PI / 2)), spot((i / steps) * (Math.PI / 2))];
    len.push(len[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1]));
  }
  const scale = len[steps] / WIDTHS[jaw].reduce((x, y) => x + y);
  return [-1, 1].flatMap((hand) => {
    let run = 0;
    return WIDTHS[jaw].map((w, i) => {
      const mid = (run + w / 2) * scale;
      run += w;
      const th = hand * (len.findIndex((l) => l >= mid) / steps) * (Math.PI / 2);
      const [x, y] = spot(th);
      // Direction of the arch at this tooth
      const [tx, ty] = [a * Math.cos(th), -sign * b * Math.sin(th)];
      const l = Math.hypot(tx, ty);
      const [ux, uy] = [tx / l, ty / l];
      const [vx, vy] = jaw === 'up' ? [uy, -ux] : [-uy, ux]; // away from the tongue
      const put = (p, q) => `${n1(x + ux * p + vx * q)} ${n1(y + uy * p + vy * q)}`;
      const [hw, hd, k] = [(w * scale) / 2 - 1.6, (DEPTHS[jaw][i] * scale) / 2, ROUND[i]];
      const outline = `M${put(-hw, 0)}C${put(-hw, hd * k)} ${put(-hw * k, hd)} ${put(0, hd)}C${put(hw * k, hd)} ${put(hw, hd * k)} ${put(hw, 0)}C${put(hw, -hd * k)} ${put(hw * k, -hd)} ${put(0, -hd)}C${put(-hw * k, -hd)} ${put(-hw, -hd * k)} ${put(-hw, 0)}Z`;
      const groove = i < 3 ? `M${put(-hw * 0.6, hd * 0.1)}Q${put(0, hd * 0.36)} ${put(hw * 0.6, hd * 0.1)}`
        : i < 5 ? `M${put(-hw * 0.5, 0)}Q${put(0, -hd * 0.2)} ${put(hw * 0.5, 0)}`
          : `M${put(-hw * 0.62, hd * 0.05)}Q${put(0, -hd * 0.12)} ${put(hw * 0.62, hd * 0.05)}M${put(-hw * 0.16, hd * 0.6)}Q${put(-hw * 0.02, 0)} ${put(-hw * 0.2, -hd * 0.58)}`;
      const quadrant = jaw === 'up' ? (hand < 0 ? 1 : 2) : hand < 0 ? 4 : 3;
      const inside = hd + 15;
      return { outline, groove, no: `${quadrant}${i + 1}`, x: n1(x - vx * inside), y: n1(y - vy * inside), order: i };
    });
  });
}
const TEETH = [...arch('up', 176, 214, -26), ...arch('low', 168, 200, 26)];

export const Chart = ({ className = '', children }) => (
  <svg className={`sky-chart ${className}`} viewBox="-222 -274 444 536" aria-hidden="true" data-draw="">
    {TEETH.map((t) => (
      <g key={t.no} data-no={t.no} style={{ '--k': t.order }}>
        <path className="sky-chart__tooth" d={t.outline} pathLength="1" />
        <path className="sky-chart__groove" d={t.groove} />
        <text x={t.x} y={t.y + 4}>{t.no}</text>
      </g>
    ))}
    {children}
  </svg>
);

// ---- A panoramic X-ray: both jaws from one side to the other
function panorama() {
  const sizes = [[58, 0.98], [48, 0.9], [54, 1.02], [50, 0.9], [50, 0.88], [86, 0.86], [84, 0.82], [76, 0.76]];
  const teeth = [];
  for (const jaw of [-1, 1]) {
    for (const hand of [-1, 1]) {
      let run = 0;
      sizes.forEach(([w0, h], i) => {
        const w = jaw > 0 && i < 2 ? w0 * 0.82 : w0;
        const x = 800 + hand * (run + w / 2);
        run += w + 5;
        const u = (x - 800) / 560;
        const y = 262 - u * u * 46 + jaw * 5;
        const curve = i > 4 ? TOOTH : i === 2 ? CANINE : SINGLE;
        const sx = w / (i > 4 ? 216 : 106);
        teeth.push(path(place(curve, x, y + jaw * 90 * h * 0.8, sx, jaw * h * 0.8), true));
        if (i > 4) teeth.push(path(place(PULP, x, y + jaw * 90 * h * 0.8, sx, jaw * h * 0.8), true));
        else teeth.push(`M${n1(x)} ${n1(y + jaw * h * 62)}V${n1(y + jaw * h * 186)}`);
      });
    }
  }
  return teeth;
}
const PANORAMA = panorama();
const JAW = ['M120 -40C140 130 170 420 330 500C520 590 1080 590 1270 500C1430 420 1460 130 1480 -40', 'M210 20C420 -30 640 40 800 40C960 40 1180 -30 1390 20', 'M236 330C330 470 560 500 800 500C1040 500 1270 470 1364 330'];
export const Panorama = () => (
  <svg className="sky-panorama" viewBox="100 -40 1400 620" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {JAW.map((d) => <path className="sky-panorama__jaw" d={d} key={d} />)}
    <path className="sky-panorama__teeth" d={PANORAMA.join('')} />
  </svg>
);

// ---- The smile at the end of the page: ten upper teeth between two lips
function smileTeeth() {
  const sizes = [[92, 122], [74, 104], [80, 112], [70, 94], [60, 78], [48, 60]];
  return [-1, 1].flatMap((hand) => {
    let run = 1.5;
    return sizes.map(([w, h], i) => {
      const x = run + w / 2;
      run += w + 3;
      const edge = 206 - (x / 430) ** 2 * 104 - (i === 1 ? 7 : 0);
      const lean = (hand * -x * 0.028 * Math.PI) / 180;
      const pts = FRONT.map(([a, b]) => {
        const [p, q] = [a * hand * w, b * h];
        return [490 + hand * x + p * Math.cos(lean) - q * Math.sin(lean), edge - h / 2 + p * Math.sin(lean) + q * Math.cos(lean)];
      });
      return { d: path(pts, true), k: i };
    });
  });
}
const SMILE = smileTeeth();
export const Smile = () => (
  <svg className="sky-smile" viewBox="0 0 980 300" aria-hidden="true" data-draw="">
    <path className="sky-smile__lip" d="M22 64C150 92 250 74 360 62C420 56 456 70 490 70C524 70 560 56 620 62C730 74 830 92 958 64" pathLength="1" />
    <path className="sky-smile__lip" d="M22 64C130 208 290 284 490 284C690 284 850 208 958 64" pathLength="1" />
    {SMILE.map(({ d, k }, i) => <path className="sky-smile__tooth" d={d} style={{ '--k': k }} key={i} />)}
  </svg>
);

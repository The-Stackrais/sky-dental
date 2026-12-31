// The small film on the photo of each floor: one treatment in three steps, again and again.
// The markup is the last picture, so without motion it is a finished drawing with its three lines.
// motion.js moves every group by its data-part name. Aqua is always the work of the doctor.
import { pick } from '../site.js';
import { FRONT, molar, path, place, TOOTH } from './Dental.jsx';

const CAP = [[-104, -8], [-114, -60], [-96, -96], [-70, -96], [-40, -96], [-25, -80], [0, -80], [25, -80], [40, -96], [70, -96], [96, -96], [114, -60], [104, -8], [90, 12], [60, -6], [0, 6], [-60, -6], [-90, 12], [-104, -8]];
const STUMP = [[-78, 74], [-76, 42], [-58, 26], [-38, 26], [-14, 26], [14, 26], [38, 26], [58, 26], [76, 42], [78, 74], [92, 84], [94, 104], [86, 126], [78, 164], [72, 236], [50, 236], [30, 236], [28, 172], [0, 172], [-28, 172], [-30, 236], [-50, 236], [-72, 236], [-78, 164], [-86, 126], [-94, 104], [-92, 84], [-78, 74]];
const shape = (curve, ...spot) => path(place(curve, ...spot), true);
const row = (n, fn) => Array.from({ length: n }, (_, k) => fn(k));

const Tooth = (props) => <path className="sky-film__tooth" {...props} />;
const Work = (props) => <path className="sky-film__work" {...props} />;
const Ring = ({ x, y, r }) => <circle data-part="ring" className="sky-film__ring" cx={x} cy={y} r={r} opacity="0" />;

// Bone and gum with the two teeth next to the gap. The place in the middle stays free.
const Jaw = () => (
  <>
    <path className="sky-film__bone" d="M-60 190Q24 218 102 188Q180 218 258 188Q336 218 420 190V320H-60Z" />
    {[24, 336].map((x) => <Tooth d={shape(TOOTH, x, 138, 0.66)} key={x} />)}
  </>
);
const Gum = () => <path className="sky-film__gum" d="M-60 158Q24 196 102 156Q180 196 258 156Q336 196 420 158V192Q336 220 258 190Q180 220 102 190Q24 220 -60 192Z" />;
const cap = shape(CAP, 180, 158, 0.66, 0.8);

const crown = () => (
  <>
    <Jaw />
    <g data-part="stump"><Tooth d={shape(STUMP, 180, 104.6, 0.66)} /></g>
    <g data-part="tooth" opacity="0"><Tooth d={shape(TOOTH, 180, 138, 0.66)} /><path data-part="decay" className="sky-film__nerve" d="M196 88Q214 74 234 88Q250 108 238 126Q222 134 212 116Q194 108 196 88Z" /></g>
    <Gum />
    <path data-part="faint" className="sky-film__faint" d={shape(TOOTH, 180, 138, 0.66)} opacity="0" />
    <Ring x={180} y={122} r={62} />
    <g data-part="cap"><Work d={cap} /></g>
  </>
);

const rootCanal = () => {
  const { tooth, dentine, pulp } = molar(180, 136, 0.94);
  const file = (x, hand) => `M${180 + hand * 46} 268L${180 + hand * x} 48`;
  return (
    <>
      <defs>
        <clipPath id="sky-film-nerve"><rect data-part="nerve-clip" x="100" y="100" width="160" height="190" /></clipPath>
        <clipPath id="sky-film-fill"><rect data-part="fill-clip" x="100" y="100" width="160" height="190" /></clipPath>
      </defs>
      <path className="sky-film__bone" d="M-60 196Q180 236 420 196V320H-60Z" />
      <path className="sky-film__gum" d="M-60 160Q180 206 420 160V198Q180 238 -60 198Z" />
      <Tooth d={tooth} />
      <path className="sky-film__dentine" d={dentine} />
      <path className="sky-film__empty" d={pulp} />
      <g clipPath="url(#sky-film-nerve)"><path data-part="nerve" className="sky-film__nerve" d={pulp} opacity="0" /></g>
      <g clipPath="url(#sky-film-fill)"><path className="sky-film__deep" d={pulp} /></g>
      <path data-part="door" className="sky-film__empty" d="M156 62Q180 72 204 62L199 128H161Z" opacity="0" />
      <path data-part="lid" className="sky-film__deep" d="M156 62Q180 72 204 62L199 128H161Z" />
      {[-1, 1].map((hand) => (
        <g data-part="file" opacity="0" key={hand}>
          <path className="sky-film__file" d={file(13, hand)} />
          <path className="sky-film__handle" d={`M${180 + hand * 13} 48L${180 + hand * 8.500} 18`} />
        </g>
      ))}
      <Ring x={180} y={122} r={46} /><Ring x={180} y={122} r={46} />
    </>
  );
};

const BODY = 'M164 162L167 240Q168 262 180 262Q192 262 193 240L196 162Z';
const implant = () => (
  <>
    <defs><clipPath id="sky-film-body"><path d={BODY} /></clipPath></defs>
    <Jaw />
    <Gum />
    <path data-part="faint" className="sky-film__faint" d={BODY} opacity="0" />
    <g data-part="dots">{row(8, (k) => <circle className="sky-film__deep" cx={k % 2 ? 210 - Math.floor(k / 2) * 2 : 150 + Math.floor(k / 2) * 2} cy={204 + Math.floor(k / 2) * 17} r="3.6" key={k} />)}</g>
    <g data-part="implant">
      <path className="sky-film__deep" d="M171 166L174 130Q180 126 186 130L189 166Z" />
      <path className="sky-film__deep" d={BODY} />
      <g clipPath="url(#sky-film-body)"><path data-part="threads" className="sky-film__thread" d={row(10, (k) => `M156 ${178 + k * 12}L204 ${171 + k * 12}`).join('')} /></g>
    </g>
    <Ring x={180} y={122} r={62} />
    <g data-part="cap"><Work d={cap} /></g>
  </>
);

// Six upper front teeth. low: how much each one lacks at the edge before the veneers.
const FRONTS = [[-140, -24, 44, 88, 0.9], [-91, -7, 50, 102, 0.96], [-33, 4, 62, 126, 0.92], [33, 4, 62, 126, 0.98], [91, -7, 50, 102, 0.9], [140, -24, 44, 88, 0.95]];
const front = ([x, y, w, h], grow = 1, low = 1) => path(FRONT.map(([a, b]) => [180 + (x + a * w * grow) * 0.96, 128 + (y - (h * (1 - low)) / 2 + b * h * grow * low) * 0.96]), true);
const UpperGum = () => <path className="sky-film__gum" d="M-10 44Q180 8 370 44V96Q180 132 -10 96Z" />;

const SHADES = ['#CBD6EA', '#DDE5F3', '#EDF2FA', '#fff'];
const veneers = () => (
  <>
    <defs><clipPath id="sky-film-teeth"><path d={FRONTS.map((t) => front(t)).join('')} /></clipPath></defs>
    <UpperGum />
    {FRONTS.map((t) => <path className="sky-film__old" d={front(t, 1, t[4])} key={t[0]} />)}
    {FRONTS.map((t) => <path data-part="shell" className="sky-film__tooth" d={front(t)} key={t[0]} />)}
    <g clipPath="url(#sky-film-teeth)"><path data-part="shine" className="sky-film__shine" d="M-60 0h34l-40 260h-34Z" /></g>
    <g data-part="shades">
      {SHADES.map((fill, k) => <rect className="sky-film__tooth" x={102 + k * 42} y="238" width="30" height="38" rx="9" style={{ fill }} key={fill} />)}
      <rect data-part="pick" className="sky-film__ring" x="181" y="233" width="40" height="48" rx="13" />
    </g>
  </>
);

// How each tooth stands before the aligners: turned and pushed
const CROOKED = [[-7, 5], [9, -7], [-8, 8], [6, -4], [-10, 9], [7, -5]];
const aligner = () => (
  <>
    <UpperGum />
    {FRONTS.map((t, k) => <path data-part="crooked" data-turn={CROOKED[k][0]} data-push={CROOKED[k][1]} className="sky-film__tooth" d={front(t)} key={t[0]} />)}
    <g data-part="tray" className="sky-film__tray">{FRONTS.map((t) => <path d={front(t, 1.17)} key={t[0]} />)}</g>
    <g data-part="scan" opacity="0"><rect className="sky-film__beam" x="-46" y="20" width="46" height="222" /><path className="sky-film__ray" d="M0 14V248" /></g>
  </>
);

const FILMS = { 6: crown, 7: rootCanal, 8: implant, 9: veneers, 10: aligner };

export const Treatment = ({ floor, lang }) => (
  <div className="sky-film" data-film={floor.floor}>
    <p className="sky-film__bars" aria-hidden="true"><i /><i /><i /></p>
    <svg className="sky-film__stage" viewBox="0 0 360 288" aria-hidden="true">{FILMS[floor.floor]()}</svg>
    <ol className="sky-film__steps">{pick(floor, 'steps', lang).map((step) => <li key={step}>{step}</li>)}</ol>
  </div>
);

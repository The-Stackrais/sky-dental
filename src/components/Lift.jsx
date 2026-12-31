import { content, doctors, fill, floors, photo, pick, whatsapp } from '../site.js';
import { Chart } from './Dental.jsx';
import { Icon } from './Icon.jsx';
import { Button, Lines, Pause, Window } from './Parts.jsx';
import { Tower } from './Tower.jsx';
import { Treatment } from './Treatment.jsx';

// The teeth that light up in the chart for each need, by its icon
const FRONT_TEETH = [13, 12, 11, 21, 22, 23];
const TEETH = {
  pain: [26],
  mirror: [1, 2, 3, 4].flatMap((q) => [1, 2, 3, 4, 5, 6, 7, 8].map((n) => q * 10 + n)),
  gums: [43, 42, 41, 31, 32, 33],
  implant: [46],
  crown: [16],
  smile: FRONT_TEETH,
  aligner: [15, 14, ...FRONT_TEETH, 24, 25, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35],
};

export function Finder({ lang }) {
  const t = content[lang].finder;
  return (
    <section className="sky-finder" id="finder">
      <Chart className="sky-finder__chart" />
      <div className="sky-finder__text">
        <Lines lines={t.lines} className="sky-h2" />
        <p className="sky-finder__lead">{t.text}</p>
        <ul className="sky-finder__needs">
          {t.needs.map(({ floor, label, icon }) => (
            <li key={label}><a className="sky-need" href={`#floor-${floor}`} data-floor={floor} data-need={label} data-teeth={TEETH[icon].join(' ')}><Icon name={icon} />{label}</a></li>
          ))}
        </ul>
      </div>
      <div className="sky-finder__display">
        <Pause lang={lang} />
        <div className="sky-finder__photos" aria-hidden="true">{floors.map((f) => <img key={f.floor} src={photo(f.photo)} alt="" loading="lazy" decoding="async" data-photo={f.floor} />)}</div>
        <p className="sky-finder__floor" aria-hidden="true">{t.floor}</p>
        <div className="sky-finder__reel" aria-hidden="true"><div className="sky-finder__strip"><i><Icon name="tooth" /></i>{[6, 7, 8, 9, 10].map((n) => <i key={n}>{n}</i>)}</div></div>
        <p className="sky-finder__caption" aria-hidden="true" data-idle={t.idle}>{t.idle}</p>
        <div hidden>{floors.map((f) => <span key={f.floor} data-floor={f.floor}>{f[lang]}</span>)}</div>
      </div>
    </section>
  );
}

// Almost white, a little lighter with every floor. The glow behind it is .sky-bg in the styles.
const TONES = { 6: '#EEF4FB', 7: '#F1F7FB', 8: '#F4F9FC', 9: '#F8FAFD', 10: '#FCFDFF' };

export function Lift({ lang }) {
  const t = content[lang];
  return (
    <section className="sky-lift" id="floors" aria-labelledby="sky-lift-title" data-need-message={t.messages.need}>
      <div className="sky-lift__stage">
        <div className="sky-lift__tower">
          <h2 className="sky-lift__title" id="sky-lift-title">{t.lift.words.map((w, i) => <span key={w}>{w}{i ? '' : ' '}</span>)}</h2>
          <Tower alt={t.lift.towerAlt} />
        </div>

        <div className="sky-lift__reel" aria-hidden="true"><div className="sky-lift__strip">{[10, 9, 8, 7, 6].map((n) => <i key={n}>{n}</i>)}</div></div>

        {floors.map((f, i) => (
          <article className="sky-floor" id={`floor-${f.floor}`} key={f.floor} style={{ '--floor-bg': TONES[f.floor], '--i': i }} data-floor-bg={TONES[f.floor]}>
            <div className="sky-floor__text">
              <p className="sky-floor__number"><span className="sky-sr">{t.lift.floor} </span>{f.floor}</p>
              <h3 className="sky-floor__title">{f[lang]}</h3>
              <p className="sky-floor__line">{pick(f, 'line', lang)}</p>
              <ul className="sky-floor__doctors">
                {doctors.filter((d) => d.floor === f.floor).map((d) => <li key={d.id}>{photo(`doctors/${d.id}.webp`) ? <img src={photo(`doctors/${d.id}.webp`)} alt="" loading="lazy" decoding="async" /> : <span className="sky-avatar"><Icon name="doctor" /></span>}{d[lang]}</li>)}
              </ul>
              <div className="sky-floor__book">
                <Button kind="wa" href={whatsapp(fill(t.messages.floor, { department: f[lang], floor: f.floor }))} data-floor={f.floor}>{t.lift.button}</Button>
                <p className="sky-floor__need" hidden>{t.lift.about}: <b /></p>
              </div>
            </div>
            <Window file={f.photo} alt={pick(f, 'alt', lang)} className="sky-floor__window" over={<><Pause lang={lang} /><div className="sky-floor__card"><Treatment floor={f} lang={lang} /></div></>} />
          </article>
        ))}

        <nav className="sky-lift__panel" aria-label={t.lift.panel}>
          <i className="sky-lift__cabin" aria-hidden="true" />
          {[...floors].reverse().map((f) => (
            <a className="sky-lift__row" href={`#floor-${f.floor}`} key={f.floor} data-floor={f.floor}><b>{f.floor}</b><span>{pick(f, 'short', lang)}</span></a>
          ))}
        </nav>
      </div>
    </section>
  );
}

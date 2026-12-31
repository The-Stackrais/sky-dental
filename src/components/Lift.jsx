import { content, doctors, fill, floors, photo, pick, whatsapp } from '../site.js';
import { Chart } from './Dental.jsx';
import { FloorDrawing } from './Drawings.jsx';
import { Icon } from './Icon.jsx';
import { Button, Lines, Window } from './Parts.jsx';
import { Tower } from './Tower.jsx';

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
            <li key={label}><a className="sky-need" href={`#floor-${floor}`} data-floor={floor} data-need={label}><Icon name={icon} />{label}</a></li>
          ))}
        </ul>
      </div>
      <div className="sky-finder__display" aria-hidden="true">
        <div className="sky-finder__photos">{floors.map((f) => <img key={f.floor} src={photo(f.photo)} alt="" loading="lazy" decoding="async" data-photo={f.floor} />)}</div>
        <p className="sky-finder__floor">{t.floor}</p>
        <div className="sky-finder__reel"><div className="sky-finder__strip"><i><Icon name="tooth" /></i>{[6, 7, 8, 9, 10].map((n) => <i key={n}>{n}</i>)}</div></div>
        <p className="sky-finder__caption" data-idle={t.idle}>{t.idle}</p>
        <div hidden>{floors.map((f) => <span key={f.floor} data-floor={f.floor}>{f[lang]}</span>)}</div>
      </div>
    </section>
  );
}

// The blue gets lighter with every floor.
const TONES = { 6: '#C3D3EF', 7: '#CFDCF3', 8: '#DBE5F6', 9: '#E7EEFA', 10: '#F3F7FD' };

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
            <Window file={f.photo} alt={pick(f, 'alt', lang)} className="sky-floor__window" over={<div className="sky-floor__card"><FloorDrawing floor={f.floor} /></div>} />
          </article>
        ))}

        <nav className="sky-lift__panel" aria-label={t.lift.panel}>
          {[10, 9, 8, 7, 6].map((n) => (
            <a className="sky-lift__row" href={`#floor-${n}`} key={n} data-floor={n}><b>{n}</b><span className="sky-lift__track" /></a>
          ))}
        </nav>
      </div>
    </section>
  );
}

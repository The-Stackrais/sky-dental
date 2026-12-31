import { content, doctors, fill, floors, pick, whatsapp } from '../site.js';
import { FloorDrawing } from './Drawings.jsx';
import { Button, Lines, Window } from './Parts.jsx';
import { Star } from './Star.jsx';
import { Tower } from './Tower.jsx';

export function Finder({ lang }) {
  const t = content[lang].finder;
  return (
    <section className="sky-finder" id="finder" data-bg="#1A1B38" data-tone="dark">
      <div className="sky-finder__text">
        <Lines lines={t.lines} className="sky-h2" data-dim="" />
        <p className="sky-finder__lead" data-dim="">{t.text}</p>
        <ul className="sky-finder__needs" data-dim="">
          {t.needs.map(({ floor, label }) => (
            <li key={label}><a className="sky-need" href={`#floor-${floor}`} data-floor={floor} data-need={label}>{label}<Star /></a></li>
          ))}
        </ul>
      </div>
      <div className="sky-finder__display" aria-hidden="true">
        <Star />
        <div className="sky-finder__reel"><div className="sky-finder__strip"><i><Star /></i>{[6, 7, 8, 9, 10].map((n) => <i key={n}>{n}</i>)}</div></div>
        <p className="sky-finder__caption" data-idle={t.idle}>{t.idle}</p>
        <div hidden>{floors.map((f) => <span key={f.floor} data-floor={f.floor}>{f[lang]}</span>)}</div>
      </div>
    </section>
  );
}

const TONES = { 6: '#1A1B38', 7: '#2C2D54', 8: '#50619B', 9: '#DDE4F3', 10: '#F5F6FB' };

export function Lift({ lang }) {
  const t = content[lang];
  return (
    <section className="sky-lift" id="floors" data-tone="dark" data-bg="#1A1B38" aria-labelledby="sky-lift-title" data-need-message={t.messages.need}>
      <div className="sky-lift__stage" data-tone="dark">
        <div className="sky-lift__tower">
          <div className="sky-lift__tower-in"><Tower alt={t.lift.towerAlt} /></div>
          <h2 className="sky-lift__title" id="sky-lift-title">{t.lift.title}</h2>
        </div>

        <div className="sky-lift__reel" aria-hidden="true"><div className="sky-lift__strip">{[10, 9, 8, 7, 6].map((n) => <i key={n}>{n}</i>)}</div></div>

        {floors.map((f, i) => (
          <article className="sky-floor" id={`floor-${f.floor}`} key={f.floor} data-tone={f.floor > 8 ? 'light' : 'dark'} style={{ '--floor-bg': TONES[f.floor], '--i': i }} data-floor-bg={TONES[f.floor]}>
            <div className="sky-floor__text">
              <p className="sky-floor__number"><span className="sky-sr">{t.lift.floor} </span>{f.floor}</p>
              <h3 className="sky-floor__title">{f[lang]}</h3>
              <p className="sky-floor__line">{pick(f, 'line', lang)}</p>
              <ul className="sky-floor__doctors">
                {doctors.filter((d) => d.floor === f.floor).map((d) => <li key={d.id}>{d[lang]}</li>)}
              </ul>
              <div className="sky-floor__book">
                <Button kind="wa" href={whatsapp(fill(t.messages.floor, { department: f[lang], floor: f.floor }))} data-floor={f.floor}>{t.lift.button}</Button>
                <p className="sky-floor__need" hidden>{t.lift.about}: <b /></p>
              </div>
            </div>
            <Window file={`floor-${f.floor}.webp`} alt={`${t.lift.floor} ${f.floor}: ${f[lang]}`} className="sky-floor__window" caption={`${t.lift.floor} ${f.floor}`}>
              <FloorDrawing floor={f.floor} />
            </Window>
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

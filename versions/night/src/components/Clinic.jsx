import { content, doctors, fill, GOOGLE, PHONE, POINT, pick, reviews, SHOW_INVISALIGN_BADGE, whatsapp } from '../site.js';
import { CoffeeDrawing, DoctorDrawing, EquipmentDrawing } from './Drawings.jsx';
import { Button, Lines, Window } from './Parts.jsx';
import { Star, starPath } from './Star.jsx';

export function Equipment({ lang }) {
  const t = content[lang].equipment;
  return (
    <section className="sky-equipment" id="equipment" data-bg="#F5F6FB" data-tone="light">
      <Lines lines={t.lines} className="sky-h2 sky-equipment__title" />
      <div className="sky-equipment__grid">
        <p className="sky-equipment__counter" aria-hidden="true" dir="ltr"><b>01</b><span>/ 03</span></p>
        <ol className="sky-equipment__list">
          {t.items.map((item, i) => (
            <li className={`sky-equipment__item ${i === 0 ? 'is-active' : ''}`} key={item.id}>
              <Window file={`${item.id}.webp`} alt={item.title} className="sky-equipment__window"><EquipmentDrawing id={item.id} /></Window>
              <div className="sky-equipment__text">
                <span className="sky-equipment__no" aria-hidden="true">0{i + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const letter = (name) => name.replace(/^(د\.|Dr\.)\s*/, '')[0];

const Portrait = ({ d, lang, className }) => (
  <Window file={`doctors/${d.id}.webp`} alt={`${d[lang]}، ${pick(d, 'title', lang)}`.replace('،', lang === 'ar' ? '،' : ',')} className={className}>
    <DoctorDrawing index={doctors.indexOf(d) + 1} letter={letter(d[lang])} />
  </Window>
);

export function Doctors({ lang }) {
  const t = content[lang];
  const book = (d) => whatsapp(fill(t.messages.doctor, { doctor: d[lang] }));
  return (
    <section className="sky-doctors" id="doctors" data-bg="#F5F6FB" data-tone="light">
      <div className="sky-doctors__stage">
        <h2 className="sky-doctors__words">{t.doctors.words.map((w, i) => <span key={w}>{w}{i === 0 ? ' ' : ''}</span>)}</h2>
        <div className="sky-doctors__three" aria-hidden="true">
          {doctors.filter((d) => d.featured).map((d) => <Portrait d={d} lang={lang} key={d.id} className="sky-doctors__portrait" />)}
        </div>
      </div>
      <p className="sky-doctors__lead">{t.doctors.text}</p>
      <ul className="sky-doctors__row" aria-label={t.doctors.row} tabIndex="0" data-drag={t.doctors.drag}>
        {doctors.map((d) => (
          <li className="sky-doctor" key={d.id}>
            <Portrait d={d} lang={lang} className="sky-doctor__window" />
            <h3>{d[lang]}</h3>
            <p>{pick(d, 'title', lang)}</p>
            <Button href={book(d)} aria-label={`${t.doctors.button}: ${d[lang]}`}>{t.doctors.button}</Button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Proof({ lang }) {
  const t = content[lang].proof;
  const ring = Array.from({ length: 24 }, (_, k) => {
    const a = (k / 24) * Math.PI * 2;
    return starPath(150 + Math.cos(a) * 122, 150 + Math.sin(a) * 122, k % 3 ? 7 : 13, (k / 24) * 360);
  }).join('');
  return (
    <section className="sky-proof" id="proof" aria-label={t.aria} data-bg="#F5F6FB" data-tone="light">
      <ul className="sky-proof__facts">
        {t.facts.map((f) => <li key={f.value}><b>{f.value}</b><span>{f.label}</span></li>)}
      </ul>
      <div className="sky-proof__badge">
        <svg className="sky-proof__seal" viewBox="0 0 300 300" aria-hidden="true"><path d={ring} /><path d={starPath(150, 150, 62)} /></svg>
        <div>
          <Lines lines={t.accreditation.lines} className="sky-h2 sky-h2--small" />
          <p>{t.accreditation.text}</p>
        </div>
      </div>
      {SHOW_INVISALIGN_BADGE ? <div className="sky-proof__line"><Star /><p><b dir="ltr">{t.invisalign.title}</b> {t.invisalign.text}</p></div> : null}
    </section>
  );
}

export function Reviews({ lang }) {
  const t = content[lang].reviews;
  return (
    <section className="sky-reviews" id="reviews" data-bg="#F5F6FB" data-tone="light">
      <div className="sky-reviews__score">
        <Lines lines={t.lines} className="sky-h2 sky-h2--small" />
        <div className="sky-reviews__big" role="img" aria-label={t.scoreAria}>
          <span className="sky-reviews__stars">{[0, 1, 2, 3, 4].map((i) => <Star key={i} />)}</span>
          <b dir="ltr">{t.score}</b>
        </div>
        <p>{t.praise}</p>
        <Button href={GOOGLE}>{t.all}</Button>
      </div>
      <ul className="sky-reviews__list">
        {reviews.map((r) => (
          <li key={r.name}>
            <a className="sky-review" href={GOOGLE} target="_blank" rel="noopener">
              <span className="sky-review__topic">{pick(r, 'topic', lang)}</span>
              {r.text ? <span className="sky-review__text" dir="auto">{r.text}</span> : null}
              <span className="sky-review__name" dir="auto">{r.name}</span>
              <span className="sky-review__go">{t.read}<Star /></span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Visit({ lang }) {
  const t = content[lang].visit;
  const map = `https://maps.google.com/maps?q=${POINT.join(',')}&z=16&hl=${lang}&output=embed`;
  return (
    <section className="sky-visit" id="visit" data-bg="#E9DFD2" data-tone="light">
      <div className="sky-visit__text">
        <Lines lines={t.lines} className="sky-h2 sky-visit__title" />
        <address>{t.address.map((line) => <span key={line}>{line}</span>)}</address>
        <dl className="sky-visit__hours">{t.hours.map((h) => <div key={h.days}><dt>{h.days}</dt><dd>{h.time}</dd></div>)}</dl>
        <div className="sky-visit__actions">
          <Button kind="solid" href={GOOGLE}>{t.map}</Button>
          <Button href={`tel:${PHONE}`}>{t.call}</Button>
        </div>
      </div>
      <div className="sky-visit__coffee">
        <Window file="reception.webp" alt={t.receptionAlt} className="sky-visit__window"><CoffeeDrawing /></Window>
        <p>{t.coffee}</p>
      </div>
      <div className="sky-visit__map"><iframe data-src={map} title={t.mapTitle} referrerPolicy="no-referrer-when-downgrade" /></div>
    </section>
  );
}

export function Ending({ lang }) {
  const t = content[lang];
  const smile = Array.from({ length: 85 }, (_, i) => {
    const row = i < 29 ? 0 : i < 57 ? 1 : 2;
    const [n, k] = row === 0 ? [29, i] : [28, i - 29 - (row - 1) * 28];
    const u = (k / (n - 1)) * 2 - 1;
    return starPath(490 + u * (400 - row * 14), 20 + (110 + row * 36) * (1 - Math.abs(u) ** 2.2), 17 - 11 * Math.abs(u) ** 1.6, i * 31);
  }).join('');
  return (
    <section className="sky-ending" id="book" data-bg="#F5F6FB" data-tone="light">
      <div className="sky-ending__stage">
        <div className="sky-ending__smile"><svg viewBox="0 0 980 240" aria-hidden="true"><path d={smile} /></svg></div>
        <Lines lines={t.ending.lines} className="sky-h2 sky-ending__title" />
        <p>{t.ending.text}</p>
        <Button kind="wa" className="sky-ending__button" href={whatsapp(t.messages.general)}>{t.ending.cta}</Button>
      </div>
    </section>
  );
}

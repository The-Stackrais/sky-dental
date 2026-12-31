import { content, doctors, fill, GOOGLE, PHONE, photo, POINT, pick, quotes, reviews, SHOW_INVISALIGN_BADGE, whatsapp } from '../site.js';
import { Chart, Panorama, Smile } from './Dental.jsx';
import { EquipmentDrawing } from './Drawings.jsx';
import { Icon, Rating } from './Icon.jsx';
import { Button, Lines, Window } from './Parts.jsx';

// Doctors with a dark portrait in public/images/people stand on the stage, all others are in the list below.
const portrait = (d) => photo(`people/${d.id}.webp`);

export function Doctors({ lang }) {
  const t = content[lang];
  const book = (d) => whatsapp(fill(t.messages.doctor, { doctor: d[lang] }));
  const label = (d) => `${t.doctors.button}: ${d[lang]}`;
  return (
    <section className="sky-doctors" id="doctors" data-tone="dark">
      <div className="sky-doctors__head">
        <Lines lines={[t.doctors.words.join(' ')]} className="sky-h2" />
        <p>{t.doctors.text}</p>
      </div>
      <ul className="sky-people">
        {doctors.filter(portrait).map((d) => (
          <li className="sky-person" key={d.id}>
            <img src={portrait(d)} width="432" height="768" alt={d[lang]} loading="lazy" decoding="async" />
            <div className="sky-person__text">
              <h3>{d[lang]}</h3>
              <p>{pick(d, 'title', lang)}</p>
              <Button href={book(d)} aria-label={label(d)}>{t.doctors.button}</Button>
            </div>
          </li>
        ))}
      </ul>
      <div className="sky-doctors__more">
        <p className="sky-doctors__sub">{t.doctors.more}</p>
        <ul>
          {doctors.filter((d) => !portrait(d)).map((d) => (
            <li key={d.id}>
              <a className="sky-doctor" href={book(d)} target="_blank" rel="noopener" aria-label={label(d)}>
                <b>{d[lang]}</b><span>{pick(d, 'title', lang)}</span><Icon name="whatsapp" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Inside({ lang }) {
  const t = content[lang].inside;
  return (
    <section className="sky-inside" id="inside">
      <Lines lines={t.lines} className="sky-h2 sky-inside__title" />
      {t.items.map((item) => <Window key={item.id} file={`${item.id}.webp`} alt={item.label} caption={item.label} className={`sky-inside__photo sky-inside__photo--${item.id}`} sizes="(min-width: 900px) 60vw, 92vw" />)}
    </section>
  );
}

// Black like an X-ray room, with a panoramic X-ray behind the title
export function Equipment({ lang }) {
  const t = content[lang].equipment;
  return (
    <section className="sky-equipment" id="equipment" data-tone="dark">
      <div className="sky-equipment__head">
        <Panorama />
        <Lines lines={t.lines} className="sky-h2" />
      </div>
      <ol className="sky-equipment__list">
        {t.items.map((item) => (
          <li className="sky-equipment__item" key={item.id}>
            <Window file={`${item.id}.webp`} alt={item.title} className="sky-equipment__window"><EquipmentDrawing id={item.id} /></Window>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Proof({ lang }) {
  const t = content[lang].proof;
  return (
    <section className="sky-proof" id="proof" aria-label={t.aria}>
      <ul className="sky-proof__facts">
        {t.facts.map((f) => <li key={f.value}><b dir="ltr">{f.value}</b><span>{f.label}</span></li>)}
      </ul>
      <div className="sky-proof__badge">
        <Chart className="sky-proof__chart"><path className="sky-chart__check" d="M-44 2l30 31 60-66" pathLength="1" /></Chart>
        <div>
          <Lines lines={t.accreditation.lines} className="sky-h2 sky-h2--small" />
          <p>{t.accreditation.text}</p>
        </div>
      </div>
      {SHOW_INVISALIGN_BADGE ? <p className="sky-proof__line"><Icon name="check" /><span><b dir="ltr">{t.invisalign.title}</b> {t.invisalign.text}</span></p> : null}
    </section>
  );
}

// Real words of patients, exactly as they were published. Each page starts with its own language.
function Quote({ q, i, lang }) {
  const t = content[lang].reviews;
  const doctor = doctors.find((d) => d.id === q.doctor);
  const face = photo(`doctors/${q.doctor}.webp`);
  return (
    <li className="sky-quote" style={{ '--i': i }}>
      <figure>
        <Icon name="quote" />
        <blockquote lang={q.lang} dir={q.lang === 'ar' ? 'rtl' : 'ltr'}>{q.text}</blockquote>
        <figcaption>
          {face ? <img src={face} alt="" loading="lazy" decoding="async" /> : <span className="sky-avatar"><Icon name="doctor" /></span>}
          <span><b>{q.name || t.patient}</b><span>{t.about} {doctor[lang]} · {t.sources[q.source]}</span></span>
        </figcaption>
      </figure>
    </li>
  );
}

export function Reviews({ lang }) {
  const t = content[lang].reviews;
  const sorted = [...quotes].sort((a, b) => (b.lang === lang) - (a.lang === lang));
  return (
    <section className="sky-reviews" id="reviews">
      <div className="sky-reviews__main">
        <div className="sky-reviews__score">
          <Lines lines={t.lines} className="sky-h2 sky-h2--small" />
          <div className="sky-reviews__big" role="img" aria-label={t.scoreAria}>
            <b dir="ltr">{t.score}</b>
            <Rating />
          </div>
          <Button href={GOOGLE} icon="arrow">{t.all}</Button>
        </div>
        <div className="sky-reviews__side">
          <Window file="pair.webp" alt={t.pairAlt} caption={t.praise} className="sky-reviews__photo" />
          <ul className="sky-reviews__quotes">{sorted.map((q, i) => <Quote q={q} i={i} lang={lang} key={q.text} />)}</ul>
        </div>
      </div>
      <div className="sky-reviews__more">
        <p className="sky-label">{t.topics}</p>
        <ul className="sky-reviews__list">
          {reviews.map((r) => (
            <li key={r.name}>
              <a className="sky-review" href={GOOGLE} target="_blank" rel="noopener"><b>{pick(r, 'topic', lang)}</b><span dir="auto">{r.name}</span></a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Visit({ lang }) {
  const t = content[lang].visit;
  const map = `https://maps.google.com/maps?q=${POINT.join(',')}&z=16&hl=${lang}&output=embed`;
  return (
    <section className="sky-visit" id="visit">
      <div className="sky-visit__text">
        <Lines lines={t.lines} className="sky-h2 sky-visit__title" />
        <address>{t.address.map((line) => <span key={line}>{line}</span>)}</address>
        <dl className="sky-visit__hours">{t.hours.map((h) => <div key={h.days}><dt>{h.days}</dt><dd>{h.time}</dd></div>)}</dl>
        <div className="sky-visit__actions">
          <Button kind="solid" href={GOOGLE}>{t.map}</Button>
          <Button href={`tel:${PHONE}`}>{t.call}</Button>
        </div>
      </div>
      <div className="sky-visit__map"><iframe data-src={map} title={t.mapTitle} referrerPolicy="no-referrer-when-downgrade" /></div>
    </section>
  );
}

export function Ending({ lang }) {
  const t = content[lang];
  return (
    <section className="sky-ending" id="book" data-tone="dark">
      <Smile />
      <Lines lines={t.ending.lines} className="sky-h2 sky-ending__title" />
      <p>{t.ending.text}</p>
      <Button kind="wa" className="sky-ending__button" href={whatsapp(t.messages.general)}>{t.ending.cta}</Button>
    </section>
  );
}

import { content, doctors, fill, GOOGLE, PHONE, PHONE_SHOWN, photo, photoSet, pick, whatsapp } from '../site.js';
import { Anatomy } from './Dental.jsx';
import { Icon } from './Icon.jsx';
import { Button, Lines } from './Parts.jsx';

// The doctor on the cut-out photo hero-doctor.webp
const HERO_DOCTOR = doctors.find((d) => d.id === 'abul');

export function Hero({ lang }) {
  const t = content[lang].hero;
  const { messages } = content[lang];
  const words = t.lines.at(-1).split(' ');
  const lines = [...t.lines.slice(0, -1), <>{words.slice(0, -1).join(' ')} <span className="sky-hero__key">{words.at(-1)}<svg className="sky-hero__smile" viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2c60 14 240 14 300 0-50 28-250 28-300 0z" /></svg></span></>];
  const comma = lang === 'ar' ? '،' : ',';
  return (
    <section className="sky-hero" id="top">
      <div className="sky-hero__stage">
        <div className="sky-hero__text">
          <p className="sky-label sky-hero__label"><Icon name="pin" />{t.label}</p>
          <Lines as="h1" lines={lines} className="sky-h1" />
          <p className="sky-hero__lead">{t.text}</p>
          <div className="sky-hero__actions">
            <Button kind="wa" href={whatsapp(messages.general)}>{t.cta}</Button>
            <Button href="#floors">{t.cta2}</Button>
          </div>
          <p className="sky-hero__rating"><b>4.8</b> {t.rating}</p>
        </div>
        <div className="sky-hero__scene">
          <div className="sky-hero__tooth"><Anatomy names={t.tooth} rtl={lang === 'ar'} /></div>
          <img className="sky-hero__doctor" src={photo('hero-doctor.webp')} width="726" height="831" alt={`${HERO_DOCTOR[lang]}${comma} ${pick(HERO_DOCTOR, 'title', lang)}`} fetchPriority="high" />
          <figure className="sky-hero__spot"><img src={photo('team-sm.webp')} alt={t.teamAlt} /></figure>
          <a className="sky-hero__name" href={whatsapp(fill(messages.doctor, { doctor: HERO_DOCTOR[lang] }))} target="_blank" rel="noopener" aria-label={`${content[lang].doctors.button}: ${HERO_DOCTOR[lang]}`}><Icon name="doctor" /><b>{HERO_DOCTOR[lang]}</b><span>{pick(HERO_DOCTOR, 'title', lang)}</span><Icon name="whatsapp" /></a>
        </div>
        {/* The small team photo grows out of its place until it fills the screen */}
        <div className="sky-hero__room" aria-hidden="true"><img src={photo('team.webp')} {...photoSet('team.webp', '100vw')} alt="" loading="lazy" decoding="async" /></div>
        <p className="sky-hero__slogan" aria-hidden="true"><span>{t.slogan}</span></p>
        <p className="sky-hero__hint"><i />{t.hint}</p>
      </div>
    </section>
  );
}

// What a patient looks for first: hours, place, phone, doctors. motion.js puts today's hours in the first place.
export function Info({ lang }) {
  const t = content[lang];
  const { hours, address } = t.visit;
  const week = [0, 0, 0, 0, 1, 2, 0].map((i) => hours[i].time); // Sunday to Saturday
  const items = [
    { icon: 'clock', small: hours[0].days, big: hours[0].time, href: '#visit', today: { 'data-today': t.info.today, 'data-closed': t.info.closed, 'data-week': JSON.stringify(week) } },
    { icon: 'pin', small: address[0], big: address[1], href: GOOGLE },
    { icon: 'phone', small: t.info.call, big: <span dir="ltr">{PHONE_SHOWN}</span>, href: `tel:${PHONE}` },
    { icon: 'doctor', small: address[2], big: t.info.team, href: '#doctors' },
  ];
  return (
    <div className="sky-info" data-tone="dark">
      <ul aria-label={t.info.aria}>
        {items.map(({ icon, small, big, href, today }) => (
          <li key={icon}><a href={href} {...(/^https/.test(href) ? { target: '_blank', rel: 'noopener' } : {})} {...today}><Icon name={icon} /><span><small>{small}</small><b>{big}</b></span></a></li>
        ))}
      </ul>
    </div>
  );
}

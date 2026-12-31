import { content, EMAIL, GOOGLE, INSTAGRAM, LINKEDIN, pages, PHONE, PHONE_SHOWN, url, whatsapp } from '../site.js';
import { Logo } from './Parts.jsx';

export function Footer({ lang }) {
  const t = content[lang];
  return (
    <footer className="sky-footer" data-tone="dark">
      <p className="sky-footer__slogan">{t.footer.slogan}</p>
      <div className="sky-footer__grid">
        <div className="sky-footer__brand">
          <Logo lang={lang} />
          <address>{t.visit.address.map((line) => <span key={line}>{line}</span>)}</address>
        </div>
        <nav aria-label={t.menu.pages}>
          <p className="sky-label">{t.menu.pages}</p>
          <ul>{pages.filter((p) => !p.parent).map((p) => <li key={p.id}><a href={url(lang, p.slug)}>{p[lang]}</a></li>)}</ul>
        </nav>
        <nav aria-label={t.menu.treatments}>
          <p className="sky-label">{t.menu.treatments}</p>
          <ul>{pages.filter((p) => p.parent).map((p) => <li key={p.id}><a href={url(lang, p.slug)}>{p[lang]}</a></li>)}</ul>
        </nav>
        <div>
          <p className="sky-label">{t.visit.hoursTitle}</p>
          <dl className="sky-footer__hours">{t.visit.hours.map((h) => <div key={h.days}><dt>{h.days}</dt><dd>{h.time}</dd></div>)}</dl>
        </div>
        <div>
          <p className="sky-label">{t.footer.contact}</p>
          <ul>
            <li><a href={`tel:${PHONE}`}><span dir="ltr">{PHONE_SHOWN}</span></a></li>
            <li><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
            <li><a href={INSTAGRAM} target="_blank" rel="noopener">Instagram</a></li>
            <li><a href={LINKEDIN} target="_blank" rel="noopener">LinkedIn</a></li>
          </ul>
        </div>
      </div>
      <div className="sky-footer__end">
        <span>© 2026 {t.footer.rights}</span>
        <span>{t.footer.licence}</span>
        <span>{t.footer.credit} <a href="https://stackrais.com" target="_blank" rel="noopener">Stackrais</a></span>
      </div>
    </footer>
  );
}

const Icon = ({ d }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

export function PhoneBar({ lang }) {
  const t = content[lang];
  return (
    <nav className="sky-bar" aria-label={t.bar.aria}>
      <a href={`tel:${PHONE}`}><Icon d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200z" />{t.bar.call}</a>
      <a className="sky-bar__wa" href={whatsapp(t.messages.general)} target="_blank" rel="noopener"><Icon d="M4 20l1.300-4A8 8 0 1 1 8.300 18.800zM9 8.500c0 3.500 3 6.500 6.500 6.500l.8-1.700-2-1-.9.900a6 6 0 0 1-2.600-2.600l.9-.9-1-2z" />{t.bar.whatsapp}</a>
      <a href={GOOGLE} target="_blank" rel="noopener"><Icon d="M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z" />{t.bar.map}</a>
    </nav>
  );
}

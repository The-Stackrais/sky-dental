import { content, EMAIL, GOOGLE, INSTAGRAM, LINKEDIN, pages, PHONE, PHONE_SHOWN, url, whatsapp } from '../site.js';
import { Icon } from './Icon.jsx';
import { Logo } from './Parts.jsx';

export function Footer({ lang }) {
  const t = content[lang];
  return (
    <footer className="sky-footer" data-tone="dark">
      <div className="sky-footer__in">
      <p className="sky-footer__slogan"><span>{t.footer.slogan}</span></p>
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
      </div>
    </footer>
  );
}

export function PhoneBar({ lang }) {
  const t = content[lang];
  return (
    <nav className="sky-bar" aria-label={t.bar.aria}>
      <a href={`tel:${PHONE}`}><Icon name="phone" />{t.bar.call}</a>
      <a className="sky-bar__wa" href={whatsapp(t.messages.general)} target="_blank" rel="noopener"><Icon name="whatsapp" />{t.bar.whatsapp}</a>
      <a href={GOOGLE} target="_blank" rel="noopener"><Icon name="pin" />{t.bar.map}</a>
    </nav>
  );
}

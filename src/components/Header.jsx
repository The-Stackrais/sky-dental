import { content, EMAIL, INSTAGRAM, pages, PHONE, PHONE_SHOWN, url, whatsapp } from '../site.js';
import { Button, Logo } from './Parts.jsx';
import { Flag, Icon } from './Icon.jsx';

const LANGUAGES = { ar: 'العربية', en: 'English' };

export function Header({ lang, slug }) {
  const t = content[lang];
  return (
    <header className="sky-header">
      <Logo lang={lang} />
      <nav className="sky-header__nav" aria-label={t.menu.here}>
        {t.nav.map(({ id, label }) => <a key={id} href={url(lang, '', id)}>{label}</a>)}
      </nav>
      <div className="sky-header__end">
        <button className="sky-header__menu" type="button" aria-haspopup="dialog" aria-controls="sky-menu">
          <span className="sky-header__bars" aria-hidden="true"><i /><i /></span>
          <span className="sky-header__menu-label">{t.menu.open}</span>
        </button>
        {/* Opens and closes without JavaScript, motion.js only adds Escape and the click outside */}
        <details className="sky-lang">
          <summary aria-label={`${t.switch}: ${LANGUAGES[lang]}`}><Flag lang={lang} /><Icon name="down" /></summary>
          <div className="sky-lang__list">
            {Object.entries(LANGUAGES).map(([code, name]) => (code === lang
              ? <span className="sky-lang__item" aria-current="true" key={code}><Flag lang={code} />{name}<Icon name="check" /></span>
              : <a className="sky-lang__item" href={url(code, slug)} hrefLang={code} lang={code} key={code}><Flag lang={code} />{name}</a>))}
          </div>
        </details>
        <Button kind="wa" className="sky-header__book" href={whatsapp(t.messages.general)}>{t.book}</Button>
      </div>
    </header>
  );
}

const Soon = ({ t }) => <small className="sky-soon-tag">{t.menu.soon}</small>;

export function Menu({ lang, slug }) {
  const t = content[lang];
  const current = (s) => (s === slug ? { 'aria-current': 'page' } : {});
  return (
    <dialog className="sky-menu" id="sky-menu" aria-label={t.menu.open} data-lenis-prevent="">
      <div className="sky-menu__top">
        <Logo lang={lang} />
        <button className="sky-menu__close" type="button">{t.menu.close}<Icon name="close" /></button>
      </div>
      <div className="sky-menu__body">
        <nav className="sky-menu__pages" aria-label={t.menu.pages}>
          <a href={url(lang)} {...current('')}>{t.menu.home}</a>
          {pages.filter((p) => !p.parent).map((p) => (
            <a key={p.id} href={url(lang, p.slug)} {...current(p.slug)}><span>{p[lang]}</span> <Soon t={t} /></a>
          ))}
        </nav>
        <nav className="sky-menu__treatments" aria-label={t.menu.treatments}>
          <p className="sky-label">{t.menu.treatments}</p>
          {pages.filter((p) => p.parent).map((p) => (
            <a key={p.id} href={url(lang, p.slug)} {...current(p.slug)}><b aria-hidden="true">{p.floor}</b><span>{p[lang]}</span> <Soon t={t} /></a>
          ))}
        </nav>
        <div className="sky-menu__side">
          <nav aria-label={t.menu.here}>
            <p className="sky-label">{t.menu.here}</p>
            {t.nav.map(({ id, label }) => <a key={id} href={url(lang, '', id)}>{label}</a>)}
          </nav>
          <div>
            <p className="sky-label">{t.footer.contact}</p>
            <a href={`tel:${PHONE}`}><span dir="ltr">{PHONE_SHOWN}</span></a>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <a href={INSTAGRAM} target="_blank" rel="noopener">Instagram</a>
          </div>
        </div>
      </div>
    </dialog>
  );
}

import { content, pages, pick, url, whatsapp } from '../site.js';
import { Anatomy } from './Dental.jsx';
import { Button, Lines, Window } from './Parts.jsx';

export function ComingSoon({ lang, page }) {
  const t = content[lang];
  const parent = pages.find((p) => p.id === page.parent);
  return (
    <section className="sky-soon">
      <div className="sky-soon__text">
        <p className="sky-label">{parent ? `${parent[lang]} · ${t.menu.floor} ${page.floor}` : t.brand}</p>
        <Lines as="h1" lines={[page[lang]]} className="sky-h1 sky-soon__title" />
        <p className="sky-soon__state"><b>{t.soon.label}</b> {t.soon.text}</p>
        <p className="sky-soon__note"><span>{t.soon.expect}:</span> {pick(page, 'note', lang)}</p>
        <div className="sky-hero__actions">
          <Button kind="wa" href={whatsapp(t.messages.general)}>{t.book}</Button>
          <Button href={url(lang, '', page.section)}>{t.soon.back}</Button>
        </div>
      </div>
      <div className="sky-soon__scene">
        <div className="sky-soon__tooth"><Anatomy /></div>
        <Window file={page.photo} alt="" className="sky-soon__window" />
      </div>
    </section>
  );
}

import { content, pages, pick, url, whatsapp } from '../site.js';
import { Button, Lines } from './Parts.jsx';
import { Tooth } from './Star.jsx';

export function ComingSoon({ lang, page }) {
  const t = content[lang];
  const parent = pages.find((p) => p.id === page.parent);
  return (
    <section className="sky-soon" data-bg="#1A1B38" data-tone="dark">
      <div className="sky-soon__text">
        <p className="sky-label" data-dim="">{parent ? `${parent[lang]} · ${t.menu.floor} ${page.floor}` : t.brand}</p>
        <Lines as="h1" lines={[page[lang]]} className="sky-h1 sky-soon__title" data-dim="" />
        <p className="sky-soon__state" data-dim=""><b>{t.soon.label}</b> {t.soon.text}</p>
        <p className="sky-soon__note" data-dim=""><span>{t.soon.expect}:</span> {pick(page, 'note', lang)}</p>
        <div className="sky-hero__actions" data-dim="">
          <Button kind="wa" href={whatsapp(t.messages.general)}>{t.book}</Button>
          <Button href={url(lang, '', page.section)}>{t.soon.back}</Button>
        </div>
      </div>
      <div className="sky-soon__tooth"><Tooth /></div>
    </section>
  );
}

import { content, whatsapp } from '../site.js';
import { Button, Lines } from './Parts.jsx';
import { Star, Tooth } from './Star.jsx';

export function Hero({ lang }) {
  const t = content[lang].hero;
  return (
    <section className="sky-hero" id="top" data-bg="#1A1B38" data-tone="dark">
      <div className="sky-hero__stage">
        <div className="sky-hero__text">
          <p className="sky-label sky-hero__label" data-dim="">{t.label}</p>
          <Lines as="h1" lines={t.lines} className="sky-h1" data-dim="" />
          <p className="sky-hero__lead" data-dim="">{t.text}</p>
          <div className="sky-hero__actions" data-dim="">
            <Button kind="wa" href={whatsapp(content[lang].messages.general)}>{t.cta}</Button>
            <Button href="#floors">{t.cta2}</Button>
          </div>
          <p className="sky-hero__rating" data-dim=""><b>4.8</b> {t.rating}</p>
        </div>
        <div className="sky-hero__tooth"><Tooth /></div>
        <p className="sky-hero__hint" data-dim=""><Star />{t.hint}</p>
      </div>
    </section>
  );
}

export function Story({ lang }) {
  const t = content[lang].story;
  return (
    <section className="sky-story" id="story" aria-label={t.aria} data-bg="#1A1B38" data-tone="dark">
      <p className="sky-story__text" data-dim="">
        {t.text.split(' ').map((word, i) => <span key={i}><span className="sky-story__word">{word}</span>{' '}</span>)}
      </p>
    </section>
  );
}

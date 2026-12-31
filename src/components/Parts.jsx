import { content, photo, photoSet, url } from '../site.js';
import { Icon } from './Icon.jsx';
import { LogoTooth } from './LogoTooth.jsx';

export const Logo = ({ lang }) => (
  <a className="sky-logo" href={url(lang)} aria-label={content[lang].brand}>
    <LogoTooth />
    <span className="sky-logo__words" aria-hidden="true">
      <span className="sky-logo__sky" dir="ltr">SKY</span>
      <span className="sky-logo__name" lang="ar">سكاي للأسنان</span>
    </span>
  </a>
);

// kind: wa (WhatsApp green), line (outlined), solid (dark). The icon follows from the link.
const iconOf = (href) => (/wa\.me/.test(href) ? 'whatsapp' : /^tel:/.test(href) ? 'phone' : /maps\./.test(href) ? 'pin' : 'arrow');
export const Button = ({ kind = 'line', href, icon = iconOf(href), children, className = '', ...rest }) => {
  const outside = /^https?:/.test(href) ? { target: '_blank', rel: 'noopener' } : {};
  return (
    <a className={`sky-btn sky-btn--${kind} ${className}`} href={href} {...outside} {...rest}>
      <span>{children}</span>
      <Icon name={icon} />
    </a>
  );
};

// Stops and starts everything that plays by itself. motion.js shows it only when something moves.
export const Pause = ({ lang }) => (
  <button className="sky-pause" type="button" aria-pressed="false" aria-label={content[lang].pause} hidden><Icon name="pause" /><Icon name="play" /></button>
);

// A heading with fixed line breaks, so each line can rise on its own.
export const Lines = ({ as: Tag = 'h2', lines, className = '', ...rest }) => (
  <Tag className={`sky-lines ${className}`} {...rest}>
    {lines.map((line, i) => <span className="sky-line" key={i}><span>{line}{i < lines.length - 1 ? ' ' : ''}</span></span>)}
  </Tag>
);

// A window with a photo. Without a file it shows the drawing in children, and "over" lies on top of the photo.
export function Window({ file, alt, className = '', children, over, caption, sizes = '(min-width: 900px) 40vw, 92vw' }) {
  const src = photo(file);
  return (
    <figure className={`sky-window ${src ? 'has-photo' : ''} ${className}`}>
      {src ? <img src={src} alt={alt} loading="lazy" decoding="async" {...photoSet(file, sizes)} /> : children}
      {over}
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

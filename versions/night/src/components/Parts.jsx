import { content, photo, url } from '../site.js';
import { Star, Tooth } from './Star.jsx';

export const Logo = ({ lang }) => (
  <a className="sky-logo" href={url(lang)} aria-label={content[lang].brand}>
    <Tooth small />
    <span className="sky-logo__words" aria-hidden="true">
      <span className="sky-logo__sky" dir="ltr">SKY</span>
      <span className="sky-logo__name" lang="ar">سكاي للأسنان</span>
    </span>
  </a>
);

// kind: wa (WhatsApp green), line (outlined), text (underlined)
export const Button = ({ kind = 'line', href, children, className = '', ...rest }) => {
  const outside = /^https?:/.test(href) ? { target: '_blank', rel: 'noopener' } : {};
  return (
    <a className={`sky-btn sky-btn--${kind} ${className}`} href={href} {...outside} {...rest}>
      <span>{children}</span>
      <Star />
    </a>
  );
};

// A heading with fixed line breaks, so each line can rise on its own.
export const Lines = ({ as: Tag = 'h2', lines, className = '', ...rest }) => (
  <Tag className={`sky-lines ${className}`} {...rest}>
    {lines.map((line, i) => <span className="sky-line" key={i}><span>{line}{i < lines.length - 1 ? ' ' : ''}</span></span>)}
  </Tag>
);

// A tall window. It shows the photo when the file exists, and the night drawing until then.
export function Window({ file, alt, className = '', children, caption }) {
  const src = file && photo(file);
  return (
    <figure className={`sky-window ${src ? 'has-photo' : ''} ${className}`}>
      {src ? <img src={src} alt={alt} loading="lazy" decoding="async" /> : children}
      {!src && caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

import { photo } from '../site.js';

// Noor Tower with a mark for each of the five floors. They light up while you scroll.
export const Tower = ({ alt }) => (
  <figure className="sky-tower">
    <img src={photo('tower.webp')} alt={alt} loading="lazy" decoding="async" />
    <ul className="sky-tower__marks" dir="ltr" aria-hidden="true">
      {[10, 9, 8, 7, 6].map((n) => <li key={n} style={{ '--up': n - 6 }}><b>{n}</b></li>)}
    </ul>
  </figure>
);

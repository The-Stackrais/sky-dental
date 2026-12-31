import { renderToStaticMarkup } from 'react-dom/server';
import { content, INSTAGRAM, LINKEDIN, pages, PHONE, pick, POINT, SITE, url } from './site.js';
import { ComingSoon } from './components/ComingSoon.jsx';
import { Doctors, Ending, Equipment, Inside, Proof, Reviews, Visit } from './components/Clinic.jsx';
import { DrawingDefs } from './components/Drawings.jsx';
import { Footer, PhoneBar } from './components/Footer.jsx';
import { Header, Menu } from './components/Header.jsx';
import { Finder, Lift } from './components/Lift.jsx';
import { Hero, Info } from './components/Opening.jsx';
import { LogoSymbol } from './components/LogoTooth.jsx';

// The home page in its order. In the WordPress theme every section is one template part with this name.
const SECTIONS = { hero: Hero, info: Info, finder: Finder, lift: Lift, doctors: Doctors, inside: Inside, equipment: Equipment, proof: Proof, reviews: Reviews, visit: Visit, ending: Ending };
const Home = ({ lang }) => Object.entries(SECTIONS).map(([name, Section]) => <Section lang={lang} key={name} />);

const schema = (lang) => ({
  '@context': 'https://schema.org',
  '@type': 'Dentist',
  name: content[lang].brand,
  alternateName: ['مركز سكاي دنتل لطب الأسنان', 'SKY DENTAL CENTER'],
  url: SITE + url(lang),
  image: `${SITE}/images/share.jpg`,
  telephone: PHONE,
  address: { '@type': 'PostalAddress', streetAddress: content[lang].visit.address[0], addressLocality: lang === 'ar' ? 'السالمية' : 'Salmiya', addressCountry: 'KW' },
  geo: { '@type': 'GeoCoordinates', latitude: POINT[0], longitude: POINT[1] },
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday'], opens: '10:00', closes: '22:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Thursday', opens: '10:00', closes: '20:00' },
  ],
  sameAs: [INSTAGRAM, LINKEDIN],
});

// Motion starts only when the visitor has not asked for less of it. If motion.js fails, the class goes away again.
export const BOOT = "(function(d){d.classList.add('has-js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('has-motion');setTimeout(function(){window.skyReady||d.classList.remove('has-motion')},5000)}})(document.documentElement)";

function Document({ lang, page, assets }) {
  const t = content[lang];
  const slug = page?.slug ?? '';
  const title = page ? `${page[lang]} | ${t.brand}` : t.title;
  const description = page ? pick(page, 'note', lang) : t.description;
  const script = lang === 'ar' ? 'arabic' : 'latin';
  return (
    <html lang={lang} dir={t.dir}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta name="robots" content="noindex, nofollow" />
        <meta name="theme-color" content="#FFFFFF" />
        <link rel="canonical" href={SITE + url(lang, slug)} />
        <link rel="alternate" hrefLang="ar" href={SITE + url('ar', slug)} />
        <link rel="alternate" hrefLang="en" href={SITE + url('en', slug)} />
        <link rel="alternate" hrefLang="x-default" href={SITE + url('ar', slug)} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={`${SITE}/images/share.jpg`} />
        <meta property="og:locale" content={lang === 'ar' ? 'ar_KW' : 'en_US'} />
        <meta name="twitter:card" content="summary_large_image" />
        <link rel="icon" href="/images/icon.svg" type="image/svg+xml" />
        <link rel="preload" href={`/fonts/alexandria-${script}.woff2`} as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href={`/fonts/readex-pro-${script}.woff2`} as="font" type="font/woff2" crossOrigin="anonymous" />
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
        <link rel="stylesheet" href={assets.css} />
        <script type="module" src={assets.js} />
        {page ? null : <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema(lang)) }} />}
      </head>
      <body className={page ? 'is-soon' : 'is-home'}>
        <a className="sky-skip" href="#main">{t.skip}</a>
        <LogoSymbol />
        <DrawingDefs />
        <div className="sky-bg" aria-hidden="true" />
        <Header lang={lang} slug={slug} />
        <Menu lang={lang} slug={slug} />
        <main id="main">{page ? <ComingSoon lang={lang} page={page} /> : <Home lang={lang} />}</main>
        <Footer lang={lang} />
        <PhoneBar lang={lang} />
      </body>
    </html>
  );
}


export const routes = ['ar', 'en'].flatMap((lang) => [null, ...pages].map((page) => {
  const path = url(lang, page?.slug);
  return { lang, page, path, file: `${path.slice(1)}index.html` };
}));

export const renderRoute = ({ lang, page }, assets) => `<!doctype html>${renderToStaticMarkup(<Document lang={lang} page={page} assets={assets} />)}`;

export function renderPath(path, assets) {
  const clean = path.endsWith('/') ? path : `${path}/`;
  const route = routes.find((r) => r.path === clean);
  return route ? { status: 200, html: renderRoute(route, assets) } : { status: 404, html: '<!doctype html><title>404</title><p>404</p>' };
}

// The same HTML in pieces, for scripts/wordpress.mjs
export const renderParts = (lang) => ({
  symbols: renderToStaticMarkup(<><LogoSymbol /><DrawingDefs /></>),
  header: renderToStaticMarkup(<><Header lang={lang} slug="" /><Menu lang={lang} slug="" /></>),
  footer: renderToStaticMarkup(<><Footer lang={lang} /><PhoneBar lang={lang} /></>),
  sections: Object.fromEntries(Object.entries(SECTIONS).map(([name, Section]) => [name, renderToStaticMarkup(<Section lang={lang} />)])),
  soon: Object.fromEntries(pages.map((page) => [page.slug, renderToStaticMarkup(<ComingSoon lang={lang} page={page} />)])),
  schema: JSON.stringify(schema(lang)),
});

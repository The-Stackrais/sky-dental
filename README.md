# Sky Dental website

Arabic at `/`, English at `/en/`. React writes the HTML at build time. The browser only gets HTML, one CSS file and one JS file.

```
npm install
npm run dev         # work on it
npm run build       # finished pages in dist/
npm run preview     # look at dist/
npm run wordpress   # build, then write the WordPress theme and its zip to wordpress/
```

The way to WordPress is in [WORDPRESS.md](WORDPRESS.md).

## Where things are

| What | File |
| --- | --- |
| All texts | `src/data/content.ar.json`, `src/data/content.en.json` |
| Doctors, floors | `src/data/doctors.json`, `floors.json` |
| Reviews and short quotes | `src/data/reviews.json`, `quotes.json` |
| Pages in the menu (coming soon) | `src/data/pages.json` |
| Phone, email, links, Invisalign badge switch | `src/site.js` |
| Order of the sections | `SECTIONS` in `src/render.jsx` |
| Sections | `src/components/` |
| Tooth, tooth chart, X-ray, smile | `src/components/Dental.jsx` |
| Icons | `src/components/Icon.jsx` |
| Design | `src/styles.css` |
| Motion, menu, finder, map, today's hours | `src/motion.js` |
| The treatment film of each floor | drawing in `src/components/Treatment.jsx`, moves in `src/motion.js` (part 3), its three lines in `floors.json` (`stepsAr`, `stepsEn`) |

## Fonts, colours and icons

- English, in both languages, and all numbers: Figtree. Arabic: Alexandria for headings, Readex Pro for text. The files are in `public/fonts/`, all under the Open Font License.
- Colours are the variables at the top of `src/styles.css`. `--aqua` is the accent.
- Line icons: UIX Icons by MD Rakib Shekh (MIT). WhatsApp logo: Simple Icons (CC0).

The dots of the logo are the only stars in the design, apart from the rating stars in the reviews.

## Photos

All photos are in `public/images/`. Replace a file under the same name and it changes everywhere. Restart `npm run dev` or build again.

| File | Where |
| --- | --- |
| `hero-doctor.webp` | Opening, cut out without background |
| `team.webp`, `team-sm.webp` | Photo that grows to the full screen in the opening |
| `tower.webp` | Noor Tower |
| `duo.webp`, `elsayed.webp`, `sea.webp`, `alazemi.webp`, `merza.webp` | Floors 6, 7, 8, 9, 10 (names in `floors.json`) |
| `people/<id>.webp` | Portraits on black, ids from `doctors.json`. A doctor without a file stands in the list below. |
| `doctors/<id>.webp` | Small round faces on the floor cards and in the reviews |
| `reception.webp`, `room.webp` | Inside the clinic |
| `microscope.webp` | Equipment. `scan.webp` and `laser.webp` replace the drawings as soon as they exist. |
| `pair.webp` | Reviews |
| `share.jpg` | Preview when the link is shared, 1200 x 630 |

A second file called `name-sm.webp` (760 px wide) is loaded on phones.

## Reviews

Paste the exact words from Google into `text` in `src/data/reviews.json`. Until then the page shows name, topic and a link to Google.

## Older version

`versions/night/` holds the source of the first, dark blue version.

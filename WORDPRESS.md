# From this design to WordPress

`npm run wordpress` writes a finished theme:

- `wordpress/sky-dental/` is the theme folder
- `wordpress/sky-dental.zip` is the same folder for upload

The theme needs WordPress 6.5 and PHP 7.4 or newer, and no plugin. Work on a staging site first.

## With Novamira

Novamira lets the assistant write files and run PHP on the site, so it can do everything.

1. Connect the staging site and open this project.
2. Ask: "Copy `wordpress/sky-dental/` to `wp-content/themes/sky-dental/` and activate the theme."
3. Open `/` and `/en/`.

## With Easy MCP

Easy MCP works on content such as pages, posts and media. The theme goes in by hand once.

1. Appearance > Themes > Add New Theme > Upload Theme, choose `sky-dental.zip`, activate.
2. Open `/` and `/en/`.
3. Use Easy MCP for the text of the inner pages and for the order of the sections.

## What happens on activation

- All pages of the menu are made in both languages, English below the page `en`. Pages that already exist are left alone.
- The Arabic home page becomes the front page, unless the site already has a static front page. In that case choose the page `home` in Settings > Reading.
- Permalinks become "Post name" if the site still uses plain links.

## Changing things in WordPress

| What | Where |
| --- | --- |
| Move or remove a section | Edit the page `home` or `en`. Each line `[sky name="hero"]` is one section. |
| Add something between two sections | Add a block between those lines |
| Fill a "coming soon" page | Write text into the page. The "coming soon" view goes away by itself. |
| Text of a home page section | `parts/ar/<section>.php` and `parts/en/<section>.php` |
| "Coming soon" label in the menu | `parts/ar/header.php` and `parts/en/header.php` |
| Photos | `images/`, same names as in the README |
| Colours, sizes | `assets/styles.css` |
| Page titles and descriptions for Google | `SKY_HOME` and `SKY_PAGES` in `functions.php` |

Sections: `hero`, `info`, `finder`, `lift`, `doctors`, `inside`, `equipment`, `proof`, `reviews`, `visit`, `ending`.

The home page texts are in theme files. Novamira can change them, Easy MCP only changes what is stored in pages.

Choose one place for changes: either here in `src/` and run `npm run wordpress` again, or in the theme on the site. A new theme from here replaces changes made in the theme files. Text written into pages stays.

## Rules for whoever changes the theme

- Keep the class names, the `data-` attributes and the ids. `assets/motion.js` looks for them.
- `motion.js` is loaded as a module. The small script in the head that adds `has-motion` must stay before the stylesheet.
- Cache and optimisation plugins: leave `motion.js` and the head script out of "delay" and "combine".
- An SEO plugin writes its own description and share tags. Remove the `printf` lines for them in `functions.php` then.

## After the clinic says yes

1. Make post types for doctors, floors and reviews. The fields are the keys in `doctors.json`, `floors.json` and `reviews.json`. Then replace the fixed HTML in `lift.php`, `doctors.php` and `reviews.php` with loops.
2. Fill the inner pages.
3. On launch day remove the `wp_robots` filter in `functions.php`. Until then search engines are kept out.

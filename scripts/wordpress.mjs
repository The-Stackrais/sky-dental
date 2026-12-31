// Writes the finished design as a WordPress theme into wordpress/sky-dental/. Every section is its own template part.
// The folder is made new on every run, so change src/ and run "npm run wordpress" again.
import { createServer } from 'vite';
import { execFileSync } from 'node:child_process';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const OUT = 'wordpress/sky-dental';
const server = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
const { renderParts, BOOT } = await server.ssrLoadModule('/src/render.jsx');
const { content, pages, SITE } = await server.ssrLoadModule('/src/site.js');
await server.close();

const write = async (file, text) => {
  await mkdir(dirname(join(OUT, file)), { recursive: true });
  await writeFile(join(OUT, file), text);
};
// Links and pictures get their address from WordPress
const php = (html) => html
  .replace(/<\?/g, '&lt;?')
  .replace(/((?:src|srcSet|srcset|imageSrcSet|href)=")([^"]*\/images\/[^"]+)"/g, (_, name, value) => `${name}${value.replace(/\/images\/([\w./-]+)/g, (__, file) => `<?php echo esc_url( get_theme_file_uri( 'images/${file}' ) ); ?>`)}"`)
  .replace(/href="(\/[^"]*)"/g, (_, path) => `href="<?php echo esc_url( home_url( '${path}' ) ); ?>"`)
  .replace(/></g, '>\n<');
// Texts sit between tags without spaces, so a new line may only stand between two blocks
const tidy = (html) => php(html).replace(/>\n<(\/?(?:b|i|span|small|a|br|img|svg|path|g|circle|text|use|rect|stop)\b)/g, '><$1');

await rm(OUT, { recursive: true, force: true });
for (const lang of ['ar', 'en']) {
  const { symbols, header, footer, sections, soon, schema } = renderParts(lang);
  const other = lang === 'ar' ? '/en/' : '/';
  // The language link and the current page depend on the page that is open
  const head = tidy(symbols + '<div class="sky-bg" aria-hidden="true"></div>' + header)
    .replace(/(class="sky-header__lang" href=")[^"]*"|href="[^"]*"( class="sky-header__lang")/, (all) => all.replace(/href="[^"]*"/, 'href="<?php echo esc_url( sky_switch_url() ); ?>"'))
    .replace(/ aria-current="page"/g, '')
    .replace(/<a href="<\?php echo esc_url\( home_url\( '\/(?:en\/)?([\w/-]*?)\/?' \) \); \?>"/g, (all, slug) => `${all}<?php sky_current( '${slug}' ); ?>`);
  if (!head.includes('sky_switch_url') || !head.includes('sky_current')) throw new Error(`The header has changed, look at ${other} link in scripts/wordpress.mjs`);
  await write(`parts/${lang}/header.php`, `${head}\n`);
  await write(`parts/${lang}/footer.php`, `${tidy(footer)}\n`);
  for (const [name, html] of Object.entries(sections)) await write(`parts/${lang}/${name}.php`, `${tidy(html)}\n`);
  for (const [slug, html] of Object.entries(soon)) await write(`parts/${lang}/soon/${slug}.php`, `${tidy(html)}\n`);
  await write(`parts/${lang}/schema.json`, schema.replaceAll(`${SITE}/images/`, '{theme}/images/').replaceAll(SITE, '{home}'));
}

const quote = (text) => `'${text.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const sectionNames = Object.keys(renderParts('ar').sections);

await write('style.css', `/*
Theme Name: Sky Dental
Description: Bilingual homepage of Sky Dental, Salmiya. The design is in assets/styles.css, the motion in assets/motion.js.
Author: Stackrais
Author URI: https://stackrais.com
Version: 1.0.0
Requires at least: 6.5
Requires PHP: 7.4
Text Domain: sky-dental
*/
`);

await write('functions.php', `<?php
/**
 * Sky Dental theme. Arabic pages stand at the root, English pages under the page "en".
 */

defined( 'ABSPATH' ) || exit;

const SKY_SECTIONS = array( ${sectionNames.map(quote).join(', ')} );
const SKY_HOME     = array(
	'title_ar' => ${quote(content.ar.title)},
	'title_en' => ${quote(content.en.title)},
	'note_ar'  => ${quote(content.ar.description)},
	'note_en'  => ${quote(content.en.description)},
);
const SKY_PAGES    = array(
${pages.map((p) => `\t${quote(p.slug)} => array( 'ar' => ${quote(p.ar)}, 'en' => ${quote(p.en)}, 'note_ar' => ${quote(p.noteAr)}, 'note_en' => ${quote(p.noteEn)} ),`).join('\n')}
);

/** Language of the open page: "en" for the page "en" and everything below it. */
function sky_lang() {
	$id = get_queried_object_id();
	if ( ! $id || ! is_page() ) {
		return 'ar';
	}
	$ids = array_merge( array( $id ), get_post_ancestors( $id ) );
	return 'en' === get_post_field( 'post_name', end( $ids ) ) ? 'en' : 'ar';
}

/** Address of the open page without the language, such as "treatments/implants". Empty on both home pages. */
function sky_slug() {
	if ( is_front_page() || ! is_page() ) {
		return '';
	}
	return trim( preg_replace( '#^en(/|$)#', '', get_page_uri( get_queried_object_id() ) ), '/' );
}

/** Address of a page in one of the two languages. */
function sky_url( $lang, $slug ) {
	return home_url( ( 'en' === $lang ? '/en/' : '/' ) . ( $slug ? $slug . '/' : '' ) );
}

/** The same page in the other language. */
function sky_switch_url() {
	return sky_url( 'ar' === sky_lang() ? 'en' : 'ar', sky_slug() );
}

function sky_current( $slug ) {
	if ( sky_slug() === $slug ) {
		echo ' aria-current="page"';
	}
}

/** Prints one part of the design in the language of the page. */
function sky_part( $name ) {
	get_template_part( 'parts/' . sky_lang() . '/' . $name );
}

/** [sky name="hero"] puts one section of the design into a page. */
add_shortcode(
	'sky',
	function ( $atts ) {
		$name = $atts['name'] ?? '';
		if ( ! in_array( $name, SKY_SECTIONS, true ) ) {
			return '';
		}
		ob_start();
		sky_part( $name );
		return ob_get_clean();
	}
);

add_action(
	'after_setup_theme',
	function () {
		add_theme_support( 'title-tag' );
		add_theme_support( 'post-thumbnails' );
		add_theme_support( 'html5', array( 'style', 'script' ) );
	}
);

add_filter(
	'language_attributes',
	function () {
		return 'en' === sky_lang() ? 'lang="en" dir="ltr"' : 'lang="ar" dir="rtl"';
	}
);

add_filter(
	'body_class',
	function ( $classes ) {
		$classes[] = '' === sky_slug() ? 'is-home' : 'is-soon';
		return $classes;
	}
);

add_filter(
	'pre_get_document_title',
	function ( $title ) {
		if ( ! is_page() ) {
			return $title;
		}
		$brand = array( 'ar' => ${quote(content.ar.brand)}, 'en' => ${quote(content.en.brand)} );
		return '' === sky_slug() ? SKY_HOME[ 'title_' . sky_lang() ] : get_the_title( get_queried_object_id() ) . ' | ' . $brand[ sky_lang() ];
	}
);

// Demo: search engines stay out. Remove these lines on launch day.
add_filter(
	'wp_robots',
	function () {
		return array( 'noindex' => true, 'nofollow' => true );
	},
	99
);

// Has to run before the first paint, so it stands in the head without a file of its own.
add_action(
	'wp_head',
	function () {
		echo '<script>' . ${quote(BOOT)} . "</script>\\n";
		foreach ( array( 'alexandria', 'readex-pro' ) as $font ) {
			printf( '<link rel="preload" href="%s" as="font" type="font/woff2" crossorigin="anonymous">' . "\\n", esc_url( get_theme_file_uri( 'fonts/' . $font . ( 'ar' === sky_lang() ? '-arabic' : '-latin' ) . '.woff2' ) ) );
		}
		if ( ! is_page() ) {
			return;
		}
		$slug = sky_slug();
		$note = '' === $slug ? SKY_HOME[ 'note_' . sky_lang() ] : ( SKY_PAGES[ $slug ][ 'note_' . sky_lang() ] ?? '' );
		foreach ( array( 'ar' => 'ar', 'en' => 'en', 'x-default' => 'ar' ) as $code => $lang ) {
			printf( '<link rel="alternate" hreflang="%s" href="%s">' . "\\n", esc_attr( $code ), esc_url( sky_url( $lang, $slug ) ) );
		}
		printf( '<meta name="description" content="%s">' . "\\n", esc_attr( $note ) );
		printf( '<meta property="og:title" content="%s">' . "\\n", esc_attr( wp_get_document_title() ) );
		printf( '<meta property="og:description" content="%s">' . "\\n", esc_attr( $note ) );
		printf( '<meta property="og:image" content="%s">' . "\\n", esc_url( get_theme_file_uri( 'images/share.jpg' ) ) );
		echo '<meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#FFFFFF">' . "\\n";
		if ( '' === $slug ) {
			$schema = file_get_contents( get_theme_file_path( 'parts/' . sky_lang() . '/schema.json' ) );
			echo '<script type="application/ld+json">' . strtr( $schema, array( '{theme}' => get_theme_file_uri(), '{home}' => home_url() ) ) . "</script>\\n";
		}
	},
	1
);

add_action(
	'wp_enqueue_scripts',
	function () {
		$version = (string) filemtime( get_theme_file_path( 'assets/styles.css' ) );
		wp_enqueue_style( 'sky-dental', get_theme_file_uri( 'assets/styles.css' ), array(), $version );
		wp_enqueue_script_module( 'sky-dental', get_theme_file_uri( 'assets/motion.js' ), array(), $version );
		wp_add_inline_style( 'sky-dental', '.admin-bar .sky-header{top:32px}@media(max-width:782px){.admin-bar .sky-header{top:46px}}' );
	}
);

/** Makes the pages of the menu once, when the theme is switched on. Pages that exist are left alone. */
function sky_make_pages() {
	$make = function ( $path, $title, $content = '' ) {
		$page = get_page_by_path( $path );
		if ( $page ) {
			return $page->ID;
		}
		$parent = get_page_by_path( dirname( $path ) );
		return wp_insert_post(
			array(
				'post_type'    => 'page',
				'post_status'  => 'publish',
				'post_title'   => $title,
				'post_name'    => basename( $path ),
				'post_parent'  => $parent ? $parent->ID : 0,
				'post_content' => $content,
			)
		);
	};
	$sections = '';
	foreach ( SKY_SECTIONS as $name ) {
		$sections .= '<!-- wp:shortcode -->[sky name="' . $name . '"]<!-- /wp:shortcode -->' . "\\n\\n";
	}
	$home = $make( 'home', ${quote(content.ar.brand)}, $sections );
	$make( 'en', ${quote(content.en.brand)}, $sections );
	foreach ( SKY_PAGES as $slug => $title ) {
		$make( $slug, $title['ar'] );
		$make( 'en/' . $slug, $title['en'] );
	}
	if ( 'page' !== get_option( 'show_on_front' ) ) {
		update_option( 'show_on_front', 'page' );
		update_option( 'page_on_front', $home );
	}
	if ( ! get_option( 'permalink_structure' ) ) {
		update_option( 'permalink_structure', '/%postname%/' );
	}
	flush_rewrite_rules();
}
add_action( 'after_switch_theme', 'sky_make_pages' );
`);

await write('header.php', `<!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<link rel="icon" href="<?php echo esc_url( get_theme_file_uri( 'images/icon.svg' ) ); ?>" type="image/svg+xml">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="sky-skip" href="#main"><?php echo 'en' === sky_lang() ? ${quote(content.en.skip)} : ${quote(content.ar.skip)}; ?></a>
<?php sky_part( 'header' ); ?>
<main id="main">
`);
await write('footer.php', `</main>
<?php
sky_part( 'footer' );
wp_footer();
?>
</body>
</html>
`);
await write('front-page.php', `<?php
/**
 * Home page, Arabic at / and English at /en/. The sections stand in the page as [sky name="hero"], one line each:
 * move, delete or add blocks there. An empty page shows all sections.
 */

get_header();
the_post();
if ( '' === trim( get_the_content() ) ) {
	foreach ( SKY_SECTIONS as $sky_section ) {
		sky_part( $sky_section );
	}
} else {
	the_content();
}
get_footer();
`);
await write('page-en.php', `<?php
/** English home page */
require __DIR__ . '/front-page.php';
`);
await write('page.php', `<?php
/**
 * Inner pages. As long as a page has no text of its own it shows the "coming soon" view.
 */

get_header();
while ( have_posts() ) {
	the_post();
	if ( '' === trim( get_the_content() ) && locate_template( 'parts/' . sky_lang() . '/soon/' . sky_slug() . '.php' ) ) {
		sky_part( 'soon/' . sky_slug() );
	} else {
		echo '<section class="sky-page"><h1 class="sky-h2">' . esc_html( get_the_title() ) . '</h1>';
		the_content();
		echo '</section>';
	}
}
get_footer();
`);
await write('index.php', `<?php
require __DIR__ . '/page.php';
`);

await mkdir(join(OUT, 'assets'), { recursive: true });
await writeFile(join(OUT, 'assets/styles.css'), (await readFile('dist/assets/styles.css', 'utf8')).replace(/url\((["']?)\/fonts\//g, 'url($1../fonts/'));
await cp('dist/assets/motion.js', join(OUT, 'assets/motion.js'));
await Promise.all(['fonts', 'images'].map((folder) => cp(`dist/${folder}`, join(OUT, folder), { recursive: true })));
// The same folder as a zip, for Appearance > Themes > Upload. Windows and macOS both have a tar that writes zip files.
await rm(`${OUT}.zip`, { force: true });
execFileSync(process.platform === 'win32' ? `${process.env.SystemRoot}\\System32\\tar.exe` : 'tar', ['-a', '-c', '-f', 'sky-dental.zip', 'sky-dental'], { cwd: dirname(OUT) });
console.log(`WordPress theme written to ${OUT}/ and ${OUT}.zip`);

<?php
/**
 * Sky Dental theme. Arabic pages stand at the root, English pages under the page "en".
 */

defined( 'ABSPATH' ) || exit;

const SKY_SECTIONS = array( 'hero', 'info', 'finder', 'lift', 'doctors', 'inside', 'equipment', 'proof', 'reviews', 'visit', 'ending' );
const SKY_HOME     = array(
	'title_ar' => 'سكاي للأسنان | عيادة أسنان في السالمية، الكويت',
	'title_en' => 'Sky Dental | Dental clinic in Salmiya, Kuwait',
	'note_ar'  => 'خمس أدوار في برج نور بالسالمية: تركيبات، علاج عصب، جراحة ولثة، وتقويم شفاف. حجزوا موعدكم على الواتساب 22085666',
	'note_en'  => 'Five floors in Noor Tower, Salmiya: crowns, root canal, surgery and gums, clear aligners. Book on WhatsApp 22085666',
);
const SKY_PAGES    = array(
	'about' => array( 'ar' => 'عن سكاي', 'en' => 'About Sky', 'note_ar' => 'قصة سكاي من 2017 لليوم، والفريق اللي وراها.', 'note_en' => 'The story of Sky since 2017, and the team behind it.' ),
	'treatments' => array( 'ar' => 'الأدوار والعلاجات', 'en' => 'Floors and treatments', 'note_ar' => 'كل دور وعلاجاته، خطوة بخطوة.', 'note_en' => 'Every floor and its treatments, step by step.' ),
	'treatments/clear-aligners' => array( 'ar' => 'التقويم الشفاف', 'en' => 'Clear aligners', 'note_ar' => 'شلون يمشي التقويم الشفاف، من أول زيارة لآخر زيارة.', 'note_en' => 'How clear aligners work, from the first visit to the last.' ),
	'treatments/cosmetic' => array( 'ar' => 'تجميل الأسنان', 'en' => 'Cosmetic dentistry', 'note_ar' => 'الفينير وتجميل الابتسامة، وشنو يناسب حالتكم.', 'note_en' => 'Veneers and smile design, and what suits you.' ),
	'treatments/surgery-gums' => array( 'ar' => 'الجراحة واللثة', 'en' => 'Surgery and gums', 'note_ar' => 'الزراعة والخلع وعلاج اللثة، وشنو تسوون عقب الزيارة.', 'note_en' => 'Implants, extractions and gum care, and what to do after your visit.' ),
	'treatments/root-canal-general' => array( 'ar' => 'علاج العصب والطب العام', 'en' => 'Root canal and general', 'note_ar' => 'علاج العصب والتنظيف والفحص، بكلام بسيط.', 'note_en' => 'Root canals, cleaning and check-ups, in plain words.' ),
	'treatments/crowns' => array( 'ar' => 'التيجان والتركيبات', 'en' => 'Crowns', 'note_ar' => 'التيجان والتركيبات، وشلون نختار اللي يناسبكم.', 'note_en' => 'Crowns, and how we choose the one that suits you.' ),
	'doctors' => array( 'ar' => 'الدكاترة', 'en' => 'Doctors', 'note_ar' => 'صفحة لكل دكتور: تخصصه ودوره وشلون تحجزون معاه.', 'note_en' => 'A page for each doctor: specialty, floor and how to book.' ),
	'equipment' => array( 'ar' => 'الأجهزة', 'en' => 'Equipment', 'note_ar' => 'شنو يسوي كل جهاز، ومتى نستخدمه.', 'note_en' => 'What each machine does, and when we use it.' ),
	'patient-guide' => array( 'ar' => 'دليل المراجع', 'en' => 'Patient guide', 'note_ar' => 'أول زيارة، والتأمين، والمواقف.', 'note_en' => 'Your first visit, insurance and parking.' ),
	'contact' => array( 'ar' => 'تواصلوا معانا', 'en' => 'Contact', 'note_ar' => 'الخريطة والدوام وكل طرق التواصل.', 'note_en' => 'The map, the hours and every way to reach us.' ),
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
		$brand = array( 'ar' => 'سكاي للأسنان', 'en' => 'Sky Dental' );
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
		echo '<script>' . '(function(d){d.classList.add(\'has-js\');if(!matchMedia(\'(prefers-reduced-motion: reduce)\').matches){d.classList.add(\'has-motion\');setTimeout(function(){window.skyReady||d.classList.remove(\'has-motion\')},5000)}})(document.documentElement)' . "</script>\n";
		foreach ( 'en' === sky_lang() ? array( 'figtree-latin' ) : array( 'alexandria-arabic', 'readex-pro-arabic' ) as $font ) {
			printf( '<link rel="preload" href="%s" as="font" type="font/woff2" crossorigin="anonymous">' . "\n", esc_url( get_theme_file_uri( 'fonts/' . $font . '.woff2' ) ) );
		}
		if ( ! is_page() ) {
			return;
		}
		$slug = sky_slug();
		$note = '' === $slug ? SKY_HOME[ 'note_' . sky_lang() ] : ( SKY_PAGES[ $slug ][ 'note_' . sky_lang() ] ?? '' );
		foreach ( array( 'ar' => 'ar', 'en' => 'en', 'x-default' => 'ar' ) as $code => $lang ) {
			printf( '<link rel="alternate" hreflang="%s" href="%s">' . "\n", esc_attr( $code ), esc_url( sky_url( $lang, $slug ) ) );
		}
		printf( '<meta name="description" content="%s">' . "\n", esc_attr( $note ) );
		printf( '<meta property="og:title" content="%s">' . "\n", esc_attr( wp_get_document_title() ) );
		printf( '<meta property="og:description" content="%s">' . "\n", esc_attr( $note ) );
		printf( '<meta property="og:image" content="%s">' . "\n", esc_url( get_theme_file_uri( 'images/share.jpg' ) ) );
		echo '<meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#FFFFFF">' . "\n";
		if ( '' === $slug ) {
			$schema = file_get_contents( get_theme_file_path( 'parts/' . sky_lang() . '/schema.json' ) );
			echo '<script type="application/ld+json">' . strtr( $schema, array( '{theme}' => get_theme_file_uri(), '{home}' => home_url() ) ) . "</script>\n";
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
		$sections .= '<!-- wp:shortcode -->[sky name="' . $name . '"]<!-- /wp:shortcode -->' . "\n\n";
	}
	$home = $make( 'home', 'سكاي للأسنان', $sections );
	$make( 'en', 'Sky Dental', $sections );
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

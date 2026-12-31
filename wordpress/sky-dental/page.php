<?php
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

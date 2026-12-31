<?php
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

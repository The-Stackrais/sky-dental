<!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<link rel="icon" href="<?php echo esc_url( get_theme_file_uri( 'images/icon.svg' ) ); ?>" type="image/svg+xml">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="sky-skip" href="#main"><?php echo 'en' === sky_lang() ? 'Skip to content' : 'روحوا للمحتوى'; ?></a>
<?php sky_part( 'header' ); ?>
<main id="main">

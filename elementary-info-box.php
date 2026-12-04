<?php
/**
 * Plugin Name:       Elementary Info Box – Responsive Card Grid & Carousel for FSE
 * Plugin URI:        https://github.com/elementary-agency/elementary-info-box
 * Description:       Flexible InnerBlocks container card grid and responsive carousel block built natively for WordPress Full Site Editing (FSE).
 * Version:           1.0.0
 * Requires at least: 6.4
 * Requires PHP:      7.4
 * Author:            Elementary Agency
 * Author URI:        https://elementary.com.tr
 * License:           GPL-2.0-or-later
 * Text Domain:       elementary-info-box
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registers conditional frontend Swiper assets and registers Parent & Child blocks.
 */
function eib_register_info_box_blocks(): void {
	$build_dir = __DIR__ . '/build';
	$build_url = plugin_dir_url( __FILE__ ) . 'build';

	$grid_build_dir = $build_dir . '/info-box-grid';
	$grid_build_url = $build_url . '/info-box-grid';
	$item_build_dir = $build_dir . '/info-box-item';

	$view_asset_path = $grid_build_dir . '/view.asset.php';
	$view_asset      = file_exists( $view_asset_path )
		? require $view_asset_path
		: array(
			'dependencies' => array(),
			'version'      => '1.0.0',
		);

	if ( file_exists( $grid_build_dir . '/view.js' ) ) {
		wp_register_script(
			'eib-carousel-view-script',
			$grid_build_url . '/view.js',
			$view_asset['dependencies'],
			$view_asset['version'],
			true
		);
	}

	if ( file_exists( $grid_build_dir . '/view.css' ) ) {
		wp_register_style(
			'eib-carousel-view-style',
			$grid_build_url . '/view.css',
			array(),
			$view_asset['version']
		);
		wp_style_add_data( 'eib-carousel-view-style', 'rtl', 'replace' );
	}

	if ( file_exists( $item_build_dir . '/block.json' ) ) {
		register_block_type( $item_build_dir );
	}

	if ( file_exists( $grid_build_dir . '/block.json' ) ) {
		register_block_type( $grid_build_dir );
	}
}
add_action( 'init', 'eib_register_info_box_blocks' );
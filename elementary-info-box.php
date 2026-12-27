<?php
/**
 * Plugin Name:       Elementary Info Box – Responsive Card Grid & Carousel for FSE
 * Plugin URI:        https://github.com/elementary-agency/elementary-info-box
 * Description:       [Discontinued — Moved to Elementary Blocks] Flexible InnerBlocks container card grid and responsive carousel block built natively for WordPress Full Site Editing (FSE).
 * Version:           1.0.4
 * Requires at least: 6.4
 * Requires PHP:      7.4
 * Author:            Elementary Agency
 * Author URI:        https://elementary.com.tr
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       elementary-info-box
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! defined( 'ELEMENTARY_INFO_BOX_VERSION' ) ) {
	define( 'ELEMENTARY_INFO_BOX_VERSION', '1.0.4' );
}

if ( ! function_exists( 'elementary_info_box_clamp_int' ) ) {
	/**
	 * Sanitizes an integer attribute using absint() while preserving zero and clamping bounds.
	 *
	 * @param mixed $value   Raw attribute value.
	 * @param int   $default Default fallback integer.
	 * @param int   $min     Minimum allowed integer (0 or greater).
	 * @param int   $max     Maximum allowed integer.
	 * @return int Validated integer within [$min, $max].
	 */
	function elementary_info_box_clamp_int( $value, int $default, int $min, int $max ): int {
		if ( null === $value || '' === $value || ! is_numeric( $value ) ) {
			return $default;
		}

		$int_value = intval( $value );
		if ( $int_value < 0 ) {
			return $min;
		}

		$clean_value = absint( $int_value );
		return max( $min, min( $max, $clean_value ) );
	}
}

if ( ! function_exists( 'elementary_info_box_format_float' ) ) {
	/**
	 * Clamps a floating-point value and formats it with a locale-safe dot decimal separator.
	 *
	 * @param mixed $value    Raw numeric input.
	 * @param float $default  Default fallback float.
	 * @param float $min      Minimum allowed float.
	 * @param float $max      Maximum allowed float.
	 * @param int   $decimals Maximum decimal precision.
	 * @return string Dot-separated numeric string safe for CSS/SVG attributes.
	 */
	function elementary_info_box_format_float( $value, float $default, float $min, float $max, int $decimals = 2 ): string {
		$float_value = is_numeric( $value ) ? floatval( $value ) : $default;
		$clamped     = max( $min, min( $max, $float_value ) );
		$formatted   = number_format( $clamped, $decimals, '.', '' );

		if ( false !== strpos( $formatted, '.' ) ) {
			$formatted = rtrim( rtrim( $formatted, '0' ), '.' );
		}

		return '' !== $formatted ? $formatted : '0';
	}
}

if ( ! function_exists( 'elementary_info_box_sanitize_css_color' ) ) {
	/**
	 * Strictly validates CSS color values for inline custom properties.
	 *
	 * Allows 3/6-digit hex (via sanitize_hex_color), 4/8-digit alpha hex,
	 * strict rgb/rgba, strict hsl/hsla, safe keywords (transparent, currentColor, inherit),
	 * and FSE CSS variables var(--...) with optional recursively validated fallbacks.
	 *
	 * @param mixed  $color    Raw color value.
	 * @param string $fallback Safe fallback color.
	 * @return string Validated CSS color string.
	 */
	function elementary_info_box_sanitize_css_color( $color, string $fallback = 'transparent' ): string {
		if ( ! is_string( $color ) ) {
			return $fallback;
		}

		$color = trim( $color );
		if ( '' === $color ) {
			return $fallback;
		}

		// Reject characters that could break out of CSS declarations or HTML attributes.
		if ( preg_match( '/[;{}<>"\'\\\\]/', $color ) ) {
			return $fallback;
		}

		// 1. Safe CSS keywords via strict whitelist.
		$keyword_map = array(
			'transparent'  => 'transparent',
			'currentcolor' => 'currentColor',
			'inherit'      => 'inherit',
		);
		$lower_color = strtolower( $color );
		if ( in_array( $lower_color, array_keys( $keyword_map ), true ) ) {
			return $keyword_map[ $lower_color ];
		}

		// 2. Standard 3-digit or 6-digit hex via WordPress core helper.
		$valid_hex = sanitize_hex_color( $color );
		if ( is_string( $valid_hex ) && '' !== $valid_hex ) {
			return $valid_hex;
		}

		// 3. 4-digit or 8-digit alpha hex (#RGBA or #RRGGBBAA).
		if ( preg_match( '/^#(?:[0-9a-fA-F]{4}|[0-9a-fA-F]{8})$/', $color ) ) {
			return $color;
		}

		// 4. Strict rgb() and rgba() functional notation.
		if ( preg_match( '/^rgba?\(\s*\d{1,3}%?(?:\s*,\s*|\s+)\d{1,3}%?(?:\s*,\s*|\s+)\d{1,3}%?(?:\s*(?:,|\/)\s*(?:0|1|0?\.\d+|\d{1,3}%))?\s*\)$/i', $color ) ) {
			return $color;
		}

		// 5. Strict hsl() and hsla() functional notation.
		if ( preg_match( '/^hsla?\(\s*-?\d+(?:\.\d+)?(?:deg|rad|grad|turn)?(?:\s*,\s*|\s+)\d{1,3}(?:\.\d+)?%(?:\s*,\s*|\s+)\d{1,3}(?:\.\d+)?%(?:\s*(?:,|\/)\s*(?:0|1|0?\.\d+|\d{1,3}%))?\s*\)$/i', $color ) ) {
			return $color;
		}

		// 6. FSE theme custom properties: var(--token) or var(--token, fallback).
		if ( preg_match( '/^var\(\s*(--[a-zA-Z0-9_-]+)(?:\s*,\s*(.+))?\s*\)$/', $color, $matches ) ) {
			$property_name = $matches[1];
			if ( isset( $matches[2] ) && '' !== trim( $matches[2] ) ) {
				$validated_fallback = elementary_info_box_sanitize_css_color( trim( $matches[2] ), '' );
				if ( '' === $validated_fallback ) {
					return $fallback;
				}
				return 'var(' . $property_name . ', ' . $validated_fallback . ')';
			}
			return 'var(' . $property_name . ')';
		}

		return $fallback;
	}
}

/**
 * Registers conditional frontend Swiper assets and registers Parent & Child blocks.
 */
function elementary_info_box_register_blocks(): void {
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
			'version'      => ELEMENTARY_INFO_BOX_VERSION,
		);

	if ( file_exists( $grid_build_dir . '/view.js' ) ) {
		wp_register_script(
			'elementary-info-box-carousel-view-script',
			$grid_build_url . '/view.js',
			$view_asset['dependencies'],
			$view_asset['version'],
			true
		);
	}

	if ( file_exists( $grid_build_dir . '/view.css' ) ) {
		wp_register_style(
			'elementary-info-box-carousel-view-style',
			$grid_build_url . '/view.css',
			array(),
			$view_asset['version']
		);
		wp_style_add_data( 'elementary-info-box-carousel-view-style', 'rtl', 'replace' );
	}

	if ( file_exists( $item_build_dir . '/block.json' ) ) {
		register_block_type( $item_build_dir );
	}

	if ( file_exists( $grid_build_dir . '/block.json' ) ) {
		register_block_type( $grid_build_dir );
	}
}
add_action( 'init', 'elementary_info_box_register_blocks' );

/**
 * Displays a deprecation notice on the Plugins screen directing administrators to Elementary Blocks.
 */
if ( ! function_exists( 'elementary_info_box_deprecation_admin_notice' ) ) {
	function elementary_info_box_deprecation_admin_notice() {
		$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
		if ( ! $screen || 'plugins' !== $screen->id || ! current_user_can( 'install_plugins' ) ) {
			return;
		}

		$install_url = admin_url( 'plugin-install.php?s=Elementary+Blocks&tab=search&type=term' );
		?>
		<div class="notice notice-warning is-dismissible">
			<p>
				<strong><?php echo esc_html( 'Elementary Info Box' ); ?>:</strong>
				<?php echo esc_html__( 'Standalone development of this plugin has ended and continues as Elementary Blocks.', 'elementary-info-box' ); ?>
				<a href="<?php echo esc_url( $install_url ); ?>"><?php echo esc_html__( 'Install Elementary Blocks', 'elementary-info-box' ); ?></a>
				|
				<a href="<?php echo esc_url( 'https://wordpress.org/plugins/elementary-blocks/' ); ?>" target="_blank" rel="noopener noreferrer"><?php echo esc_html__( 'WordPress.org', 'elementary-info-box' ); ?></a>
				|
				<a href="<?php echo esc_url( 'https://github.com/elementary-agency/elementary-blocks' ); ?>" target="_blank" rel="noopener noreferrer"><?php echo esc_html__( 'GitHub', 'elementary-info-box' ); ?></a>
			</p>
		</div>
		<?php
	}
}
add_action( 'admin_notices', 'elementary_info_box_deprecation_admin_notice' );

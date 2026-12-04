<?php
/**
 * Server-side rendering for Elementary Info Box (elementary/info-box-grid).
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Rendered InnerBlocks HTML.
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! function_exists( 'eib_sanitize_css_color' ) ) {
	/**
	 * Validates CSS color strings (hex, rgb/rgba, hsl/hsla, var(--*), transparent).
	 *
	 * @param mixed  $color    Raw color value.
	 * @param string $fallback Default fallback color.
	 * @return string Safe CSS color string.
	 */
	function eib_sanitize_css_color( $color, string $fallback = 'transparent' ): string {
		if ( ! is_string( $color ) ) {
			return $fallback;
		}
		$color = trim( $color );
		if ( '' === $color ) {
			return $fallback;
		}
		if ( 'transparent' === strtolower( $color ) || 'currentcolor' === strtolower( $color ) ) {
			return strtolower( $color );
		}
		if ( preg_match( '/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/', $color ) ) {
			return $color;
		}
		if ( preg_match( '/^(rgba?|hsla?)\(\s*[0-9.,%\s\/+-]+\)$/i', $color ) ) {
			return $color;
		}
		if ( preg_match( '/^var\(--[a-zA-Z0-9_-]+\)$/', $color ) ) {
			return $color;
		}
		return $fallback;
	}
}

$valid_modes  = array( 'grid', 'carousel' );
$mode_desktop = isset( $attributes['modeDesktop'] ) && in_array( $attributes['modeDesktop'], $valid_modes, true )
	? $attributes['modeDesktop']
	: 'grid';
$mode_tablet  = isset( $attributes['modeTablet'] ) && in_array( $attributes['modeTablet'], $valid_modes, true )
	? $attributes['modeTablet']
	: 'grid';
$mode_mobile  = isset( $attributes['modeMobile'] ) && in_array( $attributes['modeMobile'], $valid_modes, true )
	? $attributes['modeMobile']
	: 'carousel';

$cols_desktop = max( 1, min( 6, (int) ( $attributes['columnsDesktop'] ?? 3 ) ) );
$cols_tablet  = max( 1, min( 6, (int) ( $attributes['columnsTablet'] ?? 2 ) ) );
$cols_mobile  = max( 1, min( 6, (int) ( $attributes['columnsMobile'] ?? 1 ) ) );

$spg_desktop = max( 1, min( 6, (int) ( $attributes['slidesPerGroupDesktop'] ?? 1 ) ) );
$spg_tablet  = max( 1, min( 6, (int) ( $attributes['slidesPerGroupTablet'] ?? 1 ) ) );
$spg_mobile  = max( 1, min( 6, (int) ( $attributes['slidesPerGroupMobile'] ?? 1 ) ) );

$gap_desktop = max( 0, min( 120, (int) ( $attributes['gapDesktop'] ?? 24 ) ) );
$gap_tablet  = max( 0, min( 120, (int) ( $attributes['gapTablet'] ?? 20 ) ) );
$gap_mobile  = max( 0, min( 120, (int) ( $attributes['gapMobile'] ?? 16 ) ) );

$card_pad_desktop = max( 0, min( 100, (int) ( $attributes['cardPaddingDesktop'] ?? 32 ) ) );
$card_pad_tablet  = max( 0, min( 100, (int) ( $attributes['cardPaddingTablet'] ?? 24 ) ) );
$card_pad_mobile  = max( 0, min( 100, (int) ( $attributes['cardPaddingMobile'] ?? 20 ) ) );

$card_min_h_desktop = max( 0, min( 1000, (int) ( $attributes['cardMinHeightDesktop'] ?? 0 ) ) );
$card_min_h_tablet  = max( 0, min( 1000, (int) ( $attributes['cardMinHeightTablet'] ?? 0 ) ) );
$card_min_h_mobile  = max( 0, min( 1000, (int) ( $attributes['cardMinHeightMobile'] ?? 0 ) ) );

$equal_height     = ! isset( $attributes['equalHeight'] ) || (bool) $attributes['equalHeight'];
$valid_justifies  = array( 'flex-start', 'center', 'flex-end', 'space-between' );
$card_justify     = isset( $attributes['cardVerticalAlign'] ) && in_array( $attributes['cardVerticalAlign'], $valid_justifies, true )
	? $attributes['cardVerticalAlign']
	: 'flex-start';
$card_content_gap = max( 0, min( 64, (int) ( $attributes['cardContentGap'] ?? 12 ) ) );

$card_bg           = eib_sanitize_css_color( $attributes['cardBgColor'] ?? '#FFFFFF', '#FFFFFF' );
$card_bg_hover_raw = isset( $attributes['cardBgHoverColor'] ) ? trim( (string) $attributes['cardBgHoverColor'] ) : '';
$card_bg_hover     = '' !== $card_bg_hover_raw ? eib_sanitize_css_color( $card_bg_hover_raw, $card_bg ) : $card_bg;

$card_border           = eib_sanitize_css_color( $attributes['cardBorderColor'] ?? '#E5E7EB', '#E5E7EB' );
$card_border_hover_raw = isset( $attributes['cardBorderHoverColor'] ) ? trim( (string) $attributes['cardBorderHoverColor'] ) : '';
$card_border_hover     = '' !== $card_border_hover_raw ? eib_sanitize_css_color( $card_border_hover_raw, $card_border ) : $card_border;

$card_border_width = max( 0, min( 12, (int) ( $attributes['cardBorderWidth'] ?? 1 ) ) );
$card_radius       = max( 0, min( 80, (int) ( $attributes['cardBorderRadius'] ?? 16 ) ) );

$shadow_presets = array(
	'none' => 'none',
	'sm'   => '0 2px 8px rgba(15, 23, 42, 0.06)',
	'md'   => '0 8px 24px rgba(15, 23, 42, 0.08)',
	'lg'   => '0 16px 36px rgba(15, 23, 42, 0.12)',
	'xl'   => '0 24px 48px rgba(15, 23, 42, 0.16)',
);
$shadow_key       = isset( $attributes['cardShadow'] ) && isset( $shadow_presets[ $attributes['cardShadow'] ] ) ? $attributes['cardShadow'] : 'none';
$hover_shadow_key = isset( $attributes['cardHoverShadow'] ) && isset( $shadow_presets[ $attributes['cardHoverShadow'] ] ) ? $attributes['cardHoverShadow'] : 'md';
$card_shadow      = $shadow_presets[ $shadow_key ];
$card_hover_shd   = $shadow_presets[ $hover_shadow_key ];

$enable_hover_lift = ! empty( $attributes['enableHoverLift'] );
$hover_lift_offset = max( 1, min( 24, (int) ( $attributes['hoverLiftOffset'] ?? 4 ) ) );

$infinite_loop    = ! empty( $attributes['infiniteLoop'] );
$autoplay         = ! empty( $attributes['autoplay'] );
$autoplay_delay   = max( 1000, min( 15000, (int) ( $attributes['autoplayDelay'] ?? 4000 ) ) );
$transition_speed = max( 100, min( 2000, (int) ( $attributes['transitionSpeed'] ?? 500 ) ) );
$pause_on_hover   = ! isset( $attributes['pauseOnHover'] ) || (bool) $attributes['pauseOnHover'];
$mobile_peek      = ! empty( $attributes['mobilePeek'] );

$show_arrows_desktop = ! isset( $attributes['showArrowsDesktop'] ) || (bool) $attributes['showArrowsDesktop'];
$show_arrows_tablet  = ! isset( $attributes['showArrowsTablet'] ) || (bool) $attributes['showArrowsTablet'];
$show_arrows_mobile  = ! empty( $attributes['showArrowsMobile'] );

$arrow_pos_desktop = ( isset( $attributes['arrowPositionDesktop'] ) && 'inside' === $attributes['arrowPositionDesktop'] ) ? 'inside' : 'outside';
$arrow_pos_tablet  = ( isset( $attributes['arrowPositionTablet'] ) && 'outside' === $attributes['arrowPositionTablet'] ) ? 'outside' : 'inside';
$arrow_pos_mobile  = ( isset( $attributes['arrowPositionMobile'] ) && 'outside' === $attributes['arrowPositionMobile'] ) ? 'outside' : 'inside';

$show_dots_desktop = ! isset( $attributes['showDotsDesktop'] ) || (bool) $attributes['showDotsDesktop'];
$show_dots_tablet  = ! isset( $attributes['showDotsTablet'] ) || (bool) $attributes['showDotsTablet'];
$show_dots_mobile  = ! isset( $attributes['showDotsMobile'] ) || (bool) $attributes['showDotsMobile'];

$arrow_btn_desktop = max( 24, min( 72, (int) ( $attributes['arrowButtonSizeDesktop'] ?? 44 ) ) );
$arrow_btn_tablet  = max( 24, min( 72, (int) ( $attributes['arrowButtonSizeTablet'] ?? 40 ) ) );
$arrow_btn_mobile  = max( 24, min( 72, (int) ( $attributes['arrowButtonSizeMobile'] ?? 36 ) ) );

$arrow_icon_desktop = max( 12, min( 40, (int) ( $attributes['arrowIconSizeDesktop'] ?? 20 ) ) );
$arrow_icon_tablet  = max( 12, min( 40, (int) ( $attributes['arrowIconSizeTablet'] ?? 18 ) ) );
$arrow_icon_mobile  = max( 12, min( 40, (int) ( $attributes['arrowIconSizeMobile'] ?? 16 ) ) );

$arrow_stroke = max( 0.5, min( 4.0, (float) ( $attributes['arrowIconStrokeWidth'] ?? 2 ) ) );

$arrow_offset_desktop = max( 0, min( 64, (int) ( $attributes['arrowEdgeOffsetDesktop'] ?? 16 ) ) );
$arrow_offset_tablet  = max( 0, min( 64, (int) ( $attributes['arrowEdgeOffsetTablet'] ?? 12 ) ) );
$arrow_offset_mobile  = max( 0, min( 64, (int) ( $attributes['arrowEdgeOffsetMobile'] ?? 8 ) ) );

$arrow_color              = eib_sanitize_css_color( $attributes['arrowIconColor'] ?? '#111111', '#111111' );
$arrow_hover_color        = eib_sanitize_css_color( $attributes['arrowIconHoverColor'] ?? '#FFFFFF', '#FFFFFF' );
$arrow_bg                 = eib_sanitize_css_color( $attributes['arrowBgColor'] ?? '#FFFFFF', '#FFFFFF' );
$arrow_hover_bg           = eib_sanitize_css_color( $attributes['arrowBgHoverColor'] ?? '#111111', '#111111' );
$arrow_border_color       = eib_sanitize_css_color( $attributes['arrowBorderColor'] ?? '#E5E7EB', '#E5E7EB' );
$arrow_hover_border_color = eib_sanitize_css_color( $attributes['arrowBorderHoverColor'] ?? '#111111', '#111111' );
$arrow_border_width       = max( 0, min( 6, (int) ( $attributes['arrowBorderWidth'] ?? 1 ) ) );
$arrow_radius             = max( 0, min( 50, (int) ( $attributes['arrowBorderRadius'] ?? 50 ) ) );

$dot_size           = max( 4, min( 20, (int) ( $attributes['dotSize'] ?? 8 ) ) );
$dot_spacing        = max( 2, min( 24, (int) ( $attributes['dotSpacing'] ?? 8 ) ) );
$dot_top_spacing    = max( 0, min( 48, (int) ( $attributes['dotTopSpacing'] ?? 20 ) ) );
$dot_inactive_color = eib_sanitize_css_color( $attributes['dotInactiveColor'] ?? '#D1D5DB', '#D1D5DB' );
$dot_active_color   = eib_sanitize_css_color( $attributes['dotActiveColor'] ?? '#111111', '#111111' );

// Count total child cards.
$item_count = 0;
if ( isset( $block ) && $block instanceof WP_Block && ! empty( $block->inner_blocks ) ) {
	$item_count = count( $block->inner_blocks );
}

if ( 0 === $item_count || '' === trim( $content ) ) {
	return;
}

$needs_carousel = (
	'carousel' === $mode_desktop ||
	'carousel' === $mode_tablet ||
	'carousel' === $mode_mobile
);

if ( $needs_carousel ) {
	wp_enqueue_style( 'eib-carousel-view-style' );
	wp_enqueue_script( 'eib-carousel-view-script' );
}

$can_slide_desktop = $item_count > $cols_desktop;
$can_slide_tablet  = $item_count > $cols_tablet;
$can_slide_mobile  = $item_count > $cols_mobile;

$safe_pad_desktop = ( 'carousel' === $mode_desktop && $show_arrows_desktop && $can_slide_desktop && 'outside' === $arrow_pos_desktop )
	? ( $arrow_btn_desktop + $arrow_offset_desktop ) . 'px'
	: '0px';
$safe_pad_tablet = ( 'carousel' === $mode_tablet && $show_arrows_tablet && $can_slide_tablet && 'outside' === $arrow_pos_tablet )
	? ( $arrow_btn_tablet + $arrow_offset_tablet ) . 'px'
	: '0px';
$safe_pad_mobile = ( 'carousel' === $mode_mobile && $show_arrows_mobile && $can_slide_mobile && 'outside' === $arrow_pos_mobile )
	? ( $arrow_btn_mobile + $arrow_offset_mobile ) . 'px'
	: '0px';

$style_rules = array(
	'--eib-cols-desktop:' . $cols_desktop,
	'--eib-cols-tablet:' . $cols_tablet,
	'--eib-cols-mobile:' . $cols_mobile,
	'--eib-gap-desktop:' . $gap_desktop . 'px',
	'--eib-gap-tablet:' . $gap_tablet . 'px',
	'--eib-gap-mobile:' . $gap_mobile . 'px',
	'--eib-card-pad-desktop:' . $card_pad_desktop . 'px',
	'--eib-card-pad-tablet:' . $card_pad_tablet . 'px',
	'--eib-card-pad-mobile:' . $card_pad_mobile . 'px',
	'--eib-card-min-h-desktop:' . $card_min_h_desktop . 'px',
	'--eib-card-min-h-tablet:' . $card_min_h_tablet . 'px',
	'--eib-card-min-h-mobile:' . $card_min_h_mobile . 'px',
	'--eib-card-justify:' . $card_justify,
	'--eib-card-content-gap:' . $card_content_gap . 'px',
	'--eib-card-bg:' . $card_bg,
	'--eib-card-hover-bg:' . $card_bg_hover,
	'--eib-card-border-color:' . $card_border,
	'--eib-card-border-hover-color:' . $card_border_hover,
	'--eib-card-border-width:' . $card_border_width . 'px',
	'--eib-card-radius:' . $card_radius . 'px',
	'--eib-card-shadow:' . $card_shadow,
	'--eib-card-hover-shadow:' . $card_hover_shd,
	'--eib-hover-lift:' . ( $enable_hover_lift ? '-' . $hover_lift_offset . 'px' : '0px' ),
	'--eib-stage-pad-desktop:' . $safe_pad_desktop,
	'--eib-stage-pad-tablet:' . $safe_pad_tablet,
	'--eib-stage-pad-mobile:' . $safe_pad_mobile,
	'--eib-arrow-pos-desktop:' . ( 'outside' === $arrow_pos_desktop ? '0px' : $arrow_offset_desktop . 'px' ),
	'--eib-arrow-pos-tablet:' . ( 'outside' === $arrow_pos_tablet ? '0px' : $arrow_offset_tablet . 'px' ),
	'--eib-arrow-pos-mobile:' . ( 'outside' === $arrow_pos_mobile ? '0px' : $arrow_offset_mobile . 'px' ),
	'--eib-arrow-size-desktop:' . $arrow_btn_desktop . 'px',
	'--eib-arrow-size-tablet:' . $arrow_btn_tablet . 'px',
	'--eib-arrow-size-mobile:' . $arrow_btn_mobile . 'px',
	'--eib-arrow-icon-desktop:' . $arrow_icon_desktop . 'px',
	'--eib-arrow-icon-tablet:' . $arrow_icon_tablet . 'px',
	'--eib-arrow-icon-mobile:' . $arrow_icon_mobile . 'px',
	'--eib-arrow-stroke-width:' . $arrow_stroke,
	'--eib-arrow-color:' . $arrow_color,
	'--eib-arrow-hover-color:' . $arrow_hover_color,
	'--eib-arrow-bg:' . $arrow_bg,
	'--eib-arrow-hover-bg:' . $arrow_hover_bg,
	'--eib-arrow-border-color:' . $arrow_border_color,
	'--eib-arrow-hover-border-color:' . $arrow_hover_border_color,
	'--eib-arrow-border-width:' . $arrow_border_width . 'px',
	'--eib-arrow-radius:' . $arrow_radius . '%',
	'--eib-dot-size:' . $dot_size . 'px',
	'--eib-dot-spacing:' . $dot_spacing . 'px',
	'--eib-dot-top-spacing:' . $dot_top_spacing . 'px',
	'--eib-dot-inactive-color:' . $dot_inactive_color,
	'--eib-dot-active-color:' . $dot_active_color,
	'--eib-transition-speed:' . $transition_speed . 'ms',
);

$root_classes = array(
	'eib-root',
	'eib-desktop-' . $mode_desktop,
	'eib-tablet-' . $mode_tablet,
	'eib-mobile-' . $mode_mobile,
);

if ( $equal_height ) {
	$root_classes[] = 'eib-equal-height';
}
if ( $enable_hover_lift ) {
	$root_classes[] = 'eib-has-hover-lift';
}
if ( $mobile_peek && 'carousel' === $mode_mobile && 1 === $cols_mobile ) {
	$root_classes[] = 'eib-mobile-peek';
}
if ( ! $show_arrows_desktop || ! $can_slide_desktop || 'carousel' !== $mode_desktop ) {
	$root_classes[] = 'eib-hide-arrows-desktop';
}
if ( ! $show_arrows_tablet || ! $can_slide_tablet || 'carousel' !== $mode_tablet ) {
	$root_classes[] = 'eib-hide-arrows-tablet';
}
if ( ! $show_arrows_mobile || ! $can_slide_mobile || 'carousel' !== $mode_mobile ) {
	$root_classes[] = 'eib-hide-arrows-mobile';
}
if ( ! $show_dots_desktop || ! $can_slide_desktop || 'carousel' !== $mode_desktop ) {
	$root_classes[] = 'eib-hide-dots-desktop';
}
if ( ! $show_dots_tablet || ! $can_slide_tablet || 'carousel' !== $mode_tablet ) {
	$root_classes[] = 'eib-hide-dots-tablet';
}
if ( ! $show_dots_mobile || ! $can_slide_mobile || 'carousel' !== $mode_mobile ) {
	$root_classes[] = 'eib-hide-dots-mobile';
}

$extra_attrs = array(
	'class' => implode( ' ', $root_classes ),
	'style' => implode( ';', $style_rules ),
);

if ( $needs_carousel ) {
	$carousel_config = array(
		'modeDesktop'           => $mode_desktop,
		'modeTablet'            => $mode_tablet,
		'modeMobile'            => $mode_mobile,
		'columnsDesktop'        => $cols_desktop,
		'columnsTablet'         => $cols_tablet,
		'columnsMobile'         => $cols_mobile,
		'slidesPerGroupDesktop' => $spg_desktop,
		'slidesPerGroupTablet'  => $spg_tablet,
		'slidesPerGroupMobile'  => $spg_mobile,
		'gapDesktop'            => $gap_desktop,
		'gapTablet'             => $gap_tablet,
		'gapMobile'             => $gap_mobile,
		'infiniteLoop'          => $infinite_loop,
		'autoplay'              => $autoplay,
		'autoplayDelay'         => $autoplay_delay,
		'transitionSpeed'       => $transition_speed,
		'pauseOnHover'          => $pause_on_hover,
		'mobilePeek'            => $mobile_peek,
		'itemCount'             => $item_count,
	);
	$extra_attrs['data-eib-config'] = wp_json_encode( $carousel_config );
}

$wrapper_attributes = get_block_wrapper_attributes( $extra_attrs );

$render_arrows = $needs_carousel && (
	( 'carousel' === $mode_desktop && $show_arrows_desktop && $can_slide_desktop ) ||
	( 'carousel' === $mode_tablet && $show_arrows_tablet && $can_slide_tablet ) ||
	( 'carousel' === $mode_mobile && $show_arrows_mobile && $can_slide_mobile )
);

$render_dots = $needs_carousel && (
	( 'carousel' === $mode_desktop && $show_dots_desktop && $can_slide_desktop ) ||
	( 'carousel' === $mode_tablet && $show_dots_tablet && $can_slide_tablet ) ||
	( 'carousel' === $mode_mobile && $show_dots_mobile && $can_slide_mobile )
);
?>
<div <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
	<div class="eib-shell">
		<div class="eib-stage">
			<div class="eib-viewport<?php echo $needs_carousel ? ' swiper' : ''; ?>">
				<div class="eib-track<?php echo $needs_carousel ? ' swiper-wrapper' : ''; ?>">
					<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				</div>
			</div>
			<?php if ( $render_arrows ) : ?>
				<button
					type="button"
					class="eib-arrow eib-arrow--prev"
					aria-label="<?php echo esc_attr__( 'Previous slide', 'elementary-info-box' ); ?>"
				>
					<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
						<path
							d="M15 18L9 12L15 6"
							stroke="currentColor"
							stroke-width="<?php echo esc_attr( (string) $arrow_stroke ); ?>"
							stroke-linecap="round"
							stroke-linejoin="round"
						/>
					</svg>
				</button>
				<button
					type="button"
					class="eib-arrow eib-arrow--next"
					aria-label="<?php echo esc_attr__( 'Next slide', 'elementary-info-box' ); ?>"
				>
					<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
						<path
							d="M9 6L15 12L9 18"
							stroke="currentColor"
							stroke-width="<?php echo esc_attr( (string) $arrow_stroke ); ?>"
							stroke-linecap="round"
							stroke-linejoin="round"
						/>
					</svg>
				</button>
			<?php endif; ?>
		</div>
		<?php if ( $render_dots ) : ?>
			<div class="eib-pagination"></div>
		<?php endif; ?>
	</div>
</div>
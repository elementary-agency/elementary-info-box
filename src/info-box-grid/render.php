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

if ( ! function_exists( 'elementary_info_box_render_grid_block_template' ) ) {
	/**
	 * Renders the Elementary Info Box Grid / Carousel block inside an isolated scope.
	 *
	 * @param array         $attributes Block attributes.
	 * @param string        $content    Rendered InnerBlocks HTML.
	 * @param WP_Block|null $block      Block instance.
	 */
	function elementary_info_box_render_grid_block_template( array $attributes, string $content, ?WP_Block $block ): void {
		$item_count = 0;
		if ( null !== $block && ! empty( $block->inner_blocks ) ) {
			$item_count = count( $block->inner_blocks );
		}

		if ( 0 === $item_count || '' === trim( $content ) ) {
			return;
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

		$cols_desktop = elementary_info_box_clamp_int( $attributes['columnsDesktop'] ?? null, 3, 1, 6 );
		$cols_tablet  = elementary_info_box_clamp_int( $attributes['columnsTablet'] ?? null, 2, 1, 6 );
		$cols_mobile  = elementary_info_box_clamp_int( $attributes['columnsMobile'] ?? null, 1, 1, 6 );

		$spg_desktop = elementary_info_box_clamp_int( $attributes['slidesPerGroupDesktop'] ?? null, 1, 1, 6 );
		$spg_tablet  = elementary_info_box_clamp_int( $attributes['slidesPerGroupTablet'] ?? null, 1, 1, 6 );
		$spg_mobile  = elementary_info_box_clamp_int( $attributes['slidesPerGroupMobile'] ?? null, 1, 1, 6 );

		$gap_desktop = elementary_info_box_clamp_int( $attributes['gapDesktop'] ?? null, 24, 0, 120 );
		$gap_tablet  = elementary_info_box_clamp_int( $attributes['gapTablet'] ?? null, 20, 0, 120 );
		$gap_mobile  = elementary_info_box_clamp_int( $attributes['gapMobile'] ?? null, 16, 0, 120 );

		$card_pad_desktop = elementary_info_box_clamp_int( $attributes['cardPaddingDesktop'] ?? null, 32, 0, 100 );
		$card_pad_tablet  = elementary_info_box_clamp_int( $attributes['cardPaddingTablet'] ?? null, 24, 0, 100 );
		$card_pad_mobile  = elementary_info_box_clamp_int( $attributes['cardPaddingMobile'] ?? null, 20, 0, 100 );

		$card_min_h_desktop = elementary_info_box_clamp_int( $attributes['cardMinHeightDesktop'] ?? null, 0, 0, 1000 );
		$card_min_h_tablet  = elementary_info_box_clamp_int( $attributes['cardMinHeightTablet'] ?? null, 0, 0, 1000 );
		$card_min_h_mobile  = elementary_info_box_clamp_int( $attributes['cardMinHeightMobile'] ?? null, 0, 0, 1000 );

		$equal_height    = ! isset( $attributes['equalHeight'] ) || (bool) $attributes['equalHeight'];
		$valid_justifies = array( 'flex-start', 'center', 'flex-end', 'space-between' );
		$card_justify    = isset( $attributes['cardVerticalAlign'] ) && in_array( $attributes['cardVerticalAlign'], $valid_justifies, true )
			? $attributes['cardVerticalAlign']
			: 'flex-start';

		$card_content_gap = elementary_info_box_clamp_int( $attributes['cardContentGap'] ?? null, 12, 0, 64 );

		$card_bg           = elementary_info_box_sanitize_css_color( $attributes['cardBgColor'] ?? '#FFFFFF', '#FFFFFF' );
		$card_bg_hover_raw = isset( $attributes['cardBgHoverColor'] ) && is_string( $attributes['cardBgHoverColor'] )
			? trim( $attributes['cardBgHoverColor'] )
			: '';
		$card_bg_hover     = '' !== $card_bg_hover_raw
			? elementary_info_box_sanitize_css_color( $card_bg_hover_raw, $card_bg )
			: $card_bg;

		$card_border           = elementary_info_box_sanitize_css_color( $attributes['cardBorderColor'] ?? '#E5E7EB', '#E5E7EB' );
		$card_border_hover_raw = isset( $attributes['cardBorderHoverColor'] ) && is_string( $attributes['cardBorderHoverColor'] )
			? trim( $attributes['cardBorderHoverColor'] )
			: '';
		$card_border_hover     = '' !== $card_border_hover_raw
			? elementary_info_box_sanitize_css_color( $card_border_hover_raw, $card_border )
			: $card_border;

		$card_border_width = elementary_info_box_clamp_int( $attributes['cardBorderWidth'] ?? null, 1, 0, 12 );
		$card_radius       = elementary_info_box_clamp_int( $attributes['cardBorderRadius'] ?? null, 16, 0, 80 );

		$shadow_presets   = array(
			'none' => 'none',
			'sm'   => '0 2px 8px rgba(15, 23, 42, 0.06)',
			'md'   => '0 8px 24px rgba(15, 23, 42, 0.08)',
			'lg'   => '0 16px 36px rgba(15, 23, 42, 0.12)',
			'xl'   => '0 24px 48px rgba(15, 23, 42, 0.16)',
		);
		$valid_shadows    = array_keys( $shadow_presets );
		$shadow_key       = isset( $attributes['cardShadow'] ) && in_array( $attributes['cardShadow'], $valid_shadows, true )
			? $attributes['cardShadow']
			: 'none';
		$hover_shadow_key = isset( $attributes['cardHoverShadow'] ) && in_array( $attributes['cardHoverShadow'], $valid_shadows, true )
			? $attributes['cardHoverShadow']
			: 'md';
		$card_shadow      = $shadow_presets[ $shadow_key ];
		$card_hover_shd   = $shadow_presets[ $hover_shadow_key ];

		$enable_hover_lift = ! empty( $attributes['enableHoverLift'] );
		$hover_lift_offset = elementary_info_box_clamp_int( $attributes['hoverLiftOffset'] ?? null, 4, 1, 24 );

		$infinite_loop    = ! empty( $attributes['infiniteLoop'] );
		$autoplay         = ! empty( $attributes['autoplay'] );
		$autoplay_delay   = elementary_info_box_clamp_int( $attributes['autoplayDelay'] ?? null, 4000, 1000, 15000 );
		$transition_speed = elementary_info_box_clamp_int( $attributes['transitionSpeed'] ?? null, 500, 100, 2000 );
		$pause_on_hover   = ! isset( $attributes['pauseOnHover'] ) || (bool) $attributes['pauseOnHover'];
		$mobile_peek      = ! empty( $attributes['mobilePeek'] );

		$show_arrows_desktop = ! isset( $attributes['showArrowsDesktop'] ) || (bool) $attributes['showArrowsDesktop'];
		$show_arrows_tablet  = ! isset( $attributes['showArrowsTablet'] ) || (bool) $attributes['showArrowsTablet'];
		$show_arrows_mobile  = ! empty( $attributes['showArrowsMobile'] );

		$valid_arrow_pos   = array( 'inside', 'outside' );
		$arrow_pos_desktop = isset( $attributes['arrowPositionDesktop'] ) && in_array( $attributes['arrowPositionDesktop'], $valid_arrow_pos, true )
			? $attributes['arrowPositionDesktop']
			: 'outside';
		$arrow_pos_tablet  = isset( $attributes['arrowPositionTablet'] ) && in_array( $attributes['arrowPositionTablet'], $valid_arrow_pos, true )
			? $attributes['arrowPositionTablet']
			: 'inside';
		$arrow_pos_mobile  = isset( $attributes['arrowPositionMobile'] ) && in_array( $attributes['arrowPositionMobile'], $valid_arrow_pos, true )
			? $attributes['arrowPositionMobile']
			: 'inside';

		$show_dots_desktop = ! isset( $attributes['showDotsDesktop'] ) || (bool) $attributes['showDotsDesktop'];
		$show_dots_tablet  = ! isset( $attributes['showDotsTablet'] ) || (bool) $attributes['showDotsTablet'];
		$show_dots_mobile  = ! isset( $attributes['showDotsMobile'] ) || (bool) $attributes['showDotsMobile'];

		$arrow_btn_desktop = elementary_info_box_clamp_int( $attributes['arrowButtonSizeDesktop'] ?? null, 44, 24, 72 );
		$arrow_btn_tablet  = elementary_info_box_clamp_int( $attributes['arrowButtonSizeTablet'] ?? null, 40, 24, 72 );
		$arrow_btn_mobile  = elementary_info_box_clamp_int( $attributes['arrowButtonSizeMobile'] ?? null, 36, 24, 72 );

		$arrow_icon_desktop = elementary_info_box_clamp_int( $attributes['arrowIconSizeDesktop'] ?? null, 20, 12, 40 );
		$arrow_icon_tablet  = elementary_info_box_clamp_int( $attributes['arrowIconSizeTablet'] ?? null, 18, 12, 40 );
		$arrow_icon_mobile  = elementary_info_box_clamp_int( $attributes['arrowIconSizeMobile'] ?? null, 16, 12, 40 );

		$arrow_stroke = elementary_info_box_format_float( $attributes['arrowIconStrokeWidth'] ?? null, 2.0, 0.5, 4.0, 2 );

		$arrow_offset_desktop = elementary_info_box_clamp_int( $attributes['arrowEdgeOffsetDesktop'] ?? null, 16, 0, 64 );
		$arrow_offset_tablet  = elementary_info_box_clamp_int( $attributes['arrowEdgeOffsetTablet'] ?? null, 12, 0, 64 );
		$arrow_offset_mobile  = elementary_info_box_clamp_int( $attributes['arrowEdgeOffsetMobile'] ?? null, 8, 0, 64 );

		$arrow_color              = elementary_info_box_sanitize_css_color( $attributes['arrowIconColor'] ?? '#111111', '#111111' );
		$arrow_hover_color        = elementary_info_box_sanitize_css_color( $attributes['arrowIconHoverColor'] ?? '#FFFFFF', '#FFFFFF' );
		$arrow_bg                 = elementary_info_box_sanitize_css_color( $attributes['arrowBgColor'] ?? '#FFFFFF', '#FFFFFF' );
		$arrow_hover_bg           = elementary_info_box_sanitize_css_color( $attributes['arrowBgHoverColor'] ?? '#111111', '#111111' );
		$arrow_border_color       = elementary_info_box_sanitize_css_color( $attributes['arrowBorderColor'] ?? '#E5E7EB', '#E5E7EB' );
		$arrow_hover_border_color = elementary_info_box_sanitize_css_color( $attributes['arrowBorderHoverColor'] ?? '#111111', '#111111' );
		$arrow_border_width       = elementary_info_box_clamp_int( $attributes['arrowBorderWidth'] ?? null, 1, 0, 6 );
		$arrow_radius             = elementary_info_box_clamp_int( $attributes['arrowBorderRadius'] ?? null, 50, 0, 50 );

		$dot_size           = elementary_info_box_clamp_int( $attributes['dotSize'] ?? null, 8, 4, 20 );
		$dot_spacing        = elementary_info_box_clamp_int( $attributes['dotSpacing'] ?? null, 8, 2, 24 );
		$dot_top_spacing    = elementary_info_box_clamp_int( $attributes['dotTopSpacing'] ?? null, 20, 0, 48 );
		$dot_inactive_color = elementary_info_box_sanitize_css_color( $attributes['dotInactiveColor'] ?? '#D1D5DB', '#D1D5DB' );
		$dot_active_color   = elementary_info_box_sanitize_css_color( $attributes['dotActiveColor'] ?? '#111111', '#111111' );

		$needs_carousel = (
			'carousel' === $mode_desktop ||
			'carousel' === $mode_tablet ||
			'carousel' === $mode_mobile
		);

		if ( $needs_carousel ) {
			wp_enqueue_style( 'elementary-info-box-carousel-view-style' );
			wp_enqueue_script( 'elementary-info-box-carousel-view-script' );
		}

		$can_slide_desktop = $item_count > $cols_desktop;
		$can_slide_tablet  = $item_count > $cols_tablet;
		$can_slide_mobile  = $item_count > $cols_mobile;

		$safe_pad_desktop = ( 'carousel' === $mode_desktop && $show_arrows_desktop && $can_slide_desktop && 'outside' === $arrow_pos_desktop )
			? ( $arrow_btn_desktop + $arrow_offset_desktop ) . 'px'
			: '0px';
		$safe_pad_tablet  = ( 'carousel' === $mode_tablet && $show_arrows_tablet && $can_slide_tablet && 'outside' === $arrow_pos_tablet )
			? ( $arrow_btn_tablet + $arrow_offset_tablet ) . 'px'
			: '0px';
		$safe_pad_mobile  = ( 'carousel' === $mode_mobile && $show_arrows_mobile && $can_slide_mobile && 'outside' === $arrow_pos_mobile )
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
			$carousel_config                = array(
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
				'a11y'                  => array(
					'prevSlideMessage'        => __( 'Previous slide', 'elementary-info-box' ),
					'nextSlideMessage'        => __( 'Next slide', 'elementary-info-box' ),
					'paginationBulletMessage' => sprintf(
						/* translators: %s: Slide index token ({{index}}) replaced by Swiper. */
						__( 'Go to slide %s', 'elementary-info-box' ),
						'{{index}}'
					),
				),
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
		<div <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Attribute values escaped by get_block_wrapper_attributes(). ?>>
			<div class="eib-shell">
				<div class="eib-stage">
					<div class="<?php echo esc_attr( $needs_carousel ? 'eib-viewport swiper' : 'eib-viewport' ); ?>">
						<div class="<?php echo esc_attr( $needs_carousel ? 'eib-track swiper-wrapper' : 'eib-track' ); ?>">
							<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Rendered InnerBlocks HTML from WordPress core block parser. ?>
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
									stroke-width="<?php echo esc_attr( $arrow_stroke ); ?>"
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
									stroke-width="<?php echo esc_attr( $arrow_stroke ); ?>"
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
		<?php
	}
}

elementary_info_box_render_grid_block_template(
	isset( $attributes ) && is_array( $attributes ) ? $attributes : array(),
	isset( $content ) && is_string( $content ) ? $content : '',
	isset( $block ) && $block instanceof WP_Block ? $block : null
);
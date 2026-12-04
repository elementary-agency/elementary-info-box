/**
 * Elementary Info Box — Parent Grid & Hybrid Carousel Editor Component (v1.0.0).
 */
import { __, sprintf } from '@wordpress/i18n';
import { useState, useEffect, useMemo } from '@wordpress/element';
import { useSelect, useDispatch, useRegistry } from '@wordpress/data';
import { createBlock } from '@wordpress/blocks';
import {
    useBlockProps,
    useInnerBlocksProps,
    InspectorControls,
    BlockControls,
} from '@wordpress/block-editor';
import {
    PanelBody,
    RangeControl,
    ToggleControl,
    SelectControl,
    Button,
    ButtonGroup,
    ToolbarGroup,
    ToolbarButton,
    Dropdown,
    ColorPalette,
    ColorIndicator,
    Notice,
} from '@wordpress/components';

const ALLOWED_BLOCKS = ['elementary/info-box-item'];

const INITIAL_GRID_TEMPLATE = [
    [
        'elementary/info-box-item',
        {},
        [
            [
                'core/heading',
                {
                    level: 3,
                    placeholder: __('Feature One', 'elementary-info-box'),
                },
            ],
            [
                'core/paragraph',
                {
                    placeholder: __(
                        'Describe your first feature or service with any Gutenberg blocks.',
                        'elementary-info-box'
                    ),
                },
            ],
        ],
    ],
    [
        'elementary/info-box-item',
        {},
        [
            [
                'core/heading',
                {
                    level: 3,
                    placeholder: __('Feature Two', 'elementary-info-box'),
                },
            ],
            [
                'core/paragraph',
                {
                    placeholder: __(
                        'Add icons, italic subtitles, images, or buttons freely.',
                        'elementary-info-box'
                    ),
                },
            ],
        ],
    ],
    [
        'elementary/info-box-item',
        {},
        [
            [
                'core/heading',
                {
                    level: 3,
                    placeholder: __('Feature Three', 'elementary-info-box'),
                },
            ],
            [
                'core/paragraph',
                {
                    placeholder: __(
                        'Switch between Grid and Carousel per device.',
                        'elementary-info-box'
                    ),
                },
            ],
        ],
    ],
];

const DEVICES = [
    { id: 'Desktop', label: 'Desktop', short: 'D' },
    { id: 'Tablet', label: 'Tablet', short: 'T' },
    { id: 'Mobile', label: 'Mobile', short: 'M' },
];

const MODE_OPTIONS = [
    { label: __('Grid (Static)', 'elementary-info-box'), value: 'grid' },
    {
        label: __('Carousel (Slider)', 'elementary-info-box'),
        value: 'carousel',
    },
];

const ARROW_POSITION_OPTIONS = [
    { label: __('Inside', 'elementary-info-box'), value: 'inside' },
    { label: __('Outside', 'elementary-info-box'), value: 'outside' },
];

const CARD_VERTICAL_ALIGN_OPTIONS = [
    { label: __('Top', 'elementary-info-box'), value: 'flex-start' },
    { label: __('Center', 'elementary-info-box'), value: 'center' },
    { label: __('Bottom', 'elementary-info-box'), value: 'flex-end' },
    {
        label: __('Space Between', 'elementary-info-box'),
        value: 'space-between',
    },
];

const SHADOW_PRESETS = {
    none: 'none',
    sm: '0 2px 8px rgba(15, 23, 42, 0.06)',
    md: '0 8px 24px rgba(15, 23, 42, 0.08)',
    lg: '0 16px 36px rgba(15, 23, 42, 0.12)',
    xl: '0 24px 48px rgba(15, 23, 42, 0.16)',
};

const SHADOW_OPTIONS = [
    { label: __('None', 'elementary-info-box'), value: 'none' },
    { label: __('Subtle (SM)', 'elementary-info-box'), value: 'sm' },
    { label: __('Medium (MD)', 'elementary-info-box'), value: 'md' },
    { label: __('Large (LG)', 'elementary-info-box'), value: 'lg' },
    { label: __('Extra Large (XL)', 'elementary-info-box'), value: 'xl' },
];

function isTransparentColor(colorValue) {
    if (!colorValue) {
        return true;
    }
    const normalized = String(colorValue).trim().toLowerCase();
    return (
        normalized === 'transparent' ||
        normalized === 'rgba(0, 0, 0, 0)' ||
        normalized === 'rgba(0,0,0,0)' ||
        /^#[0-9a-f]{6}00$/.test(normalized)
    );
}

function buildEditorColorPalettes(blockEditorSettings) {
    const rawFeaturesPalette =
        blockEditorSettings?.__experimentalFeatures?.color?.palette || {};

    const normalizeList = (list) => {
        if (!Array.isArray(list)) {
            return [];
        }
        return list
            .filter(
                (item) =>
                    item &&
                    typeof item.color === 'string' &&
                    item.color.trim() !== ''
            )
            .map((item) => ({
                name: item.name || item.slug || item.color,
                color: item.color,
            }));
    };

    const themeOrigins = normalizeList(rawFeaturesPalette.theme);
    const customOrigins = normalizeList(rawFeaturesPalette.custom);
    const defaultOrigins = normalizeList(rawFeaturesPalette.default);
    const legacyColors = normalizeList(blockEditorSettings?.colors);

    const themePalette =
        themeOrigins.length > 0 ? themeOrigins : legacyColors;
    const knownColors = new Set(
        [...themePalette, ...customOrigins].map((c) =>
            c.color.toLowerCase()
        )
    );
    const extraLegacy = legacyColors.filter(
        (c) => !knownColors.has(c.color.toLowerCase())
    );
    const customPalette = [...customOrigins, ...extraLegacy];

    const essentialDefaults = [
        {
            name: __('Transparent', 'elementary-info-box'),
            color: 'transparent',
        },
        {
            name: __('White', 'elementary-info-box'),
            color: '#FFFFFF',
        },
        {
            name: __('Soft Surface', 'elementary-info-box'),
            color: '#F9FAFB',
        },
        {
            name: __('Light Gray', 'elementary-info-box'),
            color: '#E5E7EB',
        },
        {
            name: __('Medium Gray', 'elementary-info-box'),
            color: '#9CA3AF',
        },
        {
            name: __('Dark Gray', 'elementary-info-box'),
            color: '#374151',
        },
        {
            name: __('Black', 'elementary-info-box'),
            color: '#111111',
        },
    ];

    const seenDefaults = new Set(
        essentialDefaults.map((c) => c.color.toLowerCase())
    );
    const mergedDefaults = [...essentialDefaults];
    defaultOrigins.forEach((item) => {
        const lower = item.color.toLowerCase();
        if (!seenDefaults.has(lower)) {
            seenDefaults.add(lower);
            mergedDefaults.push(item);
        }
    });

    const groups = [];
    if (themePalette.length > 0) {
        groups.push({
            name: __('Theme', 'elementary-info-box'),
            colors: themePalette,
        });
    }
    if (customPalette.length > 0) {
        groups.push({
            name: __('Custom', 'elementary-info-box'),
            colors: customPalette,
        });
    }
    groups.push({
        name: __('Default', 'elementary-info-box'),
        colors: mergedDefaults,
    });

    return groups;
}

function ResponsiveLabel({ label, activeDevice, onSelectDevice }) {
    return (
        <span className="eib-responsive-label">
            <span className="eib-responsive-label__text">{label}</span>
            <span
                className="eib-device-pills"
                role="group"
                aria-label={__(
                    'Responsive device selector',
                    'elementary-info-box'
                )}
            >
                {DEVICES.map((device) => {
                    const isActive = activeDevice === device.id;
                    return (
                        <button
                            key={device.id}
                            type="button"
                            className={`eib-device-pill${isActive ? ' is-active' : ''
                                }`}
                            onClick={() => onSelectDevice(device.id)}
                            title={sprintf(
                                /* translators: %s: Device name (Desktop, Tablet, Mobile). */
                                __(
                                    'Switch to %s view',
                                    'elementary-info-box'
                                ),
                                device.label
                            )}
                            aria-label={sprintf(
                                /* translators: %s: Device name (Desktop, Tablet, Mobile). */
                                __(
                                    'Switch to %s view',
                                    'elementary-info-box'
                                ),
                                device.label
                            )}
                            aria-pressed={isActive}
                        >
                            {device.short}
                        </button>
                    );
                })}
            </span>
        </span>
    );
}

function ThemeColorControl({
    label,
    value,
    defaultValue,
    palettes,
    enableAlpha = true,
    onChange,
}) {
    const transparentActive = isTransparentColor(value);
    const displayValue = transparentActive
        ? __('Transparent', 'elementary-info-box')
        : value;

    return (
        <div className="eib-color-row">
            <span className="eib-color-row__label">{label}</span>
            <Dropdown
                popoverProps={{ placement: 'left-start' }}
                renderToggle={({ isOpen, onToggle }) => (
                    <button
                        type="button"
                        className={`eib-color-row__trigger${transparentActive ? ' is-transparent' : ''
                            }`}
                        onClick={onToggle}
                        aria-expanded={isOpen}
                        aria-label={sprintf(
                            /* translators: %s: Color setting label. */
                            __('Select %s', 'elementary-info-box'),
                            label
                        )}
                    >
                        <ColorIndicator
                            colorValue={
                                transparentActive ? 'transparent' : value
                            }
                        />
                        <span className="eib-color-row__value">
                            {displayValue}
                        </span>
                    </button>
                )}
                renderContent={() => (
                    <div className="eib-color-popover">
                        <div className="eib-color-popover__header">
                            <span>{label}</span>
                            <div className="eib-color-popover__actions">
                                <Button
                                    variant={
                                        transparentActive
                                            ? 'secondary'
                                            : 'tertiary'
                                    }
                                    size="small"
                                    onClick={() => onChange('transparent')}
                                >
                                    {__(
                                        'Transparent',
                                        'elementary-info-box'
                                    )}
                                </Button>
                                <Button
                                    variant="tertiary"
                                    size="small"
                                    onClick={() => onChange(defaultValue)}
                                >
                                    {__('Reset', 'elementary-info-box')}
                                </Button>
                            </div>
                        </div>
                        <ColorPalette
                            colors={palettes}
                            value={value}
                            onChange={(nextColor) =>
                                onChange(nextColor || 'transparent')
                            }
                            enableAlpha={enableAlpha}
                            clearable={false}
                        />
                    </div>
                )}
            />
        </div>
    );
}

export default function Edit({ attributes, setAttributes, clientId }) {
    const {
        modeDesktop,
        modeTablet,
        modeMobile,
        columnsDesktop,
        columnsTablet,
        columnsMobile,
        slidesPerGroupDesktop,
        slidesPerGroupTablet,
        slidesPerGroupMobile,
        gapDesktop,
        gapTablet,
        gapMobile,
        equalHeight,
        cardVerticalAlign,
        cardMinHeightDesktop,
        cardMinHeightTablet,
        cardMinHeightMobile,
        cardPaddingDesktop,
        cardPaddingTablet,
        cardPaddingMobile,
        cardContentGap,
        cardBgColor,
        cardBgHoverColor,
        cardBorderColor,
        cardBorderHoverColor,
        cardBorderWidth,
        cardBorderRadius,
        cardShadow,
        cardHoverShadow,
        enableHoverLift,
        hoverLiftOffset,
        infiniteLoop,
        autoplay,
        autoplayDelay,
        transitionSpeed,
        pauseOnHover,
        mobilePeek,
        showArrowsDesktop,
        showArrowsTablet,
        showArrowsMobile,
        arrowPositionDesktop,
        arrowPositionTablet,
        arrowPositionMobile,
        showDotsDesktop,
        showDotsTablet,
        showDotsMobile,
        arrowButtonSizeDesktop,
        arrowButtonSizeTablet,
        arrowButtonSizeMobile,
        arrowIconSizeDesktop,
        arrowIconSizeTablet,
        arrowIconSizeMobile,
        arrowIconStrokeWidth,
        arrowEdgeOffsetDesktop,
        arrowEdgeOffsetTablet,
        arrowEdgeOffsetMobile,
        arrowIconColor,
        arrowIconHoverColor,
        arrowBgColor,
        arrowBgHoverColor,
        arrowBorderColor,
        arrowBorderHoverColor,
        arrowBorderWidth,
        arrowBorderRadius,
        dotSize,
        dotSpacing,
        dotTopSpacing,
        dotInactiveColor,
        dotActiveColor,
    } = attributes;

    const registry = useRegistry();
    const { insertBlock, selectBlock } = useDispatch('core/block-editor');

    const [cardColorTab, setCardColorTab] = useState('normal');
    const [arrowColorTab, setArrowColorTab] = useState('normal');
    const [previewIndex, setPreviewIndex] = useState(0);

    const {
        activeDevice,
        blockEditorSettings,
        itemCount,
        selectedChildIndex,
    } = useSelect(
        (select) => {
            let currentDevice = 'Desktop';
            const editorStore = select('core/editor');
            const editPostStore = select('core/edit-post');
            const editSiteStore = select('core/edit-site');

            if (
                editorStore &&
                typeof editorStore.getDeviceType === 'function'
            ) {
                currentDevice = editorStore.getDeviceType() || 'Desktop';
            } else if (
                editPostStore &&
                typeof editPostStore.__experimentalGetPreviewDeviceType ===
                'function'
            ) {
                currentDevice =
                    editPostStore.__experimentalGetPreviewDeviceType() ||
                    'Desktop';
            } else if (
                editSiteStore &&
                typeof editSiteStore.__experimentalGetPreviewDeviceType ===
                'function'
            ) {
                currentDevice =
                    editSiteStore.__experimentalGetPreviewDeviceType() ||
                    'Desktop';
            }

            const normalizedDevice = ['Desktop', 'Tablet', 'Mobile'].includes(
                currentDevice
            )
                ? currentDevice
                : 'Desktop';

            const blockEditor = select('core/block-editor');
            const settings = blockEditor?.getSettings?.() || {};
            const childIds = blockEditor?.getBlockOrder?.(clientId) || [];
            const selectedId = blockEditor?.getSelectedBlockClientId?.();

            let foundChildIdx = -1;
            if (selectedId) {
                const directIdx = childIds.indexOf(selectedId);
                if (directIdx !== -1) {
                    foundChildIdx = directIdx;
                } else {
                    const parents =
                        blockEditor?.getBlockParents?.(selectedId) || [];
                    const matchingCardId = childIds.find((id) =>
                        parents.includes(id)
                    );
                    if (matchingCardId) {
                        foundChildIdx = childIds.indexOf(matchingCardId);
                    }
                }
            }

            return {
                activeDevice: normalizedDevice,
                blockEditorSettings: settings,
                itemCount: childIds.length,
                selectedChildIndex: foundChildIdx,
            };
        },
        [clientId]
    );

    const editorColorPalettes = useMemo(
        () => buildEditorColorPalettes(blockEditorSettings),
        [blockEditorSettings]
    );

    const setPreviewDevice = (nextDevice) => {
        const editorDispatch = registry.dispatch('core/editor');
        if (
            editorDispatch &&
            typeof editorDispatch.setDeviceType === 'function'
        ) {
            editorDispatch.setDeviceType(nextDevice);
            return;
        }
        const editPostDispatch = registry.dispatch('core/edit-post');
        if (
            editPostDispatch &&
            typeof editPostDispatch.__experimentalSetPreviewDeviceType ===
            'function'
        ) {
            editPostDispatch.__experimentalSetPreviewDeviceType(nextDevice);
            return;
        }
        const editSiteDispatch = registry.dispatch('core/edit-site');
        if (
            editSiteDispatch &&
            typeof editSiteDispatch.__experimentalSetPreviewDeviceType ===
            'function'
        ) {
            editSiteDispatch.__experimentalSetPreviewDeviceType(nextDevice);
        }
    };

    const getResponsiveValue = (baseName) =>
        attributes[`${baseName}${activeDevice}`];

    const setResponsiveValue = (baseName, nextValue) => {
        setAttributes({
            [`${baseName}${activeDevice}`]: nextValue,
        });
    };

    const activeMode = getResponsiveValue('mode') || 'grid';
    const activeColumns = getResponsiveValue('columns') || 1;
    const activeSlidesPerGroup = getResponsiveValue('slidesPerGroup') || 1;
    const activeGap = getResponsiveValue('gap') ?? 24;
    const activeCardPadding = getResponsiveValue('cardPadding') ?? 24;
    const activeCardMinHeight = getResponsiveValue('cardMinHeight') ?? 0;
    const activeShowArrows = getResponsiveValue('showArrows');
    const activeArrowPosition = getResponsiveValue('arrowPosition');
    const activeShowDots = getResponsiveValue('showDots');

    const anyCarouselEnabled =
        modeDesktop === 'carousel' ||
        modeTablet === 'carousel' ||
        modeMobile === 'carousel';

    const isActiveCarousel = activeMode === 'carousel';
    const canSlideActive = itemCount > activeColumns;
    const maxStartIndex = Math.max(0, itemCount - activeColumns);

    useEffect(() => {
        if (previewIndex > maxStartIndex) {
            setPreviewIndex(maxStartIndex);
        }
    }, [previewIndex, maxStartIndex]);

    useEffect(() => {
        if (!isActiveCarousel || selectedChildIndex < 0) {
            return;
        }
        if (selectedChildIndex < previewIndex) {
            setPreviewIndex(selectedChildIndex);
        } else if (selectedChildIndex >= previewIndex + activeColumns) {
            setPreviewIndex(
                Math.min(
                    maxStartIndex,
                    selectedChildIndex - activeColumns + 1
                )
            );
        }
    }, [
        isActiveCarousel,
        selectedChildIndex,
        previewIndex,
        activeColumns,
        maxStartIndex,
    ]);

    const handleAddCard = () => {
        const newCard = createBlock('elementary/info-box-item');
        insertBlock(newCard, itemCount, clientId, true);
        selectBlock(newCard.clientId);
    };

    const handlePrevSlide = () => {
        if (!canSlideActive) {
            return;
        }
        setPreviewIndex((current) => {
            const next = current - activeSlidesPerGroup;
            if (next < 0) {
                return infiniteLoop ? maxStartIndex : 0;
            }
            return next;
        });
    };

    const handleNextSlide = () => {
        if (!canSlideActive) {
            return;
        }
        setPreviewIndex((current) => {
            const next = current + activeSlidesPerGroup;
            if (next > maxStartIndex) {
                return infiniteLoop ? 0 : maxStartIndex;
            }
            return next;
        });
    };

    const pageSnapIndices = useMemo(() => {
        if (!canSlideActive) {
            return [];
        }
        const snaps = [];
        for (
            let idx = 0;
            idx <= maxStartIndex;
            idx += activeSlidesPerGroup
        ) {
            snaps.push(idx);
        }
        if (snaps[snaps.length - 1] !== maxStartIndex) {
            snaps.push(maxStartIndex);
        }
        return snaps;
    }, [canSlideActive, maxStartIndex, activeSlidesPerGroup]);

    const canSlideDesktop = itemCount > columnsDesktop;
    const canSlideTablet = itemCount > columnsTablet;
    const canSlideMobile = itemCount > columnsMobile;

    const safePadDesktop =
        modeDesktop === 'carousel' &&
            showArrowsDesktop &&
            canSlideDesktop &&
            arrowPositionDesktop === 'outside'
            ? `${arrowButtonSizeDesktop + arrowEdgeOffsetDesktop}px`
            : '0px';
    const safePadTablet =
        modeTablet === 'carousel' &&
            showArrowsTablet &&
            canSlideTablet &&
            arrowPositionTablet === 'outside'
            ? `${arrowButtonSizeTablet + arrowEdgeOffsetTablet}px`
            : '0px';
    const safePadMobile =
        modeMobile === 'carousel' &&
            showArrowsMobile &&
            canSlideMobile &&
            arrowPositionMobile === 'outside'
            ? `${arrowButtonSizeMobile + arrowEdgeOffsetMobile}px`
            : '0px';

    const effectiveCardBg = cardBgColor || 'transparent';
    const effectiveCardBgHover =
        cardBgHoverColor && cardBgHoverColor !== ''
            ? cardBgHoverColor
            : effectiveCardBg;
    const effectiveCardBorder = cardBorderColor || 'transparent';
    const effectiveCardBorderHover =
        cardBorderHoverColor && cardBorderHoverColor !== ''
            ? cardBorderHoverColor
            : effectiveCardBorder;
    const effectiveShadow = SHADOW_PRESETS[cardShadow] || 'none';
    const effectiveHoverShadow =
        SHADOW_PRESETS[cardHoverShadow] || effectiveShadow;
    const effectiveStrokeWidth = arrowIconStrokeWidth ?? 2;

    const cssVariables = {
        '--eib-cols-desktop': String(columnsDesktop),
        '--eib-cols-tablet': String(columnsTablet),
        '--eib-cols-mobile': String(columnsMobile),
        '--eib-gap-desktop': `${gapDesktop}px`,
        '--eib-gap-tablet': `${gapTablet}px`,
        '--eib-gap-mobile': `${gapMobile}px`,
        '--eib-card-pad-desktop': `${cardPaddingDesktop}px`,
        '--eib-card-pad-tablet': `${cardPaddingTablet}px`,
        '--eib-card-pad-mobile': `${cardPaddingMobile}px`,
        '--eib-card-min-h-desktop':
            cardMinHeightDesktop > 0 ? `${cardMinHeightDesktop}px` : '0px',
        '--eib-card-min-h-tablet':
            cardMinHeightTablet > 0 ? `${cardMinHeightTablet}px` : '0px',
        '--eib-card-min-h-mobile':
            cardMinHeightMobile > 0 ? `${cardMinHeightMobile}px` : '0px',
        '--eib-card-justify': cardVerticalAlign || 'flex-start',
        '--eib-card-content-gap': `${cardContentGap ?? 12}px`,
        '--eib-card-bg': effectiveCardBg,
        '--eib-card-hover-bg': effectiveCardBgHover,
        '--eib-card-border-color': effectiveCardBorder,
        '--eib-card-border-hover-color': effectiveCardBorderHover,
        '--eib-card-border-width': `${cardBorderWidth ?? 1}px`,
        '--eib-card-radius': `${cardBorderRadius ?? 16}px`,
        '--eib-card-shadow': effectiveShadow,
        '--eib-card-hover-shadow': effectiveHoverShadow,
        '--eib-hover-lift': enableHoverLift
            ? `-${hoverLiftOffset ?? 4}px`
            : '0px',
        '--eib-stage-pad-desktop': safePadDesktop,
        '--eib-stage-pad-tablet': safePadTablet,
        '--eib-stage-pad-mobile': safePadMobile,
        '--eib-arrow-pos-desktop':
            arrowPositionDesktop === 'outside'
                ? '0px'
                : `${arrowEdgeOffsetDesktop}px`,
        '--eib-arrow-pos-tablet':
            arrowPositionTablet === 'outside'
                ? '0px'
                : `${arrowEdgeOffsetTablet}px`,
        '--eib-arrow-pos-mobile':
            arrowPositionMobile === 'outside'
                ? '0px'
                : `${arrowEdgeOffsetMobile}px`,
        '--eib-arrow-size-desktop': `${arrowButtonSizeDesktop}px`,
        '--eib-arrow-size-tablet': `${arrowButtonSizeTablet}px`,
        '--eib-arrow-size-mobile': `${arrowButtonSizeMobile}px`,
        '--eib-arrow-icon-desktop': `${arrowIconSizeDesktop}px`,
        '--eib-arrow-icon-tablet': `${arrowIconSizeTablet}px`,
        '--eib-arrow-icon-mobile': `${arrowIconSizeMobile}px`,
        '--eib-arrow-stroke-width': String(effectiveStrokeWidth),
        '--eib-arrow-color': arrowIconColor || 'transparent',
        '--eib-arrow-hover-color': arrowIconHoverColor || 'transparent',
        '--eib-arrow-bg': arrowBgColor || 'transparent',
        '--eib-arrow-hover-bg': arrowBgHoverColor || 'transparent',
        '--eib-arrow-border-color': arrowBorderColor || 'transparent',
        '--eib-arrow-hover-border-color':
            arrowBorderHoverColor || 'transparent',
        '--eib-arrow-border-width': `${arrowBorderWidth}px`,
        '--eib-arrow-radius': `${arrowBorderRadius}%`,
        '--eib-dot-size': `${dotSize}px`,
        '--eib-dot-spacing': `${dotSpacing}px`,
        '--eib-dot-top-spacing': `${dotTopSpacing}px`,
        '--eib-dot-inactive-color': dotInactiveColor || 'transparent',
        '--eib-dot-active-color': dotActiveColor || 'transparent',
        '--eib-transition-speed': `${transitionSpeed}ms`,
        '--eib-preview-index': String(previewIndex),
    };

    const rootClasses = [
        'eib-root',
        'eib-editor-root',
        `eib-desktop-${modeDesktop}`,
        `eib-tablet-${modeTablet}`,
        `eib-mobile-${modeMobile}`,
        isActiveCarousel
            ? 'eib-editor-mode-carousel'
            : 'eib-editor-mode-grid',
        equalHeight ? 'eib-equal-height' : '',
        enableHoverLift ? 'eib-has-hover-lift' : '',
        mobilePeek && modeMobile === 'carousel' && columnsMobile === 1
            ? 'eib-mobile-peek'
            : '',
    ]
        .filter(Boolean)
        .join(' ');

    const blockProps = useBlockProps({
        className: rootClasses,
        style: cssVariables,
        'data-eib-preview-device': activeDevice.toLowerCase(),
    });

    const innerBlocksProps = useInnerBlocksProps(
        {
            className: 'eib-track swiper-wrapper',
        },
        {
            allowedBlocks: ALLOWED_BLOCKS,
            template: INITIAL_GRID_TEMPLATE,
            orientation: 'horizontal',
            renderAppender: false,
        }
    );

    const effectiveArrowsActive =
        isActiveCarousel && activeShowArrows && canSlideActive;
    const effectiveDotsActive =
        isActiveCarousel && activeShowDots && canSlideActive;

    return (
        <>
            <BlockControls>
                <ToolbarGroup>
                    <ToolbarButton
                        onClick={handleAddCard}
                        label={__(
                            'Add New Info Box Card',
                            'elementary-info-box'
                        )}
                    >
                        {__('+ Add Card', 'elementary-info-box')}
                    </ToolbarButton>
                </ToolbarGroup>
            </BlockControls>

            <InspectorControls>
                <PanelBody
                    title={__(
                        'Responsive Layout & Mode',
                        'elementary-info-box'
                    )}
                    initialOpen={true}
                >
                    <SelectControl
                        label={
                            <ResponsiveLabel
                                label={__(
                                    'Display Mode',
                                    'elementary-info-box'
                                )}
                                activeDevice={activeDevice}
                                onSelectDevice={setPreviewDevice}
                            />
                        }
                        value={activeMode}
                        options={MODE_OPTIONS}
                        onChange={(value) =>
                            setResponsiveValue('mode', value)
                        }
                        help={sprintf(
                            /* translators: 1: Desktop mode, 2: Tablet mode, 3: Mobile mode. */
                            __(
                                'Current setup — D: %1$s · T: %2$s · M: %3$s',
                                'elementary-info-box'
                            ),
                            modeDesktop === 'carousel' ? 'Carousel' : 'Grid',
                            modeTablet === 'carousel' ? 'Carousel' : 'Grid',
                            modeMobile === 'carousel' ? 'Carousel' : 'Grid'
                        )}
                    />

                    <RangeControl
                        label={
                            <ResponsiveLabel
                                label={
                                    isActiveCarousel
                                        ? __(
                                            'Cards Per View',
                                            'elementary-info-box'
                                        )
                                        : __(
                                            'Columns',
                                            'elementary-info-box'
                                        )
                                }
                                activeDevice={activeDevice}
                                onSelectDevice={setPreviewDevice}
                            />
                        }
                        value={activeColumns}
                        onChange={(value) =>
                            setResponsiveValue('columns', value ?? 1)
                        }
                        min={1}
                        max={6}
                        step={1}
                    />

                    {isActiveCarousel && (
                        <RangeControl
                            label={
                                <ResponsiveLabel
                                    label={__(
                                        'Slides Per Group',
                                        'elementary-info-box'
                                    )}
                                    activeDevice={activeDevice}
                                    onSelectDevice={setPreviewDevice}
                                />
                            }
                            value={activeSlidesPerGroup}
                            onChange={(value) =>
                                setResponsiveValue(
                                    'slidesPerGroup',
                                    value ?? 1
                                )
                            }
                            min={1}
                            max={6}
                            step={1}
                        />
                    )}

                    <RangeControl
                        label={
                            <ResponsiveLabel
                                label={__(
                                    'Card Gap (px)',
                                    'elementary-info-box'
                                )}
                                activeDevice={activeDevice}
                                onSelectDevice={setPreviewDevice}
                            />
                        }
                        value={activeGap}
                        onChange={(value) =>
                            setResponsiveValue('gap', value ?? 0)
                        }
                        min={0}
                        max={80}
                        step={1}
                    />

                    <ToggleControl
                        label={__(
                            'Equal Height Cards',
                            'elementary-info-box'
                        )}
                        help={__(
                            'Stretches all cards in the same row or carousel track to match the tallest card.',
                            'elementary-info-box'
                        )}
                        checked={Boolean(equalHeight)}
                        onChange={(value) =>
                            setAttributes({ equalHeight: value })
                        }
                    />

                    <SelectControl
                        label={__(
                            'Card Content Vertical Alignment',
                            'elementary-info-box'
                        )}
                        value={cardVerticalAlign || 'flex-start'}
                        options={CARD_VERTICAL_ALIGN_OPTIONS}
                        onChange={(value) =>
                            setAttributes({ cardVerticalAlign: value })
                        }
                    />

                    <RangeControl
                        label={
                            <ResponsiveLabel
                                label={__(
                                    'Min Card Height (px)',
                                    'elementary-info-box'
                                )}
                                activeDevice={activeDevice}
                                onSelectDevice={setPreviewDevice}
                            />
                        }
                        value={activeCardMinHeight}
                        onChange={(value) =>
                            setResponsiveValue('cardMinHeight', value ?? 0)
                        }
                        min={0}
                        max={600}
                        step={10}
                        help={__(
                            '0 = automatic height based on content.',
                            'elementary-info-box'
                        )}
                    />

                    <div className="eib-panel-add-action">
                        <Button
                            variant="secondary"
                            onClick={handleAddCard}
                            className="eib-add-card-panel-btn"
                        >
                            {sprintf(
                                /* translators: %d: Current number of cards. */
                                __(
                                    '+ Add New Card (%d total)',
                                    'elementary-info-box'
                                ),
                                itemCount
                            )}
                        </Button>
                    </div>
                </PanelBody>

                {anyCarouselEnabled && (
                    <>
                        <PanelBody
                            title={__(
                                'Carousel Behavior',
                                'elementary-info-box'
                            )}
                            initialOpen={false}
                        >
                            {isActiveCarousel &&
                                itemCount > 0 &&
                                !canSlideActive && (
                                    <Notice
                                        status="info"
                                        isDismissible={false}
                                        className="eib-panel-notice"
                                    >
                                        {__(
                                            'Navigation is automatically hidden on this device because total cards do not exceed Cards Per View.',
                                            'elementary-info-box'
                                        )}
                                    </Notice>
                                )}
                            <ToggleControl
                                label={__(
                                    'Infinite Loop',
                                    'elementary-info-box'
                                )}
                                checked={Boolean(infiniteLoop)}
                                onChange={(value) =>
                                    setAttributes({ infiniteLoop: value })
                                }
                            />
                            <ToggleControl
                                label={__(
                                    'Autoplay',
                                    'elementary-info-box'
                                )}
                                checked={Boolean(autoplay)}
                                onChange={(value) =>
                                    setAttributes({ autoplay: value })
                                }
                            />
                            <RangeControl
                                label={__(
                                    'Autoplay Delay (ms)',
                                    'elementary-info-box'
                                )}
                                value={autoplayDelay}
                                onChange={(value) =>
                                    setAttributes({ autoplayDelay: value })
                                }
                                min={1000}
                                max={15000}
                                step={100}
                                disabled={!autoplay}
                            />
                            <RangeControl
                                label={__(
                                    'Transition Speed (ms)',
                                    'elementary-info-box'
                                )}
                                value={transitionSpeed}
                                onChange={(value) =>
                                    setAttributes({ transitionSpeed: value })
                                }
                                min={100}
                                max={2000}
                                step={50}
                            />
                            <ToggleControl
                                label={__(
                                    'Pause on Hover',
                                    'elementary-info-box'
                                )}
                                checked={Boolean(pauseOnHover)}
                                onChange={(value) =>
                                    setAttributes({ pauseOnHover: value })
                                }
                                disabled={!autoplay}
                            />
                            {modeMobile === 'carousel' &&
                                columnsMobile === 1 && (
                                    <ToggleControl
                                        label={__(
                                            'Mobile Next-Card Peek (1.15x)',
                                            'elementary-info-box'
                                        )}
                                        help={__(
                                            'Shows a subtle edge of the next card on mobile to hint swipeability.',
                                            'elementary-info-box'
                                        )}
                                        checked={Boolean(mobilePeek)}
                                        onChange={(value) =>
                                            setAttributes({
                                                mobilePeek: value,
                                            })
                                        }
                                    />
                                )}
                        </PanelBody>

                        <PanelBody
                            title={__(
                                'Navigation & Pagination Visibility',
                                'elementary-info-box'
                            )}
                            initialOpen={false}
                        >
                            <ToggleControl
                                label={
                                    <ResponsiveLabel
                                        label={__(
                                            'Show Arrows',
                                            'elementary-info-box'
                                        )}
                                        activeDevice={activeDevice}
                                        onSelectDevice={setPreviewDevice}
                                    />
                                }
                                checked={Boolean(activeShowArrows)}
                                onChange={(value) =>
                                    setResponsiveValue('showArrows', value)
                                }
                            />
                            <SelectControl
                                label={
                                    <ResponsiveLabel
                                        label={__(
                                            'Arrow Position',
                                            'elementary-info-box'
                                        )}
                                        activeDevice={activeDevice}
                                        onSelectDevice={setPreviewDevice}
                                    />
                                }
                                value={activeArrowPosition}
                                options={ARROW_POSITION_OPTIONS}
                                onChange={(value) =>
                                    setResponsiveValue('arrowPosition', value)
                                }
                                disabled={!activeShowArrows}
                            />
                            <ToggleControl
                                label={
                                    <ResponsiveLabel
                                        label={__(
                                            'Show Pagination Dots',
                                            'elementary-info-box'
                                        )}
                                        activeDevice={activeDevice}
                                        onSelectDevice={setPreviewDevice}
                                    />
                                }
                                checked={Boolean(activeShowDots)}
                                onChange={(value) =>
                                    setResponsiveValue('showDots', value)
                                }
                            />
                        </PanelBody>
                    </>
                )}
            </InspectorControls>

            <InspectorControls group="styles">
                <PanelBody
                    title={__('Card Appearance', 'elementary-info-box')}
                    initialOpen={true}
                >
                    <RangeControl
                        label={
                            <ResponsiveLabel
                                label={__(
                                    'Card Inner Padding',
                                    'elementary-info-box'
                                )}
                                activeDevice={activeDevice}
                                onSelectDevice={setPreviewDevice}
                            />
                        }
                        value={activeCardPadding}
                        onChange={(value) =>
                            setResponsiveValue('cardPadding', value ?? 0)
                        }
                        min={0}
                        max={64}
                        step={2}
                    />
                    <RangeControl
                        label={__(
                            'Inner Blocks Vertical Gap',
                            'elementary-info-box'
                        )}
                        value={cardContentGap ?? 12}
                        onChange={(value) =>
                            setAttributes({ cardContentGap: value ?? 12 })
                        }
                        min={0}
                        max={48}
                        step={2}
                    />
                    <RangeControl
                        label={__(
                            'Card Border Width',
                            'elementary-info-box'
                        )}
                        value={cardBorderWidth ?? 1}
                        onChange={(value) =>
                            setAttributes({ cardBorderWidth: value ?? 0 })
                        }
                        min={0}
                        max={8}
                        step={1}
                    />
                    <RangeControl
                        label={__(
                            'Card Border Radius',
                            'elementary-info-box'
                        )}
                        value={cardBorderRadius ?? 16}
                        onChange={(value) =>
                            setAttributes({ cardBorderRadius: value ?? 0 })
                        }
                        min={0}
                        max={64}
                        step={1}
                    />

                    <div className="eib-state-tabs">
                        <ButtonGroup>
                            <Button
                                variant={
                                    cardColorTab === 'normal'
                                        ? 'primary'
                                        : 'secondary'
                                }
                                onClick={() => setCardColorTab('normal')}
                            >
                                {__('Normal', 'elementary-info-box')}
                            </Button>
                            <Button
                                variant={
                                    cardColorTab === 'hover'
                                        ? 'primary'
                                        : 'secondary'
                                }
                                onClick={() => setCardColorTab('hover')}
                            >
                                {__('Hover', 'elementary-info-box')}
                            </Button>
                        </ButtonGroup>
                    </div>

                    {cardColorTab === 'normal' ? (
                        <div className="eib-color-group">
                            <ThemeColorControl
                                label={__(
                                    'Card Background',
                                    'elementary-info-box'
                                )}
                                value={cardBgColor}
                                defaultValue="#FFFFFF"
                                palettes={editorColorPalettes}
                                onChange={(value) =>
                                    setAttributes({ cardBgColor: value })
                                }
                            />
                            <ThemeColorControl
                                label={__(
                                    'Card Border Color',
                                    'elementary-info-box'
                                )}
                                value={cardBorderColor}
                                defaultValue="#E5E7EB"
                                palettes={editorColorPalettes}
                                onChange={(value) =>
                                    setAttributes({ cardBorderColor: value })
                                }
                            />
                            <SelectControl
                                label={__(
                                    'Box Shadow',
                                    'elementary-info-box'
                                )}
                                value={cardShadow || 'none'}
                                options={SHADOW_OPTIONS}
                                onChange={(value) =>
                                    setAttributes({ cardShadow: value })
                                }
                            />
                        </div>
                    ) : (
                        <div className="eib-color-group">
                            <ThemeColorControl
                                label={__(
                                    'Hover Background',
                                    'elementary-info-box'
                                )}
                                value={cardBgHoverColor || cardBgColor}
                                defaultValue="#FFFFFF"
                                palettes={editorColorPalettes}
                                onChange={(value) =>
                                    setAttributes({ cardBgHoverColor: value })
                                }
                            />
                            <ThemeColorControl
                                label={__(
                                    'Hover Border Color',
                                    'elementary-info-box'
                                )}
                                value={
                                    cardBorderHoverColor || cardBorderColor
                                }
                                defaultValue="#111111"
                                palettes={editorColorPalettes}
                                onChange={(value) =>
                                    setAttributes({
                                        cardBorderHoverColor: value,
                                    })
                                }
                            />
                            <SelectControl
                                label={__(
                                    'Hover Box Shadow',
                                    'elementary-info-box'
                                )}
                                value={cardHoverShadow || 'md'}
                                options={SHADOW_OPTIONS}
                                onChange={(value) =>
                                    setAttributes({ cardHoverShadow: value })
                                }
                            />
                            <ToggleControl
                                label={__(
                                    'Hover Lift Effect',
                                    'elementary-info-box'
                                )}
                                checked={Boolean(enableHoverLift)}
                                onChange={(value) =>
                                    setAttributes({ enableHoverLift: value })
                                }
                            />
                            {enableHoverLift && (
                                <RangeControl
                                    label={__(
                                        'Lift Distance (px)',
                                        'elementary-info-box'
                                    )}
                                    value={hoverLiftOffset ?? 4}
                                    onChange={(value) =>
                                        setAttributes({
                                            hoverLiftOffset: value ?? 4,
                                        })
                                    }
                                    min={1}
                                    max={16}
                                    step={1}
                                />
                            )}
                        </div>
                    )}
                </PanelBody>

                {anyCarouselEnabled && (
                    <>
                        <PanelBody
                            title={__(
                                'Arrows Style',
                                'elementary-info-box'
                            )}
                            initialOpen={false}
                        >
                            <RangeControl
                                label={
                                    <ResponsiveLabel
                                        label={__(
                                            'Arrow Button Size',
                                            'elementary-info-box'
                                        )}
                                        activeDevice={activeDevice}
                                        onSelectDevice={setPreviewDevice}
                                    />
                                }
                                value={getResponsiveValue(
                                    'arrowButtonSize'
                                )}
                                onChange={(value) =>
                                    setResponsiveValue(
                                        'arrowButtonSize',
                                        value
                                    )
                                }
                                min={24}
                                max={72}
                                step={1}
                            />
                            <RangeControl
                                label={
                                    <ResponsiveLabel
                                        label={__(
                                            'Arrow Icon Size',
                                            'elementary-info-box'
                                        )}
                                        activeDevice={activeDevice}
                                        onSelectDevice={setPreviewDevice}
                                    />
                                }
                                value={getResponsiveValue('arrowIconSize')}
                                onChange={(value) =>
                                    setResponsiveValue('arrowIconSize', value)
                                }
                                min={12}
                                max={40}
                                step={1}
                            />
                            <RangeControl
                                label={__(
                                    'Arrow Icon Stroke Width',
                                    'elementary-info-box'
                                )}
                                value={effectiveStrokeWidth}
                                onChange={(value) =>
                                    setAttributes({
                                        arrowIconStrokeWidth: value ?? 2,
                                    })
                                }
                                min={0.5}
                                max={4}
                                step={0.25}
                            />
                            <RangeControl
                                label={
                                    <ResponsiveLabel
                                        label={__(
                                            'Arrow Edge Offset',
                                            'elementary-info-box'
                                        )}
                                        activeDevice={activeDevice}
                                        onSelectDevice={setPreviewDevice}
                                    />
                                }
                                value={getResponsiveValue(
                                    'arrowEdgeOffset'
                                )}
                                onChange={(value) =>
                                    setResponsiveValue(
                                        'arrowEdgeOffset',
                                        value
                                    )
                                }
                                min={0}
                                max={48}
                                step={1}
                            />

                            <div className="eib-state-tabs">
                                <ButtonGroup>
                                    <Button
                                        variant={
                                            arrowColorTab === 'normal'
                                                ? 'primary'
                                                : 'secondary'
                                        }
                                        onClick={() =>
                                            setArrowColorTab('normal')
                                        }
                                    >
                                        {__(
                                            'Normal',
                                            'elementary-info-box'
                                        )}
                                    </Button>
                                    <Button
                                        variant={
                                            arrowColorTab === 'hover'
                                                ? 'primary'
                                                : 'secondary'
                                        }
                                        onClick={() =>
                                            setArrowColorTab('hover')
                                        }
                                    >
                                        {__('Hover', 'elementary-info-box')}
                                    </Button>
                                </ButtonGroup>
                            </div>

                            {arrowColorTab === 'normal' ? (
                                <div className="eib-color-group">
                                    <ThemeColorControl
                                        label={__(
                                            'Icon Color',
                                            'elementary-info-box'
                                        )}
                                        value={arrowIconColor}
                                        defaultValue="#111111"
                                        palettes={editorColorPalettes}
                                        onChange={(value) =>
                                            setAttributes({
                                                arrowIconColor: value,
                                            })
                                        }
                                    />
                                    <ThemeColorControl
                                        label={__(
                                            'Background Color',
                                            'elementary-info-box'
                                        )}
                                        value={arrowBgColor}
                                        defaultValue="#FFFFFF"
                                        palettes={editorColorPalettes}
                                        onChange={(value) =>
                                            setAttributes({
                                                arrowBgColor: value,
                                            })
                                        }
                                    />
                                    <ThemeColorControl
                                        label={__(
                                            'Border Color',
                                            'elementary-info-box'
                                        )}
                                        value={arrowBorderColor}
                                        defaultValue="#E5E7EB"
                                        palettes={editorColorPalettes}
                                        onChange={(value) =>
                                            setAttributes({
                                                arrowBorderColor: value,
                                            })
                                        }
                                    />
                                </div>
                            ) : (
                                <div className="eib-color-group">
                                    <ThemeColorControl
                                        label={__(
                                            'Icon Color',
                                            'elementary-info-box'
                                        )}
                                        value={arrowIconHoverColor}
                                        defaultValue="#FFFFFF"
                                        palettes={editorColorPalettes}
                                        onChange={(value) =>
                                            setAttributes({
                                                arrowIconHoverColor: value,
                                            })
                                        }
                                    />
                                    <ThemeColorControl
                                        label={__(
                                            'Background Color',
                                            'elementary-info-box'
                                        )}
                                        value={arrowBgHoverColor}
                                        defaultValue="#111111"
                                        palettes={editorColorPalettes}
                                        onChange={(value) =>
                                            setAttributes({
                                                arrowBgHoverColor: value,
                                            })
                                        }
                                    />
                                    <ThemeColorControl
                                        label={__(
                                            'Border Color',
                                            'elementary-info-box'
                                        )}
                                        value={arrowBorderHoverColor}
                                        defaultValue="#111111"
                                        palettes={editorColorPalettes}
                                        onChange={(value) =>
                                            setAttributes({
                                                arrowBorderHoverColor: value,
                                            })
                                        }
                                    />
                                </div>
                            )}

                            <RangeControl
                                label={__(
                                    'Border Width',
                                    'elementary-info-box'
                                )}
                                value={arrowBorderWidth}
                                onChange={(value) =>
                                    setAttributes({ arrowBorderWidth: value })
                                }
                                min={0}
                                max={6}
                                step={1}
                            />
                            <RangeControl
                                label={__(
                                    'Border Radius (%)',
                                    'elementary-info-box'
                                )}
                                value={arrowBorderRadius}
                                onChange={(value) =>
                                    setAttributes({
                                        arrowBorderRadius: value,
                                    })
                                }
                                min={0}
                                max={50}
                                step={1}
                            />
                        </PanelBody>

                        <PanelBody
                            title={__(
                                'Pagination Dots Style',
                                'elementary-info-box'
                            )}
                            initialOpen={false}
                        >
                            <RangeControl
                                label={__(
                                    'Dot Size',
                                    'elementary-info-box'
                                )}
                                value={dotSize}
                                onChange={(value) =>
                                    setAttributes({ dotSize: value })
                                }
                                min={4}
                                max={20}
                                step={1}
                            />
                            <RangeControl
                                label={__(
                                    'Dot Spacing',
                                    'elementary-info-box'
                                )}
                                value={dotSpacing}
                                onChange={(value) =>
                                    setAttributes({ dotSpacing: value })
                                }
                                min={2}
                                max={24}
                                step={1}
                            />
                            <RangeControl
                                label={__(
                                    'Top Spacing',
                                    'elementary-info-box'
                                )}
                                value={dotTopSpacing}
                                onChange={(value) =>
                                    setAttributes({ dotTopSpacing: value })
                                }
                                min={0}
                                max={48}
                                step={1}
                            />
                            <div className="eib-color-group">
                                <ThemeColorControl
                                    label={__(
                                        'Inactive Color',
                                        'elementary-info-box'
                                    )}
                                    value={dotInactiveColor}
                                    defaultValue="#D1D5DB"
                                    palettes={editorColorPalettes}
                                    onChange={(value) =>
                                        setAttributes({
                                            dotInactiveColor: value,
                                        })
                                    }
                                />
                                <ThemeColorControl
                                    label={__(
                                        'Active Color',
                                        'elementary-info-box'
                                    )}
                                    value={dotActiveColor}
                                    defaultValue="#111111"
                                    palettes={editorColorPalettes}
                                    onChange={(value) =>
                                        setAttributes({
                                            dotActiveColor: value,
                                        })
                                    }
                                />
                            </div>
                        </PanelBody>
                    </>
                )}
            </InspectorControls>

            <div {...blockProps}>
                <div className="eib-shell">
                    <div className="eib-stage">
                        <div className="eib-viewport swiper">
                            <div {...innerBlocksProps} />
                        </div>

                        {effectiveArrowsActive && (
                            <>
                                <button
                                    type="button"
                                    className="eib-arrow eib-arrow--prev"
                                    onClick={handlePrevSlide}
                                    aria-label={__(
                                        'Previous card',
                                        'elementary-info-box'
                                    )}
                                >
                                    <svg
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                        aria-hidden="true"
                                    >
                                        <path
                                            d="M15 18L9 12L15 6"
                                            stroke="currentColor"
                                            strokeWidth={effectiveStrokeWidth}
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </button>
                                <button
                                    type="button"
                                    className="eib-arrow eib-arrow--next"
                                    onClick={handleNextSlide}
                                    aria-label={__(
                                        'Next card',
                                        'elementary-info-box'
                                    )}
                                >
                                    <svg
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                        aria-hidden="true"
                                    >
                                        <path
                                            d="M9 6L15 12L9 18"
                                            stroke="currentColor"
                                            strokeWidth={effectiveStrokeWidth}
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </button>
                            </>
                        )}
                    </div>

                    {effectiveDotsActive && pageSnapIndices.length > 1 && (
                        <div
                            className="eib-pagination"
                            role="tablist"
                            aria-label={__(
                                'Carousel pagination',
                                'elementary-info-box'
                            )}
                        >
                            {pageSnapIndices.map((snapIdx, bulletIndex) => {
                                const isActive = previewIndex === snapIdx;
                                return (
                                    <button
                                        key={snapIdx}
                                        type="button"
                                        className={`eib-dot${isActive ? ' is-active' : ''
                                            }`}
                                        onClick={() =>
                                            setPreviewIndex(snapIdx)
                                        }
                                        aria-label={sprintf(
                                            /* translators: %d: Slide group number. */
                                            __(
                                                'Go to slide %d',
                                                'elementary-info-box'
                                            ),
                                            bulletIndex + 1
                                        )}
                                        aria-selected={isActive}
                                    />
                                );
                            })}
                        </div>
                    )}

                    <div className="eib-editor-footer">
                        <button
                            type="button"
                            className="eib-editor-add-btn"
                            onClick={handleAddCard}
                        >
                            <span aria-hidden="true">+</span>
                            <span>
                                {__('Add Card', 'elementary-info-box')}
                            </span>
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}
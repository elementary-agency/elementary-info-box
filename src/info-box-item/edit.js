import { __ } from '@wordpress/i18n';
import { useSelect, useDispatch } from '@wordpress/data';
import { createBlock } from '@wordpress/blocks';
import {
    useBlockProps,
    useInnerBlocksProps,
    InspectorControls,
    BlockControls,
    InnerBlocks,
} from '@wordpress/block-editor';
import {
    PanelBody,
    SelectControl,
    TextControl,
    ToggleControl,
    ToolbarGroup,
    ToolbarButton,
} from '@wordpress/components';

const DEFAULT_CARD_TEMPLATE = [
    [
        'core/heading',
        {
            level: 3,
            placeholder: __('Card Title…', 'elementary-info-box'),
        },
    ],
    [
        'core/paragraph',
        {
            placeholder: __(
                'Add text, images, icons, or buttons inside this card…',
                'elementary-info-box'
            ),
        },
    ],
];

const VERTICAL_ALIGN_OPTIONS = [
    {
        label: __('Inherit from Grid', 'elementary-info-box'),
        value: '',
    },
    {
        label: __('Top', 'elementary-info-box'),
        value: 'flex-start',
    },
    {
        label: __('Center', 'elementary-info-box'),
        value: 'center',
    },
    {
        label: __('Bottom', 'elementary-info-box'),
        value: 'flex-end',
    },
    {
        label: __('Space Between (Push last item down)', 'elementary-info-box'),
        value: 'space-between',
    },
];

export default function Edit({ attributes, setAttributes, clientId }) {
    const {
        verticalAlign,
        cardLinkUrl,
        cardLinkNewTab,
        cardLinkAriaLabel,
    } = attributes;

    const { hasChildBlocks, parentClientId, cardIndex, siblingCount } =
        useSelect(
            (select) => {
                const blockEditor = select('core/block-editor');
                const children = blockEditor.getBlocks(clientId);
                const rootId = blockEditor.getBlockRootClientId(clientId);
                const siblings = rootId
                    ? blockEditor.getBlockOrder(rootId)
                    : [];
                return {
                    hasChildBlocks: children.length > 0,
                    parentClientId: rootId,
                    cardIndex: siblings.indexOf(clientId),
                    siblingCount: siblings.length,
                };
            },
            [clientId]
        );

    const { insertBlock, selectBlock } = useDispatch('core/block-editor');

    const handleDuplicateSibling = () => {
        if (!parentClientId) {
            return;
        }
        const newCard = createBlock('elementary/info-box-item');
        insertBlock(newCard, cardIndex + 1, parentClientId, true);
        selectBlock(newCard.clientId);
    };

    const itemClasses = [
        'eib-item',
        'swiper-slide',
        cardLinkUrl ? 'eib-item--has-link' : '',
    ]
        .filter(Boolean)
        .join(' ');

    const inlineStyle = verticalAlign
        ? { '--eib-item-justify': verticalAlign }
        : undefined;

    const blockProps = useBlockProps({
        className: itemClasses,
        style: inlineStyle,
    });

    const innerBlocksProps = useInnerBlocksProps(
        { className: 'eib-card__inner' },
        {
            template: DEFAULT_CARD_TEMPLATE,
            templateLock: false,
            renderAppender: hasChildBlocks
                ? undefined
                : InnerBlocks.ButtonBlockAppender,
        }
    );

    return (
        <>
            <BlockControls>
                <ToolbarGroup>
                    {parentClientId && (
                        <ToolbarButton
                            onClick={() => selectBlock(parentClientId)}
                            label={__(
                                'Select Parent Info Box Grid',
                                'elementary-info-box'
                            )}
                        >
                            {__('Grid Settings', 'elementary-info-box')}
                        </ToolbarButton>
                    )}
                    <ToolbarButton
                        onClick={handleDuplicateSibling}
                        label={__(
                            'Insert New Card After',
                            'elementary-info-box'
                        )}
                    >
                        {__('+ Add Card', 'elementary-info-box')}
                    </ToolbarButton>
                </ToolbarGroup>
            </BlockControls>

            <InspectorControls>
                <PanelBody
                    title={__('Card Settings', 'elementary-info-box')}
                    initialOpen={true}
                >
                    <SelectControl
                        label={__(
                            'Content Vertical Alignment',
                            'elementary-info-box'
                        )}
                        value={verticalAlign || ''}
                        options={VERTICAL_ALIGN_OPTIONS}
                        onChange={(value) =>
                            setAttributes({ verticalAlign: value })
                        }
                        help={
                            siblingCount > 0
                                ? __(
                                    'Overrides the parent vertical alignment for this specific card.',
                                    'elementary-info-box'
                                )
                                : undefined
                        }
                    />
                    <TextControl
                        label={__(
                            'Whole Card Link URL (Optional)',
                            'elementary-info-box'
                        )}
                        value={cardLinkUrl || ''}
                        onChange={(value) =>
                            setAttributes({ cardLinkUrl: value })
                        }
                        placeholder="https://"
                        help={__(
                            'Makes the entire card surface clickable via an accessible overlay link.',
                            'elementary-info-box'
                        )}
                    />
                    {cardLinkUrl && (
                        <>
                            <ToggleControl
                                label={__(
                                    'Open in New Tab',
                                    'elementary-info-box'
                                )}
                                checked={Boolean(cardLinkNewTab)}
                                onChange={(value) =>
                                    setAttributes({ cardLinkNewTab: value })
                                }
                            />
                            <TextControl
                                label={__(
                                    'Accessible Link Label',
                                    'elementary-info-box'
                                )}
                                value={cardLinkAriaLabel || ''}
                                onChange={(value) =>
                                    setAttributes({
                                        cardLinkAriaLabel: value,
                                    })
                                }
                                placeholder={__(
                                    'e.g. Learn more about Web Design',
                                    'elementary-info-box'
                                )}
                            />
                        </>
                    )}
                </PanelBody>
            </InspectorControls>

            <div {...blockProps}>
                <div className="eib-card">
                    <div {...innerBlocksProps} />
                </div>
            </div>
        </>
    );
}
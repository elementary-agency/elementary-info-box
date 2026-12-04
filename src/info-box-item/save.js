import { useBlockProps, useInnerBlocksProps } from '@wordpress/block-editor';

export default function save({ attributes }) {
    const {
        verticalAlign,
        cardLinkUrl,
        cardLinkNewTab,
        cardLinkAriaLabel,
    } = attributes;

    const cleanUrl = typeof cardLinkUrl === 'string' ? cardLinkUrl.trim() : '';

    const itemClasses = [
        'eib-item',
        'swiper-slide',
        cleanUrl ? 'eib-item--has-link' : '',
    ]
        .filter(Boolean)
        .join(' ');

    const inlineStyle = verticalAlign
        ? { '--eib-item-justify': verticalAlign }
        : undefined;

    const blockProps = useBlockProps.save({
        className: itemClasses,
        style: inlineStyle,
    });

    const innerBlocksProps = useInnerBlocksProps.save({
        className: 'eib-card__inner',
    });

    return (
        <div {...blockProps}>
            <div className="eib-card">
                <div {...innerBlocksProps} />
                {cleanUrl && (
                    <a
                        className="eib-card__overlay-link"
                        href={cleanUrl}
                        target={cardLinkNewTab ? '_blank' : undefined}
                        rel={
                            cardLinkNewTab ? 'noopener noreferrer' : undefined
                        }
                        aria-label={cardLinkAriaLabel || undefined}
                    />
                )}
            </div>
        </div>
    );
}
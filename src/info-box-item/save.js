import { useBlockProps, useInnerBlocksProps } from '@wordpress/block-editor';

const ALLOWED_JUSTIFY = [
	'flex-start',
	'center',
	'flex-end',
	'space-between',
];

export default function save( { attributes } ) {
	const {
		verticalAlign,
		cardLinkUrl,
		cardLinkNewTab,
		cardLinkAriaLabel,
	} = attributes;

	const rawUrl = typeof cardLinkUrl === 'string' ? cardLinkUrl.trim() : '';
	const cleanUrl =
		rawUrl !== '' && ! /^\s*(javascript|data|vbscript):/i.test( rawUrl )
			? rawUrl
			: '';

	const safeAlign = ALLOWED_JUSTIFY.includes( verticalAlign )
		? verticalAlign
		: '';

	const itemClasses = [
		'eib-item',
		'swiper-slide',
		cleanUrl ? 'eib-item--has-link' : '',
	]
		.filter( Boolean )
		.join( ' ' );

	const inlineStyle = safeAlign
		? { '--eib-item-justify': safeAlign }
		: undefined;

	const blockProps = useBlockProps.save( {
		className: itemClasses,
		style: inlineStyle,
	} );

	const innerBlocksProps = useInnerBlocksProps.save( {
		className: 'eib-card__inner',
	} );

	return (
		<div { ...blockProps }>
			<div className="eib-card">
				<div { ...innerBlocksProps } />
				{ cleanUrl && (
					<a
						className="eib-card__overlay-link"
						href={ cleanUrl }
						target={ cardLinkNewTab ? '_blank' : undefined }
						rel={
							cardLinkNewTab ? 'noopener noreferrer' : undefined
						}
						aria-label={ cardLinkAriaLabel || undefined }
					/>
				) }
			</div>
		</div>
	);
}
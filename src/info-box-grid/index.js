import { registerBlockType } from '@wordpress/blocks';
import './style.scss';
import './editor.scss';
import metadata from './block.json';
import Edit from './edit';
import save from './save';

const infoBoxGridIcon = (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
    >
        <rect
            x="2.5"
            y="4"
            width="5.5"
            height="16"
            rx="1.5"
            stroke="currentColor"
            strokeWidth="1.6"
        />
        <rect
            x="9.25"
            y="4"
            width="5.5"
            height="16"
            rx="1.5"
            stroke="currentColor"
            strokeWidth="1.6"
        />
        <rect
            x="16"
            y="4"
            width="5.5"
            height="16"
            rx="1.5"
            stroke="currentColor"
            strokeWidth="1.6"
        />
    </svg>
);

registerBlockType(metadata.name, {
    icon: infoBoxGridIcon,
    edit: Edit,
    save,
});
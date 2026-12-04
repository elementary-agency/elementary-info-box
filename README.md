# Elementary Info Box – Responsive Card Grid & Carousel for FSE

Lightweight, FSE-native WordPress Gutenberg block plugin providing flexible **InnerBlocks** container cards with per-device **CSS Grid** and **Swiper Carousel** switching.

- **Plugin URI:** https://github.com/elementary-agency/elementary-info-box
- **Author:** [Elementary Agency](https://elementary.com.tr)
- **License:** GPL-2.0-or-later
- **Requires WordPress:** 6.4+ | **Requires PHP:** 7.4+
- **Blocks:** `elementary/info-box-grid` (Parent) & `elementary/info-box-item` (Child)

## Key Features

- **Unrestricted Card Content (`InnerBlocks`):** Drop headings, italic subtitles, paragraphs, images, SVG icons, lists, or buttons inside each card.
- **Per-Device Display Modes (D / T / M):** Choose `Grid` or `Carousel` independently for Desktop (`1025px+`), Tablet (`768–1024px`), and Mobile (`0–767px`).
- **Zero-JS Static Mode:** When all devices are set to `Grid`, Swiper CSS & JS are never enqueued on the frontend.
- **Centralized Card Design System (`--eib-*`):** Equal height cards, responsive inner padding, normal/hover background & border colors, shadow presets, hover lift, and optional whole-card clickable overlay links.

## Development & Packaging

```bash
npm install
npm run start     # Watch mode for local development
npm run build     # Production build
npm run package   # Generates installable elementary-info-box.zip
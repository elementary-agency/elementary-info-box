> [!IMPORTANT]
> **Obsolete — Continued as Elementary Blocks:** Standalone development of **Elementary Info Box** has ended. Active development continues in **[Elementary Blocks](https://wordpress.org/plugins/elementary-blocks/)**.
> - **WordPress.org:** https://wordpress.org/plugins/elementary-blocks/
> - **GitHub:** https://github.com/elementary-agency/elementary-blocks (`https://github.com/elementary-agency/elementary-blocks.git`)

# Elementary Info Box – Responsive Card Grid & Carousel for FSE

Lightweight, FSE-native WordPress Gutenberg block plugin providing flexible **InnerBlocks** container cards with per-device **CSS Grid** and **Swiper Carousel** switching.

- **Plugin URI:** https://github.com/elementary-agency/elementary-info-box
- **Author:** [Elementary Agency](https://elementary.com.tr)
- **Version:** 1.0.4
- **License:** GPL-2.0-or-later
- **Requires WordPress:** 6.4+ (Tested up to 7.1) | **Requires PHP:** 7.4+
- **Blocks:** `elementary/info-box-grid` (Parent) & `elementary/info-box-item` (Child)

## Key Features

- **Unrestricted Card Content (`InnerBlocks`):** Drop headings, italic subtitles, paragraphs, images, SVG icons, lists, or buttons freely inside each card.
- **Per-Device Display Modes (D / T / M):** Choose `Grid` or `Carousel` independently for Desktop (`1025px+`), Tablet (`768–1024px`), and Mobile (`0–767px`).
- **Zero-JS Static Mode:** When all devices are set to `Grid`, zero frontend JavaScript and zero Swiper CSS are enqueued.
- **Centralized Card Design System (`--eib-*`):** Equal height cards, responsive inner padding, normal/hover background and border colors, box-shadow presets, hover lift, and optional accessible whole-card overlay links.
- **FSE & `theme.json` Native:** Multi-origin color pickers synced with your active theme palette and Gutenberg's device preview switcher.

## Installation

1. Upload `elementary-info-box.zip` via **Plugins - Add New Plugin - Upload Plugin** in WordPress, or extract it to `/wp-content/plugins/elementary-info-box/`.
2. Activate **Elementary Info Box – Responsive Card Grid & Carousel for FSE**.
3. Insert the **Elementary Info Box** block inside the Site Editor or Block Editor.

## Development & Packaging

```bash
npm install
npm run start     # Watch mode for local development
npm run build     # Production build
npm run package   # Generates installable elementary-info-box.zip
```

## License

Released under the [GPL-2.0-or-later](https://www.gnu.org/licenses/gpl-2.0.html) license. Bundled frontend carousel powered by [Swiper](https://swiperjs.com) (MIT License).
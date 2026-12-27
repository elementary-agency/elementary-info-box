=== Elementary Info Box – Responsive Card Grid & Carousel for FSE ===
Contributors: elementaryagency
Tags: gutenberg, fse, info-box, cards, carousel
Requires at least: 6.4
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 1.0.4
License: GPL-2.0-or-later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Flexible InnerBlocks container card grid and responsive hybrid carousel built natively for WordPress Full Site Editing (FSE).

== Description ==

**IMPORTANT — Discontinued & Moved to Elementary Blocks:** Standalone development of **Elementary Info Box** has ended. Active development continues in **[Elementary Blocks](https://wordpress.org/plugins/elementary-blocks/)** ([GitHub Repository](https://github.com/elementary-agency/elementary-blocks)).

Active development continues as the dynamic Elementary Info Box (elementary/info-box) block inside Elementary Blocks.

**Elementary Info Box** combines a pure CSS Grid layout with an optional, breakpoint-aware Swiper carousel where every card is an unrestricted Gutenberg `InnerBlocks` container.

* **Parent / Child Architecture:** `elementary/info-box-grid` centrally manages layout and card styling via `--eib-*` CSS custom properties while `elementary/info-box-item` lets you place icons, headings, italic subtitles, paragraphs, images, and buttons freely.
* **Hybrid Per-Device Modes:** Run a static multi-column CSS Grid on Desktop (zero JS overhead) and automatically transform into a 1-column touch slider on Mobile—or run Carousel across all devices.
* **Synced D / T / M Controls:** Per-device columns, gaps, card padding, minimum heights, and arrow/dot visibility synchronized with Gutenberg's device preview switcher.
* **FSE & theme.json Native:** Multi-origin color pickers pull directly from your active theme palette.

= Source Code & Build Instructions =

Full unminified source code (`src/`), build configuration, and development instructions are publicly available on GitHub:
https://github.com/elementary-agency/elementary-info-box

To build from source:
1. Run `npm install`
2. Run `npm run build` (or `npm run package` to build a production `.zip`)

= Third-Party Libraries =

* **Swiper** (https://swiperjs.com) — Licensed under the MIT License. Bundled locally and loaded conditionally only when Carousel mode is enabled on at least one device breakpoint.

== Installation ==

1. Upload `elementary-info-box.zip` via **Plugins > Add New Plugin > Upload Plugin** in WordPress, or extract to `/wp-content/plugins/elementary-info-box/`.
2. Activate **Elementary Info Box – Responsive Card Grid & Carousel for FSE**.
3. Insert the **Elementary Info Box** block inside the Site Editor or Block Editor.

== Frequently Asked Questions ==

= Does this plugin load JavaScript when all devices are set to Grid mode? =

No. When Desktop, Tablet, and Mobile are all set to Grid mode, zero frontend JavaScript and zero Swiper CSS are enqueued.

= Can I place third-party blocks (such as SVG icons or custom buttons) inside each card? =

Yes. Every card (`elementary/info-box-item`) uses unrestricted Gutenberg `InnerBlocks`, supporting core and third-party blocks alike.

== Changelog ==

= 1.0.4 =
* Discontinued standalone plugin: active development has moved to Elementary Blocks (https://wordpress.org/plugins/elementary-blocks/).
* Added migration guidance and Plugins screen notice directing users to Elementary Blocks (https://github.com/elementary-agency/elementary-blocks).

= 1.0.3 =
* Fixed carousel width overflow inside Flex, Stack, Grid, and Spectra containers.

= 1.0.2 =
* Tested and verified full compatibility with WordPress 7.2.
* Replaced deprecated `ButtonGroup` usage in block inspector controls with accessible state switchers.
* Updated editor color palette and device preview store lookups for modern block editor compatibility.

= 1.0.1 =
* Enforced full WordPress.org Coding Standards and Plugin Check compliance with long function/asset prefixes (`elementary_info_box_`), isolated template rendering scope, strict CSS color validation, and locale-safe numeric formatting.
* Fixed SVG arrow icon stroke specificity against FSE theme and container button overrides.
* Added localized frontend Swiper accessibility labels.

= 1.0.0 =
* Initial release with Parent/Child InnerBlocks architecture, per-device Grid/Carousel hybrid switching, synced D/T/M controls, and theme.json color support.

== Upgrade Notice ==

= 1.0.4 =
Standalone development has ended. Active development continues as Elementary Blocks (https://wordpress.org/plugins/elementary-blocks/).

=== Elementary Info Box – Responsive Card Grid & Carousel for FSE ===
Contributors: elementaryagency
Plugin URI: https://github.com/elementary-agency/elementary-info-box
Author: Elementary Agency
Author URI: https://elementary.com.tr
Tags: fse, gutenberg, info-box, cards, carousel
Requires at least: 6.4
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPL-2.0-or-later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Flexible InnerBlocks container card grid and responsive hybrid carousel built natively for WordPress Full Site Editing (FSE).

== Description ==

**Elementary Info Box** combines a pure CSS Grid layout with an optional, breakpoint-aware Swiper carousel where every card is an unrestricted Gutenberg `InnerBlocks` container.

* **Parent / Child Architecture:** `elementary/info-box-grid` centrally manages layout and card styling via `--eib-*` CSS custom properties while `elementary/info-box-item` lets you place icons, headings, italic subtitles, paragraphs, images, and buttons freely.
* **Hybrid Per-Device Modes:** Run a static 3-column CSS Grid on Desktop (zero JS overhead) and automatically transform into a 1-column touch slider on Mobile—or run Carousel across all devices.
* **Synced D / T / M Controls:** Per-device columns, gaps, card padding, minimum heights, and arrow/dot visibility synchronized with Gutenberg's device preview switcher.
* **FSE & theme.json Native:** Multi-origin color pickers pull directly from your active theme palette.

== Installation ==

1. Upload `elementary-info-box.zip` via **Plugins > Add New Plugin > Upload Plugin** in WordPress, or extract to `/wp-content/plugins/elementary-info-box/`.
2. Activate **Elementary Info Box – Responsive Card Grid & Carousel for FSE**.
3. Insert the **Elementary Info Box** block inside the Site Editor or Block Editor.

== Changelog ==

= 1.0.0 =
* Initial release with Parent/Child InnerBlocks architecture, per-device Grid/Carousel hybrid switching, synced D/T/M controls, and theme.json color support.
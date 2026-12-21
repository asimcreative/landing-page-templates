# Landing Page Templates: 6 free HTML and CSS one-page website templates

Landing Page Templates is a free, open-source collection of six responsive one-page landing page templates in **plain HTML, modern CSS and a little vanilla JavaScript** for developers, freelancers and small businesses who want a fast landing page without a framework. No frameworks, no CDN, no web fonts, no build step: copy a folder, change the words and colours, upload. Built by [Muhammad Asim Saleem](https://www.asimsaleem.dev).

**Live demo:** <https://asimcreative.github.io/landing-page-templates/> · **Get it:** `git clone https://github.com/asimcreative/landing-page-templates.git`

[![CI](https://github.com/asimcreative/landing-page-templates/actions/workflows/ci.yml/badge.svg)](https://github.com/asimcreative/landing-page-templates/actions/workflows/ci.yml)

![Landing Page Templates gallery with live previews of the software agency and SaaS product templates](docs/screenshot.png)

Each template has its own visual identity (type, palette, layout, shapes and illustrations), not one design recoloured six times. All illustrations are inline SVG drawn for this project, so there are no stock photos or third-party images to license.

## The templates

| Template | Look and feel | Highlights | Demo |
| --- | --- | --- | --- |
| **Software agency** (`agency/`) | Editorial, high contrast, square corners, electric lime accent | Services list, case studies, process, engagement models, contact form, dark/light toggle | [Open](https://asimcreative.github.io/landing-page-templates/agency/) |
| **SaaS product** (`saas/`) | Soft and airy, rounded cards, indigo-violet gradients | SVG dashboard mock-up, features, steps, testimonials, **monthly/yearly pricing toggle**, FAQ, sign-up | [Open](https://asimcreative.github.io/landing-page-templates/saas/) |
| **Developer portfolio** (`portfolio/`) | Paper and ink: serif headlines, monospace labels, terracotta | Code-card hero, projects, services, experience timeline, letter-style testimonials, fill-in-the-blanks contact form, dark/light toggle | [Open](https://asimcreative.github.io/landing-page-templates/portfolio/) |
| **Restaurant & delivery** (`restaurant/`) | Warm cream, chilli red and saffron, slab serif, wavy dividers | Illustrated karahi hero, **ARIA menu tabs** with arrow keys, deals, delivery areas map, reviews, table booking | [Open](https://asimcreative.github.io/landing-page-templates/restaurant/) |
| **Product launch** (`product-launch/`) | After-dark neon, condensed uppercase type, bento tiles | **Launch countdown**, feature bento, spec table, CSS-only colourway picker, pre-order bundles, notify forms | [Open](https://asimcreative.github.io/landing-page-templates/product-launch/) |
| **Mobile app** (`app/`) | Friendly mint and coral, rounded type, blobs | SVG phone screens, generic iOS/Android download buttons, screens carousel, stats, reviews, FAQ, QR placeholder | [Open](https://asimcreative.github.io/landing-page-templates/app/) |

## Features

Every template includes:

- Semantic HTML5 landmarks, one `h1`, logical heading order and a skip link.
- An accessible mobile menu: a real `<button>` with `aria-expanded` and `aria-controls`, closes with <kbd>Esc</kbd> (focus returns to the button), after choosing a link, and when the screen widens. Without JavaScript the menu simply stays visible.
- Smooth scrolling only when the visitor has not asked for reduced motion, and a global `prefers-reduced-motion: reduce` override for every animation.
- SEO and sharing placeholders: title, description, canonical, Open Graph, Twitter card, `theme-color` and `color-scheme`.
- Light and dark themes where they fit: a toggle that remembers the choice (agency, portfolio), the system setting (SaaS, app), or a single deliberate theme (dark product launch, warm-light restaurant).
- Lighthouse-friendly markup: every inline SVG has `width`, `height` and `viewBox` so nothing shifts while loading, system font stacks, no render-blocking third parties, deferred scripts.
- Demo forms that never send data anywhere (`action="#"` plus a friendly status message) until you connect them.
- Full-width layouts: content spans the screen with side padding only, so wide monitors have no empty side areas.
- Pakistan-flavoured but neutral placeholder content (Karachi, rupees, cash on delivery, committees), fictional brands and people, and `hello@example.com` as the contact address.

## Quick start

```bash
git clone https://github.com/asimcreative/landing-page-templates.git
cd landing-page-templates
npm start          # optional: tiny static server at http://127.0.0.1:8080/
```

The pages also open straight from disk: double-click any `index.html`. `npm start` runs `scripts/serve.mjs` (no dependencies), which behaves like GitHub Pages (for example `/agency` redirects to `/agency/`).

## Use a template

1. **Copy one folder**, for example `saas/`. Each template is self-contained: `index.html`, `style.css` and `script.js`. Nothing is shared between folders.
2. **Replace the content** in `index.html`. Search for `example.com` to find the canonical URL, Open Graph image and other placeholders.
3. **Change colours and fonts** with the CSS custom properties at the top of `style.css` (`:root { --accent: ...; }`). Dark palettes sit right below the light ones. Content spans the full width with side padding (`--gutter`); set `--container` (`--wrap` in the portfolio) to a pixel value such as `1200px` if you prefer a centred column.
4. **Connect the forms.** Each form has a comment above it. Set `action` to your endpoint (Formspree, Netlify Forms, a Laravel route, etc.) and remove the `data-demo-form` attribute so the demo handler in `script.js` stops intercepting it.
5. **Publish** the folder to any static host: GitHub Pages, Netlify, Vercel, cPanel or an S3 bucket.

### Template-specific settings

| What | Where | How |
| --- | --- | --- |
| Launch date (product launch) | `product-launch/index.html` | Set `data-countdown="2027-01-15T20:00:00+05:00"` (ISO 8601 with a time zone) and update the matching `<time>` text, which is shown without JavaScript. When the time passes the countdown switches to an "It's live" state. |
| Prices (SaaS) | `saas/index.html` | Each price has `data-monthly` and `data-yearly`; the "billed" note works the same way. The toggle is two native radio buttons, so it is keyboard and screen-reader friendly, and a polite live region announces the change. |
| Menu categories (restaurant) | `restaurant/index.html` | Add a `<button role="tab">` in the tablist and a matching `role="tabpanel"` section with the same `aria-controls`/`id` pair. Arrow keys, <kbd>Home</kbd> and <kbd>End</kbd> work automatically. Without JavaScript every category is listed in full. |
| Colourways (product launch) | `product-launch/style.css` | Each colour is a set of four custom properties switched with `:has()`. Add a radio button and a matching rule to add a colour. |
| Theme memory (agency, portfolio) | inline `<script>` in `<head>` | The saved choice is applied before the stylesheet loads, so there is no flash of the wrong theme. Change the storage key if you use several templates on one domain. |
| Store links and QR (app) | `app/index.html` | Point the download buttons at your store listings and replace the QR placeholder SVG with a real QR code for your link. The buttons use generic wording and icons rather than official store badges. |

## Project structure

```
index.html            Gallery with live, scaled previews of every template
gallery.css / .js     Gallery styles and the preview scaling
agency/               Software agency template
saas/                 SaaS product template
portfolio/            Freelance developer portfolio template
restaurant/           Restaurant / food delivery template
product-launch/       Online store promo / product launch template
app/                  Mobile app download template
scripts/serve.mjs     Local preview server (no dependencies)
scripts/html-utils.mjs  Helpers used by the tests
test/                 node:test suites
.htmlvalidate.json    HTML validation rules
```

## Tests

```bash
npm install
npm test
```

`npm test` runs two things:

1. **[html-validate](https://html-validate.org/)** with the `html-validate:recommended` preset on the gallery and every template (no rules relaxed).
2. **`node --test`** suites that check:
   - every page has a doctype, `lang`, UTF-8, a responsive viewport, a sensible title and meta description, one `h1`, a `main` landmark and a working skip link;
   - every template has canonical, Open Graph, Twitter card, `theme-color` and `color-scheme` tags, its own stylesheet and deferred script, a correctly wired menu button and demo-only forms;
   - every internal link, asset and `#anchor` resolves (including cross-page anchors from the gallery), and every `aria-controls`, `aria-labelledby`, `aria-describedby` and `for` points at a real id;
   - no page, stylesheet or script contacts another host: no remote `src`/`href`/`srcset`, no remote CSS `url()` or `@import`, no resource hints, no `fetch`/XHR/beacons;
   - smooth scrolling sits behind `prefers-reduced-motion: no-preference`;
   - inline SVGs reserve their size and informative SVGs have an accessible name.

## Browser support

The templates target current versions of Chrome, Edge, Firefox and Safari (desktop and mobile), including the mid-range Android phones most visitors use.

- Core layout uses Flexbox, Grid, `clamp()` and custom properties, which work in every browser released since 2020.
- `color-mix()` (Chrome 111+, Safari 16.2+, Firefox 113+) is used for a few translucent tints such as sticky header backgrounds. Older browsers show a transparent header instead.
- The product launch colour picker uses `:has()` (Chrome 105+, Safari 15.4+, Firefox 121+). In older browsers the default colour simply stays selected.
- `text-wrap: balance`, `backdrop-filter` and `100dvh` are progressive enhancements and are ignored where unsupported.
- All interactive features degrade gracefully without JavaScript: menus stay open, all restaurant menu categories are listed, the launch date is printed as text, the browser validates the forms and the carousel is a native horizontal scroller.

## FAQ

### Are these landing page templates free?

Yes. All six templates are open source under the [MIT licence](LICENSE), so you can use them for personal and client websites. A credit link is appreciated but not required.

### Do the templates need a framework or a build step?

No. Each template is plain HTML, CSS and a little vanilla JavaScript in its own folder, with no frameworks, no CDN, no web fonts and no build step. The pages even open straight from disk.

### How do I use one of the templates?

Copy one folder (`index.html`, `style.css` and `script.js`), edit the text in the HTML and the colours in the CSS custom properties at the top of `style.css`, then upload the folder to any static host such as GitHub Pages, Netlify or cPanel.

### Do the contact and booking forms send email?

No. The demo forms use `action="#"` and show a friendly status message. Set `action` to your own endpoint (Formspree, Netlify Forms, a Laravel route) and remove the `data-demo-form` attribute; see [Use a template](#use-a-template).

### Are the templates responsive and accessible?

Yes. Each has a skip link, landmarks, one `h1`, an accessible mobile menu button with `aria-expanded`, reduced motion support and layouts tested from phones to wide screens. `npm test` checks these rules on every page.

## Contributing

Issues and pull requests are welcome. Please keep the ground rules of the project:

- plain HTML, CSS and vanilla JavaScript only, with no external requests;
- each template stays self-contained in its folder;
- run `npm test` before opening a pull request, and check your change at 375px wide and with reduced motion turned on;
- for a new template, give it a genuinely different identity and add it to the gallery and to the tests' template list.

## License

[MIT](LICENSE) &copy; 2026 Muhammad Asim Saleem. Use the templates for personal and commercial projects; a credit link is appreciated but not required.

All brands, people, products and prices in the templates are fictional placeholders.

Built by [Asim Saleem](https://www.asimsaleem.dev).

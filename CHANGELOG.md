# Changelog

All notable changes to this project are documented in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## Unreleased

### Fixed

- Restaurant template: the booking form accepted any text as the phone number (for example "call me"), although the restaurant calls back to confirm. The field now needs 7 to 15 digits; spaces, brackets, dots, hyphens and a leading `+` are allowed.

### Security

- The local preview server (`npm start`, `scripts/serve.mjs`) served hidden files such as `/.git/config` and `/.git/HEAD`, also when the dot was hidden behind an encoded backslash (`/%5C.git%5Cconfig`). Any path with a segment that starts with a dot now gets 404. The server already listened on 127.0.0.1 only, so this was reachable from the same machine, not the network.

## 1.0.1 - 2026-12-21

### Fixed

- Portfolio template: the full-screen mobile menu now closes when keyboard focus leaves it (for example Tab from the last link). Before, focus moved to links in the page hidden behind the open menu, so keyboard users could not see where they were.
- The demo forms had `novalidate` in the HTML, so with JavaScript off (or `script.js` removed after connecting a form handler) empty forms and invalid email addresses were accepted. The script now switches the browser messages off itself, so native validation works without it.
- Demo forms: a field that was rejected on submit is no longer marked as invalid (red border and `aria-invalid`) after it has been corrected, and the error message goes away with the last mistake. Before, both stayed until the next submit, so screen readers kept announcing correct fields as invalid.

## 1.0.0 - 2026-12-16

First public release.

### Added

- **Software agency** template with an editorial dark/light design, persistent theme toggle, services, case studies, process, engagement models and a demo contact form.
- **SaaS product** template with an SVG dashboard mock-up, features, steps, testimonials, an accessible monthly/yearly pricing toggle, FAQ and sign-up form.
- **Freelance developer portfolio** template in a paper-and-ink style with a code-card hero, projects, services, timeline, testimonials, full-screen mobile menu and a fill-in-the-blanks contact form.
- **Restaurant and food delivery** template with an illustrated hero, keyboard-accessible menu tabs, deals, delivery areas, reviews and table booking.
- **Product launch** template with a configurable countdown (expiry state and quiet screen reader announcements), bento features, spec table, CSS-only colourway picker, pre-order bundles and notify forms.
- **Mobile app download** template with SVG phone screens, generic download buttons, a scroll-snap screens carousel, stats, reviews, FAQ and a QR placeholder.
- Gallery page with live, scaled previews of every template.
- Local preview server (`npm start`).
- Test suite: html-validate (recommended preset) plus `node:test` checks for page metadata, links and anchors, ARIA references, reduced motion and zero external requests.

# Seoul Uncle — seoul-uncle

Landing page for **Seoul Uncle** (`@_seoul.uncle`), an English-speaking local helper in Seoul:
restaurant / pop-up / ticket bookings, Korean shopping proxy, and free local-experience guest days.

Live: https://rush2322.github.io/seoul-uncle/

## What's here

| File | Purpose |
| --- | --- |
| `index.html` | The whole page: hero (free local day), free guest card, Korean booking/shopping card (price at the card foot), how it works, local days, request form, FAQ |
| `styles.css` | Mobile-first styles (cream paper / ink / persimmon palette) |
| `script.js` | Service pre-selection, mobile CTA bar, AJAX form submit with validation |
| `assets/` | Illustrations (webp + jpg fallback), OG cover, favicon |

No build step and no dependencies: static files served straight from `main` by GitHub Pages.

## The request form

The form posts to [FormSubmit](https://formsubmit.co) and the submission is emailed to the owner's
inbox, so the site works without a server. The endpoint is the FormSubmit hash in
`index.html` (`form action=...`), which keeps the email address out of the page source.

- With JavaScript the request is sent in the background and the visitor sees the inline
  confirmation; the button reports that it is sending for up to 45 seconds.
- Without JavaScript (or if the background request fails) the same form posts to the endpoint
  normally and FormSubmit redirects to `thanks.html` via `_next`.

If the destination address ever changes, point the action at `https://formsubmit.co/ajax/<address>`,
submit the form once on the live site, click the confirmation link FormSubmit emails, then paste
the random endpoint it returns back into `index.html` (delete `_next`/AJAX accordingly).

Static assets are referenced with `?v=YYYYMMDD` so a change is not served from GitHub Pages'
10-minute cache; bump the version when `styles.css` or `script.js` changes.

## Publishing

Pages serves `main` at https://rush2322.github.io/Seoul-uncle/ (repository settings → Pages →
Deploy from a branch → `main` / root). `bash deploy.sh` pushes and waits for the build.

## Editing

- Copy lives in `index.html`; the booking price sits at the foot of the second card (`.price-small`) and in the FAQ.
- Every inline `<svg>` carries explicit `width`/`height` attributes and `<head>` has a small critical `<style>` so a slow `styles.css` on mobile data never blows icons up into full-screen shapes.
- Colours and type scale are CSS custom properties at the top of `styles.css`.
- Instagram links: `https://www.instagram.com/_seoul.uncle/`.

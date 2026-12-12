# Riswa K — Portfolio

A hand-built, dependency-free portfolio for **Riswa K**, a software engineer working in build and release engineering.

The site is a single static page: near-black "cyber-noir" theme with a mint/cyan accent system, a light theme, kinetic typography and a signature **Commit → Build → Package → Release** pipeline that types real-looking release logs.

Live content: [github.com/Riswa07](https://github.com/Riswa07) · [linkedin.com/in/riswa-k](https://www.linkedin.com/in/riswa-k)

## Highlights

- **No frameworks, no build step** — plain HTML, CSS and JavaScript. Drop it on any static host.
- **Signature pipeline section** — four interactive stages (Commit, Build, Package, Release) with an animated terminal, keyboard-navigable tabs and auto-play when in view.
- **Dark + light themes** — saved to `localStorage`, applied before first paint, with a View Transition when supported.
- **Motion with manners** — scroll reveals, magnetic buttons, card tilt, pointer spotlight and a canvas particle field all switch off for `prefers-reduced-motion`.
- **Accessible** — skip link, visible focus rings, ARIA tabs, labelled icon buttons and a `noscript`-safe reveal pattern (content is never hidden without JS).
- **Responsive** — fluid type and grids from small phones up to wide desktop.
- **SEO-ready** — descriptive meta tags, Open Graph/Twitter cards and Person JSON-LD.

## Structure

```
.
├── index.html                  # All markup, meta and JSON-LD
├── robots.txt                  # Crawler allow-list
├── assets/
│   ├── styles.css              # Theme tokens, layout, components, responsive rules
│   ├── app.js                  # Theme, nav, reveals, pipeline, pointer FX, canvas
│   ├── favicon.svg             # RK monogram
│   ├── portrait.jpg            # Hero portrait
│   └── Riswa-K-Resume.docx     # Downloadable résumé
└── README.md
```

## Run locally

No tooling required — open `index.html` in a browser. For an accurate check of relative paths and fonts, serve the folder:

```bash
python -m http.server 8000
# then visit http://localhost:8000
```

## Deploy

Push to GitHub and enable **Settings → Pages → Deploy from a branch → `main` / root**. Everything is relative, so the site works from a project subpath such as `https://riswa07.github.io/My-Portfolio/`.

## Editing

- Colours, spacing and fonts are CSS custom properties at the top of `assets/styles.css`.
- Terminal logs, typewriter roles and stage behaviour live in `assets/app.js` (`stageLogs`, `roles`).
- The hero portrait can be replaced with any image of the same aspect ratio (4:5 recommended) at `assets/portrait.jpg`.

## Credits

Design and code by Riswa K. Fonts: Space Grotesk, Inter and JetBrains Mono (Google Fonts), loaded with `display=swap`.

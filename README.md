# The Last Colony — PWA prototype

A small, installable, offline-capable browser prototype for a bee-colony survival strategy game.

## Run locally

Service workers require HTTPS or localhost. From this folder run:

```bash
python -m http.server 8000
```

Then open http://localhost:8000 in your browser.

## Install

Deploy the folder to any static HTTPS host (GitHub Pages, Netlify, Cloudflare Pages, etc.). Open the site on a supported browser and choose **Install app** / **Add to Home Screen**.

## Current prototype features

- Worker allocation across foraging, nursing, building and guarding.
- Honey, pollen, wax, water and propolis stores.
- Day-by-day simulation with spring, summer, autumn and winter.
- Weather variation, brood development, population and colony health.
- Basic Varroa pressure and colony-loss conditions.
- Local save, reset, field journal and offline caching.

## Prototype notes

This is a first playable systems prototype, not a finished commercial game. Simulation values are deliberately simplified and should be tuned with playtesting and beekeeping research. The visual apiary is CSS artwork; no external game engine or assets are required.

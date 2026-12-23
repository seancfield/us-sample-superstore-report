# US Sample Superstore Report

An interactive dashboard for the US Sample Superstore dataset, built as a single static web app. It mirrors the "Dynamic US Superstore Data" Tableau workbook: a Leaflet map that drills down through geographic levels (country, state, postcode, city radius), with linked charts, a dynamic matrix and a summary that update to the current scope.

## Running it

No build step and no server required. The app is plain HTML, CSS and JavaScript:

- Open `index.html` directly in a browser, or
- Serve the folder with any static web server (e.g. `python3 -m http.server`).

All data, geometry and fonts are local, so it works offline.

## Structure

- `index.html` — page markup
- `css/` — styles (layout, typography, themes)
- `js/` — app code, numbered in load order:
  - `01-map-setup.js` — map, themes, controls
  - `02-config-and-data.js` — configuration and data
  - `03-filtering-and-catchment.js` — filters and radial catchment
  - `04-headlines-and-layout.js` — headline panels and layout
  - `07-dynamic-matrix-and-charts.js` — matrix and charts
  - `08-map-key-summary.js` — map key and summary
  - `09-events.js` — user events
- `data/` — Superstore data and GeoJSON boundaries

## Notes

- The dataset is Tableau's synthetic US Sample Superstore data; figures are illustrative, not real trading data.
- Boundaries: U.S. Census Bureau and Natural Earth (public domain).
- Built in 2026 by [Fieldwerk](https://fieldwerk.co.uk) using [thaura.ai](https://thaura.ai).


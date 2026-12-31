# Wood Between Studio — 2026 Archive & Time Capsule

An interactive 2026 Year in Review archive and local time capsule built by **Wood Between Studio** for the [DEV New Year Challenge: Build Your 2026 Archive](https://dev.to/challenges/new-year-2026-12-30).

- **Live Demo:** https://woodbetweenstudio.github.io/wbs-2026-archive/
- **GitHub:** https://github.com/woodbetweenstudio/wbs-2026-archive

## What It Does
- **Unified 2026 Timeline:** Combines Wood Between Studio's original 2026 public GitHub repositories and DEV.to articles into one interactive SVG shipping timeline. Click any day's bar to filter the archive to that date.
- **Instant Snapshot + Live API Sync:** Renders immediately from a verified Dec 31, 2026 snapshot (no rate-limit blanks), with a one-click **Refresh Live from GitHub & DEV** button that fetches fresh data from the public GitHub and DEV.to APIs.
- **Category Filters & Keyboard Search:** Filter across *Games & Audio*, *Dev Tools*, *AI & Civic Apps*, *Open Data & Catalogs*, and *Writing (DEV)*, or press `/` to search across titles, descriptions, languages, and tags.
- **2026 Time Capsule & 2027 Note Sealer:** Four field notes from 2026 plus a local-only (zero-tracking) 2027 note builder with Markdown export.

## Run Locally
Zero build step and zero runtime dependencies:
```bash
python3 -m http.server 8000
```
Open `http://localhost:8000`.

## License
MIT License — Wood Between Studio.

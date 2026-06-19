# Nikhil Singh — Portfolio

A fast, single-page developer portfolio. **Zero dependencies, zero build step** — just static HTML/CSS/JS. Drop it anywhere.

```
portfolio/
├── index.html        # markup + content
├── styles.css        # "trading terminal" theme
├── script.js         # cursor, particles, typewriter, counters, tilt
└── Resume~Nikhil.pdf # linked by the "Download résumé" button
```

## Run locally

Just open `index.html`, or serve it (recommended so relative paths behave):

```bash
cd portfolio
python3 -m http.server 8080
# → http://localhost:8080
```

## Deploy (pick one — all free)

**Vercel** — easiest
```bash
npm i -g vercel
vercel        # in this folder, accept defaults
vercel --prod # gives you a permanent link to share
```

**Netlify** — drag & drop
1. Go to https://app.netlify.com/drop
2. Drag the whole `portfolio` folder onto the page. Done — instant link.

**GitHub Pages**
1. Push this folder to a repo (e.g. `Nikhil11200/portfolio`).
2. Repo → Settings → Pages → Source: `main` / root.
3. Live at `https://nikhil11200.github.io/portfolio/`.
   - Tip: name the repo `Nikhil11200.github.io` to get a clean root URL.

## Editing content

Everything lives in `index.html` (search for the section comments like `░░░ EXPERIENCE ░░░`).
Theme colors are CSS variables at the top of `styles.css` (`--accent`, `--grad`, …).
The rotating job titles are the `roles` array near the top of `script.js`.

## Notes

- Respects `prefers-reduced-motion` (animations off for users who ask).
- Fully responsive; custom cursor + tilt auto-disable on touch devices.
- Replace `Resume~Nikhil.pdf` anytime — keep the filename or update the link in `index.html`.

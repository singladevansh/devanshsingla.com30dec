# devanshsingla.com — approved V4 design, maintainable V5 source

Static-first Astro website using plain CSS and minimal vanilla JavaScript. No database, runtime spreadsheet library or frontend framework is required. Existing approved typography, colours and layout are retained. The sample return chart has been removed; real data appears only when supplied.

## Edit content
- `src/content/home.mjs`: homepage introduction, profile and section layout.
- `src/content/about.mjs`: professional experience and qualifications.
- `src/content/projects.mjs`: projects.
- `src/content/publications.mjs`: publication and research page layouts.
- `src/content/newsletter.mjs`: newsletter.
- `src/content/investments.mjs`: investment page layout.
- `src/data/site.mjs`: navigation, links, article metadata; keep Blogger as the publication source of truth.
- `src/data/portfolio-view.mjs`: shared investment metrics, chart and holdings rendering.
- `src/data/render.mjs`: shared header/footer and common components.
- `public/site.css`: shared design tokens, responsive CSS, theme styles.
- `public/site.js`: theme, navigation and search controls.
The professional copy is carried forward from V4, which was based on the old personal site. The original site could not be fetched during this revision, so a fresh full content reconciliation is pending. Automatic Blogger feed sync and direct newsletter embedding remain pending.

## Portfolio: replace one workbook
1. Edit `data/Portfolio.xlsx` locally; keep worksheet names and headers. Read the Instructions sheet. Paste values, not formulas.
2. Performance needs dated positive cash-flow-adjusted portfolio and total-return benchmark index values. Summary takes benchmark name, optional externally calculated XIRR (annualised, covering the shown period), holdings date and methodology. Holdings takes public percentages, including cash if applicable. No raw transactions or account values are needed. Percentages use percentage points (12.5 = 12.5%).
3. Commit the replacement at the same path. Cloudflare's configured Git integration runs the build on main. A build with invalid data fails rather than deploying incorrect information. Use a feature branch for previews before merging.
4. `python3 scripts/portfolio.py` converts the workbook to `src/data/portfolio.generated.mjs`; do not edit that generated file. The chart rebases both index series to 100 at the first date. Cumulative benchmark return and sampled maximum drawdown are calculated; XIRR is supplied, not inferred. No data is shown while blank. The same source powers both pages.
5. Do not put private information in the workbook or repository. Git history persists. Only `dist/` is deployed; the source workbook is not copied to the public directory. Review all data and disclosure requirements before publishing.

## Run and deploy
Requires Node.js 20+ and Python 3 (standard library only for workbook conversion). `npm install`, `npm run dev`, `npm run build`. Output: `dist/`. `node make-preview.mjs` produces a standalone HTML preview after running the converter. In Cloudflare Workers Builds, connect the new private repo, use `npm run build` as build command and `npx wrangler deploy` as deploy command. Confirm Python 3 availability in build environment. The provided Wrangler file points to `dist`. Connect domain separately. Astro dependencies were not available in the local offline environment, so Astro production build and Cloudflare deployment still need verification.

## Verification
Converter tested with blank workbook and a populated synthetic workbook; both homepage and investment page rendered expected metrics and charts. Synthetic data is not included in the deliverable. No live repository, domain or production settings changed. External Google Fonts and profile image still depend on network availability.

## Release and change control
- Keep `main` deployable. Use feature branches and pull requests for changes, and require the Validate website check once GitHub Actions is enabled.
- Run `npm test` before merging; it validates the workbook, known return calculations, invalid-data rejection and each page's render function. `npm run build` generates static pages. Do not deploy if either fails.
- Portfolio data is deliberately blank until supplied. Never commit brokerage credentials or non-public financial data. The workbook is not part of the public asset directory.
- Cloudflare must be connected to this repository separately; use a preview deployment before connecting the domain. No paid service is required for the initial static site.

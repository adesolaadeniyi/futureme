# LifeFork 0.1

LifeFork models the financial impact of a career change, relocation, or buying versus renting a home. The private prototype runs with illustrative U.S. dollar inputs and requires no account, cloud database, or API key.

## Run the prototype

Open the supplied LifeFork-v0.1.html in a desktop or mobile browser. The file works offline and recomputes scenarios from the same TypeScript model as the Next.js app. Unsaved assumptions are held in memory and reset on reload.

To run the full app with its local API, use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:3000. To verify a release, run `npm test`, `npm run check`, and `npm run build`. Run `npm start` to serve the production build locally. Regenerate the offline file with `npm run preview:offline -- /absolute/path/LifeFork-v0.1.html`.

## Workspace

| Path | Purpose |
| --- | --- |
| app | Responsive UI and POST /api/simulate |
| lib/model.ts | Shared deterministic simulation and input validation |
| tests | Financial-model regression tests |
| supabase/migrations | Draft database schema and ownership policies |
| docs/market.md | Competitors, naming, domain and trademark checks, revenue strategy |
| docs/product.md | Requirements, user experience, acceptance criteria |
| docs/engineering.md | Architecture, data privacy, security, deployment and mobile |
| docs/roadmap.md | Milestones and outstanding work |
| CHANGELOG.md | Release history |

## Source control

The source package includes a Git bundle with branch `main` and tag `v0.1.0`. To recover history from the ZIP, extract it and run `git clone history.bundle lifefork` from the extracted directory. The source tree is also included for direct inspection. The GitHub repository contains the v0.1 source and the LifeFork rename. The original v0.1 workspace archive contains the pre-rename snapshot. Clone it to work on the latest code. The repository has no open-source license.

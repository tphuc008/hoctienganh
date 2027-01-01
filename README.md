
## Run locally
Open `index.html` in any modern browser.

## GitHub Pages
1. Open **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select `main` and `/ (root)`, then save.

No build step, framework, package manager, server, or external CDN is required.

## Exercise Standard V1

- [Exercise authoring and migration standard](docs/EXERCISE-STANDARD-V1.md)
- Public Tutor content: `tutor/content/catalog.json` + JSON per exercise.
- Validate: `node --test tests/exercise-standard.test.cjs`; browser journey: `node tests/exercise-standard-browser.cjs` (serve repository at port 4173).

# Biskut Box (বিস্কুট বক্স)

Dots and Boxes with a twist: a card decides how many lines you draw, and every box holds a cookie.
For 2 to 4 players sharing one device, with optional computer players. Built with React, TypeScript, and Vite.
Full plan and rules: `docs/plan-biskut-box.md`.

## Local development

Use Node.js 22 and npm:

```sh
npm ci
npm run dev
npm run check   # rules, computer players and saved games self-check (Node 22.18+, no extra deps)
```

## Deploy to GitHub Pages

1. In the GitHub repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Commit and push the workflow and accompanying changes to `main`.
3. Open **Actions → Deploy to GitHub Pages** to monitor deployment. You can also run it manually using **Run workflow** on `main`.

The site URL is https://goribco.github.io/<repository name>/.

The workflow installs locked dependencies with `npm ci`, builds the app into `dist`, and deploys that artifact using the built-in `GITHUB_TOKEN`. No personal access token or repository secrets are required. Each push to `main` redeploys the site.

The build reads the base path from GitHub Pages configuration, so asset URLs work under the repository subpath or a configured custom domain. Local development keeps Vite's default `/` base path. The app changes screens using React state, so no SPA redirect fallback is needed.

To preview a production build under the current repository path:

```sh
npm run build -- --base /biskut-box/
npm run preview -- --base /biskut-box/
```

Open http://localhost:4173/biskut-box/.

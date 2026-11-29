# Shragavi.com is my personal website.

## Build and preview

From the repository root, use Node.js 24 to build the homepage and package TypeQuest.

```sh
npm ci
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

The build creates `dist/` locally and copies TypeQuest’s browser files from `web-typing-tutor-1.0.0/` to `dist/typing/`. Git ignores this generated directory.

Open the preview at one of these URLs. [Homepage](http://127.0.0.1:4173/) · [TypeQuest](http://127.0.0.1:4173/typing/)

## Deploy to GitHub Pages

A push to `main` runs the deployment workflow. It builds and uploads `dist/` as the `github-pages` artifact. After the deploy job succeeds, check the [homepage](https://www.shragavi.com/) and [TypeQuest](https://www.shragavi.com/typing/). If the app URL returns 404, download the artifact from the workflow run and check for `typing/index.html`.

To add another static app, put its `index.html` and assets in `public/<app-name>/`. Vite copies that directory to `dist/<app-name>/`, and the next deployment serves it at `/<app-name>/`. Use relative asset URLs so the app loads under its own directory.

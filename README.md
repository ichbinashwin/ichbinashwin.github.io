# Shragavi.com is my personal website.

## Build and preview

From the repository root, use Node.js 24 to build the homepage and package TypeQuest.

```sh
npm ci
npm run build
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Open the [homepage](http://127.0.0.1:4173/) and [TypeQuest](http://127.0.0.1:4173/typing/). The build copies TypeQuest’s browser files from `web-typing-tutor-1.0.0/` to `dist/typing/`.

## Deploy to GitHub Pages

A push to `main` runs the deployment workflow. It builds and uploads `dist/` as the `github-pages` artifact. After the deploy job succeeds, check the [homepage](https://www.shragavi.com/) and [TypeQuest](https://www.shragavi.com/typing/). If the app URL returns 404, download the artifact from the workflow run and check for `typing/index.html`.

To add another static app, put its `index.html` and assets in `public/<app-name>/`. Vite copies that directory to `dist/<app-name>/`, and the next deployment serves it at `/<app-name>/`. Use relative asset URLs so the app loads under its own directory.

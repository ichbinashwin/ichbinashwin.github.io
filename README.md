# Shragavi.com is my personal website.

## Build and preview

From the repository root, use Node.js 24 to build the homepage and package TypeQuest.

```sh
gh auth refresh -s read:packages   # once, for the private My Escape World package
npm ci "--//npm.pkg.github.com/:_authToken=$(gh auth token)"
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

The build creates `dist/` locally and copies TypeQuest’s browser files from `web-typing-tutor-1.0.0/` to `dist/typing/`. Git ignores this generated directory.

Open the preview at one of these URLs. [Homepage](http://127.0.0.1:4173/) · [TypeQuest](http://127.0.0.1:4173/typing/)

## Deploy to GitHub Pages

A push to `main` runs the deployment workflow. It builds and uploads `dist/` as the `github-pages` artifact. After the deploy job succeeds, check the [homepage](https://www.shragavi.com/) and [TypeQuest](https://www.shragavi.com/typing/). If the app URL returns 404, download the artifact from the workflow run and check for `typing/index.html`.

To add another static app, put its `index.html` and assets in `public/<app-name>/`. Vite copies that directory to `dist/<app-name>/`, and the next deployment serves it at `/<app-name>/`. Use relative asset URLs so the app loads under its own directory.

## Knobelland Games
Open **Site menu → Tools → Knobelland Games** or load [the local games catalog](http://127.0.0.1:4173/games/index.html) using the Vite preview above. The public route is [www.shragavi.com/games/index.html](https://www.shragavi.com/games/index.html). If the route returns 404, look for `games/index.html` in the workflow artifact and check that the Pages deployment finished successfully.

The German-language catalog has 41 original games and 100 levels per game. Each game keeps its own best result per level. A clear earns 1–3 stars based on hints used and unlocks the next level. Stars and unlocked levels last for the current page by default. Choose **Datenschutz → In diesem Browser speichern** to keep them in this browser profile across visits. The same menu turns off saving or deletes the arcade’s progress.

The card list is in `public/games/catalog.js` and the level generators are in `public/games/`. Vite copies the entire directory to `dist/games/`. To smoke-test the build, open **Basic**, finish Level 1, check that Level 2 unlocks and another game starts at Level 1, then enable saving and reload to verify the result is restored.

## My Escape World
The game is served at [www.shragavi.com/games/my-escape-world/](https://www.shragavi.com/games/my-escape-world/). Its source is in a private repository, which publishes the built files to GitHub Packages as `@ichbinashwin/my-escape-world`. `scripts/copy-escape-world.mjs` copies them from `node_modules` to `dist/games/my-escape-world/`.

To update the game, publish a release in its repository, then install that version here and push the changed `package.json` and `package-lock.json`.

```sh
npm install -DE @ichbinashwin/my-escape-world@<version> "--//npm.pkg.github.com/:_authToken=$(gh auth token)"
```

The deployment workflow reads the package with its own `GITHUB_TOKEN`. If `npm ci` fails there with 401 or 403, open the package settings on GitHub and give this repository **Read** access under **Manage Actions access**.

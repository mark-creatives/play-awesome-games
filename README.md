# play-awesome-games

Static site, no build step. Everything in `public/` is deployed.

## Run locally

    python3 -m http.server 3000 -d public

Then open http://localhost:3000.

## Add a game

1. Create `public/games/<slug>/index.html`, with the game's files beside it.
   Use relative paths (`three.min.js`, not `/three.min.js`).
2. Add an entry to `public/games.json` with `slug`, `title` and `description`.

All games share one origin, so give each a unique `localStorage` key.

## Deploy to Vercel

- From GitHub: push this repo, then import it at https://vercel.com/new. Each push redeploys.
- From the terminal: `npx vercel` (preview) or `npx vercel --prod`.

`vercel.json` already sets the output folder, so keep the default project settings.

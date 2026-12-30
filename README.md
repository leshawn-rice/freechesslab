# freechesslab.com

This is the website for [ChessLab](https://github.com/leshawn-rice/chesslab), a free app for learning chess. You can download the app here or play 13 of its bots in the browser.

There is no server code. The bots run in a web worker, and games are saved in the browser's local storage.

## Run it

You need Node.js 22.12 or newer.

```
npm run shared
npm install
npm run dev
```

Run `npm run shared` first. The bots, opening book, pieces, sounds and colors come from the app, as a package called `@chesslab/shared`. The script downloads the app's code, builds the package and puts it in `.shared`. That takes a minute or two the first time.

The version of the app is the commit under `chesslab` in `package.json`. To update it, change the commit and run the script again. If the commit isn't on GitHub yet, set `CHESSLAB_APP` to the path of your local copy of the app's repository.

| Command | What it does |
| --- | --- |
| `npm run build` | Builds the site into `dist` and writes an HTML file for every page |
| `npm run preview` | Serves `dist` with the same URLs and security headers as the real host |
| `npm run typecheck` | Checks the types |
| `npm test` | Tests the game rules and the bots |
| `npm run test:e2e` | Tests the built site in Chrome at desktop and phone size. Run `npm run build` first |
| `npm run release` | Updates the version, links and checksums on the download page. Run it after the app has a new release |

## Where things are

| Folder | Contents |
| --- | --- |
| `src/pages` | One component per page. The list of pages, with their titles, is in `src/routes.tsx` |
| `src/components` | Components used by the pages |
| `src/styles` | All the Sass files |
| `src/game` | The game against a bot, including the worker and the sounds |
| `src/data` | The FAQ and the current release |
| `public` | Static files and the config for Azure Static Web Apps |

## License

AGPL-3.0-or-later. See [LICENSE](LICENSE).

The font is Figtree (SIL Open Font License 1.1). The piece sounds and the opening book are CC0. The build puts the licenses of the font and the npm packages in `dist/OFL-Figtree.txt` and `dist/licenses.md`.

# freechesslab.com

The website of [ChessLab](https://github.com/leshawn-rice/chesslab), a free app for learning chess. It has the downloads, answers to common questions, and thirteen of the app's bots to play against in the browser.

The site is made of static files. The bots run in the visitor's browser, and games are kept there too.

## Run it

You need Node.js 22.12 or newer.

```
npm run shared
npm install
npm run dev
```

`npm run shared` gets the package `@chesslab/shared`: the app's bots, opening book, pieces, sounds and colors. The site has no copies of its own. It downloads the app's code at the commit named under `chesslab` in `package.json` and builds the package there, which takes a minute or two the first time. To use a newer version of the app, change that commit and run it again. `CHESSLAB_APP` can point to a copy of the app's repository on your computer, for a commit that is not on GitHub.

| Command | What it does |
| --- | --- |
| `npm run build` | Builds the site into `dist`, with finished HTML for every page |
| `npm run preview` | Serves `dist` with the same addresses and security headers as the real host |
| `npm run typecheck`, `npm test` | Types, and the rules of a game |
| `npm run test:e2e` | Clicks through the built site in Chrome, at computer and phone size |
| `npm run release` | After a release of the app: updates the version, links and checksums on the download page |

## Where things are

| Folder | Contents |
| --- | --- |
| `src/pages` | One component for each page. `src/routes.tsx` lists them with their titles |
| `src/components` | The parts that pages share |
| `src/styles` | All the Sass: global styles, the mixins, and one module for each component and page that needs its own |
| `src/game` | A game against a bot: rules, the bot's worker, sounds |
| `src/data` | The questions and answers, and the current release |
| `public` | Files served as they are, and the settings for Azure Static Web Apps |

## License

GNU Affero General Public License, version 3 or later. See [LICENSE](LICENSE).

The font is Figtree, under the SIL Open Font License 1.1. The sounds of the pieces and the opening book are CC0. The build writes the licenses of the font and of the packages in the site to `dist/licenses.md` and `dist/OFL-Figtree.txt`.

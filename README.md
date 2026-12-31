# freechesslab.com

> [!NOTE]
> **Artificial Intelligence Disclosure:** ChessLab and this website use AI-assisted development. In addition, the Coach in the desktop app includes an optional LLM integration (both local and hosted models are supported).
>
> ChessLab is and always will be free, open-source software.

This is the website for [ChessLab](https://github.com/leshawn-rice/chesslab), a free app for learning chess. You can download the app here or play some of its bots in the browser.

The bots run in a web worker, and games are saved in the browser's local storage. When a game ends, the site also sends it to a small server in the folder `api`, unless the player turned that off. The games show how strong the bots are. [Its README](api/README.md) explains it.

## Run it

You need Node.js 22.12 or newer.

```
npm install
npm run dev
```

The bots, opening book, pieces, sounds and colors come from the app, as a package called `@chesslab/shared`. `npm install` downloads the app's code, builds the package and puts it in `.shared`. That takes a minute or two the first time. `npm run shared` does only this step.

The version of the app is the commit under `chesslab` in `package.json`. To update it, change the commit and run `npm run shared`. The commit has to be in the app's `main` or `development`. To try one that isn't, set `CHESSLAB_APP` to the path of your local copy of the app's repository.

| Command | What it does |
| --- | --- |
| `npm run build` | Builds the site into `dist` and writes an HTML file for every page |
| `npm run preview` | Serves `dist` with the same URLs and security headers as the real host |
| `npm run build:sharing` | Builds the version that sends finished games into `dist-sharing`, for an API on your computer |
| `npm run build:api` | Builds the API into `api/dist` |
| `npm run build:job` | Builds the monthly job into `job/dist` |
| `npm run typecheck` | Checks the types |
| `npm test` | Tests the game rules, the bots, the API and the monthly job |
| `npm run test:e2e` | Tests both versions of the built site in Chrome at desktop and phone size. Run `npm run build` and `npm run build:sharing` first |
| `npm run release` | Updates the download page after a new release of the app, and `chesslab` in `package.json` if the release has newer code |
| `npm run release:check` | Fails if the site is behind the app's latest release |

## Checks on GitHub

| Workflow | When | What it does |
| --- | --- | --- |
| Tests | Every push and pull request | Types, tests, a build and the browser tests. Also a build with Node.js 22.12, the oldest version that works. On `main` it can also put the site, the API and the monthly job online, see below |
| Dependencies | When packages or workflows change, and every Monday | Looks for packages with known vulnerabilities and checks their signatures. On Mondays it also runs `npm run release:check` |
| Code scanning | Every push to `main`, every pull request, and every Monday | Looks for security mistakes in the code and the workflows with CodeQL |

Dependabot opens pull requests with updates for the npm packages and the actions every Monday. It can't update `@chesslab/shared`, because that package isn't on npm. `npm run release` does that. It also skips Sass 2, because Vite 8 only works with Sass 1.

## Put it online

The `deploy` job in `.github/workflows/tests.yml` uploads the tested build to Azure Static Web Apps. It runs because the repository variable `WEBSITE_DEPLOY` is `on`. To set this up in another repository:

1. Create the environment `website` on GitHub with a required reviewer, and allow only the branch `main`.
2. Add these variables to that environment: `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`, `AZURE_RESOURCE_GROUP` and `STATIC_WEB_APP_NAME`. None of them is a secret.
3. Set `WEBSITE_DEPLOY` to `on`.

Then every push to `main` that changes the site waits for an approval after the tests. A newer push replaces one that is still waiting. The workflow compares `build.txt`, a checksum of the whole site, with the one that is online. Start the workflow by hand to deploy anyway.

The upload runs in Microsoft's image `appsvc/staticappsclient`, which the workflow names by its digest. Dependabot doesn't update it. To move to a newer one, look up the digest of the tag `stable` and put it in the workflow.

After the first upload, check that an unknown page shows the site's own 404 page, and that `/.auth/login/` answers with 404 for `aad`, `github`, `google`, `facebook` and `twitter`. Azure ignores the rule for `/.auth/*` for some of these, so each has a rule of its own. `/.auth/me` can't be blocked. It says who is signed in, so on this site it always answers with `"clientPrincipal": null`.

### The API and the monthly job

The jobs `api` and `job` in the same workflow do this for the two Functions apps, with `.github/workflows/deploy-functions.yml`. Both are on. To set one up in another repository:

1. Create the environment (`api` or `job`) with a required reviewer, and allow only the branch `main`.
2. Add `AZURE_CLIENT_ID`, `AZURE_TENANT_ID` and `AZURE_SUBSCRIPTION_ID` to it as variables. The client ID is different for each environment. The other two are the same as for the website.
3. Set the repository variable `API_DEPLOY` or `JOB_DEPLOY` to `on`.
4. Start the Tests workflow by hand on `main`, and approve.

After that, a push asks for approval only when that app's build changed since the last successful deploy. If a deploy fails or is canceled and you then go back to the older code, start the workflow by hand. GitHub still counts the older build as deployed, but part of the newer one may already be on Azure. The names of the two apps on Azure are in `tests.yml`. Before you turn on the API, read [what to check on Azure](api/README.md#to-check-on-azure-after-a-change-to-the-settings).

## Sending games

`.env.production` has the address that finished games go to, and the day it started. The build then shows the checkbox under the boards, uses the texts about it in the FAQ and the privacy policy, and allows the address in the security headers. To stop sending, delete the file and change `WRITTEN` in the privacy policy to that day. The policy's entry about sharing games from the app points to the section about games, so that has to stay.

The development server sends nothing. The browser tests use `npm run build:sharing`, which sends to your own computer.

## Search engines

`src/structured-data.ts` describes the app, the site and the way to each bot's page for search engines, and the build puts that into the HTML. The version comes from `src/data/release.json`. Don't add a rating or reviews unless they're real, because Google punishes that. After a change, try the page in Google's [Rich Results Test](https://search.google.com/test/rich-results). It says that the app has no rating, which is right.

## The privacy policy

The text is in `src/pages/Privacy.tsx`, for both cases. Change `WRITTEN` there to the day a new version goes online. The contact is `CONTACT` in `src/site.ts`. Read the policy again before you add anything to the site that stores or sends data, turn on logs in Azure, or release an app that goes online for something new.

## Where things are

| Folder | Contents |
| --- | --- |
| `src/pages` | One component per page. The list of pages, with their titles, is in `src/routes.tsx` |
| `src/components` | Components used by the pages |
| `src/styles` | All the Sass files |
| `src/game` | The game against a bot, including the worker and the sounds |
| `src/data` | The FAQ and the current release |
| `api` | The server that takes finished games |
| `job` | [Puts those games into one file a month](job/README.md) |
| `public` | Static files and the config for Azure Static Web Apps |

## License

AGPL-3.0-or-later. See [LICENSE](LICENSE).

The font is Figtree (SIL Open Font License 1.1). The piece sounds and the opening book are CC0. The build puts the licenses of the font and the npm packages in `dist/OFL-Figtree.txt` and `dist/licenses.md`.

# The API

It has one address, `POST /v1/games`, which takes finished games from the website and the app. They are used to find out how strong the bots are. It runs on Azure Functions, at `https://api.freechesslab.com`.

A request is a JSON list of up to 20 games and 100 KB, in the format of `@chesslab/shared/game-format`. The answer is only a status:

| Status | Meaning | What the app does |
| --- | --- | --- |
| 202 | Received. Games that break a rule are skipped | Forgets these games |
| 400, 413, 422 | Can't be read, is too large, or has an unknown format | Drops these games |
| 403, 411, 429, 503 or anything else | Not now | Keeps them and tries again later |

A 411 means that the request didn't state its length. The Functions host doesn't pass on what is in such a request. Browsers and the app always state it.

The website sends each game as soon as it ends. When there's no answer, a 429 or a status of 500 or more, it tries again after 20 seconds and once more after two minutes, as long as the page is open. It waits longer if `Retry-After` says so, and stops if that's more than ten minutes. A browser only shows that header to the site if the answer allows it with `Access-Control-Expose-Headers`, and this API sends neither. After any other status it stops.

## What it checks

- `src/check.ts` plays every game again. The moves have to be legal, the result has to fit the last position, and nothing may come after the end. Only the known fields are stored.
- A request from a browser has to come from the website, and its games have to say `site`. One without an origin has to say `app`. Anyone can still make up a request, so this only keeps the two apart.
- `src/addresses.ts` allows 60 requests and 60 games a day from one address, or from one /56 network with IPv6. The website sends each game by itself, so it needs as many requests as games. Games that break a rule count too, but games that couldn't be stored don't. When the app has more games than that, it gets a 429 and sends them on another day. The counts are in memory, under a key that changes every day.
- `src/storage.ts` allows 5,000 games a day from everyone. That count is in a small file in the storage that Functions uses for itself, in the container `limits`.

## What it stores

Each game is a file in the container `waiting`, named after the SHA-256 checksum of its text. So a game that is sent twice is stored once. The API may only add files there. It can't read, list, replace or delete them.

If storage refuses a game with a plain "not allowed", that can be a second copy or missing rights. The API then adds an empty file named `empty-…` to find out. The [monthly job](../job/README.md) deletes those.

It logs only its own errors, such as `Could not store a game: ServerBusy`. Those have no address and nothing from a game. `host.json` turns off the log of requests, because that has the city and country of the sender.

## Settings

| Name | Value |
| --- | --- |
| `GAMES_BLOB_ENDPOINT` | The address of the storage account for games |
| `GAMES_WAITING_CONTAINER` | `waiting` |
| `AZURE_CLIENT_ID` | The identity that the API signs in with. Leave it out on your own computer |
| `AzureWebJobsStorage__accountName` | The storage account of Functions. On your own computer, use `AzureWebJobsStorage` instead |
| `FUNCTIONS_REQUEST_BODY_SIZE_LIMIT` | `1048576`. The host refuses larger requests before the API sees them |
| `SITE_ORIGINS` | Optional. The website's addresses, separated by commas |

## Try it on your computer

You need [Azurite](https://learn.microsoft.com/azure/storage/common/storage-use-azurite) and the [Azure Functions Core Tools](https://learn.microsoft.com/azure/azure-functions/functions-run-local).

1. Start Azurite with `azurite-blob`, and create the container `waiting` in it.
2. Make a shared access signature for that container that only allows "create". `GAMES_BLOB_ENDPOINT` is `http://127.0.0.1:10000/devstoreaccount1?` with the signature after it.
3. Run `npm run build:api`. Copy `local.settings.example.json` to `api/dist/local.settings.json` and put the address in.
4. Run `func start` in `api/dist`.
5. Run `npm run build:sharing`, then `npm run preview -- --port 4181 --outDir dist-sharing`. That version of the site sends its games to your API.

`npm test` tests all of this without either tool. With Azurite running and the variable `AZURITE` set to `1`, it also tests the storage code against it.

## To check on Azure after a change to the settings

- Send the same game twice. Both have to answer with 202, and there has to be one copy.
- Send 61 requests with an empty list (`[]`), each with a different made-up `X-Forwarded-For` header. The last one has to answer with 429, and a different connection still has to get through. This shows that Azure puts the real address at the end of that header.
- Send a game from the website and one from the app. A 411 would mean that Azure takes out the length on the way.
- Look through all logs for the sender's address and location.

# The monthly job

It puts the finished games of a month into one file, in random order, and deletes the single ones. After that, nothing shows on which day a game arrived or which games came together. It is an Azure Functions app of its own, because it may read and delete games and the public API may not. It isn't live yet.

It runs at 3:20 UTC on the first three days of a month. The first run does the work. The other two finish it if something failed.

1. It lists the games in `waiting` that arrived before this month. If there are fewer than 20, they wait for the next month.
2. It leaves out games that are in one of the last two monthly files. The app may have sent those a second time.
3. It writes the others to `monthly/<year>-<month>.jsonl.gz`, one game on each line. The file only appears when all of it has arrived. An existing file is never replaced.
4. It reads the new file back, and deletes the single games that it found in a finished file. It also deletes the empty files from the API.

It can stop at any point without losing a game. A file in `waiting` that isn't a game stays there until Azure's rules delete it, which happens to everything in `waiting` after 85 days and in `monthly` after 270.

The log has the month and how many games were added, deleted and left. It has nothing from a game.

With 155,000 games, which is a month at the API's daily limit, the Functions host and the job together used 210 MB at most and took 6 minutes with half a processor. The storage in that test was a stand-in on the same PC, so Azure will need longer.

## Settings

The same as for [the API](../api/README.md#settings), without `SITE_ORIGINS`, and with `GAMES_MONTHLY_CONTAINER`, which is `monthly`.

## Try it on your computer

Start Azurite as the API's README says. `npm test` with the variable `AZURITE` set to `1` then runs the job against it, including runs that fail halfway. To run it in the Functions host, build it with `npm run build:job` and run `func start` in `job/dist`. `POST http://localhost:7071/admin/functions/monthly` with the body `{}` starts it at once.

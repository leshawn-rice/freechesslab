// The API of freechesslab.com. It has one address, which takes finished games. Nothing here logs a request, an address or a game.
import { app } from '@azure/functions'
import { BlobServiceClient } from '@azure/storage-blob'
import { AddressLimit } from './addresses'
import { gamesStorage, setting, signIn } from './azure'
import { takeGames } from './games'
import { addGames, DailyLimit } from './storage'

const waiting = gamesStorage().getContainerClient(setting('GAMES_WAITING_CONTAINER'))
/** The storage that Functions uses for itself. The API may read and write there, unlike with the games. */
const own = process.env.AzureWebJobsStorage
  ? BlobServiceClient.fromConnectionString(process.env.AzureWebJobsStorage)
  : new BlobServiceClient(`https://${setting('AzureWebJobsStorage__accountName')}.blob.core.windows.net`, signIn())

const daily = new DailyLimit(own.getContainerClient('limits'))
const addresses = new AddressLimit()
const origins = (process.env.SITE_ORIGINS ?? 'https://freechesslab.com,https://www.freechesslab.com').split(',')

// The host reads a request to its end before it hands it over. FUNCTIONS_REQUEST_BODY_SIZE_LIMIT says how much it takes.
app.setup({ enableHttpStream: false })
app.http('games', {
  route: 'v1/games',
  methods: ['POST'],
  authLevel: 'anonymous',
  handler: async (request, context) => ({
    status: await takeGames(request as Parameters<typeof takeGames>[0], {
      origins, addresses, room: (games, now) => daily.take(games, now), add: (games) => addGames(waiting, games), log: (problem) => context.error(problem)
    }),
    headers: { 'Cache-Control': 'no-store' }
  })
})

// The API of freechesslab.com. It has one address, which takes finished games. Nothing here logs a request, an address or a game.
import { app } from '@azure/functions'
import { ManagedIdentityCredential } from '@azure/identity'
import { BlobServiceClient } from '@azure/storage-blob'
import { AddressLimit } from './addresses'
import { takeGames } from './games'
import { addGames, DailyLimit } from './storage'

function setting(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`The setting ${name} is missing.`)
  return value
}

// Azure signs the API in by itself. On your own computer there is no identity, and the settings hold a test key instead.
const clientId = process.env.AZURE_CLIENT_ID
const credential = clientId ? new ManagedIdentityCredential({ clientId }) : undefined
const waiting = new BlobServiceClient(setting('GAMES_BLOB_ENDPOINT'), credential).getContainerClient(setting('GAMES_WAITING_CONTAINER'))
/** The storage that Functions uses for itself. The API may read and write there, unlike with the games. */
const own = process.env.AzureWebJobsStorage
  ? BlobServiceClient.fromConnectionString(process.env.AzureWebJobsStorage)
  : new BlobServiceClient(`https://${setting('AzureWebJobsStorage__accountName')}.blob.core.windows.net`, credential)

const daily = new DailyLimit(own.getContainerClient('limits'))
const addresses = new AddressLimit()
const origins = (process.env.SITE_ORIGINS ?? 'https://freechesslab.com,https://www.freechesslab.com').split(',')

// Lets the API stop reading a request that is too long.
app.setup({ enableHttpStream: true })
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

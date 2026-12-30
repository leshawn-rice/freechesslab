// Starts the built API in Microsoft's Functions host for api.test.ts. It needs Docker, and Azurite on port 10000.
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { BlobServiceClient, ContainerSASPermissions } from '@azure/storage-blob'

/** 4-node24, December 2026. */
const HOST = 'mcr.microsoft.com/azure-functions/node@sha256:da2c92f256cc1c7eaafab3f6ee547d40becdb4f3681b174c46633fc33b45ffa7'

const waiting = BlobServiceClient.fromConnectionString('UseDevelopmentStorage=true').getContainerClient('waiting')
await waiting.createIfNotExists()
// Like on Azure, the API can add games and do nothing else.
const url = new URL(await waiting.generateSasUrl({ permissions: ContainerSASPermissions.parse('c'), expiresOn: new Date(Date.now() + 86_400_000) }))
const settings = {
  FUNCTIONS_WORKER_RUNTIME: 'node', AzureWebJobsStorage: 'UseDevelopmentStorage=true', GAMES_BLOB_ENDPOINT: `${url.origin}/devstoreaccount1${url.search}`, GAMES_WAITING_CONTAINER: 'waiting',
  FUNCTIONS_REQUEST_BODY_SIZE_LIMIT: 1048576, AzureWebJobsDisableHomepage: true, ASPNETCORE_URLS: 'http://+:7071'
}
execFileSync('docker', [
  'run', '--detach', '--name', 'chesslab-api', '--network', 'host', '--memory', '512m', '--volume', `${resolve('api/dist')}:/home/site/wwwroot:ro`,
  ...Object.entries(settings).flatMap(([name, value]) => ['--env', `${name}=${value}`]), HOST
], { stdio: 'inherit' })

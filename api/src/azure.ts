// What the API and the monthly job both need to reach the stored games.
import { createHash } from 'node:crypto'
import { ManagedIdentityCredential } from '@azure/identity'
import { BlobServiceClient, RestError } from '@azure/storage-blob'

export function setting(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`The setting ${name} is missing.`)
  return value
}

/** Azure signs the app in by itself. On your own computer there is no identity, and the settings hold a test key instead. */
export function signIn() {
  const clientId = process.env.AZURE_CLIENT_ID
  return clientId ? new ManagedIdentityCredential({ clientId }) : undefined
}
export const gamesStorage = () => new BlobServiceClient(setting('GAMES_BLOB_ENDPOINT'), signIn())

export const codeOf = (e: unknown) => (e instanceof RestError ? e.code ?? String(e.statusCode) : e instanceof Error ? e.name : 'unknown')

/** An error whose text can go into a log. The ones from Azure can hold more than that. */
export class StorageError extends Error {
  constructor(doing: string, cause: unknown) { super(`${doing}: ${typeof cause === 'string' ? cause : codeOf(cause)}`) }
}

/** The same text always gets the same name, so a game that is sent twice is stored once. */
export const nameOfText = (text: string) => `${createHash('sha256').update(text).digest('hex')}.json`
/** The start of the names of empty files. storage.ts says what they are for. */
export const EMPTY = 'empty-'

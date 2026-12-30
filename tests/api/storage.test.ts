import { randomUUID } from 'node:crypto'
import { BlobServiceClient, ContainerSASPermissions, RestError, type ContainerClient } from '@azure/storage-blob'
import type { SharedGame } from '@chesslab/shared/game-format'
import { describe, expect, it } from 'vitest'
import { addGames, DailyLimit, nameOf } from '../../api/src/storage'

const game = (rating: number) => ({ v: 1, source: 'app', bot: 'milo', moves: [], rating }) as unknown as SharedGame
const NOW = new Date('2027-01-10T10:00:00Z')

describe('storing games', () => {
  /** Storage that answers as it is told, and notes the names it was asked to add. */
  const storage = (answer: (name: string) => [status: number, code: string] | null) => {
    const names: string[] = []
    const upload = (name: string) => async () => { names.push(name); const no = answer(name); if (no) throw new RestError('secret', { statusCode: no[0], code: no[1] }) }
    return { names, waiting: { getBlockBlobClient: (name: string) => ({ upload: upload(name) }) } as unknown as ContainerClient }
  }
  const there = nameOf(game(1))

  it('counts a second copy as stored, whatever storage calls it', async () => {
    for (const no of [[409, 'BlobAlreadyExists'], [403, 'UnauthorizedBlobOverwrite'], [403, 'AuthorizationPermissionMismatch']] as Array<[number, string]>) {
      const { waiting } = storage((name) => (name === there ? no : null))
      await addGames(waiting, [game(1)])
      await addGames(waiting, [game(1), game(2)])
    }
  })
  it('notices when it is not allowed to add anything', async () => {
    const { waiting, names } = storage(() => [403, 'AuthorizationPermissionMismatch'])
    await expect(addGames(waiting, [game(1), game(2)])).rejects.toThrow('Could not store a game: the API is not allowed to')
    expect(names).toHaveLength(3)
  })
  it('fails when storage is down, after trying all of them, and names only the code', async () => {
    const { waiting, names } = storage((name) => (name === there ? [503, 'ServerBusy'] : null))
    await expect(addGames(waiting, [game(1), game(2)])).rejects.toThrow(/^Could not store a game: ServerBusy$/)
    expect(names).toHaveLength(2)
  })
})

// Needs Azurite, Microsoft's local copy of Azure Storage. The README says how to start it.
describe.runIf(process.env.AZURITE)('with real storage', () => {
  const own = BlobServiceClient.fromConnectionString('UseDevelopmentStorage=true')

  it('stores a game once, with rights that allow nothing else', async () => {
    const all = own.getContainerClient(`test-${randomUUID()}`)
    await all.create()
    const url = await all.generateSasUrl({ permissions: ContainerSASPermissions.parse('c'), expiresOn: new Date(Date.now() + 3600_000) })
    const [address, key] = url.split('?'), waiting = new BlobServiceClient(`${address.slice(0, address.lastIndexOf('/'))}?${key}`).getContainerClient(all.containerName)
    await addGames(waiting, [game(1)])
    await addGames(waiting, [game(1), game(2)])
    await addGames(waiting, [game(2)])
    const names: string[] = []
    for await (const { name } of all.listBlobsFlat()) if (!name.startsWith('empty-')) names.push(name)
    expect(names.sort()).toEqual([nameOf(game(1)), nameOf(game(2))].sort())
    expect(JSON.parse((await all.getBlobClient(nameOf(game(1))).downloadToBuffer()).toString())).toEqual(game(1))
    await all.delete()
  })
  it('counts the games of a day together with another instance', async () => {
    const container = own.getContainerClient(`test-${randomUUID()}`), one = new DailyLimit(container, 30), two = new DailyLimit(container, 30)
    // The container is made by the first one that needs it.
    expect(await one.take(5, NOW)).toBe(true)
    const answers = await Promise.all(Array.from({ length: 12 }, (_, i) => (i % 2 ? one : two).take(3, NOW)))
    expect(answers.filter(Boolean)).toHaveLength(8)
    expect(await two.take(1, NOW)).toBe(true)
    expect(await one.take(1, NOW)).toBe(false)
    expect(await one.take(30, new Date('2027-01-11T00:00:00Z'))).toBe(true)
    await container.delete()
  })
})

// The monthly job of freechesslab.com. Nobody can call it. It runs by the clock, and its log only has numbers.
import { app } from '@azure/functions'
import { gamesStorage, setting } from '../../api/src/azure'
import { makeMonthlyFile } from './monthly'

const storage = gamesStorage()
const waiting = storage.getContainerClient(setting('GAMES_WAITING_CONTAINER')), monthly = storage.getContainerClient(setting('GAMES_MONTHLY_CONTAINER'))

app.timer('monthly', {
  // 3:20 UTC on the first three days of a month. The second and third day finish what failed before, and otherwise find nothing to do.
  schedule: '0 20 3 1-3 * *',
  handler: async (_timer, context) => {
    const { month, added, waiting: left, deleted } = await makeMonthlyFile(waiting, monthly, new Date())
    context.log(`${month}: put ${added} games into the file, deleted ${deleted} single files, ${left} games still wait.`)
  }
})

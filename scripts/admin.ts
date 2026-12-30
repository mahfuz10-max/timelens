import { db } from '../services/db'
import { z } from 'zod'
async function run() {
  const email = z.email().toLowerCase().parse(process.argv[2])
  const d = await db()
  const user = await d.collection('Users').findOne({ email, lastLogin: { $exists: true } })
  if (!user) throw Error()
  await d.collection('Users').updateOne({ id: user.id }, { $set: { role: 'admin' } })
  await d.collection('ModerationLogs').insertOne({
    id: crypto.randomUUID(),
    action: 'promote',
    target: user.id,
    actor: 'database operator',
    created: new Date(),
  })
}
run()
  .then(() => {
    console.log('Admin enabled')
    process.exit(0)
  })
  .catch(() => {
    console.error('Check database and supply the email of an existing verified account.')
    process.exit(1)
  })

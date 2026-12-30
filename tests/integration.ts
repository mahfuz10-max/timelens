// Run only against an isolated localhost instance, with its own database.
import { SMTPServer } from 'smtp-server'
import { randomUUID } from 'node:crypto'
import assert from 'node:assert/strict'
import { db } from '../services/db'
const origin = 'http://localhost:3200'
const email = randomUUID() + '@example.invalid'
const smtp = new SMTPServer({
  disabledCommands: ['AUTH', 'STARTTLS'],
  authOptional: true,
  onData(stream, _, done) {
    let s = ''
    stream.on('data', (x) => (s += x))
    stream.on('end', () => {
      pin = s.match(/\b\d{6}\b/g)?.at(-1) || ''
      done()
    })
  },
})
let cookie = '',
  pin = ''
async function call(path: string, body?: unknown, status = 200, method = body ? 'POST' : 'GET') {
  const form = body instanceof FormData
  const res = await fetch(origin + '/api/' + path, {
    method,
    headers: { origin, cookie, ...(form ? {} : { 'Content-Type': 'application/json' }) },
    body: form ? body : JSON.stringify(body),
  })
  if (res.headers.get('set-cookie')) cookie = res.headers.get('set-cookie')!.split(';')[0]
  const result = await res.json()
  assert.equal(res.status, status, path + ' ' + result.error)
  return result
}
async function main() {
  assert.equal(process.env.MONGODB_URI, 'mongodb://127.0.0.1:27177')
  const d = await db()
  await new Promise<void>((r) => smtp.listen(25255, '127.0.0.1', r))
  await call('auth/email', { email })
  assert.match(pin, /^\d{6}$/)
  await call('auth/email', { email, code: pin })
  await call('auth/email', { email, code: pin }, 401)
  const me = await call('account')
  assert.equal(me.user.email, email)
  await call('admin', undefined, 403)
  await call('admin', { action: 'approve', target: 'no' }, 403)
  await call('bookmarks', { record: 'ky2' })
  assert.deepEqual((await call('account')).bookmarks, ['ky2'])
  await call('history', { query: 'কুমারখালী' })
  assert.equal((await call('account')).user.history[0], 'কুমারখালী')
  await call('collections', { name: 'Test', records: ['ky2'] })
  assert.equal((await call('collections')).length, 1)
  const form = new FormData()
  for (const [k, v] of Object.entries({
    title: 'Temporary test ' + randomUUID(),
    description: 'Integration test fixture',
    type: 'memory',
    district: 'dhaka',
    upazila: '',
    location: '',
    date: '',
    creator: '',
    source: '',
    rights: 'Test only',
    permission: 'Test only',
    related: '',
    consent: 'yes',
  }))
    form.set(k, v)
  const { id } = await call('contributions', form, 201)
  await call('contributions', form, 409)
  const shown = async () => (await call('catalog')).records.some((r: { id: string }) => r.id === id)
  assert.equal(await shown(), false)
  await d.collection('Users').updateOne({ id: me.user.id }, { $set: { role: 'admin' } })
  const decision = {
    action: 'approve',
    target: id,
    payload: {
      id,
      title: 'Temporary test fixture',
      place: 'dhaka',
      type: 'memory',
      source: 'TimeLens community',
      url: '',
      verified: false,
    },
  }
  await call('admin', decision, 400)
  await call('admin', { ...decision, locationChecked: true, rightsChecked: true })
  assert.equal(await shown(), true)
  await call('admin', { action: 'remove', target: id })
  assert.equal(await shown(), false)
  await call('account', { confirmation: 'DELETE' }, 200, 'DELETE')
  assert.equal((await call('account')).user, null)
  console.log(
    'Passed OTP, replay rejection, roles, history, collections, duplicate rejection, publication checks, takedown and deletion.',
  )
}
main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e.message)
    process.exit(1)
  })

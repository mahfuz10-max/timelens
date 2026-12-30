import { createHash, createHmac, randomBytes, randomInt, randomUUID } from 'node:crypto'
import { NextResponse, type NextRequest } from 'next/server'
import { createRemoteJWKSet, jwtVerify } from 'jose'
import { z } from 'zod'
import { db } from './db'
import type { User } from '@/types'
export const hash = (s: string) => createHash('sha256').update(s).digest('hex')
const secret = () => process.env.AUTH_SECRET || ''
const sign = (s: string) => createHmac('sha256', secret()).update(s).digest('hex')
const site = () => new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').origin
export const flags = () => {
  const e = process.env,
    database = !!e.MONGODB_URI,
    auth = database && secret().length >= 32 && (!e.VERCEL || site().startsWith('https://'))
  return {
    database,
    email: !!(auth && e.SMTP_URL && e.EMAIL_FROM),
    google: !!(auth && e.AUTH_GOOGLE_ID && e.AUTH_GOOGLE_SECRET),
    uploads: !!(database && e.CLOUDINARY_CLOUD_NAME && e.CLOUDINARY_API_KEY && e.CLOUDINARY_API_SECRET),
  }
}
export class Issue extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}
export function check(condition: unknown, status = 400, message = 'Invalid request'): asserts condition {
  if (!condition) throw new Issue(status, message)
}
const random = () => randomBytes(32).toString('base64url')
export async function user(req: NextRequest): Promise<User | null> {
  const cookie = req.cookies.get('tl')?.value
  if (!cookie || !process.env.MONGODB_URI || !secret()) return null
  const d = await db(),
    session = await d.collection('Sessions').findOne({ id: sign(cookie), expires: { $gt: new Date() } })
  if (!session) return null
  return (await d
    .collection('Users')
    .findOne(
      { id: session.user, disabled: { $ne: true } },
      { projection: { _id: 0, id: 1, email: 1, name: 1, role: 1, history: 1 } },
    )) as User | null
}
const attrs = () => ({
  httpOnly: true,
  secure: site().startsWith('https://'),
  sameSite: 'lax' as const,
  path: '/',
})
async function login(email: string, result: NextResponse) {
  const d = await db(),
    token = random(),
    age = 60 * 60 * 24 * 14
  const person = await d.collection('Users').findOneAndUpdate(
    { email },
    {
      $set: { lastLogin: new Date() },
      $setOnInsert: {
        id: randomUUID(),
        email,
        created: new Date(),
        name: email.split('@')[0],
        role: 'member',
        history: [],
      },
    },
    { upsert: true, returnDocument: 'after' },
  )
  check(person && !person.disabled, 403, 'Account unavailable')
  await d.collection('Sessions').insertOne({
    id: sign(token),
    user: person.id,
    created: new Date(),
    expires: new Date(Date.now() + age * 1000),
  })
  result.cookies.set('tl', token, { ...attrs(), maxAge: age })
  return result
}
const limits = new Map<string, number>()
export async function limit(req: NextRequest, bucket: string, max: number, by?: string) {
  const minute = Math.floor(Date.now() / 60000)
  const id = hash(
    [
      bucket,
      by ||
        req.headers.get('x-vercel-forwarded-for') ||
        req.headers.get('x-forwarded-for')?.split(',')[0] ||
        'local',
      minute,
    ].join('|'),
  )
  if (limits.size > 5000) limits.clear()
  const count = (limits.get(id) || 0) + 1
  limits.set(id, count)
  check(count <= max, 429, 'Please wait a minute')
  if (process.env.MONGODB_URI && bucket !== 'public') {
    const row = await (
      await db()
    )
      .collection('RateLimits')
      .findOneAndUpdate(
        { id },
        { $inc: { count: 1 }, $setOnInsert: { expires: new Date(Date.now() + 120000) } },
        { upsert: true, returnDocument: 'after' },
      )
    check(row && row.count <= max, 429, 'Please wait a minute')
  }
}
export function sameOrigin(req: NextRequest) {
  const origin = req.headers.get('origin')
  check(
    origin &&
      (origin === site() || (!process.env.VERCEL && origin === req.nextUrl.origin)) &&
      req.headers.get('sec-fetch-site') !== 'cross-site',
    403,
    'Origin not allowed',
  )
}
export async function emailAuth(req: NextRequest) {
  check(flags().email, 503, 'Email sign-in unavailable')
  const { email, code } = z
    .object({
      email: z.email().max(254).toLowerCase(),
      code: z
        .string()
        .regex(/^\d{6}$/)
        .optional(),
    })
    .parse(await req.json())
  await limit(req, 'email', 6, email)
  const codes = (await db()).collection('Codes'),
    id = sign(email)
  if (code) {
    const used = await codes.findOneAndDelete({
      id,
      value: sign(email + ':' + code),
      expires: { $gt: new Date() },
      attempts: { $lt: 5 },
    })
    if (!used) {
      await codes.updateOne({ id }, { $inc: { attempts: 1 } })
      throw new Issue(401, 'Invalid or expired code')
    }
    return login(email, NextResponse.json({ ok: true }))
  }
  await limit(req, 'mail', 2, email)
  const pin = String(randomInt(100000, 1000000))
  await codes.updateOne(
    { id },
    { $set: { value: sign(email + ':' + pin), expires: new Date(Date.now() + 600000), attempts: 0 } },
    { upsert: true },
  )
  const mail = await import('nodemailer')
  await mail.createTransport(process.env.SMTP_URL!).sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: 'TimeLens sign-in code · সাইন ইন কোড',
    text:
      pin + '\nThis code expires in ten minutes. Never share it.\nকোডটি ১০ মিনিট কার্যকর। কাউকে দেবেন না।',
  })
  return NextResponse.json({ ok: true })
}
const keys = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'))
export async function google(req: NextRequest, callback: boolean) {
  check(flags().google, 503, 'Google sign-in unavailable')
  const client_id = process.env.AUTH_GOOGLE_ID!,
    redirect_uri = site() + '/api/auth/callback/google'
  if (!callback) {
    const state = random(),
      nonce = random(),
      verifier = random()
    const params = new URLSearchParams({
      client_id,
      redirect_uri,
      response_type: 'code',
      scope: 'openid email',
      state,
      nonce,
      code_challenge: createHash('sha256').update(verifier).digest('base64url'),
      code_challenge_method: 'S256',
    })
    const r = NextResponse.redirect('https://accounts.google.com/o/oauth2/v2/auth?' + params)
    r.cookies.set('tl_oauth', [state, nonce, verifier].join('.'), { ...attrs(), maxAge: 600 })
    return r
  }
  const [state, nonce, code_verifier] = (req.cookies.get('tl_oauth')?.value || '').split('.')
  const code = req.nextUrl.searchParams.get('code')
  check(code && state && nonce && code_verifier && req.nextUrl.searchParams.get('state') === state, 403)
  const token = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      client_id,
      client_secret: process.env.AUTH_GOOGLE_SECRET!,
      redirect_uri,
      code,
      code_verifier,
      grant_type: 'authorization_code',
    }),
    signal: AbortSignal.timeout(6000),
  })
  check(token.ok, 401)
  const { payload } = await jwtVerify((await token.json()).id_token, keys, {
    issuer: ['https://accounts.google.com', 'accounts.google.com'],
    audience: client_id,
    algorithms: ['RS256'],
  })
  check(payload.email_verified === true && payload.nonce === nonce, 403)
  const result = NextResponse.redirect(site() + '/profile')
  result.cookies.delete('tl_oauth')
  return login(z.email().toLowerCase().parse(payload.email), result)
}
export async function logout(req: NextRequest) {
  await (await db()).collection('Sessions').deleteOne({ id: sign(req.cookies.get('tl')?.value || '') })
  const r = NextResponse.json({ ok: true })
  r.cookies.delete('tl')
  return r
}

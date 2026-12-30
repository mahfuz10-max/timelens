import { randomUUID } from 'node:crypto'
import { submission } from '@/models/schema'
import { check, flags, hash } from './auth'
import { catalog, db } from './db'
import type { User } from '@/types'
export async function contribute(req: Request, me: User) {
  const form = await req.formData(),
    source = Object.fromEntries(form)
  const input = submission.parse({
    ...source,
    lat: source.lat ? Number(source.lat) : undefined,
    lng: source.lng ? Number(source.lng) : undefined,
  })
  const { places } = await catalog()
  check(
    places.some((p) => p.kind === 'district' && p.id === input.district) &&
      (!input.upazila ||
        places.some(
          (p) => p.kind === 'upazila' && p.id === input.upazila && p.district === input.district,
        )),
  )
  const file = form.get('file')
  const has = file instanceof File && file.size > 0
  check(
    !['photo', 'modern', 'map', 'document', 'video'].includes(input.type) || input.source || has,
    400,
    'Add a reference or image',
  )
  if (input.type === 'video') check(input.source && !has)
  const d = await db(),
    id = randomUUID()
  const fingerprint = hash(
    JSON.stringify([input.title, input.type, input.description, input.source, input.district]),
  )
  check(!(await d.collection('Contributions').findOne({ fingerprint })), 409, 'Already submitted')
  let image: string | undefined
  if (has) {
    check(flags().uploads, 503, 'Image storage unavailable')
    check(
      file.size <= 3500000 && ['image/jpeg', 'image/png', 'image/webp'].includes(file.type),
      413,
      'Invalid image',
    )
    const sharp = (await import('sharp')).default
    const reencode = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 32000000 })
    const meta = await reencode.metadata().catch(() => null)
    check(meta && ['jpeg', 'png', 'webp'].includes(meta.format) && !meta.pages, 400, 'Unsupported image')
    const buf = await reencode.rotate().webp({ quality: 92 }).toBuffer()
    const cloud = (await import('cloudinary')).v2
    cloud.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    })
    const asset = await cloud.uploader.upload('data:image/webp;base64,' + buf.toString('base64'), {
      folder: 'timelens',
      public_id: id,
      overwrite: false,
      resource_type: 'image',
    })
    image = asset.secure_url
    await d.collection('MediaAssets').insertOne({
      id,
      user: me.id,
      url: image,
      publicId: asset.public_id,
      status: 'pending',
      created: new Date(),
    })
  }
  await d
    .collection('Contributions')
    .insertOne({ ...input, user: me.id, fingerprint, id, image, status: 'pending', created: new Date() })
  return { id, status: 'pending' }
}

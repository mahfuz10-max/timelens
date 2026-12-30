import type { NextConfig } from 'next'
const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  serverExternalPackages: ['mongodb', 'nodemailer', 'cloudinary', 'sharp'],
  experimental: { cpus: 2 },
  allowedDevOrigins: process.env.CODEX_PREVIEW_HOST ? [process.env.CODEX_PREVIEW_HOST] : [],
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'geolocation=(), microphone=(), camera=()' },
          {
            key: 'Content-Security-Policy',
            value:
              "default-src 'self'; script-src 'self' 'unsafe-inline' " +
              (process.env.NODE_ENV === 'development' ? "'unsafe-eval' " : '') +
              "; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data: https://res.cloudinary.com https://*.wikimedia.org https://*.tile.openstreetmap.org https://tile.openstreetmap.org https://gibs.earthdata.nasa.gov https://i.ytimg.com; connect-src 'self' https://gibs.earthdata.nasa.gov; frame-src https://www.youtube-nocookie.com; media-src 'self' https://archive.org https://*.archive.org https://*.wikimedia.org https://res.cloudinary.com; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'self' https://*.chatgpt.com https://chatgpt.com",
          },
        ],
      },
    ]
  },
}
export default config

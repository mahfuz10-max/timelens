# Quality checks

Use a current Node.js 24 LTS install. Run these commands one at a time. The production build regenerates .next/types and should run separately from type checking.

```powershell
npm.cmd ci
npm.cmd test
npm.cmd run typecheck
npm.cmd run lint
npm.cmd audit --omit=dev
npm.cmd run build
npm.cmd start
```

Keep the production server running. Open a second terminal and run

```powershell
npx.cmd playwright install chromium
npm.cmd run test:e2e
```

Set TEST_URL to change the localhost origin. CHROMIUM_PATH selects an existing Chromium binary. The tests use the Playwright defaults otherwise.

## What the checks cover

- Core tests validate bilingual aliases, approximate matching, geography IDs and hierarchy, linked files, license fields, comparison pair identity, duplicate handling, input validation and an unavailable external provider.
- Chromium checks cover the hero, scrolling, keyboard movement, destination navigation, language and theme, district geometry, upazila drill-down, missing records, an interrupted external request, photo filtering, mouse and keyboard comparison, expanded view, satellite modes, mobile layout and public routes.
- The local database integration script sends real HTTP requests and uses a temporary loopback-only SMTP receiver. It exercises OTP replay rejection, user and administrator restrictions, bookmarks, search history, collections, a pending submission, duplicate rejection, mandatory review checks, publication, withdrawal and account deletion.

## Isolated database test

Use a dedicated disposable local MongoDB server bound to 127.0.0.1 on port 27177. The test creates temporary records in its database. It promotes its own test account using direct operator access. Never aim this at a production database or use production provider credentials.

In a clean test checkout, set the following variables in a PowerShell terminal. Leave Google and Cloudinary credentials empty.

```powershell
$env:MONGODB_URI = 'mongodb://127.0.0.1:27177'
$env:MONGODB_DB = 'timelens_test'
$env:SMTP_URL = 'smtp://127.0.0.1:25255?ignoreTLS=true'
$env:EMAIL_FROM = 'test@example.invalid'
$env:NEXT_PUBLIC_SITE_URL = 'http://localhost:3200'
$env:AUTH_SECRET = node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
npx.cmd tsx scripts/seed.ts
npm.cmd run build
npm.cmd start -- --hostname 127.0.0.1 --port 3200
```

In a second terminal, set only the same MONGODB_URI and MONGODB_DB values and run

```powershell
$env:MONGODB_URI = 'mongodb://127.0.0.1:27177'
$env:MONGODB_DB = 'timelens_test'
npx.cmd tsx tests/integration.ts
```

The loopback SMTP settings apply only to this test. Close both shells and discard the isolated database afterward. Re-run the [production checklist](deployment.md) with your own Atlas connection, Google OAuth client, SMTP provider, Cloudinary cloud and Vercel domain. The included local tests cannot validate those external accounts.

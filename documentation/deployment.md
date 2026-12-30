# Deploy to GitHub and Vercel

## Prepare the repository

Create a blank repository in GitHub without an initial README, license or ignore file. Keep it private until media and privacy review. Do not commit .env.local, tokens or downloaded private records. In the project directory run the following PowerShell commands, replacing OWNER and REPOSITORY with your own values. Skip initialization and the first commit if already present.

```powershell
git init -b main
git status --short
git add .
git diff --cached --stat
git commit -m "Build TimeLens Bangladesh archive"
git remote add origin https://github.com/OWNER/REPOSITORY.git
git push -u origin main
```

Review the staged paths before committing. If origin already exists, inspect it with `git remote -v` before pushing. Set NEXT_PUBLIC_GITHUB_URL to your repository's actual public address only if intended.

## Configure hosting

1. In Vercel use **Add New → Project → Import Git Repository**. Select the repository, root containing package.json, Next.js preset and Node.js 24.x. Use the detected framework output and `npm run build`. A static export cannot run these Route Handlers.
2. Create a separate Atlas database for production. Authorize the deployment's egress using supported fixed egress or private networking for your plan. Use a least-privilege database account. Keep preview deployments isolated from production data.
3. Add the environment variables below under **Project → Settings → Environment Variables**. Scope them to the correct environment. A public preview may run without private keys. Redeploy after changes to build-time variables.
4. From a trusted local checkout, temporarily configure .env.local for the production database, run `npm.cmd run seed`, then restore your local settings. Do not run initialization in the Vercel build. Production and preview databases need separate setup.
5. Deploy and verify the exact assigned HTTPS origin. Set NEXT_PUBLIC_SITE_URL to that origin without a trailing slash. Update the Google web client's callback to **that origin plus /api/auth/callback/google**. Verify SMTP sender settings and Cloudinary delivery. Redeploy.
6. Sign in with your production account. Use the local admin command in the [Windows guide](windows.md) against that database. Restore local environment settings afterwards.
7. For a custom domain, use **Settings → Domains**, add the domain, follow the DNS records shown by Vercel and wait for TLS validation. Switch the public origin, primary redirects and OAuth callback together. Retest and redeploy.

| Variable | When needed |
| --- | --- |
| NEXT_PUBLIC_SITE_URL | Exact site origin for canonical metadata, form origin checks and OAuth |
| NEXT_PUBLIC_CONTACT_EMAIL, NEXT_PUBLIC_GITHUB_URL | Optional public links. Set an actively monitored email before launch |
| MONGODB_URI, MONGODB_DB | Atlas connection and database name for persistent features |
| AUTH_SECRET | High-entropy private key for login codes and session digests |
| AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET | Google web client |
| SMTP_URL, EMAIL_FROM | Email sign-in and verified sender |
| CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET | Image uploads |
| ARCHIVE_USER_AGENT | Descriptive product/version and a monitored contact URL for Wikimedia |
| DISABLED_ARCHIVES | Optional comma-separated provider IDs, for example commons,internet,wikidata |

## Production checks and operations

Check /, /explore, /district/kushtia, /compare, /maps, /satellite, /sources, /sitemap.xml and /robots.txt on the deployed origin. Test বাংলা search, session cookie security, Google and email sign-in, a permitted upload, pending review, rejection, takedown, sign-out and an unauthenticated request to /api/admin. Confirm production callback URLs and monitor Vercel errors without logging secrets or request bodies.

Vercel Functions use the Node runtime. No local file writes, worker or cron are required. Requests cap uploads at 3.5 MB before image re-encoding. The Mongo client is reused within each warm instance. Atlas TTL indexes expire searches automatically. For manual invalidation run `npm.cmd run refresh` against the selected database. Warm in-memory cache entries remain for up to five minutes. Recheck database connection limits, egress, function duration, payload and memory limits for the chosen plan before a public launch. Establish regular backups and a rights-review schedule.

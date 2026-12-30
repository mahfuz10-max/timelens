# Windows 11 and VS Code

## 1. Install the tools

Install [Node.js 24 LTS](https://nodejs.org/), [VS Code](https://code.visualstudio.com/) and [Git for Windows](https://git-scm.com/download/win). Accept the PATH options. Restart VS Code. Extract the project to a folder such as `C:\Projects\timelens`. Open **File → Open Folder** and choose the folder containing package.json. Open **Terminal → New Terminal** and select PowerShell.

```powershell
node --version
npm.cmd --version
git --version
Get-Location
Test-Path .\package.json
npm.cmd ci
Copy-Item .env.example .env.local
code .env.local
```

If the code command is unavailable, open the file from the Explorer sidebar. The .cmd suffix works with standard Windows PowerShell execution policy. Do not overwrite an existing .env.local. Leave any unused variables empty.

## 2. Browse before provisioning

```powershell
npm.cmd run dev
```

Open [http://localhost:3000](http://localhost:3000). The read-only catalog ships with the site. Only external source searches, street tiles and hosted media require internet access. Unconfigured account features explain their availability. Stop with Ctrl+C before editing the environment or starting another server on this port.

## 3. Connect MongoDB Atlas

1. At [Atlas](https://cloud.mongodb.com/) create a project and a cluster near your Vercel region. A free cluster can be used for local testing when available.
2. Under **Database Access** create a database user with read/write access limited to the database named `timelens`. This is separate from your Atlas account.
3. Under **Network Access** allow your current public IP. Use network rules appropriate to your deployment for production.
4. Choose **Connect → Drivers → Node.js** and copy the SRV connection string. Insert the database user's password. Percent-encode reserved characters in the username and password. Keep the host supplied by Atlas.
5. Set `MONGODB_URI` to that string and `MONGODB_DB=timelens`. Keep `NEXT_PUBLIC_SITE_URL=http://localhost:3000` for local development. In PowerShell run

```powershell
npm.cmd run seed
```

The seed creates indexes and inserts records missing from the database. It preserves existing editorial changes. The public fallback can mask a bad connection, so confirm the seed command finishes successfully.

## 4. Configure at least one sign-in provider

Generate a private random secret in your own terminal. Paste only the resulting value after AUTH_SECRET in .env.local. Use a different secret for each deployed environment.

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

**Email** uses six-digit codes valid for ten minutes. In a transactional email provider, verify a sender, create SMTP credentials and set `EMAIL_FROM` to the verified address. Set `SMTP_URL` using the provider's SMTP host, URL-encoded username and password. For example, the shape for implicit TLS is `smtps://USERNAME:PASSWORD@SMTP-HOST:465`. For STARTTLS use the provider's recommended port and TLS settings. Never disable certificate verification.

**Google** uses the web OAuth client in [Google Cloud](https://console.cloud.google.com/). Configure consent, add test accounts while testing and create a **Web application** OAuth client. Add the exact authorized redirect URI `http://localhost:3000/api/auth/callback/google`. Set AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET from the client. The registered URL must match the site's scheme, host and port exactly.

## 5. Configure uploads

From the [Cloudinary console](https://console.cloudinary.com/) obtain a cloud name, API key and API secret. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET. Avoid unsigned upload presets. Only the server uploads files. Without this connection, members may contribute links and text. Images are stored at unlisted delivery URLs before publication. Do not upload confidential material. Review [editorial operations](admin.md) before accepting submissions.

## 6. Create the first administrator

Start the app and sign in once with the intended administrator's verified account. In a second terminal opened at the project root run the following, replacing the example address.

```powershell
npm.cmd run admin -- "your-verified-address@example.org"
```

Refresh /profile and open Administration. The script checks for an existing login. There is no default password, automatic first-user promotion or public bootstrap route. Run only against the database you intend to administer.

## 7. Troubleshooting

- If PowerShell cannot find npm.cmd, reopen VS Code after installing Node. Confirm Node 24 and that Test-Path above returns True.
- For a database timeout check cluster availability, current IP, DNS, credentials, database permissions and percent encoding. Never paste the full URI into a support ticket.
- If sign-in is disabled, verify the database, a secret at least 32 characters long and all fields of one provider. Restart Next after editing the environment.
- A 403 on a form usually means the browser origin differs from NEXT_PUBLIC_SITE_URL. Use localhost consistently. A 429 means wait for the current rate window.
- For missing email, check the sender verification, spam folder and SMTP TLS mode. Requesting a new code replaces the previous code.
- If uploads fail, use a single JPEG, PNG or WebP smaller than 3.5 MB and 32 megapixels. Check Cloudinary limits and credentials.
- If port 3000 is occupied, stop the other development server or update both the site URL and OAuth callbacks for a different port.

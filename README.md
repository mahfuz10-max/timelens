# TimeLens

**Explore the Past. Experience the Present.** A bilingual digital heritage explorer for Bangladesh. The opening exhibition follows five landscapes. The public catalog works with no accounts or cloud keys.

**Live demo:** https://timelens-phi.vercel.app

## Screenshots

**Hero exhibition**

![Hero exhibition](docs/screenshots/01-hero.png)

**Explore Bangladesh — map explorer**

![Explore Bangladesh](docs/screenshots/02-explore-bangladesh.png)

**Then & now — photographic comparison**

![Then and now](docs/screenshots/03-then-and-now.png)

**Timeline — eras of Bengal**

![Timeline](docs/screenshots/04-timeline.png)

**Satellite time machine — Greater Dhaka**

![Greater Dhaka satellite comparison](docs/screenshots/05-dhaka-satellite.png)

## Start locally

Use Node.js 24 LTS and npm. From a PowerShell terminal at the project root, run

```powershell
npm.cmd ci
Copy-Item .env.example .env.local
npm.cmd run dev
```

Visit [localhost:3000](http://localhost:3000). Copy the environment template only the first time. For a production check, stop development with Ctrl+C, then run `npm.cmd run build` and `npm.cmd start`.

## What is included

- The homepage uses a sticky five-panel, keyboard and drag-controlled exhibition. Vertical scrolling remains native. With reduced motion or a narrow viewport, use the controls or swipe horizontally. The search button also opens a historical comparison preview. Ctrl+K or Cmd+K opens search.
- Explore 64 districts, 495 upazilas and 12 city corporation areas from the boundary release, plus a small selection of named places. Search also accepts free text. The map distinguishes record coverage from geographical coverage.
- The 149 bundled entries include 92 photographs, 14 films, 19 documents, 6 maps, 9 historical events and 9 satellite scenes. Of the 59 photo entries dated before 2000, 51 include an image and 8 link to the holding archive. Two photo dates need review. Seven films stream from their providers. Seven are catalog references.
- Back and Forward traverse site history. Home is available on inner pages. Place choices, archive filters, pagination, media tabs, eras, comparison pairs and satellite views travel with the URL. External discoveries and wider-area photographs are shown separately from local holdings.
- Location pages, search results, the map, timeline, comparisons and archive viewers share data. Metadata results from external APIs are research leads. They do not enter the published catalog automatically.
- MongoDB enables persistent records, accounts, collections, contributions, complaints, moderation, cache and aggregated search counts. Configure email or Google for sign-in. Cloudinary is optional for uploads.

## Guides

See [delivery notes](documentation/delivery.md) for tested features, scope and remaining operator steps.

| Guide | Purpose |
| --- | --- |
| [Windows setup](documentation/windows.md) | VS Code, Atlas, email, Google, Cloudinary, first administrator and troubleshooting |
| [GitHub and Vercel](documentation/deployment.md) | Environment variables, deployment, domain changes and launch tests |
| [Architecture](documentation/architecture.md) | Code layout, data flow, security choices and limits |
| [Database](documentation/database.md) | Collections, validation, indexes, seed and retention |
| [HTTP API](documentation/api.md) | Route contracts, filters and permissions |
| [Editorial operations](documentation/admin.md) | Review, permissions, takedowns and publishing |
| [Sources](documentation/sources.md) | Data provenance, geography, APIs and satellite imagery |
| [Media attribution](documentation/attribution.md) | Source, author, license and changes for each included image |
| [Quality checks](documentation/testing.md) | Commands, coverage and limitations |

## Technology

Next.js App Router, React, TypeScript, Tailwind CSS, Framer Motion, Lucide, Radix Dialog with a locally styled shadcn-style wrapper, Leaflet and MarkerCluster. Route Handlers use the MongoDB native driver, Zod, Google OpenID Connect with JOSE, Nodemailer, Cloudinary and Sharp. The lockfile pins the tested packages.

## Before publication

Use a dedicated production database, verify the archive user-agent and enable a monitored copyright contact. Review rights and local privacy requirements. Replace the example site origin. This is source code for a Vercel deployment. It contains no live hosting account, database credentials, production mail service or repository URL.

The [MIT license](LICENSE) covers original software. Media, geographical datasets, fonts and third-party material keep their own terms.

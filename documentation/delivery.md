# Delivery notes

TimeLens was built in an empty workspace. The master brief supplied the starting architecture. The five-panel photographic hero follows the recording. The warm ivory and burgundy palette comes from the editorial direction. Sylhet opens the sequence, followed by Cox’s Bazar, Bandarban, Rangamati and Old Dhaka. The destination title stays prominent. The longer headline and search, comparison preview and map shortcut are available through the hero search control.

## Verified in the build workspace

- Development server, dependency installation, Next.js production build, TypeScript, ESLint and six core tests.
- Chromium coverage of the primary routes, navigation, Bengali search, administrative map, empty state, interrupted external requests, comparison controls, narrow layouts, reduced motion and theme switching.
- A disposable local MongoDB 8 instance and loopback SMTP receiver for code delivery, sign-in, role checks, bookmarks, collections, submission review, duplicate rejection, publication, withdrawal and deletion. The production dependency audit reported zero known vulnerabilities after updating the MongoDB driver.
- A live Dhaka search returned candidate metadata from Wikimedia Commons, Wikidata and Internet Archive. Availability and results change with provider load. The bundled catalog has 149 records independent of external queries. The collection contains local records in 24 districts. Photographs dated before 2000 cover eight districts, including both sides of Hardinge Bridge.

## Identity and navigation

The Bangladesh silhouette and clock mark replaces the previous radial pin in both navigation and the footer. The full-size PNG is [included here](TimeLens.png). The web assets are public/timelens.png, app/icon.png and app/apple-icon.png. The simplified identity mark is decorative and must not be used as boundary data.

The browser supplies the history order. Direct links without a previous site entry have a disabled Back button and a separate Home link. A new navigation after going back clears the old forward branch. Text fields group continuous edits into a single step. Map drags, zoom, divider adjustments and playback controls do not create page visits.

## Required operator actions

1. Review the [coverage and technical limits](architecture.md), [sources](sources.md) and [licenses](attribution.md). Confirm attribution, permissions, accuracy and policy requirements before publishing.
2. Follow [local setup](windows.md) to create a private environment file, initialize Atlas, connect authentication, configure optional uploads and promote a verified administrator.
3. Set the real site origin and monitored contact information. Follow the [deployment guide](deployment.md) for GitHub and Vercel.

No public deployment, GitHub push or external account configuration was performed. Google authentication, production SMTP, Cloudinary delivery, Atlas networking and Vercel callbacks require live credentials. Windows and iOS hardware were not available for native-device verification. Automated browser checks ran with Chromium on Linux. The setup and tests are documented for repetition. Curated institutional links do not confer archive access or redistribution rights.

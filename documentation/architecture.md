# Architecture

| Directory | Responsibility |
| --- | --- |
| app/ | App Router, metadata, HTML shell, dynamic page dispatch, fallback pages, CSS, API handlers |
| components/ | Shared navigation, footer, authentication dialog and accessible dialog primitives |
| features/ | Hero, exploration, map renderer, timeline, collections, viewers, submissions and administration |
| hooks/ | Client catalog, locale, theme, account, notifications and network helper |
| lib/ | Normalization, approximate suggestions, deduplication, filters, class utilities |
| services/ | Database access, authentication, permissions, upload and moderation |
| models/, types/ | Zod validation and TypeScript contracts |
| adapters/ | Official archive APIs and scene grouping by provider and footprint |
| data/, public/ | Bundled source metadata, verified examples, optimized media and simplified administrative GeoJSON |
| scripts/, tests/ | Operator commands, automated checks and isolated integration test |

The homepage is prerendered. Browsers hydrate the curated catalog, then refresh it from /api/catalog. Dynamic pages resolve metadata on the server. The interactive map loads only in the browser. A district selection loads a single lower-level GeoJSON file. Archive discovery runs on explicit searches, never on every keystroke. Native scroll position determines the sticky hero index. Motion is optional and no wheel listener intercepts the page.

The MongoDB catalog overlays edits and tombstones on the built-in collection. Public record lookup is separate from submission storage. Only an explicit publication action writes a record to the catalog. External discovery searches a normalized query, checks local places and aliases, obtains metadata in parallel, filters textual relevance, deduplicates and ranks reviewed records first. Failure of one service leaves other results intact. Unconfirmed geocoding does not assign a district to an outside record.

## Trust boundaries

Only server modules read credentials. Opaque sessions use an HMAC digest in MongoDB, HttpOnly SameSite=Lax cookies, HTTPS Secure cookies, expiration and server-side role lookup. OAuth validates state, nonce, PKCE, signature, issuer, audience and verified email. SMTP codes expire in 10 minutes and are single use. Authentication writes are rate limited. All browser mutations check Origin. Server calls use fixed remote archive endpoints and timeouts. User links are stored as metadata and never fetched by the server. React escapes text and Leaflet tooltips use text nodes. CSP restricts images, media, embeds and form targets. Current Next rendering requires inline script support with this static layout. Harden further with dynamic nonces for a stricter CSP deployment.

## Operational limits

- This is a curated collection. There is no universal village, street or institutional gazetteer. Unknown names go to external discovery and may return nothing. Typo and transliteration suggestions use name variants and string similarity.
- Public catalog hydration and in-process filtering favor the current collection size. Each database catalog table is capped at 5,000 documents per read and the admin lists show the latest 250 rows. Move to indexed server pagination and viewport queries before larger imports. Public read limits are per warm instance. Enable deployment-level limits for public traffic.
- Seed assets live in the repository and remain reachable by direct URL even if a catalog item is withdrawn. A rights incident can require removing the file from source and hosting as well. If Atlas is unavailable, the built-in catalog is shown with a warning. An editor should update the seed for permanent changes.
- Approvals, asset operations and moderation logs span collections. They are not a single distributed transaction. Inspect partial writes if an operation is interrupted. Uploaded assets require separate Cloudinary retention and removal procedures.
- Translation is provided for the primary interface and essential guidance. Editorial titles, provider content, technical metadata and some operator controls retain their original language. There is no automated translation of historical evidence.

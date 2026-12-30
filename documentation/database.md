# Database model

Use `npm run seed` with a private .env.local to initialize a database before enabling writes. The initializer uses set-on-insert upserts, preserves prior changes and creates a unique string id index per collection. Internal ObjectIds are not API identifiers. Coordinates use GeoJSON longitude, latitude order. Input schemas live in models/schema.ts. The initializer sets indexes, not a second set of MongoDB JSON Schema validators.

| Collection | Data and relationships |
| --- | --- |
| Users | Verified normalized email (unique), display name, role, disabled flag, recent history, login dates |
| Sessions, Codes | Session digest linked to user or hashed recipient and code digest, attempts, expiry TTL |
| Locations | Kinds district, upazila and place. English and Bengali names, aliases, administrative parents, representative coordinates, point, optional introduction and citation |
| ArchiveRecords | Photographs, films, memories and documents. Links to place and source. Optional creator, date and precision, publication date, district, location accuracy, license, attribution, warnings and download permission |
| HistoricalEvents | Event records with dates, description, place, supporting URL and optional Bengali text |
| HistoricalMaps | Map records with date depicted, source, image and optional verified display bounds |
| SatelliteImagery | Dated scene, dataset, resolution, image URL, footprint and source |
| MediaAssets | Record or submission ID, delivery URL, Cloudinary public ID and lifecycle status |
| BeforeAfterPairs | Two verified photograph IDs, editorial alignment flag |
| ArchiveSources | Institution, URL, API or reference mode, enabled flag |
| Contributions | Owner ID, submitted metadata, rights permission, review status, optional pin and image, unique duplicate fingerprint |
| Bookmarks | User ID and record or place ID, unique together |
| UserCollections | Owner, collection name and array of saved IDs |
| SearchCache | Digest of search term and enabled providers, normalized results, expiry TTL |
| SearchCounts | Known place ID and aggregate direct search count |
| RateLimits | Digest covering actor, operation and minute, count and expiry TTL |
| Complaints | Contact details, record reference, requested action and resolution |
| ModerationLogs | Actor ID, target, action, review checks, note and timestamp |
| SiteSettings | Catalog version and reserved installation settings. Public links use environment variables |

The location and record collections use text indexes, 2dsphere indexes, compound district/place/year indexes and a partial unique pair of source and provider ID. Dates of creation and modification are separate from artifact dates. Exact, year-only, approximate, decade and unknown precision are supported. Optional fields may be absent. Public catalog states are published and removed. A contribution starts pending and can move to correction, rejected, published or withdrawn.

MongoDB TTL cleanup is asynchronous. Session, OTP and search reads explicitly check expiration. Account deletion removes the account, sessions, bookmarks and collections. Submission records retain permission details and lose the account link. Review retention and asset deletion with the operator before launch. Never mix the isolated test database with production.

# HTTP API

All endpoints are relative to the current site. Read responses are JSON except for OAuth redirects. Send the session cookie on authenticated requests. Browser mutations require a matching Origin header. Send application/json unless indicated. A failure returns an error string and a corresponding status such as 400, 401, 403, 404, 409, 413, 429 or 503.

| Method and path | Contract |
| --- | --- |
| GET /api/catalog | Public places, records, sources, pairs and optional offline flag |
| GET /api/search | q, external=false to skip providers, externalOnly=1 to return only additional unverified items, optional filters below. Returns items, total, page, location candidates and failed provider IDs |
| GET /api/locations | q, district, division. Approximate matches marked separately |
| GET /api/districts, /api/upazilas, /api/places | Location search restricted by administrative level |
| GET /api/nearby | lat, lng and size. Requires initialized MongoDB and 2dsphere index |
| GET /api/records, /api/photos, /api/videos, /api/maps, /api/events, /api/satellite | Filtered catalog records |
| GET /api/pairs, /api/sources | Comparison pairs or configured provider state |
| GET /api/account | Current public user profile or null, bookmarks and service availability flags |
| POST /api/auth/email | First send email, then email and the six-digit code as a string |
| GET /api/auth/google, /api/auth/callback/google | Google OIDC flow |
| POST /api/auth/logout | End this session |
| POST /api/account | Signed-in display name update with name |
| DELETE /api/account | Signed-in deletion with confirmation set to DELETE |
| POST /api/history | query string. Known-place totals are counted. An empty string clears the member history |
| GET, POST /api/contributions | Member's submissions. POST multipart form with fields below |
| GET, POST, DELETE /api/bookmarks | Own saved entries. Mutations take record containing a record or place ID |
| GET, POST, DELETE /api/collections | Own collections. Send name and records array, plus id when editing or deleting |
| POST /api/complaints | name, email, record and reason (10 to 4,000 characters) |
| GET /api/admin | Administrators only. Returns queue, people, complaints, logs and stats |
| POST /api/admin | Administrators only. Validated editorial actions described in the [admin guide](admin.md) |

Search, location and record lists accept page beginning at 1 and size from 1 to 100. Record filters include place ID, district ID, type, era, from, to, source, license and verified=true. Use the exact names from data/catalog.ts for era selection. Query text is limited to 100 characters. A result with no place and verified=false is a discovery lead. A zero result count is distinct from failed providers.

```powershell
Invoke-RestMethod 'http://localhost:3000/api/search?q=Kushtia&external=false'
Invoke-RestMethod 'http://localhost:3000/api/upazilas?district=kushtia'
Invoke-RestMethod 'http://localhost:3000/api/photos?to=1950&verified=true'
```

The contribution form submits type, title, description, district, upazila, location, date, creator, source, rights, permission, related, consent=yes and optional lat, lng and file. Provide empty strings for unknown optional text. Accepted types are photo, modern, map, document, video, memory and correction. Video requires an authorized HTTPS reference. Files accept single JPEG, PNG or WebP images up to 3.5 MB. Uploads are re-encoded and stripped of metadata. A successful request returns a pending ID. JSON writes are limited to 50 KB and multipart requests to 3.95 MB.

# Editorial operations

Initialize Atlas and grant a verified account administrator access with the [Windows guide](windows.md). Log in and open /admin. The HTML shell is public. Every moderation read or change checks the current database role on the server.

## Review a submission

1. Open Contributions. Compare the supplied link, author, caption, permission, location, date, related information and consent. A memory can be published as an account without being certified as historical evidence. Never infer a date from an upload timestamp.
2. Use **Request corrections** or **Reject** with an explanation if required. The contributor sees the status and note on /profile. A corrected submission can reference the previous ID.
3. For approved material choose **Review metadata**. The JSON editor is intended for trained editors. Edit the generated fields before publication. Keep the submission ID, link to the correct place, set year and precision only when supported, preserve source attribution, remove private contact details and add a warning for sensitive material. Verify the right to display the image, thumbnail, link or embed independently. Keep download false unless licensed.
4. Check both location and rights confirmations. Only set verified to true after corroboration. Select **Approve and publish**, then inspect the public record and the moderation log. For corrections, update the original record and explain the resolution in the queue. Do not publish an editorial request as a historical memory.
5. If a source dispute arises, unpublish the affected item immediately while investigating. Retain the complaint log. Remove any hosted copies, thumbnails and caches as required by rights or consent. For Cloudinary, use the MediaAssets publicId to remove the original and invalidate derivatives. For repository assets, remove the file and seed reference and redeploy. Resolve the complaint with an explanatory note. Contact the claimant outside the app where appropriate.

## Catalog editor

Select record, place, source or pair. Choose an existing object or use the new-item template. Replace **all** example values including the ID, author, identifier and image. A new ID creates an item. Reusing an existing ID updates that item. Use the schema in models/schema.ts. The editor accepts JSON with double-quoted keys.

- **Places** require a stable lowercase slug, English and Bengali names, kind place, existing district, division, coordinates and supporting URL. Avoid collisions with district, upazila or record IDs. Official boundaries are maintained separately.
- **Records** use photo, video, document, memory, event, map or satellite. For a cited event include year, description and source URL. Keep captured, published and depicted dates distinct. Approved image hosts are restricted. An external source link alone can be published as metadata without redistributing the asset.
- **Video** accepts verified direct files or official YouTube watch and short links with embedding permission. Otherwise leave media unset, provide the original URL and specify access restrictions.
- **Comparisons** must reference two verified photographs of the same place. Set aligned only for closely comparable views. A false value produces side-by-side presentation.
- **Maps** require image and source. Omit bounds for unregistered images. For a properly rectified sheet, set bounds to west, south, east, north in decimal degrees. Verify the raster projection against the Leaflet base map before enabling the overlay.
- **Satellite records** require a verified scene date, resolution, image, bounds and source. The viewer groups identical bounds, dataset and resolution and needs two distinct dates. Host preprocessed imagery on an approved domain. Do not mix acquisition dates with tile service update dates.
- **Sources** can be institutional links or implemented adapters. Changing a URL does not redirect server requests. To add a new API implement the ArchiveSource contract, allow its ID on the server and review the provider's terms.
- **Merge duplicate** takes the ID to keep. Confirm the same type and place before merging. Check references in personal collections manually. A merge migrates bookmarks and pair references and withdraws the duplicate.

## Administration API

Authenticated POST /api/admin accepts action, kind, target, note and where appropriate payload, locationChecked and rightsChecked. Actions include approve, publish, decline, correct, remove, merge, role and resolve. Roles are member and admin. The disabled action invalidates access. Changes to another user's role revoke their sessions. The initial operator script is the recovery path if all administrators lose access. Keep at least two verified administrators for a public installation.

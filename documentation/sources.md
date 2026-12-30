# Sources and evidence

## Administrative data

[BBS / OCHA COD-AB Bangladesh](https://data.humdata.org/dataset/cod-ab-bgd) supplies the geographical boundaries under [CC BY 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/). The downloaded GeoJSON release lists validity from 21 May 2023. The project simplifies the polygon coverage, rounds coordinates, keeps 64 district features, splits the 507 lower-level features by district and uses representative points. Twelve city corporations are included in the lower-level selector. This is an administrative snapshot for exploration. It is unsuitable for cadastral or legal use.

English and Bengali names were joined by BBS code with [Bangladesh Geocode](https://github.com/nuhil/bangladesh-geocode) by Nuhil Mehdy under the [included MIT license](bangladesh-geocode-LICENSE.txt). City corporation labels were completed from the corresponding district names. Local landmarks use approximate coordinates, contextual summaries and reference links in data/places.ts. TimeLens does not claim to resolve every village or house.

## Records and dates

Individual Wikimedia Commons author, source page and license information is preserved in data/media.json and data/history.json, on /sources and in the [media table](attribution.md). The six map sheets include two modern reconstructions with distinct depicted and creation dates. The 14 Then & now comparisons show the dates of both photographs. Twelve pairs use side-by-side views to preserve differences in framing or rebuilt structures, including Ramna Kali Temple. Puthia and Hussaini Dalan use similar front views, cropped for comparison with small differences in the camera angles. Motijheel and Gulshan captions refer to the 1980s but file dates are later, so these entries remain unverified. The timeline connects illustrated material by era, with explicit source links for each event.

Internet Archive references include [National Archives ARC 652014](https://archive.org/details/gov.archives.arc.652014), [Dacca by Lucerne Films](https://archive.org/details/dacca_20170601), [A Statistical Account of Bengal, Vol. 5](https://archive.org/details/wbsl.19244) and [List of Ancient Monuments in the Dacca Division](https://archive.org/details/in.ernet.dli.2015.70446). Dacca is a restricted catalog reference only.

## Added collections

The additions in data/history.json include 37 photographs with viewable derivatives, two historical maps and an 1874 document photographed in 2018. The archive page gives the photographer and the source for each. Thirteen records across the catalog link to Facebook posts cited on the Commons file pages. The photographs were obtained from Commons under the rights statements shown there. Facebook posts may require sign-in and their contents were not independently verified.

Eight listings link to the [American Geographical Society Library](https://collections.lib.uwm.edu/digital/collection/agsphoto) at UW–Milwaukee. The catalog marks these photographs in copyright. No reproductions are included. Fourteen digitized district gazetteers on Internet Archive describe historical administrative units. Their boundaries differ from modern ones.

Seven additional twentieth-century film records cover the Liberation War, displacement, return and Earth observation. The [US National Archives film ARC 1693134](https://archive.org/details/gov.archives.arc.1693134) is labeled CC0 and links to the archive-hosted stream. Six other historical items link to their catalogs. Five contemporary Creative Commons videos use Wikimedia-hosted WebM streams and locally optimized thumbnails. The website does not host the full movies. Access and codec support depend on the viewer and provider.

On location pages, the external search queries the place name. The results remain separate from local records and may be inaccurate or absent. Direct searches on third-party sites, including Facebook, open only when selected.

## External metadata

- [Wikimedia Commons API](https://commons.wikimedia.org/wiki/Commons:API) uses file search with imageinfo and category members during search overload. Creator, date and license metadata can be incomplete.
- [Wikidata](https://www.wikidata.org/wiki/Wikidata:Data_access) searches English or Bengali names, checks the Bangladesh country statement and returns entity descriptions, aliases, coordinates and parent IDs where supplied.
- [Internet Archive advanced search](https://archive.org/advancedsearch.php) queries titles and subjects with regional context, retaining only matching metadata. The indexed publication year is not a photograph capture date.

The source directory also links the British Library, Drik, UWM, SMU, Muktijuddho e-Archive, British Pathé, Bangladesh Film Archive, AP, Reuters, BBC and Getty. These are reference links. No scraping, automated reproduction or representation of archive partnership is included. Check terms and obtain permission before expanding access. Use an identifying ARCHIVE_USER_AGENT and honor service limits.

## Earth observation

NASA EOSDIS [Global Imagery Browse Services](https://nasa-gibs.github.io/gibs-api-docs/access-basics/) supplied Terra MODIS Corrected Reflectance bands 7-2-1. The bundled scenes are days 15 November 2003, 2014 and 2025. They are daily false-colour browse images with nominal 500 m resolution. Imagery is resampled for display. This is a visual comparison, not a quantitative measurement of changes in land use.

| Region | West, south, east, north |
| --- | --- |
| Greater Dhaka | 89.7, 23.1, 91.1, 24.5 |
| Padma River | 88.5, 23.0, 90.3, 24.8 |
| Meghna estuary | 89.8, 21.4, 91.8, 23.4 |

To reproduce a request, use the [GIBS WMS endpoint](https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi) with service WMS, version 1.1.1, request GetMap, layers MODIS_Terra_CorrectedReflectance_Bands721, empty styles, format image/jpeg, SRS EPSG:4326, the bounding box above, ISO date as TIME and width and height of 768. Each scene links to NASA Worldview. A location outside these scenes links to the appropriate Worldview area rather than implying local archival coverage. The modern street layer credits [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

import { writeFileSync } from 'node:fs'
import { library, yearText } from '../data/catalog'

const lines = [
  '# Image and media attribution',
  '',
  'The software license excludes the images. Each linked source page contains the provider’s full credit and reuse terms. Photographs and historical sheets were downsampled, compressed to WebP and cropped in some layouts. The homepage also uses a blurred, shaded background copy. Share-alike media retain the linked share-alike license for these adaptations. Original public-domain designations are those of the holding archive. Check applicable rights before redistribution.',
  '',
  '| File | Title and source | Depicted period | Creator or provider | License or policy |',
  '| --- | --- | --- | --- | --- |',
  ...library.records
    .filter((r) => r.image)
    .map((r) =>
      [
        '[' + r.image!.split('/').at(-1) + '](../public' + r.image + ')',
        '[' + r.title + '](' + r.url + ')',
        yearText(r) + (r.verified ? '' : ' (unconfirmed)'),
        r.creator || (r.type === 'satellite' ? r.source : 'Creator unidentified'),
        r.licenseUrl ? '[' + r.license + '](' + r.licenseUrl + ')' : r.license || 'See source',
      ].join(' | '),
    ),
  '',
  'The two National Archives films stream from Internet Archive and five contemporary films stream from Wikimedia Commons. Video thumbnails come from the corresponding items. NASA scenes were obtained through the EOSDIS GIBS service. Source imagery and acquisition dates are documented in [Sources](sources.md).',
  '',
  'DM Sans, Source Serif 4 and Noto Sans Bengali are distributed through Fontsource with their SIL Open Font License files. See the individual font notices in this directory. Interface icons use Lucide under its ISC and MIT licenses. The brand mark was created for TimeLens.',
]
writeFileSync('documentation/attribution.md', lines.join('\n') + '\n')

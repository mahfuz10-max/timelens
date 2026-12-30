import type { Catalog, Entry, Place } from '@/types'
import media from './media.json'
import additions from './history.json'
import { sources } from './sources'
import { places } from './places'

export const eras: [string, string, number, number][] = [
  ['Early history', 'প্রাচীন যুগ', -3000, 1203],
  ['Medieval Bengal', 'মধ্যযুগ', 1204, 1575],
  ['Mughal Bengal', 'মুঘল বাংলা', 1576, 1756],
  ['British rule', 'ব্রিটিশ শাসন', 1757, 1946],
  ['East Bengal & East Pakistan', 'পূর্ববঙ্গ ও পূর্ব পাকিস্তান', 1947, 1970],
  ['Liberation War', 'মুক্তিযুদ্ধ', 1971, 1971],
  ['Independent Bangladesh', 'স্বাধীন বাংলাদেশ', 1972, 1999],
  ['Contemporary', 'সমকালীন', 2000, 2100],
]
const history: [number, string, string, string, string, string, string][] = [
  [
    800,
    'naogaon',
    'Somapura Mahavihara',
    'সোমপুর মহাবিহার',
    'At Paharpur, a great Buddhist monastery took shape under the Pala dynasty around the turn of the ninth century.',
    'পাল আমলে নবম শতকের গোড়ার দিকে পাহাড়পুরে গড়ে ওঠে বিশাল বৌদ্ধবিহার।',
    'https://whc.unesco.org/en/list/322/',
  ],
  [
    1450,
    'bagerhat',
    'The mosque city of Bagerhat',
    'বাগেরহাটের মসজিদের শহর',
    'Khan Jahan established the settlement of Khalifatabad in the fifteenth century. Its brick mosques still mark the landscape.',
    'পঞ্চদশ শতকে খান জাহান খলিফাতাবাদ নগর গড়ে তোলেন।',
    'https://whc.unesco.org/en/list/321/',
  ],
  [
    1678,
    'lalbagh-fort',
    'Work begins at Lalbagh',
    'লালবাগে দুর্গ নির্মাণ শুরু',
    'Prince Muhammad Azam began building the fort on the banks of the Buriganga. It would remain incomplete.',
    'বুড়িগঙ্গার তীরে শাহজাদা মুহাম্মদ আজম দুর্গ নির্মাণ শুরু করেন।',
    'https://en.wikipedia.org/wiki/Lalbagh_Fort',
  ],
  [
    1905,
    'bangladesh',
    'The partition of Bengal',
    'বঙ্গভঙ্গ',
    'The British administration divided Bengal. Dacca became the capital of Eastern Bengal and Assam.',
    'বঙ্গভঙ্গের ফলে ঢাকা পূর্ববঙ্গ ও আসামের রাজধানী হয়।',
    'https://en.wikipedia.org/wiki/Partition_of_Bengal_(1905)',
  ],
  [
    1915,
    'hardinge-bridge',
    'A railway across the Padma',
    'পদ্মার ওপর রেলপথ',
    'Hardinge Bridge opened to rail traffic, connecting the two banks of the Padma.',
    'হার্ডিঞ্জ ব্রিজ চালু হলে পদ্মার দুই তীর রেলপথে যুক্ত হয়।',
    'https://en.wikipedia.org/wiki/Hardinge_Bridge',
  ],
  [
    1952,
    'university-of-dhaka',
    'The Language Movement',
    'ভাষা আন্দোলন',
    'On 21 February, students in Dhaka demonstrated for recognition of Bengali as a state language. Police opened fire, killing protesters.',
    '২১ ফেব্রুয়ারি বাংলাকে রাষ্ট্রভাষা করার দাবিতে ঢাকায় বিক্ষোভরত শিক্ষার্থীদের ওপর পুলিশের গুলিতে কয়েকজন শহীদ হন।',
    'https://en.wikipedia.org/wiki/Bengali_language_movement',
  ],
  [
    1971,
    'dhaka',
    'The surrender in Dhaka',
    'ঢাকায় আত্মসমর্পণ',
    'On 16 December the Pakistani forces surrendered in Dhaka, bringing the Liberation War to an end.',
    '১৬ ডিসেম্বর ঢাকায় পাকিস্তানি বাহিনীর আত্মসমর্পণের মাধ্যমে মুক্তিযুদ্ধের সমাপ্তি ঘটে।',
    'https://en.wikipedia.org/wiki/Bangladesh_Liberation_War',
  ],
  [
    1985,
    'bagerhat',
    'World Heritage recognition',
    'বিশ্ব ঐতিহ্যের স্বীকৃতি',
    'UNESCO inscribed the Historic Mosque City of Bagerhat on the World Heritage List.',
    'ইউনেস্কো বাগেরহাটের ঐতিহাসিক মসজিদের শহরকে বিশ্ব ঐতিহ্যের তালিকায় যুক্ত করে।',
    'https://whc.unesco.org/en/list/321/',
  ],
  [
    2022,
    'munshiganj',
    'The Padma Bridge opens',
    'পদ্মা সেতুর উদ্বোধন',
    'The road deck of the Padma Bridge opened in June, linking the southwest to the capital by road.',
    'জুন মাসে পদ্মা সেতু চালু হলে সড়কপথে দক্ষিণ-পশ্চিমাঞ্চল রাজধানীর সঙ্গে যুক্ত হয়।',
    'https://en.wikipedia.org/wiki/Padma_Bridge',
  ],
]
export const events = history.map(([year, place, title, bn, description, bodyBn, url]): Entry => ({
  id: 'event-' + year,
  year,
  place,
  title,
  bn,
  description,
  bodyBn,
  type: 'event',
  verified: true,
  source: url.includes('unesco') ? 'UNESCO' : 'Wikipedia',
  url,
  precision: year < 1500 ? 'approximate' : 'year',
}))
export const regions = [
  { id: 'dhaka', name: 'Greater Dhaka', bn: 'বৃহত্তর ঢাকা', bounds: [89.7, 23.1, 91.1, 24.5] },
  { id: 'padma', name: 'Padma River', bn: 'পদ্মা নদী', bounds: [88.5, 23, 90.3, 24.8] },
  { id: 'coast', name: 'Meghna estuary', bn: 'মেঘনা মোহনা', bounds: [89.8, 21.4, 91.8, 23.4] },
]
const scenes = regions.flatMap((r) =>
  [2003, 2014, 2025].map((year): Entry => ({
    id: r.id + year,
    title: r.name,
    bn: r.bn,
    date: year + '-11-15',
    year,
    precision: 'exact',
    type: 'satellite',
    source: 'NASA GIBS · Terra MODIS 7-2-1',
    place: r.id === 'dhaka' ? 'dhaka' : 'bangladesh',
    resolution: '500 m',
    bounds: r.bounds as Entry['bounds'],
    url:
      'https://worldview.earthdata.nasa.gov/?v=' +
      r.bounds.join(',') +
      '&t=' +
      year +
      '-11-15&l=MODIS_Terra_CorrectedReflectance_Bands721',
    image: '/images/nov' + r.id + year + '.jpg',
    verified: true,
    license: 'NASA Earthdata',
    licenseUrl:
      'https://www.earthdata.nasa.gov/engage/open-data-services-and-software/data-and-information-policy',
  })),
)
const other: Entry[] = [
  {
    id: 'interview',
    title: 'Sheikh Mujibur Rahman on rebuilding Bangladesh',
    description: 'An interview on resettlement and post-war conditions. US National Archives, ARC 652014.',
    type: 'video',
    year: 1972,
    published: '2011-06-23',
    duration: '25:49',
    place: 'bangladesh',
    image: '/images/interview.jpg',
    creator: 'US National Archives',
    source: 'Internet Archive',
    url: 'https://archive.org/details/gov.archives.arc.652014',
    media: 'https://archive.org/download/gov.archives.arc.652014/gov.archives.arc.652014.mp4',
    license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    verified: true,
  },
  {
    id: 'dacca',
    title: 'Dacca',
    description:
      'An educational film about the role of the river in daily life. Access restricted by the holding archive.',
    type: 'video',
    duration: '10:29',
    year: 1982,
    place: 'dhaka',
    creator: 'Lucerne Films',
    source: 'Internet Archive',
    url: 'https://archive.org/details/dacca_20170601',
    license: 'Restricted · catalogue only',
    verified: true,
  },
  {
    id: 'gazette',
    title: 'A Statistical Account of Bengal, Vol. 5',
    type: 'document',
    year: 1875,
    place: 'dhaka',
    source: 'Internet Archive',
    url: 'https://archive.org/details/wbsl.19244',
    verified: true,
  },
  {
    id: 'monuments',
    title: 'List of Ancient Monuments in the Dacca Division',
    type: 'document',
    year: 1896,
    place: 'dhaka',
    source: 'Internet Archive',
    url: 'https://archive.org/details/in.ernet.dli.2015.70446',
    verified: true,
  },
]
export const records = [
  ...(media as Entry[]),
  ...other,
  ...(additions as Entry[]),
  ...events,
  ...scenes,
].map((r) => {
  const p = places.find((p) => p.id === r.place)
  return {
    ...r,
    precision: r.precision || 'year',
    district: p?.district,
    upazila: p?.upazila,
    period: eras.find((e) => r.year && r.year >= e[2] && r.year <= e[3])?.[0],
    attribution: r.creator,
    confidence: r.verified ? 'Source checked' : 'Unconfirmed',
  }
})
export const library: Catalog = {
  places,
  records,
  sources,
  pairs: [
    { id: 'puthia', before: 'ky38', after: 'ky2', aligned: true },
    { id: 'ahsan', before: 'da5', after: 'da4', aligned: false },
    { id: 'hardinge', before: 'ky1', after: 'ky3', aligned: false },
    { id: 'lalbagh', before: 'rg14', after: 'da16', aligned: false },
    {
      id: 'chattogram-port',
      before: 'ht1',
      after: 'port-2014',
      aligned: false,
      name: 'Chattogram Port',
      bn: 'চট্টগ্রাম বন্দর',
      description:
        'Compare the ships along the river in 1960 with the container cranes on the quay in 2014.',
      bodyBn:
        '১৯৬০ সালের ছবিতে নদীতে সারি সারি জাহাজ। ২০১৪ সালে জেটিতে চোখে পড়ে কনটেইনার ওঠানামার বড় বড় ক্রেন।',
    },
    {
      id: 'hussaini-dalan',
      before: 'hussaini-1904',
      after: 'hussaini-2011',
      aligned: true,
      name: 'Hussaini Dalan',
      bn: 'হোসেনি দালান',
      description:
        'Drag across the arches to compare the two views from across the pond. The camera angles differ slightly.',
      bodyBn:
        'পুকুরের ওপার থেকে তোলা দুই ছবির খিলানগুলো মিলিয়ে দেখতে স্লাইডার টানুন। দৃষ্টিকোণে সামান্য পার্থক্য আছে।',
    },
    {
      id: 'bara-katra',
      before: 'dh1',
      after: 'katra-2016',
      aligned: false,
      name: 'Bara Katra',
      bn: 'বড় কাটরা',
      description:
        'The southern façade fills the early photograph. In the later street view, the entrance rises above the shops.',
      bodyBn: 'পুরোনো ছবিজুড়ে বড় কাটরার দক্ষিণ দিক। পরের ছবিতে রাস্তার দোকানগুলোর ওপরে দেখা যায় প্রবেশদ্বারটি।',
    },
    {
      id: 'rose-garden',
      before: 'rg22',
      after: 'rose-garden-2025',
      aligned: false,
      name: 'Rose Garden Palace',
      bn: 'রোজ গার্ডেন প্যালেস',
      description:
        'The columns and curved pediment frame the entrance to the palace in Tikatuli in both views.',
      bodyBn: 'টিকাটুলির এই প্রাসাদের দুই ছবিতেই মূল দরজার দুই পাশে স্তম্ভ আর ওপরে বাঁকানো কারুকাজ দেখা যায়।',
    },
    {
      id: 'dhakeshwari',
      before: 'dh13',
      after: 'dhakeshwari-2006',
      aligned: false,
      name: 'Dhakeshwari Temple',
      bn: 'ঢাকেশ্বরী মন্দির',
      description:
        'The four Shiva shrines appear across the water in 1904 and up close from the courtyard in 2006.',
      bodyBn: '১৯০৪ সালে পুকুরের ওপার থেকে দেখা চারটি শিবমন্দির। ২০০৬ সালের ছবিটি মন্দির প্রাঙ্গণ থেকে তোলা।',
    },
    {
      id: 'armenian-church',
      before: 'rg6',
      after: 'armenian-2019',
      aligned: false,
      name: 'Armenian Church',
      bn: 'আর্মেনীয় গির্জা',
      description:
        'The view from the graveyard takes in the tower. The later photograph follows the side of the church in Armanitola.',
      bodyBn:
        'কবরস্থান থেকে তোলা ছবিতে দেখা যায় গির্জার চূড়া। পরের ছবিতে আরমানিটোলার এই গির্জার পাশের অংশ দেখা যাচ্ছে।',
    },
    {
      id: 'sat-gambuj',
      before: 'rg23',
      after: 'sat-gambuj-2019',
      aligned: false,
      name: 'Sat Gambuj Mosque',
      bn: 'সাত গম্বুজ মসজিদ',
      description: 'In 1965 the domes stood against open sky. In 2019 rows of arches rise behind them.',
      bodyBn:
        '১৯৬৫ সালের ছবিতে গম্বুজগুলোর পেছনে খোলা আকাশ। ২০১৯ সালের ছবিতে সেখানে দেখা যায় সারি সারি খিলান।',
    },
    {
      id: 'pari-bibi',
      before: 'rg3',
      after: 'pari-bibi-2017',
      aligned: false,
      name: 'Tomb of Pari Bibi',
      bn: 'পরী বিবির সমাধিসৌধ',
      description:
        'An open courtyard stretches before the tomb in 1967. Fifty years later, low hedges line the path to the central arch.',
      bodyBn:
        '১৯৬৭ সালে সমাধিসৌধের সামনে খোলা চত্বর। পঞ্চাশ বছর পর মাঝের খিলান পর্যন্ত যাওয়ার পথের দুই পাশে ছাঁটা গাছের সারি।',
    },
    {
      id: 'new-market',
      before: 'rg17',
      after: 'new-market-2007',
      aligned: false,
      name: 'Dhaka New Market',
      bn: 'ঢাকা নিউ মার্কেট',
      description:
        'In 1965 the camera looked out towards Balaka Cinema. The 2007 view faces Gate 1 from the street.',
      bodyBn:
        '১৯৬৫ সালের ছবিটি বলাকা সিনেমা হলের দিকে তাকিয়ে তোলা। ২০০৭ সালের ছবিতে রাস্তা থেকে দেখা যাচ্ছে ১ নম্বর ফটক।',
    },
    {
      id: 'ramna-kali',
      before: 'rg21',
      after: 'ramna-2022',
      aligned: false,
      name: 'Ramna Kali Temple',
      bn: 'রমনা কালীমন্দির',
      description:
        'The original temple stood beside the racecourse until its destruction in 1971. The 2022 photograph shows the rebuilt temple.',
      bodyBn:
        'রেসকোর্স ময়দানের পুরোনো মন্দিরটি ১৯৭১ সালে ধ্বংস হয়ে যায়। ২০২২ সালের ছবিতে দেখা যাচ্ছে পুনর্নির্মিত মন্দির।',
    },
  ],
}
export function belongs(r: Entry, p: Place) {
  return (
    r.place === p.id ||
    (p.kind === 'district' && r.district === p.id) ||
    (p.kind === 'upazila' && r.upazila === p.id) ||
    (p.id === 'old-dhaka' && ['ahsan-manzil', 'lalbagh-fort', 'fulbaria-station'].includes(r.place)) ||
    (p.id === 'kushtia' && r.place === 'hardinge-bridge')
  )
}
export const yearText = (r: Entry) =>
  r.year
    ? (r.precision === 'approximate' ? 'c. ' : '') + r.year + (r.precision === 'decade' ? 's' : '')
    : '—'
export const cover = (r: Entry) => r.thumbnail || r.image
export function nearby(p: Place, list: Place[]) {
  const dist = (q: Place) => (q.lat - p.lat) ** 2 + ((q.lng - p.lng) * 0.92) ** 2
  return list
    .filter((q) => q.id !== p.id)
    .sort((a, b) => dist(a) - dist(b))
    .slice(0, 5)
}

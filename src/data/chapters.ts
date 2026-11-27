export interface DepthChapter {
  id: string;
  indexLabel: string;
  navLabel: string;
  centerDepth: number;
  startDepth: number;
  endDepth: number;
  kicker?: string;
  headlineLines: {
    text: string;
    italicSegment?: string;
    afterItalic?: string;
  }[];
  body?: string;
  metricSummary?: string;
}

export interface RegenerativeWork {
  id: string;
  accession: string;
  title: string;
  italicSubtitle: string;
  category: string;
  year: string;
  location: string;
  scale: string;
  summary: string;
  ecologicalImpact: string;
  materials: string;
  accentHex: string;
  paletteSwatches: string[];
}

export const DEPTH_CHAPTERS: DepthChapter[] = [
  {
    id: 'hero',
    indexLabel: '00',
    navLabel: 'Overview',
    centerDepth: 0.0,
    startDepth: 0.0,
    endDepth: 0.21,
    headlineLines: [
      { text: 'Creative innovation' },
      { text: 'for a ', italicSegment: 'regenerative', afterItalic: ' future' },
    ],
  },
  {
    id: 'architecture',
    indexLabel: '01',
    navLabel: 'Chapters',
    centerDepth: 0.30,
    startDepth: 0.19,
    endDepth: 0.44,
    kicker: '01 · Living Systems',
    headlineLines: [
      { text: 'Ecological craft shaped' },
      { text: 'by ', italicSegment: 'spatial', afterItalic: ' intelligence' },
    ],
    body: 'We partner with cultural institutions, landscape architects, and climate researchers to transform living ecosystems into responsive architectural and digital sanctuaries.',
    metricSummary: '14 active watersheds · 380 native flora species catalogued',
  },
  {
    id: 'flora',
    indexLabel: '02',
    navLabel: 'Flora',
    centerDepth: 0.54,
    startDepth: 0.42,
    endDepth: 0.66,
    kicker: '02 · Nocturnal Canopy',
    headlineLines: [
      { text: 'Listening to soil, pollen,' },
      { text: 'and ', italicSegment: 'luminous', afterItalic: ' biodiversity' },
    ],
    body: 'Every blossom along this corridor is modelled from native pollinator habitats—amethyst aster, California poppy, wild buttercup, and twilight meadow fern thriving in symbiosis.',
    metricSummary: '92% pollinator corridor recovery across partner sites',
  },
  {
    id: 'works',
    indexLabel: '03',
    navLabel: 'Works',
    centerDepth: 0.76,
    startDepth: 0.64,
    endDepth: 0.87,
    kicker: '03 · Selected Works',
    headlineLines: [
      { text: 'Timeless ', italicSegment: 'editions', afterItalic: ' in' },
      { text: 'living material' },
    ],
    body: 'Explore commissioned botanical pavilions, bioluminescent acoustic gardens, and spatial conservation archives.',
  },
  {
    id: 'manifesto',
    indexLabel: '04',
    navLabel: 'Manifesto',
    centerDepth: 0.96,
    startDepth: 0.85,
    endDepth: 1.0,
    kicker: '04 · The Next Century',
    headlineLines: [
      { text: 'Begin a ', italicSegment: 'regenerative', afterItalic: '' },
      { text: 'dialogue with us' },
    ],
    body: 'Available for museum commissions, ecological masterplans, and bespoke spatial installations worldwide.',
  },
];

export const REGENERATIVE_WORKS: RegenerativeWork[] = [
  {
    id: 'vesper-meadow',
    accession: 'LB. 2026.01',
    title: 'Vesper Meadow Pavilion',
    italicSubtitle: 'Bioluminescent Pollinator Corridor',
    category: 'Spatial Ecology',
    year: '2026',
    location: 'Kyoto Botanical Precinct',
    scale: '420 m² living canopy',
    summary:
      'A nocturnal timber-and-moss amphitheatre embedded with micro-climate acoustics that respond to twilight moth and butterfly migrations across four seasons.',
    ecologicalImpact: '+64% native nocturnal pollinator diversity recorded over 18 months',
    materials: 'Charred cedar, living bryophyte matrix, low-lux amber optics',
    accentHex: '#A86BFF',
    paletteSwatches: ['#142818', '#A86BFF', '#ffd51c'],
  },
  {
    id: 'solstice-terraces',
    accession: 'LB. 2025.09',
    title: 'Solstice Seed Conservatory',
    italicSubtitle: 'Subterranean Mycelium & Flora Vault',
    category: 'Living Architecture',
    year: '2025',
    location: 'Oslo Fjord Peninsula',
    scale: '1,180 m² terraced archive',
    summary:
      'Terraced botanical basins housing 240 heirloom alpine wildflowers beneath translucent acoustic timber vaults calibrated for passive dew harvesting.',
    ecologicalImpact: '100% rainwater self-sufficiency · 19 tons CO₂e sequestered annually',
    materials: 'Rammed basalt earth, Nordic pine, mineral lime plaster',
    accentHex: '#FF7A3D',
    paletteSwatches: ['#1A2916', '#FF7A3D', '#EFEDE3'],
  },
  {
    id: 'aether-herbarium',
    accession: 'LB. 2025.04',
    title: 'Aether Herbarium III',
    italicSubtitle: 'Interactive Volumetric Field Study',
    category: 'Digital Monograph',
    year: '2025',
    location: 'Zurich Kunsthalle & Online',
    scale: '12,000 scanned wildflower specimens',
    summary:
      'A real-time depth-navigable digital herbarium preserving endangered highland meadows as tactile three-dimensional botanical landscapes.',
    ecologicalImpact: 'Open-access taxonomy shared with 42 botanical research institutes',
    materials: 'Photogrammetry, procedural shader flora, spatial field recordings',
    accentHex: '#F472B6',
    paletteSwatches: ['#0E2115', '#F472B6', '#FDE047'],
  },
];

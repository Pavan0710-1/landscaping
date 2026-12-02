// Edit this file to adapt the content, imagery, navigation and SEO for a new business.
export const site = {
  name: 'VERDANT',
  descriptor: 'Landscape Studio',
  language: 'en-AU',
  location: 'Melbourne & surrounds',
  description:
    'A landscape studio demonstration exploring designed gardens and outdoor living in Melbourne and regional Victoria. Created by PAVANP.',
  url: 'https://landscaping.pavanp.me',
  githubPages: true,
  demo: true,
  creator: 'PAVANP',
  creatorUrl: 'https://pavanp.me',
  contact: { email: '', phone: '', address: '' },
  theme: {
    forest: '#12231b',
    ivory: '#f4f1e8',
    stone: '#e6dfcf',
    accent: '#d8c49b',
    ink: '#202a21',
    leaf: '#4a654e',
    muted: '#4c5b4c',
    'dark-muted': '#d4d6c9',
    paper: '#faf7ef',
    display: 'Cormorant Garamond',
    body: 'Manrope',
  },
  images: {
    'salt-and-stone-palette': {file:'salt-and-stone-palette.webp',alt:'Limestone, dune grasses and pale pebbles on linen',position:'50% 50%'},
    'the-courtyard-palette': {file:'the-courtyard-palette.webp',alt:'Fern frond with basalt and concrete samples',position:'50% 50%'},
    'field-notes-palette': {file:'field-notes-palette.webp',alt:'Eucalyptus, gravel and weathered timber samples',position:'50% 50%'},
    'long-table-palette': {file:'long-table-palette.webp',alt:'Oiled timber and dark steel samples with an olive cutting',position:'50% 50%'},
    pavilion: { file: 'pavilion.webp', small: 'pavilion-small.webp', width: 1672, smallWidth: 820, alt: 'A sheltered travertine pavilion and reflecting pool under a mature olive canopy', position: '55% 50%' },
    hero: {
      file: 'garden-hero.webp',
      small: 'garden-hero-small.webp',
      width: 1536,
      smallWidth: 850,
      alt: 'Dappled garden path beneath a mature tree with layered grasses and a dark timber home',
      position: '50% 51%',
    },
    editorial: {
      file: 'garden-detail.webp',
      alt: 'Sandstone stepping stones curving between soft native grasses and white flowers',
      position: '50% 52%',
    },
    coastal: {
      file: 'coastal.webp',
      alt: 'Curving pale stone path winding through native coastal grasses',
      position: '50% 55%',
    },
    courtyard: {
      file: 'courtyard.webp',
      alt: 'Intimate modern courtyard with greenery and a sculptural maple',
      position: '50% 54%',
    },
    country: {
      file: 'country.webp',
      alt: 'A gravel garden path between perennial planting and mature trees',
      position: '50% 55%',
    },
    outdoor: {
      file: 'outdoor.webp',
      alt: 'Outdoor entertaining terrace and planting beside a timber pergola',
      position: '50% 52%',
    },
    before: {
      file: 'before.webp',
      alt: 'The concept garden before redesign, with sparse lawn and exposed soil',
      position: '50% 50%',
    },
    after: {
      file: 'after.webp',
      alt: 'The redesigned concept garden with stone steps, planted edges and a timber bench',
      position: '50% 50%',
    },
  },
};

export const seo = {
  'garden-studio': ['Garden Studio configurator', 'Explore a 3D garden, customise planting and outdoor living features and build an illustrative project budget.'],
  '': ['Landscape design & construction in Melbourne', site.description],
  projects: [
    'Project portfolio',
    'Explore a landscape architecture portfolio of fictional garden concepts in Melbourne and regional Victoria.',
  ],
  about: [
    'About the studio',
    'Meet VERDANT, a Melbourne landscape studio demonstration created by PAVANP.',
  ],
  'service-areas': [
    'Service areas',
    'Explore the illustrative service areas for VERDANT across Melbourne, the Mornington Peninsula and Macedon Ranges.',
  ],
  faq: [
    'Frequently asked questions',
    'Common questions about landscape design, construction, budgets and planning in Melbourne.',
  ],
  consultation: [
    'Request a consultation',
    'Plan your garden, download a landscape brief and try a simulated consultation booking.',
  ],
  contact: [
    'Contact',
    'Explore the contact and consultation experience for the VERDANT landscape studio demonstration.',
  ],
};

export const services = [
  {
    slug: 'landscape-design',
    name: 'Landscape design',
    headline: 'A garden begins with a good question.',
    lead: 'Thoughtful plans for the way you want to live outdoors, grounded in the character of your site.',
    image: 'hero',
    layout: 'design',
    terms: [
      [
        'Site & brief',
        'We look at levels, aspect, existing trees and how you move through your space. Your priorities become the framework for the design.',
      ],
      [
        'Concept & palette',
        'A spatial concept brings together circulation, planting character and the textures and tones of the materials.',
      ],
      [
        'Documentation',
        'Develop the concept into drawings and schedules that a builder can price, with the scope agreed to suit the project.',
      ],
    ],
  },
  {
    slug: 'garden-construction',
    name: 'Garden construction',
    headline: 'Built from the ground up.',
    lead: 'Careful groundwork, well-resolved details and durable materials give a garden the structure it needs to settle in.',
    image: 'coastal',
    layout: 'construction',
    terms: [
      [
        'Prepare the site',
        'Allow for access, drainage, levels, protection of retained trees and any approvals before work begins.',
      ],
      [
        'Build the structure',
        'Paths, steps, retaining and paving establish the bones of the garden and define how it will be used.',
      ],
      [
        'Plant & finish',
        'Soil preparation, planting, irrigation and finishing details help the garden establish through its first seasons.',
      ],
    ],
  },
  {
    slug: 'outdoor-living',
    name: 'Outdoor living',
    headline: 'Make room for life outside.',
    lead: 'Spaces for slow mornings, long lunches and the rituals that bring people together.',
    image: 'outdoor',
    layout: 'living',
    terms: [
      [
        'Gather',
        'Dining terraces, outdoor kitchens and seating arranged for easy movement between house and garden.',
      ],
      [
        'Shelter',
        'Shade, screening and a considered approach to wind and sun make a space usable through more of the year.',
      ],
      [
        'Stay out longer',
        'Layered lighting, planting and a well-placed fire feature set the mood as daylight fades.',
      ],
    ],
  },
  {
    slug: 'garden-maintenance',
    name: 'Garden maintenance',
    headline: 'A garden is never quite finished.',
    lead: 'Seasonal care supports a landscape as it grows into itself. Every visit has a purpose.',
    image: 'country',
    layout: 'maintenance',
    terms: [
      [
        'Seasonal care',
        'Prune for structure and flowering, refresh mulch and adjust irrigation as conditions change.',
      ],
      [
        'Establishment',
        'Support new plants through watering, weed management and timely replacement where needed.',
      ],
      [
        'Renewal',
        'Assess ageing planting, tired beds and changing light before deciding what to retain or replace.',
      ],
    ],
  },
  {
    slug: 'residential-landscaping',
    name: 'Residential landscaping',
    headline: 'Come home to the garden.',
    lead: 'From a compact courtyard to a generous family garden, make the outside feel like part of home.',
    image: 'courtyard',
    layout: 'residential',
    terms: [
      [
        'Courtyards',
        'Make small spaces work with layered planting, permeable surfaces and places to sit.',
      ],
      [
        'Family gardens',
        'Define space for play, gatherings, pets and quieter moments through changes in planting or level.',
      ],
      [
        'Whole property',
        'Resolve entry, privacy and connections to the house as part of a single landscape plan.',
      ],
    ],
  },
  {
    slug: 'commercial-landscaping',
    name: 'Commercial landscaping',
    headline: 'Outdoor spaces with a public life.',
    lead: 'Considered landscapes for workplaces, hospitality settings and shared residential spaces.',
    image: 'outdoor',
    layout: 'commercial',
    terms: [
      [
        'Arrive',
        'Use planting, paths and shade to create a legible, welcoming approach.',
      ],
      [
        'Adapt',
        'Plan around accessible movement, heavy use and the different needs of tenants, staff and visitors.',
      ],
      [
        'Care over time',
        'Select surfaces and planting with maintenance, establishment and access in mind.',
      ],
    ],
  },
];

export const projects = [
  {
    slug: 'salt-and-stone',
    name: 'Salt & Stone',
    area: 'Mornington Peninsula',
    type: 'Coastal',
    image: 'coastal',
    detail:
      'A coastal garden concept that uses low planting, pale stone and softened edges to respond to a windswept site.',
    moves: 'Sheltered seating, limestone paths and layered native grasses.',
  },
  {
    slug: 'the-courtyard',
    name: 'The Courtyard',
    area: 'Inner Melbourne',
    type: 'Courtyards',
    image: 'courtyard',
    detail:
      'A compact urban garden concept organised around a single maple and a terrace that extends daily life outdoors.',
    moves:
      'Textured concrete, understorey ferns and a sculptural feature tree.',
  },
  {
    slug: 'field-notes',
    name: 'Field Notes',
    area: 'Macedon Ranges',
    type: 'Country',
    image: 'country',
    detail:
      'A regional garden concept in which loose planting softens a series of paths and open spaces.',
    moves: 'Gravel paths, perennial drifts and a retained tree canopy.',
  },
  {
    slug: 'long-table',
    name: 'The Long Table',
    area: 'Bayside Melbourne',
    type: 'Outdoor living',
    image: 'outdoor',
    detail:
      'An alfresco concept with a generous table and a planted perimeter for long lunches and evenings outside.',
    moves: 'Timber shade structure, integrated seating and warm low lighting.',
  },
];

export const areas = [
  [
    'Inner Melbourne',
    'Richmond, Hawthorn, Kew, Carlton and surrounding suburbs',
    'Courtyards, extensions and small urban gardens.',
  ],
  [
    'Bayside & south-east',
    'Brighton, Sandringham, Beaumaris and surrounding suburbs',
    'Coastal planting, family gardens and outdoor entertaining.',
  ],
  [
    'Mornington Peninsula',
    'Mount Eliza, Mornington, Red Hill and surrounding areas',
    'Exposed coastal sites, holiday homes and larger landscapes.',
  ],
  [
    'Macedon Ranges',
    'Gisborne, Woodend, Trentham and surrounding areas',
    'Country gardens, larger sites and climate-responsive planting.',
  ],
];

export const faqs = [
  [
    'Planning',
    [
      [
        'What should I bring to a landscape consultation?',
        'Bring photos, approximate dimensions, any drawings you already have and a short list of priorities. A rough budget and examples of gardens you like can make the first conversation more productive.',
      ],
      [
        'Can I plan the work in stages?',
        'Yes. A concept for the whole space helps sequence drainage, access and structural work before planting or finishes. Staging can also spread out the budget.',
      ],
      [
        'Do I need a design before construction?',
        'A small planting refresh may need a simple plan. A project involving levels, structures, services or a major change in use benefits from a fuller design and appropriate documentation.',
      ],
    ],
  ],
  [
    'Budget & timing',
    [
      [
        'How much should I budget?',
        'Costs depend on access, site conditions, materials, approvals and the amount of hard landscaping. The ranges in the planner are illustrative in Australian dollars and each scope needs its own estimate.',
      ],
      [
        'When is a good time to start?',
        'Allow time for design and approvals before choosing a construction window. Planting is often easier to establish in cooler months, depending on the site and species.',
      ],
      [
        'Can you work with existing trees and materials?',
        'A site review can identify what is worth retaining. Protected trees and works near boundaries may need specialist advice or council approval.',
      ],
    ],
  ],
  [
    'The demonstration',
    [
      [
        'Are the gardens shown here completed projects?',
        'The featured gardens and transformations are fictional concepts with illustrative imagery. They show how a landscape business could present its work.',
      ],
      [
        'Will I receive a quote or an appointment?',
        'The planner generates a brief in your browser. Enquiries and consultations are simulated and no information is sent to a landscape business.',
      ],
    ],
  ],
];

export const styles = [
  {
    name: 'Coastal native',
    image: 'coastal',
    note: 'Soft grasses, salt-tolerant planting and pale stone.',
  },
  {
    name: 'Modern courtyard',
    image: 'courtyard',
    note: 'Strong lines, shaded foliage and sculptural trees.',
  },
  {
    name: 'Country garden',
    image: 'country',
    note: 'Loose planting, gravel paths and seasonal change.',
  },
  {
    name: 'Outdoor retreat',
    image: 'outdoor',
    note: 'Relaxed entertaining, timber and generous shade.',
  },
];

export const planner = {
  spaces: [
    'Courtyard or terrace',
    'Front garden',
    'Back garden',
    'Whole property',
    'Commercial or shared space',
  ],
  requirements: ['Design', 'Construction', 'Planting', 'Maintenance'],
  materials: [
    { name: 'Limestone', colour: '#d9c6a1', texture: 'stone' },
    { name: 'Gravel', colour: '#ac9e81', texture: 'gravel' },
    { name: 'Charred timber', colour: '#3a3730', texture: 'timber' },
    { name: 'Exposed concrete', colour: '#b9b7ab', texture: 'concrete' },
  ],
  colours: [
    { name: 'Eucalypt', colour: '#758873' },
    { name: 'Dune', colour: '#ceb58f' },
    { name: 'Ironbark', colour: '#714e42' },
    { name: 'Charcoal', colour: '#444945' },
  ],
  features: [
    'Outdoor dining',
    'Lighting',
    'Native planting',
    'Privacy screening',
    'Fire feature',
    'Irrigation',
    'Accessible paths',
    'Water feature',
  ],
  budgets: [
    '$10,000–$25,000',
    '$25,000–$50,000',
    '$50,000–$100,000',
    '$100,000+',
    'Help me plan a budget',
  ],
  slots: ['09:00', '11:00', '14:00', '16:00'],
};

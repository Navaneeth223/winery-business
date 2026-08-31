/* ————————————————————————————————————————————————
   CLOS VELANE · brand data
   Every claim, wine and word lives here so the whole
   brand can be replaced without touching components.
———————————————————————————————————————————————— */

export const BRAND = {
  name: 'Clos Velane',
  wordmark: 'CLOS VELANE',
  tagline: 'From the fruit of the earth to the wine in your glass.',
  est: 'Est. 1911',
  region: 'A walled clos on the western slope of the Val-Roman hills',
  heroKicker: 'Clos Velane · Est. 1911',
  heroTitle: ['BORN FROM', 'THE VINE.'],
  heroSub: 'Every bottle begins with a moment in the earth.',
  intro: 'Forty rows of vines on one slope of clay and limestone — and the patience to let both speak.',
  winemaker: {
    name: 'Hélène Fournier',
    title: 'Winemaker & custodian of the clos',
    line: '“We do not make the wine. We accompany it — from flowering to glass.”',
  },
  philosophy: ['Before the bottle, there is weather.', 'Before the wine, there is waiting.', 'Before the first pour, there is the vine.'],
  address: 'Chemin des Murs, Val-Roman',
  phone: '+33 6 12 34 56 78',
  email: 'bonjour@closvelane.example',
  hours: [
    { k: 'Cellar door & tastings', v: 'Tue – Sat · 10:00 – 18:00' },
    { k: 'Terroir walk', v: 'Wed & Sat · 11:00, by reservation' },
    { k: 'Cellar dinner', v: 'First Friday of the month · 19:30' },
  ],
} as const;

export type BottleTint = 'rouge' | 'blanc' | 'rose' | 'gold';

export interface Wine {
  id: string;
  name: string;
  vintage: number;
  varietal: string;
  region: string;
  price: number;
  glass: BottleTint;
  capsule: string;
  tasting: string;
  profile: string[];
  story: string;
  method: string;
  pairing: string;
  serving: string;
  alc: string;
  size: string;
  featured?: boolean;
}

export const WINES: Wine[] = [
  {
    id: 'grand-clos', name: 'Grand Clos', vintage: 2021, varietal: 'Pinot Noir', region: 'Val-Roman hills',
    price: 84, glass: 'rouge', capsule: '#4a1226',
    tasting: 'Dark cherry, forest floor, a long mineral hush.',
    profile: ['Black cherry', 'Wet stone', 'Wild thyme'],
    story: 'From the oldest rows at the top of the clos, planted in 1968, where the limestone shows through the soil. A wine of quiet structure — the kind that does not raise its voice.',
    method: 'Hand-harvested at dawn. Twelve days whole-berry maceration, gentle pigeage, 22 months in old oak from the Argonne forest. Bottled unfiltered at the moon’s wane.',
    pairing: 'Duck with cherries · aged comté · mushroom velouté',
    serving: '16–18 °C · open 30 minutes ahead', alc: '13.5% vol', size: '750 ml', featured: true,
  },
  {
    id: 'reserve-de-lune', name: 'Réserve de Lune', vintage: 2022, varietal: 'Chardonnay', region: 'Western slope',
    price: 62, glass: 'blanc', capsule: '#2e2a1e',
    tasting: 'White peach, hazelnut, a line of beeswax.',
    profile: ['White peach', 'Roasted hazelnut', 'Beeswax'],
    story: 'Picked before sunrise while the grapes still hold the night’s cold. Fermented with the yard’s own yeasts and stirred gently through winter.',
    method: 'Whole-cluster pressed. Native fermentation in barrel, ten months on fine lees. No new wood — the fruit does the talking.',
    pairing: 'Roast poultry in cream · lobster · young goat cheese',
    serving: '11–13 °C · cellar cool', alc: '12.8% vol', size: '750 ml',
  },
  {
    id: 'terre-brulee', name: 'Terre Brûlée', vintage: 2020, varietal: 'Syrah', region: 'South terrace',
    price: 72, glass: 'rouge', capsule: '#33201a',
    tasting: 'Cracked pepper, warm stone, blackberry laid on slate.',
    profile: ['Cracked pepper', 'Blackberry', 'Graphite'],
    story: 'The south terrace bakes in August; the vines struggle, and struggle makes character. Our most severe wine, and our most loved.',
    method: 'Partial whole-cluster. Fourteen-day maceration, eighteen months split between oak and clay amphora. Unfined.',
    pairing: 'Lamb over fire · pepper-crusted beef · hard alpine cheese',
    serving: '17–18 °C · decant 45 minutes', alc: '13.9% vol', size: '750 ml',
  },
  {
    id: 'rose-de-laube', name: 'Rosé de l’Aube', vintage: 2023, varietal: 'Gamay', region: 'Val-Roman hills',
    price: 42, glass: 'rose', capsule: '#8a5560',
    tasting: 'Wild strawberry, river mist, a pinch of salt.',
    profile: ['Wild strawberry', 'River mist', 'Sea salt'],
    story: 'Pressed in the first hour of daylight — the rosé of dawn. Bottled young, while the fruit still remembers the vine.',
    method: 'Direct press at first light. Fermented in steel at 14 °C, four months on lees, bottled before winter.',
    pairing: 'Grilled peaches · Niçoise olives · the long afternoon',
    serving: '9–11 °C · well chilled', alc: '12.2% vol', size: '750 ml',
  },
  {
    id: 'blanc-de-brume', name: 'Blanc de Brume', vintage: 2023, varietal: 'Aligoté', region: 'Lower wall',
    price: 38, glass: 'blanc', capsule: '#43502e',
    tasting: 'Green apple, white flowers, cold morning air.',
    profile: ['Green apple', 'Elderflower', 'Lemon leaf'],
    story: 'From the rows along the lower wall, where the morning fog lingers longest. Crisp, honest, and never on time for lunch.',
    method: 'Steel-tank fermented with native yeasts. Six months on lees, minimal sulfur, vegan-friendly.',
    pairing: 'Oysters · gougères · an apology to purists',
    serving: '9–11 °C · well chilled', alc: '11.8% vol', size: '750 ml',
  },
  {
    id: 'celeste-brut', name: 'Céleste Brut', vintage: 2019, varietal: 'Traditional method', region: 'Val-Roman hills',
    price: 96, glass: 'gold', capsule: '#1e2a24',
    tasting: 'Brioche, white peach, a thread of chalk.',
    profile: ['Warm brioche', 'White peach', 'Chalk dust'],
    story: 'Aged five years on lees in the deepest part of the cellar, where the temperature never argues. Disgorged by hand, in small batches, when the moon is new.',
    method: 'Traditional method. Chardonnay with a whisper of Pinot Noir. Sixty months on lees, zero dosage.',
    pairing: 'Oysters · celebrations · the silence after good news',
    serving: '8–10 °C · fluted, unhurried', alc: '12.5% vol', size: '750 ml',
  },
];


export const FEATURED_WINE_ID = 'grand-clos';

export const wineById = (id: string | null | undefined): Wine | undefined =>
  id ? WINES.find((w) => w.id === id) : undefined;

export const money = (n: number) => `$${n}`;

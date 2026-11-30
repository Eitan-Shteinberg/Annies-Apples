export type CameraStopId =
  | 'corner'
  | 'outdoor'
  | 'window'
  | 'queue'
  | 'teawall'
  | 'table'
  | 'plan';

export interface AppleTeaBlend {
  id: string;
  name: string;
  nameHe: string;
  category: 'Herbal' | 'White' | 'Green' | 'Oolong' | 'Black';
  base: string;
  caffeine: string;
  tempC: number;
  steepMin: string;
  notes: string;
  visibleIngredients: string;
  cupPriceNis: number;
  potPriceNis: number;
  boxPriceNis: number;
  leafBaseHex: string;
  appleChunkHex: string;
  accentBotanicalHex: string;
  labelTint: string;
  botanical: 'verbena' | 'cinnamon' | 'smoke' | 'peony' | 'cardamom' | 'sage' | 'genmaicha';
  hasAromaJar?: boolean;
}

export const APPLE_TEAS: AppleTeaBlend[] = [
  {
    id: 'green-verbena',
    name: 'Green Apple + Verbena',
    nameHe: 'תפוח ירוק ולואיזה',
    category: 'Herbal',
    base: 'Caffeine-free herbal tisane (dried Granny Smith apple & fresh Tel Aviv lemon verbena)',
    caffeine: 'Caffeine-free',
    tempC: 100,
    steepMin: '4–5 min',
    notes: 'Bright, crisp garden-citrus aroma with a clean tart green-apple finish.',
    visibleIngredients: 'Pale green apple rings, whole emerald lemon verbena leaves, hint of lemongrass',
    cupPriceNis: 24,
    potPriceNis: 42,
    boxPriceNis: 52,
    leafBaseHex: '#567448',
    appleChunkHex: '#d9df9e',
    accentBotanicalHex: '#8eb26e',
    labelTint: '#4f6845',
    botanical: 'verbena',
    hasAromaJar: true,
  },
  {
    id: 'baked-cinnamon',
    name: 'Baked Apple + Ceylon Cinnamon',
    nameHe: 'תפוח אפוי וקינמון ציילוני',
    category: 'Herbal',
    base: 'Honeybush & red rooibos with oven-caramelized orchard apple & Ceylon bark',
    caffeine: 'Caffeine-free',
    tempC: 100,
    steepMin: '5 min',
    notes: 'Mellow, cozy orchard warmth with true sweet Ceylon cinnamon—naturally comforting without sugar.',
    visibleIngredients: 'Amber baked apple cubes, cracked golden Ceylon cinnamon quills, copper rooibos needles',
    cupPriceNis: 24,
    potPriceNis: 42,
    boxPriceNis: 52,
    leafBaseHex: '#8d4c2c',
    appleChunkHex: '#dba259',
    accentBotanicalHex: '#b36b38',
    labelTint: '#9a5d32',
    botanical: 'cinnamon',
    hasAromaJar: true,
  },
  {
    id: 'smoked-black',
    name: 'Smoked Apple + Black Tea',
    nameHe: 'תפוח מעושן ותה שחור',
    category: 'Black',
    base: 'Malty Yunnan black tea blended with applewood-smoked dried apple slices',
    caffeine: 'Medium–high caffeine',
    tempC: 95,
    steepMin: '3–4 min',
    notes: 'Deep, dry, lightly campfire-toasty with crisp orchard apple backbone.',
    visibleIngredients: 'Twisted dark Yunnan black leaves with golden tips & charred-edge smoked apple chips',
    cupPriceNis: 26,
    potPriceNis: 44,
    boxPriceNis: 56,
    leafBaseHex: '#33251e',
    appleChunkHex: '#c68344',
    accentBotanicalHex: '#8c3d32',
    labelTint: '#7f362c',
    botanical: 'smoke',
    hasAromaJar: true,
  },
  {
    id: 'pink-white',
    name: 'Pink Lady + White Peony',
    nameHe: 'פינק ליידי ותה לבן',
    category: 'White',
    base: 'Pai Mu Tan white tea leaves, crisp Pink Lady apple slices & elderflower',
    caffeine: 'Low caffeine',
    tempC: 85,
    steepMin: '3 min',
    notes: 'Silky, floral, delicately sweet orchard note; wonderful for a second steep.',
    visibleIngredients: 'Silvery-sage whole white peony buds, blush-edged Pink Lady slices & tiny cream blossoms',
    cupPriceNis: 28,
    potPriceNis: 48,
    boxPriceNis: 62,
    leafBaseHex: '#929984',
    appleChunkHex: '#e6c2b4',
    accentBotanicalHex: '#c97f7c',
    labelTint: '#9b645c',
    botanical: 'peony',
  },
  {
    id: 'cardamom-oolong',
    name: 'Orchard Apple + Cardamom Oolong',
    nameHe: 'תפוח והל על אולונג',
    category: 'Oolong',
    base: 'Lightly roasted Taiwanese oolong, sweet orchard apple & crushed green cardamom',
    caffeine: 'Medium caffeine',
    tempC: 85,
    steepMin: '3.5 min',
    notes: 'Aromatic Tel Aviv green cardamom meeting buttery roasted oolong and crisp apple.',
    visibleIngredients: 'Rolled dark-jade oolong pearls, pale sun-dried apple pieces & cracked green cardamom pods',
    cupPriceNis: 28,
    potPriceNis: 48,
    boxPriceNis: 62,
    leafBaseHex: '#43533a',
    appleChunkHex: '#e4cf98',
    accentBotanicalHex: '#8ba464',
    labelTint: '#3e5237',
    botanical: 'cardamom',
  },
  {
    id: 'wild-sage',
    name: 'Wild Apple + Galilee Sage',
    nameHe: 'תפוח בר, קמומיל ומרווה',
    category: 'Herbal',
    base: 'Tart wild crabapple, whole golden chamomile flowers & silvery Galilee sage leaf',
    caffeine: 'Caffeine-free',
    tempC: 100,
    steepMin: '5 min',
    notes: 'Earthy, soothing, unmistakably local—blended for a slow late afternoon.',
    visibleIngredients: 'Velvety gray-green Galilee sage leaves, golden chamomile blossoms & tart wild apple bits',
    cupPriceNis: 24,
    potPriceNis: 42,
    boxPriceNis: 52,
    leafBaseHex: '#6c7c6a',
    appleChunkHex: '#d5b978',
    accentBotanicalHex: '#e8c454',
    labelTint: '#596b59',
    botanical: 'sage',
  },
  {
    id: 'caramel-genmaicha',
    name: 'Toasted Apple + Genmaicha',
    nameHe: 'תפוח קלוי וגנמאיצ׳ה',
    category: 'Green',
    base: 'Japanese sencha green tea, toasted popped brown rice & sun-dried sweet apple',
    caffeine: 'Low–medium caffeine',
    tempC: 80,
    steepMin: '2.5 min',
    notes: 'Nutty toasted rice balanced by clean, crisp sun-dried orchard apple—zero added sugar.',
    visibleIngredients: 'Emerald sencha needles, puffed white & roasted brown rice kernels, golden apple ribbons',
    cupPriceNis: 26,
    potPriceNis: 44,
    boxPriceNis: 58,
    leafBaseHex: '#4c663b',
    appleChunkHex: '#e3c07c',
    accentBotanicalHex: '#f1e5c6',
    labelTint: '#7a683f',
    botanical: 'genmaicha',
  },
];

export const MODEST_COFFEE_MENU = [
  { name: 'Espresso', nameHe: 'אספרסו', priceNis: 12 },
  { name: 'Cappuccino', nameHe: 'קפוצ׳ינו', priceNis: 16 },
  { name: 'Filter Coffee', nameHe: 'קפה פילטר', priceNis: 16 },
];

export const PASTRY_INFO = {
  name: 'Shredded Apple Crescent',
  nameHe: 'סהרון תפוחים מגורדים',
  priceNis: 18,
  pairingName: 'Any Apple Tea + Warm Apple Crescent',
  pairingPriceNis: 38,
  nextBatchTime: '16:40',
  desc: 'Palm-sized (9 cm) flaky golden laminated dough wrapped around fine, moist baked apple shreds.',
};

export interface CameraStop {
  id: CameraStopId;
  order: number;
  label: string;
  subtitle: string;
  position: [number, number, number];
  lookAt: [number, number, number];
  mode: 'walk' | 'orbit';
  fov?: number;
}

export const CAMERA_STOPS: CameraStop[] = [
  {
    id: 'corner',
    order: 1,
    label: '1. Herzl 14 & Rothschild 12',
    subtitle: 'Drag to look around like a person · Tap anywhere on the sidewalk or floor to walk inside.',
    position: [-5.8, 1.64, 12.6],
    lookAt: [2.2, 1.85, 6.4],
    mode: 'walk',
    fov: 50,
  },
  {
    id: 'outdoor',
    order: 2,
    label: '2. Outdoor Terrace',
    subtitle: 'Shaded marble bistro tables along Rothschild 12, herb planters, striped awnings, and the 1910 First Kiosk across the boulevard.',
    position: [-3.2, 1.58, 7.1],
    lookAt: [-1.1, 1.25, 2.2],
    mode: 'walk',
    fov: 52,
  },
  {
    id: 'window',
    order: 3,
    label: '3. Baking Window & Fan',
    subtitle: 'Abundant trays of Shredded Apple Crescents cooling at eye height, glowing deck oven, continuous duct, and round brass window fan.',
    position: [5.2, 1.62, 10.6],
    lookAt: [5.9, 1.72, 6.2],
    mode: 'walk',
    fov: 48,
  },
  {
    id: 'queue',
    order: 4,
    label: '4. Inside & Menu',
    subtitle: 'Step through the open Rothschild doorway: readable menu in ₪, packed pastry case with cut crescents, and glowing tea wall ahead.',
    position: [1.55, 1.62, 4.95],
    lookAt: [5.4, 1.72, 3.4],
    mode: 'walk',
    fov: 52,
  },
  {
    id: 'teawall',
    order: 5,
    label: '5. Transparent Tea Wall',
    subtitle: 'Seven unique loose-leaf apple teas displayed in clear illuminated boxes so you can see every leaf and apple slice. Tap any box to inspect.',
    position: [3.65, 1.54, 2.38],
    lookAt: [8.6, 1.82, 2.38],
    mode: 'walk',
    fov: 48,
  },
  {
    id: 'table',
    order: 6,
    label: '6. Seated at the Table',
    subtitle: 'Ceramic teapot, infuser basket in its drip dish, cut Shredded Apple Crescent, and the warm-ivory pastry sleeve—tap the sleeve to open it.',
    position: [1.98, 1.22, 3.74],
    lookAt: [1.14, 0.79, 3.36],
    mode: 'walk',
    fov: 42,
  },
  {
    id: 'plan',
    order: 7,
    label: '7. 9 × 7 m Floor Plan',
    subtitle: 'Cutaway overview of the 63 m² shop, outdoor terrace, baking window, queue, pickup, water station, and seating.',
    position: [4.5, 15.6, 13.8],
    lookAt: [4.5, 0.4, 3.6],
    mode: 'orbit',
    fov: 44,
  },
];

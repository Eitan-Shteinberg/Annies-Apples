export type SceneStopId =
  | 'corner'
  | 'window'
  | 'inside'
  | 'teawall'
  | 'waiting'
  | 'table';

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
  labelTint: string;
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
    visibleIngredients: 'Pale green Granny Smith rings, whole emerald lemon verbena leaves & fresh lemongrass',
    cupPriceNis: 24,
    potPriceNis: 42,
    boxPriceNis: 52,
    labelTint: '#4f6845',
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
    visibleIngredients: 'Caramelized amber baked apple cubes, cracked golden Ceylon cinnamon quills & copper rooibos',
    cupPriceNis: 24,
    potPriceNis: 42,
    boxPriceNis: 54,
    labelTint: '#9a5d32',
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
    visibleIngredients: 'Twisted dark Yunnan black leaves with golden tips & applewood-smoked apple chips',
    cupPriceNis: 26,
    potPriceNis: 44,
    boxPriceNis: 56,
    labelTint: '#7f362c',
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
    notes: 'Silky, floral, delicately sweet orchard note; shines beautifully on a second steep.',
    visibleIngredients: 'Silvery-sage whole white peony buds, blush-edged Pink Lady slices & tiny cream blossoms',
    cupPriceNis: 28,
    potPriceNis: 48,
    boxPriceNis: 58,
    labelTint: '#9b645c',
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
    visibleIngredients: 'Rolled dark-jade oolong pearls, sun-dried sweet apple pieces & cracked green cardamom pods',
    cupPriceNis: 28,
    potPriceNis: 48,
    boxPriceNis: 60,
    labelTint: '#3e5237',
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
    visibleIngredients: 'Velvety silvery Galilee sage leaves, whole golden chamomile blossoms & tart wild apple bits',
    cupPriceNis: 24,
    potPriceNis: 42,
    boxPriceNis: 60,
    labelTint: '#596b59',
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
    visibleIngredients: 'Emerald sencha leaves, puffed white & roasted brown rice kernels & golden apple ribbons',
    cupPriceNis: 26,
    potPriceNis: 44,
    boxPriceNis: 62,
    labelTint: '#7a683f',
  },
];

export const MODEST_COFFEE_MENU = [
  { name: 'Espresso', priceNis: 12 },
  { name: 'Cappuccino', priceNis: 16 },
  { name: 'Filter Coffee', priceNis: 16 },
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

export interface SceneHotspot {
  id: string;
  x: number;
  y: number;
  kind: 'walk' | 'story' | 'tea' | 'menu' | 'audio' | 'sleeve';
  label: string;
  targetScene?: SceneStopId;
  teaId?: string;
  storyTitle?: string;
  storyBody?: string;
}

export interface WalkthroughScene {
  id: SceneStopId;
  order: number;
  shortLabel: string;
  title: string;
  subtitle: string;
  image: string;
  initialFocus: [number, number];
  hasTeacupSteam?: boolean;
  hotspots: SceneHotspot[];
}

export const WALKTHROUGH_SCENES: WalkthroughScene[] = [
  {
    id: 'corner',
    order: 1,
    shortLabel: '1. Corner & Terrace',
    title: 'Rothschild 12 & Herzl 14',
    subtitle: 'Sunlit corner under blooming Poinciana shade—step through the open doorway or walk around to the baking window.',
    image: './scenes/scene-corner.jpg',
    initialFocus: [0.54, 0.54],
    hotspots: [
      { id: 'c-enter', x: 56, y: 63, kind: 'walk', label: 'Step inside', targetScene: 'inside' },
      { id: 'c-window', x: 88, y: 58, kind: 'walk', label: 'Baking window & fan', targetScene: 'window' },
      {
        id: 'c-terrace',
        x: 34,
        y: 72,
        kind: 'story',
        label: 'Rothschild 12 Terrace',
        storyTitle: 'Shaded Outdoor Bistro Seating',
        storyBody:
          'Round marble & brass bistro tables under the striped awning, framed by terracotta rosemary and jasmine planters while keeping a generous sidewalk route clear past the First Kiosk across Rothschild.',
      },
      { id: 'c-chalkboard', x: 78, y: 80, kind: 'menu', label: 'Today’s Menu (₪)' },
    ],
  },
  {
    id: 'window',
    order: 2,
    shortLabel: '2. Baking Window',
    title: 'Herzl 14 · Baking Window & Fan',
    subtitle: 'Catch the scent of warm apples baking—follow the stainless hood and duct up to the brass window fan.',
    image: './scenes/scene-window.jpg',
    initialFocus: [0.46, 0.52],
    hotspots: [
      {
        id: 'w-fan',
        x: 37,
        y: 23,
        kind: 'story',
        label: 'Annie’s Aroma Fan',
        storyTitle: 'Oven → Hood → Duct → Sidewalk',
        storyBody:
          'Set directly into the fixed upper glass pane above the openable sash, a quiet brass-louvered extractor fan carries the scent of baking apples straight from the glowing oven out onto Herzl Street.',
      },
      {
        id: 'w-crescents',
        x: 26,
        y: 60,
        kind: 'story',
        label: 'Shredded Apple Crescents · ₪18',
        storyTitle: 'Next Warm Batch at 16:40',
        storyBody:
          'Palm-sized (9 cm) flaky laminated crescents packed with fine, moist baked apple shreds—cooling at pedestrian eye height right beside the oven.',
      },
      { id: 'w-inside', x: 70, y: 54, kind: 'walk', label: 'Step inside', targetScene: 'inside' },
      { id: 'w-corner', x: 86, y: 74, kind: 'walk', label: 'Back to Corner', targetScene: 'corner' },
    ],
  },
  {
    id: 'inside',
    order: 3,
    shortLabel: '3. Inside & Menu',
    title: 'Just Inside · Third in Line',
    subtitle: 'Tel Aviv Balatot tiles underfoot, readable menu ahead, packed pastry case before the till, and the backlit tea wall glowing behind.',
    image: './scenes/scene-inside.jpg',
    initialFocus: [0.54, 0.5],
    hotspots: [
      { id: 'i-menu', x: 69, y: 22, kind: 'menu', label: 'Read Full Menu (₪)' },
      { id: 'i-teawall', x: 73, y: 38, kind: 'walk', label: 'Transparent Tea Wall', targetScene: 'teawall' },
      { id: 'i-bake', x: 55, y: 62, kind: 'walk', label: 'Peek into Bake Station', targetScene: 'waiting' },
      { id: 'i-table', x: 24, y: 60, kind: 'walk', label: 'Sit by the Window', targetScene: 'table' },
      { id: 'i-radio', x: 39, y: 31, kind: 'audio', label: 'Shop Soundscape' },
      { id: 'i-aroma', x: 94, y: 67, kind: 'tea', teaId: 'green-verbena', label: 'Smell the Apple Teas' },
    ],
  },
  {
    id: 'teawall',
    order: 4,
    shortLabel: '4. Tea Wall',
    title: 'Seven Unique Apple Teas',
    subtitle: 'Crystal-clear display boxes let you see every apple slice and botanical leaf—tap any glass box to inspect brew notes and ₪ prices.',
    image: './scenes/scene-teawall.jpg',
    initialFocus: [0.5, 0.48],
    hotspots: [
      { id: 't-1', x: 13, y: 27, kind: 'tea', teaId: 'green-verbena', label: 'Green Apple + Verbena' },
      { id: 't-2', x: 28, y: 27, kind: 'tea', teaId: 'baked-cinnamon', label: 'Baked Apple + Cinnamon' },
      { id: 't-3', x: 42, y: 27, kind: 'tea', teaId: 'smoked-black', label: 'Smoked Apple + Black' },
      { id: 't-4', x: 57, y: 27, kind: 'tea', teaId: 'pink-white', label: 'Pink Lady + White Peony' },
      { id: 't-5', x: 72, y: 27, kind: 'tea', teaId: 'wild-sage', label: 'Wild Apple + Galilee Sage' },
      { id: 't-6', x: 86, y: 27, kind: 'tea', teaId: 'caramel-genmaicha', label: 'Toasted Apple + Genmaicha' },
      {
        id: 't-tower',
        x: 49,
        y: 58,
        kind: 'story',
        label: 'Dedicated Tea Water Tower',
        storyTitle: '80°C · 85°C · 95°C · 100°C — Zero Coffee Taste',
        storyBody:
          'Every apple tea is brewed to its exact temperature from a dedicated tea-only hot water tower, with complimentary taste sips and cardamom oolong available on request.',
      },
      { id: 't-back', x: 8, y: 55, kind: 'walk', label: 'Back to Counter', targetScene: 'inside' },
    ],
  },
  {
    id: 'waiting',
    order: 5,
    shortLabel: '5. Waiting & Bake',
    title: 'Waiting Ledge & Open Bake Station',
    subtitle: 'Stand clear of the queue while watching fresh crescents leave the oven and seeing the interior brass fan blades spin.',
    image: './scenes/scene-waiting.jpg',
    initialFocus: [0.54, 0.48],
    hotspots: [
      {
        id: 'wt-fan',
        x: 77,
        y: 12,
        kind: 'story',
        label: 'Interior Fan Blades',
        storyTitle: 'One Continuous Assembly',
        storyBody:
          'From the waiting ledge you can trace the riveted steel duct from the glowing 2-deck oven hood directly into the gently turning brass blades behind the wire guard, looking right out onto Herzl Street.',
      },
      {
        id: 'wt-oven',
        x: 34,
        y: 47,
        kind: 'story',
        label: 'Glowing 2-Deck Oven',
        storyTitle: 'Small Warm Batches All Afternoon',
        storyBody:
          'Small trays bake continuously so the case stays genuinely warm and fragrant rather than piled with morning leftovers.',
      },
      {
        id: 'wt-water',
        x: 17,
        y: 68,
        kind: 'story',
        label: 'Pickup & Self-Serve Water',
        storyTitle: 'Downstream Pickup & Carafe',
        storyBody:
          'Orders arrive downstream on an oak tray with a ceramic pot and wet-strainer dish—right next to self-serve herb water, glasses, spoons, and honey.',
      },
      { id: 'wt-seat', x: 8, y: 44, kind: 'walk', label: 'Sit at the Window Table', targetScene: 'table' },
    ],
  },
  {
    id: 'table',
    order: 6,
    shortLabel: '6. At the Table',
    title: 'Seated by the Rothschild 12 Window',
    subtitle: 'Ceramic pot, wet-basket drip dish, flaky cut Shredded Apple Crescent—and tap the warm-ivory pastry sleeve on the right.',
    image: './scenes/scene-table.jpg',
    initialFocus: [0.52, 0.56],
    hasTeacupSteam: true,
    hotspots: [
      { id: 'tb-sleeve', x: 77, y: 77, kind: 'sleeve', label: 'Open pastry sleeve' },
      {
        id: 'tb-drip',
        x: 29,
        y: 49,
        kind: 'story',
        label: 'Wet-Basket Drip Dish',
        storyTitle: 'Control Over Every Steep',
        storyBody:
          'Every pot arrives with a removable stainless infuser basket, a dedicated shallow ceramic drip dish, a 3-minute brass hourglass, and a separate honey creamer—so your tea never oversteeps or drips.',
      },
      {
        id: 'tb-pastry',
        x: 42,
        y: 69,
        kind: 'story',
        label: 'Shredded Apple Crescent · ₪18',
        storyTitle: 'Distinct Flaky Layers & Fine Apple Shreds',
        storyBody:
          'Palm-sized golden laminated butter pastry wrapped around tender, caramelized shreds of real orchard apple—eaten warm on a broad flake-catching ceramic plate.',
      },
      { id: 'tb-stand', x: 90, y: 44, kind: 'walk', label: 'Stand Up & Explore', targetScene: 'inside' },
    ],
  },
];

export const SLEEVE_OPEN_IMAGE = './scenes/scene-sleeve-open.jpg';

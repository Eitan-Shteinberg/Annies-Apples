export type SceneStopId =
  | 'corner'
  | 'window'
  | 'inside'
  | 'teawall'
  | 'waiting'
  | 'table';

export type TeaMood = 'bright' | 'warm' | 'toasty' | 'floral';
export type CaffeineTier = 'none' | 'light' | 'full';

export interface AppleTeaBlend {
  id: string;
  name: string;
  nameHe: string;
  category: 'Herbal' | 'White' | 'Green' | 'Oolong' | 'Black';
  mood: TeaMood;
  caffeineTier: CaffeineTier;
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
    name: 'Green Apple & Verbena',
    nameHe: 'תפוח ירוק ולואיזה',
    category: 'Herbal',
    mood: 'bright',
    caffeineTier: 'none',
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
    name: 'Cinnamon Baked Apple',
    nameHe: 'תפוח אפוי וקינמון ציילוני',
    category: 'Herbal',
    mood: 'warm',
    caffeineTier: 'none',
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
    name: 'Smoked Apple & Black Tea',
    nameHe: 'תפוח מעושן ותה שחור',
    category: 'Black',
    mood: 'toasty',
    caffeineTier: 'full',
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
    name: 'Blush Apple & White Peony',
    nameHe: 'פינק ליידי ותה לבן',
    category: 'White',
    mood: 'floral',
    caffeineTier: 'light',
    base: 'Pai Mu Tan white tea leaves, crisp Pink Lady apple slices & elderflower',
    caffeine: 'Low caffeine',
    tempC: 85,
    steepMin: '3 min',
    notes: 'Silky, floral, delicately sweet orchard note; shines beautifully on a second steep.',
    visibleIngredients: 'Silvery-sage whole white peony buds, blush-edged Pink Lady slices & tiny cream blossoms',
    cupPriceNis: 26,
    potPriceNis: 46,
    boxPriceNis: 58,
    labelTint: '#9b645c',
  },
  {
    id: 'cardamom-oolong',
    name: 'Cardamom Apple Oolong',
    nameHe: 'תפוח והל על אולונג',
    category: 'Oolong',
    mood: 'warm',
    caffeineTier: 'full',
    base: 'Lightly roasted Taiwanese oolong, sweet orchard apple & crushed green cardamom',
    caffeine: 'Medium caffeine',
    tempC: 85,
    steepMin: '3.5 min',
    notes: 'Aromatic Tel Aviv green cardamom meeting buttery roasted oolong and crisp apple.',
    visibleIngredients: 'Rolled dark-jade oolong pearls, sun-dried sweet apple pieces & cracked green cardamom pods',
    cupPriceNis: 26,
    potPriceNis: 46,
    boxPriceNis: 58,
    labelTint: '#3e5237',
  },
  {
    id: 'wild-sage',
    name: 'Golden Chamomile & Sage Apple',
    nameHe: 'תפוח בר, קמומיל ומרווה',
    category: 'Herbal',
    mood: 'floral',
    caffeineTier: 'none',
    base: 'Tart wild crabapple, whole golden chamomile flowers & silvery Galilee sage leaf',
    caffeine: 'Caffeine-free',
    tempC: 100,
    steepMin: '5 min',
    notes: 'Earthy, soothing, unmistakably local—blended for a slow late afternoon.',
    visibleIngredients: 'Velvety silvery Galilee sage leaves, whole golden chamomile blossoms & tart wild apple bits',
    cupPriceNis: 28,
    potPriceNis: 48,
    boxPriceNis: 60,
    labelTint: '#596b59',
  },
  {
    id: 'caramel-genmaicha',
    name: 'Toasted Rice & Sencha Apple',
    nameHe: 'תפוח קלוי וגנמאיצ׳ה',
    category: 'Green',
    mood: 'toasty',
    caffeineTier: 'light',
    base: 'Japanese sencha green tea, toasted popped brown rice & sun-dried sweet apple',
    caffeine: 'Low–medium caffeine',
    tempC: 80,
    steepMin: '2.5 min',
    notes: 'Nutty toasted rice balanced by clean, crisp sun-dried orchard apple—zero added sugar.',
    visibleIngredients: 'Emerald sencha leaves, puffed white & roasted brown rice kernels & golden apple ribbons',
    cupPriceNis: 28,
    potPriceNis: 48,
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
  kind: 'walk' | 'story' | 'tea' | 'menu' | 'audio' | 'sleeve' | 'finder' | 'pour' | 'botanical';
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
    subtitle: 'Open 08:00–20:00 under blooming Poinciana shade—step over the threshold mat inside or walk to the baking window.',
    image: './scenes/scene-corner.jpg',
    initialFocus: [0.54, 0.54],
    hotspots: [
      { id: 'c-enter', x: 56, y: 63, kind: 'walk', label: 'Step inside', targetScene: 'inside' },
      { id: 'c-window', x: 88, y: 58, kind: 'walk', label: 'Baking window & fan', targetScene: 'window' },
      {
        id: 'c-terrace',
        x: 33,
        y: 72,
        kind: 'story',
        label: 'Rothschild 12 Terrace',
        storyTitle: 'Chilled Verbena Water & Shaded Marble Tables',
        storyBody:
          'Open 08:00–20:00. Outdoor marble bistro tables arrive with a cold lemon-verbena water carafe under the striped awning—framed by rosemary and jasmine planters with a wide sidewalk left clear past the First Kiosk.',
      },
      { id: 'c-chalkboard', x: 78, y: 80, kind: 'menu', label: 'Today’s Menu (₪)' },
    ],
  },
  {
    id: 'window',
    order: 2,
    shortLabel: '2. Baking Window',
    title: 'Herzl 14 · Baking Window & Fan',
    subtitle: 'Catch warm roasted-apple & flaky butter scent drifting from the brass fan onto Herzl Street.',
    image: './scenes/scene-window.jpg',
    initialFocus: [0.46, 0.52],
    hotspots: [
      {
        id: 'w-fan',
        x: 37,
        y: 23,
        kind: 'story',
        label: 'Annie’s Aroma Fan',
        storyTitle: 'Warm Roasted Apple Peel & Butter Pastry',
        storyBody:
          'Mounted cleanly in the fixed upper glass pane above the openable sash, a quiet brass-louvered extractor fan pulls the scent of caramelized apples, flaky laminated dough, and a whisper of Ceylon cinnamon straight from the oven onto Herzl 14.',
      },
      {
        id: 'w-crescents',
        x: 26,
        y: 60,
        kind: 'story',
        label: 'Shredded Apple Crescents · ₪18',
        storyTitle: 'Next Warm Batch at 16:40',
        storyBody:
          'Palm-sized (9 cm) flaky laminated crescents packed with fine, moist baked apple shreds—cooling at pedestrian eye height right beside the sunlit sidewalk bench.',
      },
      { id: 'w-inside', x: 71, y: 50, kind: 'walk', label: 'Step inside', targetScene: 'inside' },
      { id: 'w-corner', x: 86, y: 74, kind: 'walk', label: 'Back to Corner', targetScene: 'corner' },
    ],
  },
  {
    id: 'inside',
    order: 3,
    shortLabel: '3. Inside & Menu',
    title: 'Just Inside · Third in Line',
    subtitle: 'Balatot tiles underfoot, complimentary tea tasting carafe on the counter, packed pastry vitrine, and a modest espresso corner tucked quietly beside the glowing apple-tea wall.',
    image: './scenes/scene-inside.jpg',
    initialFocus: [0.54, 0.5],
    hotspots: [
      { id: 'i-menu', x: 69, y: 22, kind: 'menu', label: 'Read Full Menu (₪)' },
      { id: 'i-teawall', x: 73, y: 36, kind: 'walk', label: 'Transparent Tea Wall', targetScene: 'teawall' },
      { id: 'i-sip', x: 39, y: 58, kind: 'finder', label: 'Try a Sip · Find Your Tea' },
      {
        id: 'i-espresso',
        x: 78,
        y: 50,
        kind: 'story',
        label: 'Modest Espresso Corner',
        storyTitle: 'Quietly Pouring Coffee (₪12–₪16)',
        storyBody:
          'A compact cream single-group espresso machine and tiny grinder sit discreetly at the side of the bar—so a coffee-loving friend always gets a great espresso, cappuccino, or filter while the 7 apple teas stay the star.',
      },
      { id: 'i-bake', x: 55, y: 66, kind: 'walk', label: 'Peek into Bake Station', targetScene: 'waiting' },
      { id: 'i-table', x: 24, y: 60, kind: 'walk', label: 'Sit by the Window', targetScene: 'table' },
      { id: 'i-botanical', x: 24, y: 36, kind: 'botanical', label: 'Artemisia annua · Print' },
      { id: 'i-radio', x: 39, y: 31, kind: 'audio', label: 'Shop Soundscape' },
      { id: 'i-aroma', x: 94, y: 67, kind: 'tea', teaId: 'green-verbena', label: 'Smell the Apple Teas' },
    ],
  },
  {
    id: 'teawall',
    order: 4,
    shortLabel: '4. Tea Wall',
    title: 'Seven Unique Apple Teas',
    subtitle: 'Crystal-clear display boxes let you see every apple slice and botanical leaf—tap any box or use “Find Your Tea” below.',
    image: './scenes/scene-teawall.jpg',
    initialFocus: [0.5, 0.48],
    hotspots: [
      { id: 't-1', x: 13, y: 27, kind: 'tea', teaId: 'green-verbena', label: 'Green Apple & Verbena' },
      { id: 't-2', x: 28, y: 27, kind: 'tea', teaId: 'baked-cinnamon', label: 'Cinnamon Baked Apple' },
      { id: 't-3', x: 42, y: 27, kind: 'tea', teaId: 'smoked-black', label: 'Smoked Apple & Black' },
      { id: 't-4', x: 57, y: 27, kind: 'tea', teaId: 'pink-white', label: 'Blush Apple & Peony' },
      { id: 't-5', x: 72, y: 27, kind: 'tea', teaId: 'wild-sage', label: 'Chamomile & Sage Apple' },
      { id: 't-6', x: 86, y: 27, kind: 'tea', teaId: 'caramel-genmaicha', label: 'Toasted Rice Apple' },
      {
        id: 't-gift',
        x: 10,
        y: 63,
        kind: 'story',
        label: '2-Tea Gift Boxes',
        storyTitle: 'Take a Tasting Duo Home',
        storyBody:
          'Linen-tied kraft tasting duos pair any two 50g loose-leaf apple teas—like Bright Green Apple & Verbena alongside Warm Cinnamon Baked Apple.',
      },
      {
        id: 't-tower',
        x: 49,
        y: 58,
        kind: 'story',
        label: 'Dedicated Tea Tower',
        storyTitle: '80°C · 85°C · 95°C · 100°C — Zero Coffee Taste',
        storyBody:
          'Every apple tea is steeped from a dedicated tea-only multi-temperature water tower, completely separate from the modest espresso machine at the far right.',
      },
      {
        id: 't-espresso',
        x: 93,
        y: 47,
        kind: 'story',
        label: 'Modest Espresso Corner',
        storyTitle: 'Secondary Coffee Station',
        storyBody:
          'Compact single-group cream espresso machine & grinder tucked quietly at the end of the bar (Espresso ₪12 · Cappuccino ₪16 · Filter ₪16).',
      },
      { id: 't-back', x: 7, y: 49, kind: 'walk', label: 'Back to Counter', targetScene: 'inside' },
    ],
  },
  {
    id: 'waiting',
    order: 5,
    shortLabel: '5. Waiting & Bake',
    title: 'Waiting Ledge & Open Bake Station',
    subtitle: 'Stand clear of the queue watching fresh crescents leave the oven and the brass interior fan blades turning.',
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
          'Follow the riveted steel duct from the glowing 2-deck oven hood straight into the turning brass blades behind the wire guard, looking right out onto Herzl Street.',
      },
      {
        id: 'wt-oven',
        x: 34,
        y: 47,
        kind: 'story',
        label: 'Glowing 2-Deck Oven',
        storyTitle: 'Small Warm Batches All Afternoon',
        storyBody:
          'Small trays bake continuously so the vitrine stays genuinely warm and fragrant rather than piled with morning leftovers.',
      },
      {
        id: 'wt-restroom',
        x: 8,
        y: 49,
        kind: 'story',
        label: 'Restroom · שירותים',
        storyTitle: 'Clear Wayfinding, Calm Detail',
        storyBody:
          'An accessible, softly lit restroom sits quietly around the rear corner with a dry bag hook, warm ceramic basin, and linen hand towels.',
      },
      {
        id: 'wt-water',
        x: 17,
        y: 71,
        kind: 'story',
        label: 'Water, Lemon & Honey',
        storyTitle: 'Self-Serve Hospitality Station',
        storyBody:
          'Downstream of pickup and clear of the queue: chilled herb water carafe, clean tumblers, fresh lemon slices, ceramic honey pot with wooden dipper, napkins, and spare brass spoons.',
      },
      { id: 'wt-seat', x: 8, y: 36, kind: 'walk', label: 'Sit at the Window Table', targetScene: 'table' },
    ],
  },
  {
    id: 'table',
    order: 6,
    shortLabel: '6. At the Table',
    title: 'Seated by the Rothschild 12 Window',
    subtitle: 'Tap the teacup to hear a quiet pour, or tap the warm-ivory pastry sleeve on the right to unfold it.',
    image: './scenes/scene-table.jpg',
    initialFocus: [0.54, 0.56],
    hasTeacupSteam: true,
    hotspots: [
      { id: 'tb-sleeve', x: 77, y: 77, kind: 'sleeve', label: 'Open pastry sleeve' },
      {
        id: 'tb-drip',
        x: 29,
        y: 49,
        kind: 'pour',
        label: 'Pour Tea & Wet-Basket Dish',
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
export const BOTANICAL_PRINT_IMAGE = './scenes/botanical-sweet-annie.jpg';

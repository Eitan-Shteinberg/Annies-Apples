import * as THREE from 'three';
import { APPLE_TEAS, MODEST_COFFEE_MENU, PASTRY_INFO, type AppleTeaBlend } from '../data/shopData';

const textureCache = new Map<string, THREE.CanvasTexture>();

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return [canvas, canvas.getContext('2d')!];
}

function finalizeTexture(
  key: string,
  canvas: HTMLCanvasElement,
  opts?: { srgb?: boolean; repeat?: [number, number]; wrap?: boolean }
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = opts?.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (opts?.wrap || opts?.repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  if (opts?.repeat) tex.repeat.set(opts.repeat[0], opts.repeat[1]);
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Authentic Tel Aviv heritage patterned cement tiles ("Balatot") in warm cream, terracotta & muted olive.
 */
export function getTelAvivBalatotTextures() {
  const keyA = 'balatot-albedo';
  const keyB = 'balatot-bump';
  if (textureCache.has(keyA) && textureCache.has(keyB)) {
    return { map: textureCache.get(keyA)!, bumpMap: textureCache.get(keyB)! };
  }
  const rand = mulberry32(117);
  const [cA, ctxA] = makeCanvas(1024, 1024);
  const [cB, ctxB] = makeCanvas(1024, 1024);

  ctxA.fillStyle = '#c5b8a2';
  ctxA.fillRect(0, 0, 1024, 1024);
  ctxB.fillStyle = '#555555';
  ctxB.fillRect(0, 0, 1024, 1024);

  const tiles = 4;
  const s = 1024 / tiles;
  const g = 5;

  for (let row = 0; row < tiles; row++) {
    for (let col = 0; col < tiles; col++) {
      const x = col * s + g * 0.5;
      const y = row * s + g * 0.5;
      const w = s - g;
      const cx = x + w / 2;
      const cy = y + w / 2;

      // Warm cream pressed-cement base
      ctxA.fillStyle = '#ebe1cf';
      ctxA.fillRect(x, y, w, w);
      ctxB.fillStyle = '#c4c4c4';
      ctxB.fillRect(x, y, w, w);

      // Subtle terracotta & muted olive heritage Tel Aviv diamond/rosette inlay
      ctxA.save();
      ctxA.translate(cx, cy);

      // Corner quarter-petals in warm terracotta
      ctxA.fillStyle = '#b97253';
      const corners = [
        [-w / 2, -w / 2],
        [w / 2, -w / 2],
        [w / 2, w / 2],
        [-w / 2, w / 2],
      ];
      for (const [qx, qy] of corners) {
        ctxA.beginPath();
        ctxA.arc(qx, qy, w * 0.24, 0, Math.PI * 2);
        ctxA.fill();
      }
      // Clip cleanly to tile square
      ctxA.restore();
      ctxA.fillStyle = '#c5b8a2';
      ctxA.fillRect(col * s, row * s, s, g * 0.5);
      ctxA.fillRect(col * s, (row + 1) * s - g * 0.5, s, g * 0.5);
      ctxA.fillRect(col * s, row * s, g * 0.5, s);
      ctxA.fillRect((col + 1) * s - g * 0.5, row * s, g * 0.5, s);

      ctxA.save();
      ctxA.translate(cx, cy);
      // Central muted olive eight-point motif
      ctxA.strokeStyle = '#5d6b52';
      ctxA.lineWidth = 7;
      ctxA.beginPath();
      ctxA.moveTo(0, -w * 0.34);
      ctxA.lineTo(w * 0.34, 0);
      ctxA.lineTo(0, w * 0.34);
      ctxA.lineTo(-w * 0.34, 0);
      ctxA.closePath();
      ctxA.stroke();

      // Inner terracotta floret
      ctxA.fillStyle = '#c37e5c';
      for (let k = 0; k < 4; k++) {
        ctxA.rotate(Math.PI / 2);
        ctxA.beginPath();
        ctxA.ellipse(w * 0.12, 0, w * 0.11, w * 0.052, 0, 0, Math.PI * 2);
        ctxA.fill();
      }
      ctxA.fillStyle = '#ebe1cf';
      ctxA.beginPath();
      ctxA.arc(0, 0, w * 0.055, 0, Math.PI * 2);
      ctxA.fill();
      ctxA.restore();

      // Aged handcrafted patina mottling
      for (let p = 0; p < 24; p++) {
        ctxA.fillStyle =
          rand() > 0.5 ? 'rgba(130, 108, 84, 0.06)' : 'rgba(255, 250, 240, 0.08)';
        ctxA.beginPath();
        ctxA.arc(x + rand() * w, y + rand() * w, 8 + rand() * 24, 0, Math.PI * 2);
        ctxA.fill();
      }
    }
  }

  return {
    map: finalizeTexture(keyA, cA, { repeat: [6.5, 5], wrap: true }),
    bumpMap: finalizeTexture(keyB, cB, { srgb: false, repeat: [6.5, 5], wrap: true }),
  };
}

/**
 * Honed cream travertine / marble texture for service counters and outdoor Parisian/Tel Aviv bistro tables.
 */
export function getTravertineTexture() {
  const key = 'travertine-marble';
  if (textureCache.has(key)) return textureCache.get(key)!;
  const rand = mulberry32(223);
  const [c, ctx] = makeCanvas(512, 512);

  ctx.fillStyle = '#efe7d8';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 90; i++) {
    ctx.strokeStyle =
      rand() > 0.5 ? 'rgba(176, 158, 134, 0.18)' : 'rgba(255, 252, 244, 0.28)';
    ctx.lineWidth = 1.5 + rand() * 5;
    ctx.beginPath();
    let y = rand() * 512;
    ctx.moveTo(0, y);
    for (let x = 32; x <= 512; x += 32) {
      y += (rand() - 0.5) * 14;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = 'rgba(155, 138, 114, 0.14)';
    ctx.fillRect(rand() * 512, rand() * 512, 2 + rand() * 6, 1.5);
  }
  return finalizeTexture(key, c, { repeat: [2, 2], wrap: true });
}

/**
 * Rich macro loose-leaf apple tea filling texture visible INSIDE each transparent display box!
 */
export function getLooseTeaFillTexture(tea: AppleTeaBlend) {
  const key = `loose-tea-fill-${tea.id}`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const rand = mulberry32(
    tea.id.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7)
  );
  const [c, ctx] = makeCanvas(512, 512);

  // Rich base bed of tea leaves / herbs
  ctx.fillStyle = tea.leafBaseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Depth shadow layers & hundreds of twisted loose tea leaves
  for (let i = 0; i < 950; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rot = rand() * Math.PI * 2;
    const len = 10 + rand() * 24;
    const wid = 3 + rand() * 6;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle =
      rand() > 0.45 ? 'rgba(18, 14, 10, 0.28)' : 'rgba(245, 236, 210, 0.14)';
    ctx.beginPath();
    ctx.ellipse(0, 0, len, wid, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Distinct dried apple slices / chunks pressed right against the clear glass!
  for (let i = 0; i < 55; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rot = rand() * Math.PI;
    const w = 22 + rand() * 34;
    const h = 11 + rand() * 18;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = tea.appleChunkHex;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 5);
    ctx.fill();
    // Subtle dried apple peel edge
    ctx.strokeStyle = tea.accentBotanicalHex;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }

  // Signature botanical highlights (cinnamon bark, cardamom pods, chamomile, verbena, popped rice, peony petals)
  for (let i = 0; i < 85; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rand() * Math.PI * 2);
    ctx.fillStyle = tea.accentBotanicalHex;
    if (tea.botanical === 'cinnamon') {
      ctx.fillRect(-18, -4, 36, 8);
    } else if (tea.botanical === 'sage') {
      ctx.beginPath();
      ctx.arc(0, 0, 7 + rand() * 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (tea.botanical === 'genmaicha') {
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(0, 0, 14 + rand() * 10, 5 + rand() * 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  return finalizeTexture(key, c, { wrap: true });
}

/**
 * Clean apothecary label strip mounted neatly on the bottom third of each transparent glass box
 * so 70% of the box showcases the real loose-leaf apple tea inside!
 */
export function getTransparentBoxLabelTexture(tea: AppleTeaBlend) {
  const key = `transparent-box-label-${tea.id}`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const [c, ctx] = makeCanvas(512, 220);
  ctx.fillStyle = '#f6efe0';
  ctx.fillRect(0, 0, 512, 220);

  // Subtle botanical color stripe along top edge of label
  ctx.fillStyle = tea.labelTint;
  ctx.fillRect(0, 0, 512, 16);

  ctx.strokeStyle = 'rgba(45, 58, 39, 0.25)';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 24, 492, 186);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#1f281b';
  ctx.font = '700 34px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(tea.name, 256, 78);

  ctx.fillStyle = '#5e5344';
  ctx.font = '500 22px "Heebo", sans-serif';
  ctx.fillText(tea.nameHe, 256, 118);

  ctx.fillStyle = tea.labelTint;
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    `${tea.category.toUpperCase()}  ·  ${tea.tempC}°C  ·  ₪${tea.boxPriceNis}`,
    256,
    162
  );

  ctx.fillStyle = '#6f6454';
  ctx.font = '500 17px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(tea.caffeine, 256, 192);

  return finalizeTexture(key, c);
}

/**
 * Photorealistic egg-washed laminated golden puff-pastry crust + caramelized shredded-apple cross-section.
 */
export function getPastryTextures() {
  const keyCrust = 'v2-pastry-crust';
  const keyCrustBump = 'v2-pastry-bump';
  const keyCut = 'v2-pastry-cut';
  if (textureCache.has(keyCrust) && textureCache.has(keyCrustBump) && textureCache.has(keyCut)) {
    return {
      crustMap: textureCache.get(keyCrust)!,
      crustBump: textureCache.get(keyCrustBump)!,
      cutMap: textureCache.get(keyCut)!,
    };
  }
  const rand = mulberry32(555);

  const [c1, ctx1] = makeCanvas(512, 512);
  const [cB, ctxB] = makeCanvas(512, 512);

  // Rich baked golden-amber gradient with deep caramelized toasted ridges
  const grad = ctx1.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#a85a1c');
  grad.addColorStop(0.28, '#d48d3a');
  grad.addColorStop(0.55, '#e3a54d');
  grad.addColorStop(0.8, '#b96b24');
  grad.addColorStop(1, '#8c4414');
  ctx1.fillStyle = grad;
  ctx1.fillRect(0, 0, 512, 512);

  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, 512, 512);

  // Fine laminated butter-dough micro-layers & crispy blistered flakes
  for (let y = 0; y < 512; y += 4) {
    const shade = Math.sin(y * 0.24) * 18 + (rand() - 0.5) * 20;
    ctx1.fillStyle =
      shade > 0 ? 'rgba(255, 224, 158, 0.16)' : 'rgba(92, 38, 10, 0.2)';
    ctx1.fillRect(0, y, 512, 2.5);

    const b = Math.min(255, Math.max(0, Math.floor(128 + shade * 2.4)));
    ctxB.fillStyle = `rgb(${b},${b},${b})`;
    ctxB.fillRect(0, y, 512, 2.5);
  }
  // Crispy blister spots & subtle cinnamon-sugar micro-flecks
  for (let i = 0; i < 650; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rx = 3 + rand() * 14;
    const ry = 1.5 + rand() * 5;
    ctx1.fillStyle =
      rand() > 0.55
        ? 'rgba(112, 46, 12, 0.26)'
        : rand() > 0.2
          ? 'rgba(250, 214, 146, 0.26)'
          : 'rgba(255, 245, 224, 0.35)';
    ctx1.beginPath();
    ctx1.ellipse(x, y, rx, ry, (rand() - 0.5) * 0.4, 0, Math.PI * 2);
    ctx1.fill();

    ctxB.fillStyle = rand() > 0.5 ? 'rgba(215,215,215,0.35)' : 'rgba(55,55,55,0.35)';
    ctxB.beginPath();
    ctxB.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctxB.fill();
  }

  // 1024x1024 Cut cross-section: airy honeycombed buttery laminated layers wrapping moist golden apple shreds
  const [c2, ctx2] = makeCanvas(1024, 1024);
  ctx2.fillStyle = '#8b4717';
  ctx2.fillRect(0, 0, 1024, 1024);

  const cx = 512;
  const cy = 512;
  const crustRing = ctx2.createRadialGradient(cx, cy, 240, cx, cy, 505);
  crustRing.addColorStop(0, '#f5e1a8');
  crustRing.addColorStop(0.72, '#e6c57e');
  crustRing.addColorStop(0.89, '#c67c2f');
  crustRing.addColorStop(0.96, '#8f4915');
  crustRing.addColorStop(1, '#68310c');
  ctx2.fillStyle = crustRing;
  ctx2.beginPath();
  ctx2.arc(cx, cy, 502, 0, Math.PI * 2);
  ctx2.fill();

  // Spiraling airy laminated pastry honeycomb pockets
  for (let r = 275; r < 465; r += 26) {
    ctx2.strokeStyle = 'rgba(146, 92, 30, 0.38)';
    ctx2.lineWidth = 5;
    ctx2.beginPath();
    ctx2.arc(cx, cy, r, 0, Math.PI * 2);
    ctx2.stroke();
  }
  for (let i = 0; i < 180; i++) {
    const ang = rand() * Math.PI * 2;
    const dist = 285 + rand() * 170;
    ctx2.fillStyle = 'rgba(136, 86, 30, 0.34)';
    ctx2.beginPath();
    ctx2.ellipse(
      cx + Math.cos(ang) * dist,
      cy + Math.sin(ang) * dist,
      14 + rand() * 20,
      6 + rand() * 10,
      ang + Math.PI / 2,
      0,
      Math.PI * 2
    );
    ctx2.fill();
  }

  // Moist caramelized baked-apple shred core
  const coreGrad = ctx2.createRadialGradient(cx, cy, 20, cx, cy, 275);
  coreGrad.addColorStop(0, '#8d4816');
  coreGrad.addColorStop(0.85, '#9d561f');
  coreGrad.addColorStop(1, '#753810');
  ctx2.fillStyle = coreGrad;
  ctx2.beginPath();
  ctx2.arc(cx, cy, 276, 0, Math.PI * 2);
  ctx2.fill();

  // Hundreds of glistening individual fine baked apple shreds!
  for (let i = 0; i < 420; i++) {
    const ang = rand() * Math.PI * 2;
    const dist = rand() * 242;
    const sx = cx + Math.cos(ang) * dist;
    const sy = cy + Math.sin(ang) * dist;
    const len = 34 + rand() * 68;
    const wid = 7 + rand() * 7;
    ctx2.save();
    ctx2.translate(sx, sy);
    ctx2.rotate(rand() * Math.PI);
    const t = rand();
    ctx2.fillStyle =
      t < 0.32 ? '#efc372' : t < 0.68 ? '#d5933d' : '#fae0a0';
    ctx2.beginPath();
    ctx2.roundRect(-len / 2, -wid / 2, len, wid, 4);
    ctx2.fill();
    // Subtle translucent baked sheen highlight
    ctx2.fillStyle = 'rgba(255, 248, 220, 0.35)';
    ctx2.fillRect(-len * 0.32, -wid * 0.25, len * 0.5, wid * 0.28);
    // Warm Ceylon cinnamon speck
    if (rand() > 0.72) {
      ctx2.fillStyle = 'rgba(84, 34, 12, 0.7)';
      ctx2.beginPath();
      ctx2.arc((rand() - 0.5) * len * 0.4, 0, 2.5, 0, Math.PI * 2);
      ctx2.fill();
    }
    ctx2.restore();
  }

  return {
    crustMap: finalizeTexture(keyCrust, c1, { wrap: true }),
    crustBump: finalizeTexture(keyCrustBump, cB, { srgb: false, wrap: true }),
    cutMap: finalizeTexture(keyCut, c2),
  };
}

/**
 * Alpha-cutout feathery Poinciana / Ficus foliage texture matching the real Rothschild boulevard trees!
 */
export function getFoliageLeafTexture() {
  const key = 'rothschild-foliage-cluster';
  if (textureCache.has(key)) return textureCache.get(key)!;

  const rand = mulberry32(777);
  const [c, ctx] = makeCanvas(512, 512);
  ctx.clearRect(0, 0, 512, 512);

  // Branch stems radiating outward
  ctx.strokeStyle = '#473c2e';
  ctx.lineWidth = 4;
  for (let b = 0; b < 9; b++) {
    const ang = (b / 9) * Math.PI * 2 + (rand() - 0.5) * 0.35;
    const len = 140 + rand() * 80;
    const ex = 256 + Math.cos(ang) * len;
    const ey = 256 + Math.sin(ang) * len;
    ctx.beginPath();
    ctx.moveTo(256, 256);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // Paired feathery leaflets along each twig (Royal Poinciana / Ficus canopy feel)
    const pairs = 11;
    for (let p = 1; p <= pairs; p++) {
      const f = p / pairs;
      const lx = 256 + Math.cos(ang) * (len * f);
      const ly = 256 + Math.sin(ang) * (len * f);
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(ang + side * (0.95 + (rand() - 0.5) * 0.25));
        const g = Math.floor(96 + rand() * 54);
        const r = Math.floor(62 + rand() * 44);
        const bl = Math.floor(38 + rand() * 24);
        ctx.fillStyle = `rgb(${r},${g},${bl})`;
        ctx.beginPath();
        ctx.ellipse(18, 0, 20 + rand() * 8, 7 + rand() * 3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  return finalizeTexture(key, c);
}

/**
 * Striped heritage Tel Aviv olive-and-cream canvas awning texture.
 */
export function getStripedAwningTexture() {
  const key = 'striped-awning-olive-cream';
  if (textureCache.has(key)) return textureCache.get(key)!;
  const [c, ctx] = makeCanvas(512, 512);
  const stripes = 8;
  const sw = 512 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#31422b' : '#f1e8d6';
    ctx.fillRect(i * sw, 0, sw, 512);
  }
  // Subtle woven linen grain
  ctx.fillStyle = 'rgba(40,34,26,0.06)';
  for (let y = 0; y < 512; y += 4) ctx.fillRect(0, y, 512, 1.5);
  return finalizeTexture(key, c, { repeat: [2, 1], wrap: true });
}

/**
 * Iconic Israeli red-and-white painted curbstone texture (from real corner_2.jpg & corner_3.jpg!).
 */
export function getIsraeliCurbTexture() {
  const key = 'telaviv-red-white-curb';
  if (textureCache.has(key)) return textureCache.get(key)!;
  const rand = mulberry32(911);
  const [c, ctx] = makeCanvas(1024, 128);
  const segs = 8;
  const w = 1024 / segs;
  for (let i = 0; i < segs; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#c33832' : '#e7e2d8';
    ctx.fillRect(i * w, 0, w, 128);
    // Stone seam between curb blocks
    ctx.fillStyle = 'rgba(40,36,32,0.45)';
    ctx.fillRect(i * w, 0, 4, 128);
  }
  // Sun-weathered street grit & slight tire scuff along bottom
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(60,55,48,0.12)' : 'rgba(245,240,230,0.09)';
    ctx.fillRect(rand() * 1024, rand() * 128, 3 + rand() * 6, 3);
  }
  return finalizeTexture(key, c, { repeat: [3, 1], wrap: true });
}

/**
 * Authentic Tel Aviv blue-and-white metal house number plaque (e.g. "12", "14", "10", "7").
 */
export function getHouseNumberTexture(num: string, streetHe?: string) {
  const key = `tlv-house-num-${num}-${streetHe ?? ''}`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#184483';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#f5f7fa';
  ctx.lineWidth = 12;
  ctx.strokeRect(14, 14, 228, 228);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 124px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(num, 128, streetHe ? 112 : 132);

  if (streetHe) {
    ctx.font = '600 32px "Heebo", sans-serif';
    ctx.fillText(streetHe, 128, 198);
  }
  return finalizeTexture(key, c);
}

/**
 * Authentic Israeli road signs seen right in corner_2.jpg (blue parking P sign & blue mandatory-turn sign).
 */
export function getIsraeliParkingSignTexture() {
  const key = 'il-parking-sign';
  if (textureCache.has(key)) return textureCache.get(key)!;
  const [c, ctx] = makeCanvas(256, 360);
  ctx.fillStyle = '#154d92';
  ctx.fillRect(0, 0, 256, 220);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 228, 192);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 130px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('P', 128, 114);
  // White Hebrew hours sub-plaque underneath
  ctx.fillStyle = '#f4f5f7';
  ctx.fillRect(0, 228, 256, 132);
  ctx.strokeStyle = '#154d92';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 236, 240, 116);
  ctx.fillStyle = '#14243c';
  ctx.font = '600 24px "Heebo", sans-serif';
  ctx.fillText('חניה בתשלום', 128, 276);
  ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('09:00 – 19:00', 128, 316);
  return finalizeTexture(key, c);
}

export function getBoulevardBikeStencilTexture() {
  const key = 'tlv-bike-stencil';
  if (textureCache.has(key)) return textureCache.get(key)!;
  const [c, ctx] = makeCanvas(512, 512);
  ctx.clearRect(0, 0, 512, 512);
  ctx.strokeStyle = 'rgba(244, 240, 232, 0.85)';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  // Left & right wheels
  ctx.beginPath();
  ctx.arc(165, 310, 58, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(348, 310, 58, 0, Math.PI * 2);
  ctx.stroke();
  // Frame
  ctx.beginPath();
  ctx.moveTo(165, 310);
  ctx.lineTo(245, 225);
  ctx.lineTo(325, 225);
  ctx.lineTo(348, 310);
  ctx.moveTo(245, 225);
  ctx.lineTo(260, 310);
  ctx.lineTo(165, 310);
  ctx.stroke();
  // Direction arrow
  ctx.beginPath();
  ctx.moveTo(140, 120);
  ctx.lineTo(370, 120);
  ctx.lineTo(328, 86);
  ctx.moveTo(370, 120);
  ctx.lineTo(328, 154);
  ctx.stroke();
  return finalizeTexture(key, c);
}

export function getChalkboardAFrameTexture() {
  const key = 'sidewalk-chalkboard';
  if (textureCache.has(key)) return textureCache.get(key)!;
  const [c, ctx] = makeCanvas(512, 768);
  ctx.fillStyle = '#242b23';
  ctx.fillRect(0, 0, 512, 768);
  ctx.strokeStyle = 'rgba(235, 225, 200, 0.35)';
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, 464, 720);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f3ebda';
  ctx.font = '700 48px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Annie’s Apples', 256, 118);

  ctx.fillStyle = '#dfb970';
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('7 UNIQUE APPLE TEAS', 256, 178);

  ctx.fillStyle = '#e8dfd0';
  ctx.font = 'italic 30px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Green Apple + Verbena', 256, 250);
  ctx.fillText('Baked Apple + Cinnamon', 256, 298);
  ctx.fillText('Smoked Apple + Black Tea', 256, 346);
  ctx.fillText('& 4 more in clear boxes inside', 256, 398);

  ctx.strokeStyle = 'rgba(223, 185, 112, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(96, 446);
  ctx.lineTo(416, 446);
  ctx.stroke();

  ctx.fillStyle = '#f5dc9f';
  ctx.font = '700 32px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Warm Shredded Apple', 256, 512);
  ctx.fillText('Crescents · ₪18', 256, 554);

  ctx.fillStyle = '#b9cba9';
  ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Next tray at 16:40', 256, 628);

  ctx.fillStyle = '#d7cdb9';
  ctx.font = '500 22px "Heebo", sans-serif';
  ctx.fillText('הרצל 14 · רוטשילד 12', 256, 692);

  return finalizeTexture(key, c);
}

export function getBotanicalWallArtTexture(variant: 1 | 2) {
  const key = `wall-art-botanical-${variant}`;
  if (textureCache.has(key)) return textureCache.get(key)!;
  const [c, ctx] = makeCanvas(512, 640);
  ctx.fillStyle = '#f3ebda';
  ctx.fillRect(0, 0, 512, 640);
  ctx.strokeStyle = 'rgba(45, 58, 39, 0.2)';
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, 456, 584);

  if (variant === 1) {
    drawAppleEmblem(ctx, 256, 290, 5.2, '#9e4438', false);
    drawAppleEmblem(ctx, 256, 290, 5.2, '#3d2a1e', true);
    ctx.fillStyle = '#33402c';
    ctx.textAlign = 'center';
    ctx.font = 'italic 32px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Malus domestica · Orchard Study', 256, 540);
  } else {
    drawAppleEmblem(ctx, 256, 280, 4.8, '#72895d', false);
    drawAppleEmblem(ctx, 256, 280, 4.8, '#2d3a27', true);
    ctx.fillStyle = '#33402c';
    ctx.textAlign = 'center';
    ctx.font = 'italic 32px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Aloysia citrodora · Tel Aviv Verbena', 256, 540);
  }
  return finalizeTexture(key, c);
}

function drawAppleEmblem(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  color: string,
  lineOnly = false
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.4;

  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.bezierCurveTo(16, -24, 28, -4, 18, 16);
  ctx.bezierCurveTo(12, 26, 4, 24, 0, 20);
  ctx.bezierCurveTo(-4, 24, -12, 26, -18, 16);
  ctx.bezierCurveTo(-28, -4, -16, -24, 0, -14);
  ctx.closePath();
  if (lineOnly) ctx.stroke();
  else ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.quadraticCurveTo(2, -26, 7, -30);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(3, -21);
  ctx.quadraticCurveTo(16, -30, 20, -19);
  ctx.quadraticCurveTo(11, -14, 3, -21);
  if (lineOnly) ctx.stroke();
  else ctx.fill();
  ctx.restore();
}

export function getFasciaSignTexture(side: 'rothschild' | 'herzl') {
  const key = `v2-sign-fascia-${side}`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const [c, ctx] = makeCanvas(2048, 384);
  ctx.fillStyle = '#293624';
  ctx.fillRect(0, 0, 2048, 384);

  ctx.strokeStyle = 'rgba(218, 188, 128, 0.5)';
  ctx.lineWidth = 5;
  ctx.strokeRect(24, 24, 2000, 336);

  drawAppleEmblem(ctx, 210, 192, 2.2, '#f3ebda', true);
  drawAppleEmblem(ctx, 1838, 192, 2.2, '#f3ebda', true);

  ctx.fillStyle = '#f5eee0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 132px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('ANNIE’S APPLES', 1024, 148);

  ctx.fillStyle = '#dfd1b3';
  ctx.font = '500 46px "Frank Ruhl Libre", "Heebo", serif';
  const sub =
    side === 'rothschild'
      ? 'APPLE TEA HOUSE  ·  תה תפוחים ומאפים  ·  ROTHSCHILD 12'
      : 'APPLE TEA HOUSE  ·  התפוחים של אנני  ·  HERZL 14';
  ctx.fillText(sub, 1024, 274);

  return finalizeTexture(key, c);
}

export function getMenuBoardTexture() {
  const key = 'v2-menu-board-nis';
  if (textureCache.has(key)) return textureCache.get(key)!;

  const [c, ctx] = makeCanvas(1600, 1100);
  ctx.fillStyle = '#f6efe0';
  ctx.fillRect(0, 0, 1600, 1100);

  ctx.strokeStyle = '#2c3926';
  ctx.lineWidth = 10;
  ctx.strokeRect(28, 28, 1544, 1044);
  ctx.strokeStyle = 'rgba(176, 134, 72, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(46, 46, 1508, 1008);

  ctx.fillStyle = '#24301f';
  ctx.textAlign = 'left';
  ctx.font = '700 58px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('ANNIE’S APPLES', 82, 124);

  ctx.textAlign = 'right';
  ctx.font = '700 48px "Frank Ruhl Libre", "Heebo", serif';
  ctx.fillText('התפוחים של אנני', 1518, 122);

  ctx.fillStyle = '#6c5a43';
  ctx.textAlign = 'center';
  ctx.font = 'italic 28px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('All apple teas steeped unsweetened · Sweeteners on the side · ₪ NIS', 800, 174);

  ctx.strokeStyle = 'rgba(45, 58, 39, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(80, 198);
  ctx.lineTo(1520, 198);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#8b3e2f';
  ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SEVEN UNIQUE APPLE TEAS', 82, 248);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#5c5346';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Cup / Pot for 2', 935, 248);

  let y = 304;
  for (const tea of APPLE_TEAS) {
    ctx.fillStyle = tea.labelTint;
    ctx.beginPath();
    ctx.arc(96, y - 8, 11, 0, Math.PI * 2);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#1f281b';
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(tea.name, 122, y);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#24301f';
    ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`₪${tea.cupPriceNis} / ₪${tea.potPriceNis}`, 935, y);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#5a5043';
    ctx.font = '500 20px "Heebo", sans-serif';
    ctx.fillText(`${tea.nameHe}  ·  ${tea.caffeine} · ${tea.tempC}°C`, 122, y + 32);

    y += 96;
  }

  ctx.strokeStyle = 'rgba(45, 58, 39, 0.2)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(972, 224);
  ctx.lineTo(972, 1015);
  ctx.stroke();

  const rx = 1004;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8b3e2f';
  ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('BAKED TODAY · מהתנור', rx, 248);

  ctx.fillStyle = '#1f281b';
  ctx.font = '700 30px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(PASTRY_INFO.name, rx, 306);
  ctx.textAlign = 'right';
  ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`₪${PASTRY_INFO.priceNis}`, 1518, 306);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#4f463a';
  ctx.font = '500 24px "Heebo", sans-serif';
  ctx.fillText(PASTRY_INFO.nameHe, rx, 346);

  ctx.font = '400 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#5c5347';
  ctx.fillText('Flaky palm-sized crescent filled', rx, 384);
  ctx.fillText('with fine baked apple shreds.', rx, 414);

  ctx.fillStyle = '#e8dcc3';
  ctx.beginPath();
  ctx.roundRect(rx, 444, 514, 58, 12);
  ctx.fill();
  ctx.fillStyle = '#2d3a27';
  ctx.font = '600 23px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Warm batch · Next tray ${PASTRY_INFO.nextBatchTime}`, rx + 20, 481);

  ctx.fillStyle = '#2d3a27';
  ctx.beginPath();
  ctx.roundRect(rx, 535, 514, 160, 16);
  ctx.fill();

  ctx.fillStyle = '#e5c88c';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('FIRST VISIT PAIRING', rx + 22, 576);

  ctx.fillStyle = '#f7f1e3';
  ctx.font = '600 27px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Apple Tea + Warm Crescent', rx + 22, 624);
  ctx.font = '500 22px "Heebo", sans-serif';
  ctx.fillStyle = '#ded4c2';
  ctx.fillText('תה תפוחים לבחירה + סהרון חם', rx + 22, 664);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#f5e2b5';
  ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`₪${PASTRY_INFO.pairingPriceNis}`, rx + 492, 636);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#2d3a27';
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('CLEAR LOOSE-LEAF BOXES', rx, 745);
  ctx.fillStyle = '#5c5346';
  ctx.font = '400 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('50g loose-leaf · ₪52 – ₪62', rx, 780);
  ctx.fillText('Ask for a complimentary taste sip.', rx, 810);

  ctx.strokeStyle = 'rgba(45, 58, 39, 0.2)';
  ctx.beginPath();
  ctx.moveTo(rx, 850);
  ctx.lineTo(1518, 850);
  ctx.stroke();

  ctx.fillStyle = '#6c6255';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('ALSO POURING QUIETLY · COFFEE', rx, 892);

  let cy = 934;
  for (const item of MODEST_COFFEE_MENU) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#4f463b';
    ctx.font = '500 23px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${item.name} · ${item.nameHe}`, rx, cy);
    ctx.textAlign = 'right';
    ctx.fillText(`₪${item.priceNis}`, 1518, cy);
    cy += 34;
  }

  return finalizeTexture(key, c);
}

export function getNextBatchCardTexture() {
  const key = 'v2-next-batch-1640';
  if (textureCache.has(key)) return textureCache.get(key)!;
  const [c, ctx] = makeCanvas(512, 320);
  ctx.fillStyle = '#f6efe0';
  ctx.fillRect(0, 0, 512, 320);
  ctx.strokeStyle = '#313f2b';
  ctx.lineWidth = 8;
  ctx.strokeRect(16, 16, 480, 288);
  ctx.fillStyle = '#8b3e2f';
  ctx.textAlign = 'center';
  ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('FRESH FROM THE OVEN', 256, 74);
  ctx.fillStyle = '#1f281b';
  ctx.font = '700 58px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Next batch at 16:40', 256, 162);
  ctx.fillStyle = '#3b4a34';
  ctx.font = '600 32px "Heebo", sans-serif';
  ctx.fillText('נגלה חמה הבאה ב-16:40', 256, 236);
  return finalizeTexture(key, c);
}

export function getStreetSignTexture(hebrew: string, english: string, arabic: string, numRange?: string) {
  const key = `v2-tlv-street-${english}`;
  if (textureCache.has(key)) return textureCache.get(key)!;
  const [c, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = '#f8f9fb';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#164686';
  ctx.lineWidth = 18;
  ctx.strokeRect(14, 14, 484, 228);

  ctx.fillStyle = '#123668';
  ctx.textAlign = 'center';
  ctx.font = '700 58px "Heebo", sans-serif';
  ctx.fillText(hebrew, 256, 92);

  ctx.font = '600 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(english, 256, 152);

  ctx.font = '500 26px sans-serif';
  ctx.fillStyle = '#2b528c';
  ctx.fillText(arabic, 256, 198);

  if (numRange) {
    ctx.fillStyle = '#164686';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(numRange, 474, 54);
  }
  return finalizeTexture(key, c);
}

export function getSleeveOuterTexture() {
  const key = 'v2-sleeve-outer-ivory';
  if (textureCache.has(key)) return textureCache.get(key)!;
  const rand = mulberry32(808);
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#f4ecdb';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(182,168,142,0.12)' : 'rgba(255,252,245,0.22)';
    ctx.fillRect(rand() * 512, rand() * 512, 2 + rand() * 5, 1.5);
  }
  drawAppleEmblem(ctx, 256, 260, 1.65, 'rgba(155, 140, 116, 0.55)', true);
  return finalizeTexture(key, c);
}

export function getSleeveInnerFlapTexture() {
  const key = 'v2-sleeve-inner-sweet-is-optional';
  if (textureCache.has(key)) return textureCache.get(key)!;
  const rand = mulberry32(909);
  const [c, ctx] = makeCanvas(768, 384);
  ctx.fillStyle = '#f6efe0';
  ctx.fillRect(0, 0, 768, 384);
  for (let i = 0; i < 1200; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(182,168,142,0.11)' : 'rgba(255,253,248,0.2)';
    ctx.fillRect(rand() * 768, rand() * 384, 3, 1.5);
  }
  ctx.fillStyle = '#222b1d';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'italic 600 72px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Sweet is optional.', 384, 198);
  return finalizeTexture(key, c);
}

export function getSteamPuffTexture() {
  const key = 'v2-fx-steam-puff';
  if (textureCache.has(key)) return textureCache.get(key)!;
  const [c, ctx] = makeCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(255, 250, 240, 0.55)');
  g.addColorStop(0.45, 'rgba(255, 248, 236, 0.22)');
  g.addColorStop(1, 'rgba(255, 248, 236, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return finalizeTexture(key, c);
}

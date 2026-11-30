import { useMemo } from 'react';
import * as THREE from 'three';
import { usePbrSet } from '../textures/pbrAssets';
import {
  getBoulevardBikeStencilTexture,
  getChalkboardAFrameTexture,
  getFasciaSignTexture,
  getFoliageLeafTexture,
  getHouseNumberTexture,
  getIsraeliCurbTexture,
  getIsraeliParkingSignTexture,
  getNextBatchCardTexture,
  getStreetSignTexture,
  getStripedAwningTexture,
  getTelAvivBalatotTextures,
  getTravertineTexture,
} from '../textures/proceduralTextures';

interface ArchitectureProps {
  cutaway: boolean;
}

const OLIVE_HEX = '#2a3925';
const BRASS_HEX = '#c09a54';
const DARK_IRON = '#252825';

/**
 * Realistic spreading Tel Aviv Royal Poinciana / Ficus boulevard tree
 * built from branching bark-textured trunks + layered feathery alpha-cutout leaf cards
 * (matching the real umbrella canopy in Herzl & Rothschild photos!).
 */
function TelAvivBoulevardTree({
  position,
  scale = 1,
  seed = 0,
  barkMat,
  leafMat,
}: {
  position: [number, number, number];
  scale?: number;
  seed?: number;
  barkMat: THREE.Material;
  leafMat: THREE.Material;
}) {
  // Multi-layered wide spreading umbrella foliage clusters
  const canopyClusters = useMemo(() => {
    const arr: { pos: [number, number, number]; rot: [number, number, number]; s: number }[] = [];
    const ringCount = 12;
    for (let i = 0; i < ringCount; i++) {
      const ang = (i / ringCount) * Math.PI * 2 + seed * 0.7;
      const dist = 1.05 + (i % 3) * 0.65;
      const h = 3.55 + (i % 2) * 0.45 + (dist < 1.3 ? 0.45 : 0);
      arr.push({
        pos: [Math.cos(ang) * dist, h, Math.sin(ang) * dist],
        rot: [
          -Math.PI / 2 + (Math.sin(ang + seed) * 0.35),
          ang,
          Math.cos(ang) * 0.25,
        ],
        s: 2.3 + (i % 3) * 0.45,
      });
    }
    // Crown cap layers
    arr.push(
      { pos: [0, 4.35, 0], rot: [-Math.PI / 2 + 0.12, seed, 0.1], s: 3.1 },
      { pos: [0.35, 4.05, -0.3], rot: [-Math.PI / 2 - 0.16, seed + 1.1, -0.1], s: 2.8 },
      { pos: [-0.45, 3.85, 0.45], rot: [-Math.PI / 2 + 0.18, seed + 2.2, 0.12], s: 2.7 },
      // Vertical depth leaf curtains so canopy looks lush from street eye height
      { pos: [1.3, 3.45, 0.2], rot: [0.35, 0.5 + seed, 0], s: 2.1 },
      { pos: [-1.2, 3.4, -0.4], rot: [-0.3, 1.8 + seed, 0], s: 2.1 },
      { pos: [0.2, 3.5, 1.3], rot: [0.25, 2.7 + seed, 0], s: 2.1 },
      { pos: [-0.2, 3.5, -1.3], rot: [-0.28, 0.2 + seed, 0], s: 2.1 }
    );
    return arr;
  }, [seed]);

  return (
    <group position={position} scale={scale}>
      {/* Main gnarled trunk */}
      <mesh position={[0, 1.45, 0]} rotation={[0.04, seed, -0.03]} material={barkMat} castShadow receiveShadow>
        <cylinderGeometry args={[0.2, 0.32, 2.9, 10]} />
      </mesh>
      {/* Spreading major limbs reaching into umbrella crown */}
      {[
        { pos: [0.55, 2.85, 0.32], rot: [0.42, 0, -0.58], len: 1.55 },
        { pos: [-0.58, 2.9, -0.24], rot: [-0.36, 0, 0.62], len: 1.55 },
        { pos: [0.18, 2.95, -0.58], rot: [-0.58, 0, -0.22], len: 1.45 },
        { pos: [-0.22, 2.85, 0.56], rot: [0.56, 0, 0.24], len: 1.45 },
      ].map((b, bi) => (
        <mesh
          key={`limb-${bi}`}
          position={b.pos as [number, number, number]}
          rotation={b.rot as [number, number, number]}
          material={barkMat}
          castShadow
        >
          <cylinderGeometry args={[0.08, 0.15, b.len, 8]} />
        </mesh>
      ))}
      {/* Feathery layered canopy planes casting genuine dappled sunlight */}
      {canopyClusters.map((c, ci) => (
        <mesh
          key={`leaf-${ci}`}
          position={c.pos}
          rotation={c.rot}
          material={leafMat}
          castShadow
        >
          <planeGeometry args={[c.s, c.s]} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Charming Parisian/Tel Aviv outdoor marble & brass bistro table + 2 woven rattan café chairs
 */
function OutdoorBistroSet({
  position,
  rotationY = 0,
  marbleTex,
  leafMat,
}: {
  position: [number, number, number];
  rotationY?: number;
  marbleTex: THREE.Texture;
  leafMat: THREE.Material;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Honed round marble top with aged brass rim */}
      <mesh position={[0, 0.73, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.35, 0.35, 0.026, 28]} />
        <meshStandardMaterial map={marbleTex} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.73, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.352, 0.012, 10, 32]} />
        <meshStandardMaterial color={BRASS_HEX} metalness={0.86} roughness={0.28} />
      </mesh>
      {/* Classic black cast-iron bistro pedestal & tripod feet */}
      <mesh position={[0, 0.37, 0]} castShadow>
        <cylinderGeometry args={[0.028, 0.036, 0.7, 12]} />
        <meshStandardMaterial color={DARK_IRON} metalness={0.55} roughness={0.45} />
      </mesh>
      {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, i) => (
        <mesh key={`ft-${i}`} position={[Math.cos(ang) * 0.13, 0.04, Math.sin(ang) * 0.13]} rotation={[0, -ang, 0.25]}>
          <boxGeometry args={[0.24, 0.028, 0.034]} />
          <meshStandardMaterial color={DARK_IRON} metalness={0.55} roughness={0.45} />
        </mesh>
      ))}
      {/* Brass bag hook under table rim */}
      <mesh position={[0.26, 0.695, 0]}>
        <torusGeometry args={[0.018, 0.005, 8, 14, Math.PI * 1.3]} />
        <meshStandardMaterial color={BRASS_HEX} metalness={0.88} roughness={0.26} />
      </mesh>

      {/* Inviting stoneware tea cup + small rosemary herb sprig in terracotta bud vase */}
      <mesh position={[-0.09, 0.77, -0.04]} castShadow>
        <cylinderGeometry args={[0.038, 0.03, 0.06, 16]} />
        <meshStandardMaterial color="#f5efe2" roughness={0.28} />
      </mesh>
      <mesh position={[0.1, 0.785, 0.06]} castShadow>
        <cylinderGeometry args={[0.02, 0.028, 0.09, 14]} />
        <meshStandardMaterial color="#b96d4b" roughness={0.62} />
      </mesh>
      {[0, Math.PI / 3, (2 * Math.PI) / 3].map((r, ri) => (
        <mesh key={`sprig-${ri}`} position={[0.1, 0.87, 0.06]} rotation={[0.15, r, 0]} material={leafMat}>
          <planeGeometry args={[0.13, 0.13]} />
        </mesh>
      ))}

      {/* Two bentwood & woven rattan bistro chairs (fully grounded uprights + vertical woven cane back!) */}
      {[-0.56, 0.56].map((cx, idx) => (
        <group key={`bc-${idx}`} position={[cx, 0, idx === 0 ? -0.06 : 0.06]} rotation={[0, idx === 0 ? Math.PI / 2 - 0.18 : -Math.PI / 2 + 0.15, 0]}>
          {[
            [-0.16, -0.16],
            [0.16, -0.16],
            [-0.16, 0.16],
            [0.16, 0.16],
          ].map(([lx, lz], li) => (
            <mesh key={`bl-${li}`} position={[lx, 0.225, lz]} castShadow>
              <cylinderGeometry args={[0.013, 0.011, 0.45, 8]} />
              <meshStandardMaterial color="#a47c48" roughness={0.55} />
            </mesh>
          ))}
          {/* Woven rattan/cream seat */}
          <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.2, 0.19, 0.03, 20]} />
            <meshStandardMaterial color="#d8c39b" roughness={0.78} />
          </mesh>
          {/* Bentwood backrest upright stiles connecting seat cleanly up to arched top rail */}
          {[-0.172, 0.172].map((bx, bi) => (
            <mesh key={`bs-${bi}`} position={[bx, 0.585, -0.175]} rotation={[-0.08, 0, 0]} castShadow>
              <cylinderGeometry args={[0.014, 0.014, 0.28, 8]} />
              <meshStandardMaterial color="#9e7442" roughness={0.52} />
            </mesh>
          ))}
          {/* Curved Parisian rattan arched backrest + vertical woven olive cane insert */}
          <mesh position={[0, 0.71, -0.185]} rotation={[-0.08, 0, 0]} castShadow>
            <torusGeometry args={[0.172, 0.015, 8, 22, Math.PI]} />
            <meshStandardMaterial color="#9e7442" roughness={0.52} />
          </mesh>
          <mesh position={[0, 0.69, -0.185]} rotation={[Math.PI / 2 - 0.08, 0, 0]}>
            <cylinderGeometry args={[0.15, 0.15, 0.014, 18]} />
            <meshStandardMaterial color="#3c4c34" roughness={0.8} />
          </mesh>
          {/* Lower horizontal rung tying backrest stiles cleanly */}
          <mesh position={[0, 0.56, -0.172]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.01, 0.01, 0.34, 8]} />
            <meshStandardMaterial color="#9e7442" roughness={0.52} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Terracotta sidewalk herb planter box overflowing with feathery rosemary, olive & jasmine foliage cards
 */
function SidewalkHerbPlanter({
  position,
  rotationY = 0,
  leafMat,
}: {
  position: [number, number, number];
  rotationY?: number;
  leafMat: THREE.Material;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.92, 0.44, 0.34]} />
        <meshStandardMaterial color="#b36848" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.44, 0]}>
        <boxGeometry args={[0.96, 0.05, 0.38]} />
        <meshStandardMaterial color="#a75e3f" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.44, 0]}>
        <boxGeometry args={[0.84, 0.03, 0.26]} />
        <meshStandardMaterial color="#4a3a2a" roughness={0.96} />
      </mesh>
      {/* Realistic upright leafy rosemary & lemon-verbena foliage clusters (zero smooth green spheres!) */}
      {[-0.32, -0.12, 0.1, 0.3].map((hx, i) => (
        <group key={`hb-${i}`} position={[hx, 0.62 + (i % 2) * 0.05, i % 2 === 0 ? 0.02 : -0.02]}>
          {[0, Math.PI / 3, (2 * Math.PI) / 3].map((rot, ri) => (
            <mesh
              key={`hc-${ri}`}
              rotation={[(ri - 1) * 0.18, rot + i * 0.5, 0]}
              material={leafMat}
              castShadow
            >
              <planeGeometry args={[0.42, 0.42]} />
            </mesh>
          ))}
          <mesh rotation={[-Math.PI / 2 + 0.15, i, 0]} position={[0, 0.08, 0]} material={leafMat}>
            <planeGeometry args={[0.38, 0.38]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Parked Tel Aviv city bicycle with spoked wheel feel & woven wicker basket
 */
function ParkedBicycle({ position, rotationY = 0, color = '#3c5a6e' }: { position: [number, number, number]; rotationY?: number; color?: string }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Front & rear tires */}
      {[-0.52, 0.52].map((wx, wi) => (
        <group key={`wh-${wi}`} position={[wx, 0.34, 0]}>
          <mesh castShadow>
            <torusGeometry args={[0.32, 0.025, 10, 26]} />
            <meshStandardMaterial color="#252525" roughness={0.85} />
          </mesh>
          <mesh>
            <torusGeometry args={[0.29, 0.008, 8, 24]} />
            <meshStandardMaterial color="#c6cac7" metalness={0.85} roughness={0.25} />
          </mesh>
        </group>
      ))}
      {/* Step-through frame tubes */}
      <mesh position={[0, 0.52, 0]} rotation={[0, 0, -0.18]} castShadow>
        <cylinderGeometry args={[0.016, 0.016, 0.78, 8]} />
        <meshStandardMaterial color={color} metalness={0.45} roughness={0.35} />
      </mesh>
      <mesh position={[-0.28, 0.62, 0]} rotation={[0, 0, 0.35]} castShadow>
        <cylinderGeometry args={[0.015, 0.015, 0.62, 8]} />
        <meshStandardMaterial color={color} metalness={0.45} roughness={0.35} />
      </mesh>
      <mesh position={[0.42, 0.64, 0]} rotation={[0, 0, 0.22]} castShadow>
        <cylinderGeometry args={[0.015, 0.015, 0.66, 8]} />
        <meshStandardMaterial color={color} metalness={0.45} roughness={0.35} />
      </mesh>
      {/* Leather saddle & curved handlebars */}
      <mesh position={[-0.22, 0.92, 0]} castShadow>
        <boxGeometry args={[0.22, 0.045, 0.13]} />
        <meshStandardMaterial color="#754728" roughness={0.62} />
      </mesh>
      <mesh position={[0.36, 0.96, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.46, 8]} />
        <meshStandardMaterial color="#bfc3c0" metalness={0.85} roughness={0.25} />
      </mesh>
      {/* Woven wicker front basket */}
      <mesh position={[0.56, 0.84, 0]} castShadow>
        <boxGeometry args={[0.22, 0.2, 0.28]} />
        <meshStandardMaterial color="#ba945c" roughness={0.86} />
      </mesh>
    </group>
  );
}

export function ArchitectureAndStreet({ cutaway }: ArchitectureProps) {
  // Real photoscanned CC0 PBR texture sets from Poly Haven!
  const plasterPbr = usePbrSet('painted_plaster_wall', [1.4, 1.4]);
  const oakPbr = usePbrSet('oak_veneer_01', [2, 2]);
  const paversPbr = usePbrSet('concrete_pavers_02', [16, 20]);
  const asphaltPbr = usePbrSet('asphalt_02', [14, 14]);
  const barkPbr = usePbrSet('bark_brown_02', [1, 3]);

  // High-DPI bespoke Tel Aviv architectural & signage textures
  const balatot = useMemo(() => getTelAvivBalatotTextures(), []);
  const marbleTex = useMemo(() => getTravertineTexture(), []);
  const foliageTex = useMemo(() => getFoliageLeafTexture(), []);
  const awningTex = useMemo(() => getStripedAwningTexture(), []);
  const curbTex = useMemo(() => getIsraeliCurbTexture(), []);
  const bikeStencilTex = useMemo(() => getBoulevardBikeStencilTexture(), []);
  const parkingSignTex = useMemo(() => getIsraeliParkingSignTexture(), []);
  const chalkboardTex = useMemo(() => getChalkboardAFrameTexture(), []);
  const rothschildSign = useMemo(() => getFasciaSignTexture('rothschild'), []);
  const herzlSign = useMemo(() => getFasciaSignTexture('herzl'), []);
  const nextBatchTex = useMemo(() => getNextBatchCardTexture(), []);

  // Authentic Tel Aviv street signs & real house numbers (Rothschild 12, Herzl 14, neighbors 10, 7, 16)
  const rothschildStreetSign = useMemo(
    () => getStreetSignTexture('שד׳ רוטשילד', 'Rothschild Blvd', 'جادّة روتشيلد', '10–14'),
    []
  );
  const herzlStreetSign = useMemo(
    () => getStreetSignTexture('הרצל', 'Herzl St', 'شارع هرتسل', '12–16'),
    []
  );
  const num12Tex = useMemo(() => getHouseNumberTexture('12', 'רוטשילד'), []);
  const num14Tex = useMemo(() => getHouseNumberTexture('14', 'הרצל'), []);
  const num10Tex = useMemo(() => getHouseNumberTexture('10', 'רוטשילד'), []);
  const num16Tex = useMemo(() => getHouseNumberTexture('16', 'הרצל'), []);
  const num7Tex = useMemo(() => getHouseNumberTexture('7', 'רוטשילד'), []);

  const wallMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: plasterPbr.map,
        normalMap: plasterPbr.normalMap,
        normalScale: new THREE.Vector2(0.55, 0.55),
        roughnessMap: plasterPbr.roughnessMap,
        color: '#f3ead9',
        roughness: 0.92,
      }),
    [plasterPbr]
  );

  const oliveMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: OLIVE_HEX,
        roughness: 0.5,
        metalness: 0.08,
      }),
    []
  );

  const oakMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: oakPbr.map,
        normalMap: oakPbr.normalMap,
        normalScale: new THREE.Vector2(0.4, 0.4),
        roughnessMap: oakPbr.roughnessMap,
        color: '#d4a66d',
        roughness: 0.62,
      }),
    [oakPbr]
  );

  const barkMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: barkPbr.map,
        normalMap: barkPbr.normalMap,
        roughnessMap: barkPbr.roughnessMap,
        color: '#7a6856',
        roughness: 0.94,
      }),
    [barkPbr]
  );

  const leafMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: foliageTex,
        alphaTest: 0.35,
        side: THREE.DoubleSide,
        roughness: 0.78,
        color: '#b8c99b',
      }),
    [foliageTex]
  );

  const glassMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#f2f8f5',
        transparent: true,
        opacity: 0.17,
        roughness: 0.05,
        metalness: 0.05,
        reflectivity: 0.9,
        depthWrite: false,
      }),
    []
  );

  // Real spreading Poinciana & Ficus double-row along Rothschild Boulevard (matched to corner_2.jpg!)
  const boulevardTrees: { pos: [number, number, number]; scale: number; seed: number }[] = [
    { pos: [-10.6, -0.04, -3.5], scale: 1.05, seed: 1.1 },
    { pos: [-10.6, -0.04, 1.8], scale: 1.12, seed: 2.3 },
    { pos: [-10.6, -0.04, 9.6], scale: 1.02, seed: 3.7 },
    { pos: [-10.6, -0.04, 15.8], scale: 1.08, seed: 4.5 },
    { pos: [-16.6, -0.04, -2.0], scale: 1.1, seed: 5.2 },
    { pos: [-16.6, -0.04, 4.4], scale: 1.15, seed: 6.4 },
    { pos: [-16.6, -0.04, 11.4], scale: 1.06, seed: 7.8 },
  ];

  // Warm café string-light bulbs along both outdoor awnings
  const rothschildBulbs = [-1.4, -0.6, 0.2, 1.0, 1.8, 2.6, 3.4];
  const herzlBulbs = [0.6, 1.4, 2.2, 3.0, 3.8, 4.6];

  return (
    <group name="architecture-and-street">
      {/* === WALKABLE FLOOR / SIDEWALK CLICK SURFACE (enables intuitive human tap-to-walk!) === */}
      <mesh
        name="walkable-surface"
        position={[1.5, 0.008, 5.5]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={false}
      >
        <planeGeometry args={[28, 28]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* === 9.0m x 7.0m INTERIOR TEL AVIV BALATOT PATTERNED CEMENT TILE FLOOR === */}
      <mesh position={[4.5, 0.004, 3.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9.0, 7.0]} />
        <meshStandardMaterial
          map={balatot.map}
          bumpMap={balatot.bumpMap}
          bumpScale={0.012}
          roughness={0.58}
          metalness={0.04}
        />
      </mesh>
      {/* Warm limestone entry threshold step at Rothschild doorway */}
      <mesh position={[-0.08, -0.018, 5.25]} receiveShadow>
        <boxGeometry args={[0.28, 0.044, 1.56]} />
        <meshStandardMaterial map={marbleTex} roughness={0.68} />
      </mesh>

      {/* === EXTERIOR PHOTOSCANNED TEL AVIV SIDEWALK PAVERS & RED-WHITE CURBS === */}
      {/* Extended continuous sidewalk slab running past Rothschild #10 north & Herzl #16 east */}
      <mesh position={[4.2, -0.09, 0.8]} receiveShadow>
        <boxGeometry args={[16.5, 0.1, 20.8]} />
        <meshStandardMaterial
          map={paversPbr.map}
          normalMap={paversPbr.normalMap}
          normalScale={new THREE.Vector2(0.7, 0.7)}
          roughnessMap={paversPbr.roughnessMap}
          color="#ddd3c4"
          roughness={0.86}
        />
      </mesh>

      {/* Authentic Israeli Red-and-White Painted Curbstones (individual concrete blocks so top & sides align crisply!) */}
      {Array.from({ length: 24 }).map((_, ci) => (
        <mesh key={`cr-${ci}`} position={[-4.04, -0.095, -9.2 + ci * 0.88]} receiveShadow>
          <boxGeometry args={[0.2, 0.16, 0.86]} />
          <meshStandardMaterial color={ci % 2 === 0 ? '#c33832' : '#e6e1d7'} roughness={0.86} />
        </mesh>
      ))}
      {Array.from({ length: 18 }).map((_, ci) => (
        <mesh key={`ch-${ci}`} position={[-3.5 + ci * 0.88, -0.095, 11.24]} receiveShadow>
          <boxGeometry args={[0.86, 0.16, 0.2]} />
          <meshStandardMaterial color={ci % 2 === 0 ? '#c33832' : '#e6e1d7'} roughness={0.86} />
        </mesh>
      ))}

      {/* Brushed-Silver Cylindrical Tel Aviv Sidewalk Bollards (straight from corner_2.jpg & corner_3.jpg!) */}
      {[
        [-3.65, 10.6],
        [-2.2, 10.85],
        [-0.6, 10.85],
        [-3.65, 8.9],
        [-3.65, 7.1],
      ].map(([bx, bz], bi) => (
        <mesh key={`bollard-${bi}`} position={[bx, 0.26, bz]} castShadow receiveShadow>
          <cylinderGeometry args={[0.095, 0.095, 0.62, 16]} />
          <meshStandardMaterial color="#c4c8cb" metalness={0.78} roughness={0.28} />
        </mesh>
      ))}

      {/* === PHOTOSCANNED DARK TEL AVIV ASPHALT ROADWAY + CROSSWALKS + MANHOLE === */}
      <mesh position={[-4.0, -0.18, 7.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[56, 52]} />
        <meshStandardMaterial
          map={asphaltPbr.map}
          normalMap={asphaltPbr.normalMap}
          roughnessMap={asphaltPbr.roughnessMap}
          color="#6d6c69"
          roughness={0.94}
        />
      </mesh>
      {/* White zebra crosswalk stripes across Rothschild & Herzl */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh key={`cw-r-${i}`} position={[-6.8, -0.172, 7.0 + i * 0.72]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.0, 0.36]} />
          <meshStandardMaterial color="#e5e0d5" roughness={0.9} />
        </mesh>
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={`cw-h-${i}`} position={[-2.2 + i * 0.78, -0.172, 13.8]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.38, 2.8]} />
          <meshStandardMaterial color="#e5e0d5" roughness={0.9} />
        </mesh>
      ))}
      {/* Cast-iron street manhole cover in intersection */}
      <mesh position={[-5.2, -0.17, 12.1]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.38, 22]} />
        <meshStandardMaterial color="#4a4946" metalness={0.6} roughness={0.65} />
      </mesh>

      {/* === ROTHSCHILD CENTRAL PEDESTRIAN BOULEVARD MEDIAN (MATCHED TO corner_2.jpg & corner_3.jpg!) === */}
      <group position={[-13.6, -0.09, 6.2]}>
        {/* Paver-clad wide promenade median */}
        <mesh receiveShadow>
          <boxGeometry args={[8.2, 0.14, 38]} />
          <meshStandardMaterial
            map={paversPbr.map}
            normalMap={paversPbr.normalMap}
            roughnessMap={paversPbr.roughnessMap}
            color="#d8cebe"
            roughness={0.86}
          />
        </mesh>
        {/* Red-and-white curb edge wrapping the boulevard median */}
        <mesh position={[4.15, -0.01, 0]}>
          <boxGeometry args={[0.18, 0.16, 38.1]} />
          <meshStandardMaterial map={curbTex} roughness={0.86} />
        </mesh>
        {/* Silver Tel Aviv bollards along the boulevard corner apron */}
        {[-3.2, -1.6, 0, 1.6, 3.2].map((bx, i) => (
          <mesh key={`mb-${i}`} position={[bx, 0.34, 4.4]} castShadow>
            <cylinderGeometry args={[0.095, 0.095, 0.62, 16]} />
            <meshStandardMaterial color="#c4c8cb" metalness={0.78} roughness={0.28} />
          </mesh>
        ))}
        {/* Authentic white painted bicycle icons & arrows directly on the boulevard pavers */}
        <mesh position={[-0.6, 0.076, 3.1]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.6, 1.6]} />
          <meshBasicMaterial map={bikeStencilTex} transparent opacity={0.82} />
        </mesh>
        <mesh position={[1.1, 0.076, -3.5]} rotation={[-Math.PI / 2, 0, Math.PI]}>
          <planeGeometry args={[1.6, 1.6]} />
          <meshBasicMaterial map={bikeStencilTex} transparent opacity={0.82} />
        </mesh>

        {/* Classic dark-wood & cast-iron Tel Aviv boulevard benches under the trees */}
        {[-0.6, 12.2].map((bz, bi) => (
          <group key={`tlvb-${bi}`} position={[-2.2, 0.07, bz]} rotation={[0, Math.PI / 2, 0]}>
            <mesh position={[0, 0.42, 0]} castShadow>
              <boxGeometry args={[1.75, 0.06, 0.44]} />
              <meshStandardMaterial color="#5c3e26" roughness={0.72} />
            </mesh>
            <mesh position={[0, 0.74, -0.2]} rotation={[-0.18, 0, 0]} castShadow>
              <boxGeometry args={[1.75, 0.34, 0.05]} />
              <meshStandardMaterial color="#5c3e26" roughness={0.72} />
            </mesh>
            {[-0.74, 0.74].map((lx, li) => (
              <mesh key={`lbl-${li}`} position={[lx, 0.22, 0]}>
                <boxGeometry args={[0.06, 0.44, 0.42]} />
                <meshStandardMaterial color={DARK_IRON} metalness={0.55} roughness={0.5} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* === TEL AVIV'S 1910 FIRST KIOSK REPLICA (ACROSS ROTHSCHILD — MATCHED TO corner_1/2/3.jpg!) === */}
      <group position={[-12.9, -0.02, 7.1]} name="tel-aviv-first-kiosk">
        {/* Hexagonal stepped white stone plinth */}
        <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.08, 2.16, 0.2, 6]} />
          <meshStandardMaterial color="#e8e3d9" roughness={0.8} />
        </mesh>
        {/* Lower recessed serving base wall */}
        <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.78, 1.78, 0.85, 6]} />
          <meshStandardMaterial color="#f2eee6" roughness={0.76} />
        </mesh>
        {/* Serving counter ledge */}
        <mesh position={[0, 1.0, 0]} castShadow>
          <cylinderGeometry args={[1.94, 1.9, 0.08, 6]} />
          <meshStandardMaterial color="#f6f3ec" roughness={0.52} />
        </mesh>
        {/* Six iconic white Doric corner columns! */}
        {[0, 1, 2, 3, 4, 5].map((ci) => {
          const ang = (ci * Math.PI) / 3 + Math.PI / 6;
          const x = Math.cos(ang) * 1.78;
          const z = Math.sin(ang) * 1.78;
          return (
            <group key={`kcol-${ci}`} position={[x, 1.72, z]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.11, 0.13, 1.48, 14]} />
                <meshStandardMaterial color="#f4f1ea" roughness={0.68} />
              </mesh>
              <mesh position={[0, 0.74, 0]}>
                <boxGeometry args={[0.28, 0.08, 0.28]} />
                <meshStandardMaterial color="#f4f1ea" roughness={0.68} />
              </mesh>
            </group>
          );
        })}
        {/* Warm lit kiosk interior core */}
        <mesh position={[0, 1.7, 0]}>
          <cylinderGeometry args={[1.2, 1.2, 1.4, 6]} />
          <meshStandardMaterial color="#f4e6c8" emissive="#ffcb7d" emissiveIntensity={0.35} roughness={0.8} />
        </mesh>
        {/* White molded upper cornice fascia */}
        <mesh position={[0, 2.58, 0]} castShadow>
          <cylinderGeometry args={[2.02, 1.96, 0.34, 6]} />
          <meshStandardMaterial color="#f5f3ee" roughness={0.7} />
        </mesh>
        {/* Iconic light silver-gray standing-seam hexagonal roof & tall finial spire */}
        <mesh position={[0, 3.3, 0]} castShadow>
          <coneGeometry args={[2.22, 1.12, 6]} />
          <meshStandardMaterial color="#c9cdcc" metalness={0.42} roughness={0.44} />
        </mesh>
        <mesh position={[0, 4.18, 0]} castShadow>
          <cylinderGeometry args={[0.025, 0.04, 0.72, 8]} />
          <meshStandardMaterial color="#d2d5d5" metalness={0.65} roughness={0.32} />
        </mesh>
        {/* Angled white sun awnings around kiosk */}
        {[0, 1, 2].map((ai) => {
          const ang = ai * (Math.PI / 3) - Math.PI / 6;
          return (
            <mesh
              key={`kaw-${ai}`}
              position={[Math.cos(ang) * 2.1, 2.24, Math.sin(ang) * 2.1]}
              rotation={[0, -ang + Math.PI / 2, 0]}
              castShadow
            >
              <boxGeometry args={[1.38, 0.04, 0.65]} />
              <meshStandardMaterial color="#f6f4ee" roughness={0.85} />
            </mesh>
          );
        })}
        {/* Rattan Parisian bar stools around kiosk counter */}
        {[0.3, 0.9, 1.6, 2.4].map((ang, si) => (
          <group key={`kst-${si}`} position={[Math.cos(ang) * 2.12, 0, Math.sin(ang) * 2.12]}>
            <mesh position={[0, 0.34, 0]}>
              <cylinderGeometry args={[0.02, 0.02, 0.68, 8]} />
              <meshStandardMaterial color="#a67c46" roughness={0.55} />
            </mesh>
            <mesh position={[0, 0.68, 0]} castShadow>
              <cylinderGeometry args={[0.17, 0.16, 0.03, 14]} />
              <meshStandardMaterial color="#d2ba8e" roughness={0.78} />
            </mesh>
          </group>
        ))}
      </group>

      {/* === REAL TEL AVIV TRAFFIC LIGHT & STREETLAMP POLE (MATCHED TO corner_2.jpg!) === */}
      <group position={[-9.55, -0.04, 10.6]} name="telaviv-traffic-pole">
        {/* Galvanized silver pole */}
        <mesh position={[0, 2.45, 0]} castShadow>
          <cylinderGeometry args={[0.075, 0.095, 4.9, 12]} />
          <meshStandardMaterial color="#aeb3b6" metalness={0.7} roughness={0.38} />
        </mesh>
        {/* Dual modern rectangular Tel Aviv streetlamp heads on T-bar */}
        <mesh position={[0, 4.88, 0]}>
          <boxGeometry args={[0.88, 0.1, 0.16]} />
          <meshStandardMaterial color="#b5babd" metalness={0.65} roughness={0.38} />
        </mesh>
        {[-0.38, 0.38].map((lx, i) => (
          <mesh key={`slh-${i}`} position={[lx, 4.84, 0]}>
            <boxGeometry args={[0.32, 0.12, 0.24]} />
            <meshStandardMaterial color="#cfd3d5" roughness={0.45} />
          </mesh>
        ))}
        {/* Three-lens traffic light housing */}
        <mesh position={[0, 3.05, 0.18]} castShadow>
          <boxGeometry args={[0.28, 0.82, 0.22]} />
          <meshStandardMaterial color="#27292a" roughness={0.5} />
        </mesh>
        <mesh position={[0, 3.3, 0.3]}>
          <circleGeometry args={[0.085, 16]} />
          <meshStandardMaterial color="#402020" roughness={0.4} />
        </mesh>
        <mesh position={[0, 3.05, 0.3]}>
          <circleGeometry args={[0.085, 16]} />
          <meshStandardMaterial color="#40361c" roughness={0.4} />
        </mesh>
        <mesh position={[0, 2.8, 0.3]}>
          <circleGeometry args={[0.085, 16]} />
          <meshStandardMaterial color="#34e2a8" emissive="#25db9f" emissiveIntensity={1.6} />
        </mesh>
        {/* Iconic Israeli Blue Circular Mandatory-Turn Sign */}
        <mesh position={[0, 3.74, 0.12]}>
          <cylinderGeometry args={[0.24, 0.24, 0.025, 24]} />
          <meshStandardMaterial color="#18539c" roughness={0.35} />
        </mesh>
      </group>

      {/* Israeli Blue-and-White "P" Parking Sign along Herzl curb */}
      <group position={[8.6, -0.04, 10.65]}>
        <mesh position={[0, 1.3, 0]} castShadow>
          <cylinderGeometry args={[0.032, 0.032, 2.6, 10]} />
          <meshStandardMaterial color="#adb2b5" metalness={0.72} roughness={0.35} />
        </mesh>
        <mesh position={[0, 2.25, 0.04]}>
          <boxGeometry args={[0.38, 0.54, 0.025]} />
          <meshStandardMaterial map={parkingSignTex} roughness={0.38} />
        </mesh>
      </group>

      {/* === REALISTIC SPREADING POINCIANA & FICUS BOULEVARD TREES === */}
      {boulevardTrees.map((t, idx) => (
        <TelAvivBoulevardTree
          key={`tree-${idx}`}
          position={t.pos}
          scale={t.scale}
          seed={t.seed}
          barkMat={barkMat}
          leafMat={leafMat}
        />
      ))}

      {/* === PARKED TEL AVIV BICYCLES & NEIGHBORING HERITAGE BUILDINGS === */}
      <ParkedBicycle position={[-12.6, -0.02, 1.8]} rotationY={0.4} color="#3a5e72" />
      <ParkedBicycle position={[-12.1, -0.02, 1.3]} rotationY={0.22} color="#8c4438" />
      <ParkedBicycle position={[8.1, -0.04, 9.75]} rotationY={0.18} color="#3b5441" />

      {/* Bike staple on Herzl curb */}
      <group position={[8.2, -0.04, 9.85]}>
        <mesh position={[-0.32, 0.38, 0]} castShadow>
          <cylinderGeometry args={[0.024, 0.024, 0.76, 10]} />
          <meshStandardMaterial color={DARK_IRON} metalness={0.65} roughness={0.45} />
        </mesh>
        <mesh position={[0.32, 0.38, 0]} castShadow>
          <cylinderGeometry args={[0.024, 0.024, 0.76, 10]} />
          <meshStandardMaterial color={DARK_IRON} metalness={0.65} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.76, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.024, 0.024, 0.66, 10]} />
          <meshStandardMaterial color={DARK_IRON} metalness={0.65} roughness={0.45} />
        </mesh>
      </group>

      {/* === SHOP EXTERIOR & INTERIOR SHELL (ROTHSCHILD 12 · HERZL 14 — 9.0m x 7.0m, H=3.45m) === */}
      {/* NORTH BACK WALL (z = 0.0) */}
      <mesh position={[4.5, 1.725, -0.1]} material={wallMat} castShadow receiveShadow>
        <boxGeometry args={[9.2, 3.45, 0.2]} />
      </mesh>
      {/* Heritage wainscot paneling along North seating wall */}
      <mesh position={[2.2, 0.94, 0.02]} material={oakMat}>
        <boxGeometry args={[4.4, 0.06, 0.04]} />
      </mesh>
      {/* Discreet flush BOH / Accessible Restroom door */}
      <group position={[5.9, 0, 0.02]}>
        <mesh position={[0, 1.12, 0]} receiveShadow>
          <boxGeometry args={[0.96, 2.24, 0.05]} />
          <meshStandardMaterial color="#e8dfd0" roughness={0.8} />
        </mesh>
        <mesh position={[0.36, 1.05, 0.04]}>
          <boxGeometry args={[0.12, 0.025, 0.04]} />
          <meshStandardMaterial color={BRASS_HEX} metalness={0.86} roughness={0.28} />
        </mesh>
      </group>

      {/* EAST BACK WALL (x = 9.0) */}
      <mesh position={[9.1, 1.725, 3.5]} material={wallMat} castShadow receiveShadow>
        <boxGeometry args={[0.2, 3.45, 7.2]} />
      </mesh>

      {/* === ROTHSCHILD 12 FACADE (x = 0.0, Z: 0 -> 7) === */}
      <mesh position={[-0.1, 1.725, 0.425]} material={wallMat} castShadow receiveShadow>
        <boxGeometry args={[0.2, 3.45, 0.85]} />
      </mesh>
      <mesh position={[-0.1, 0.34, 2.35]} material={wallMat} castShadow receiveShadow>
        <boxGeometry args={[0.2, 0.68, 3.0]} />
      </mesh>
      <mesh position={[-0.1, 3.165, 2.35]} material={wallMat} castShadow receiveShadow>
        <boxGeometry args={[0.2, 0.57, 3.0]} />
      </mesh>
      {/* Rothschild seating window frame & clear glazing */}
      <group position={[-0.06, 1.78, 2.35]}>
        <mesh position={[0, 1.08, 0]} material={oliveMat}>
          <boxGeometry args={[0.16, 0.08, 3.04]} />
        </mesh>
        <mesh position={[0, -1.08, 0]} material={oliveMat}>
          <boxGeometry args={[0.16, 0.08, 3.04]} />
        </mesh>
        {[-1.48, -0.5, 0.5, 1.48].map((dz, i) => (
          <mesh key={`rw-m-${i}`} position={[0, 0, dz]} material={oliveMat}>
            <boxGeometry args={[0.14, 2.2, 0.06]} />
          </mesh>
        ))}
        <mesh position={[0, 0.52, 0]} material={oliveMat}>
          <boxGeometry args={[0.12, 0.05, 3.0]} />
        </mesh>
        <mesh material={glassMat}>
          <boxGeometry args={[0.02, 2.12, 2.94]} />
        </mesh>
      </group>
      <mesh position={[-0.1, 1.725, 4.175]} material={wallMat} castShadow receiveShadow>
        <boxGeometry args={[0.2, 3.45, 0.65]} />
      </mesh>
      <mesh position={[-0.1, 3.05, 5.25]} material={wallMat} castShadow receiveShadow>
        <boxGeometry args={[0.2, 0.8, 1.5]} />
      </mesh>
      {/* Inviting Open Glazed Entry Door */}
      <group position={[-0.05, 0, 5.25]}>
        <mesh position={[0, 2.62, 0]} material={oliveMat}>
          <boxGeometry args={[0.16, 0.08, 1.54]} />
        </mesh>
        <mesh position={[0, 1.32, -0.74]} material={oliveMat}>
          <boxGeometry args={[0.16, 2.64, 0.07]} />
        </mesh>
        <mesh position={[0, 1.32, 0.74]} material={oliveMat}>
          <boxGeometry args={[0.16, 2.64, 0.07]} />
        </mesh>
        <group position={[0.04, 0, 0.71]} rotation={[0, -1.32, 0]}>
          <mesh position={[0, 0.22, -0.58]} material={oliveMat} castShadow>
            <boxGeometry args={[0.06, 0.44, 1.16]} />
          </mesh>
          <mesh position={[0, 2.38, -0.58]} material={oliveMat} castShadow>
            <boxGeometry args={[0.06, 0.14, 1.16]} />
          </mesh>
          <mesh position={[0, 1.25, -0.04]} material={oliveMat} castShadow>
            <boxGeometry args={[0.06, 2.42, 0.08]} />
          </mesh>
          <mesh position={[0, 1.25, -1.12]} material={oliveMat} castShadow>
            <boxGeometry args={[0.06, 2.42, 0.08]} />
          </mesh>
          <mesh position={[0, 1.38, -0.58]} material={glassMat}>
            <boxGeometry args={[0.02, 1.88, 1.02]} />
          </mesh>
          <mesh position={[0.06, 1.12, -1.02]}>
            <cylinderGeometry args={[0.014, 0.014, 0.34, 10]} />
            <meshStandardMaterial color={BRASS_HEX} metalness={0.88} roughness={0.26} />
          </mesh>
          <mesh position={[-0.06, 1.12, -1.02]}>
            <cylinderGeometry args={[0.014, 0.014, 0.34, 10]} />
            <meshStandardMaterial color={BRASS_HEX} metalness={0.88} roughness={0.26} />
          </mesh>
        </group>
      </group>
      <mesh position={[-0.1, 1.725, 6.55]} material={wallMat} castShadow receiveShadow>
        <boxGeometry args={[0.2, 3.45, 1.1]} />
      </mesh>

      {/* === HERZL 14 FACADE (z = 7.0, X: 0 -> 9) === */}
      <mesh position={[0.375, 1.725, 7.1]} material={wallMat} castShadow receiveShadow>
        <boxGeometry args={[0.75, 3.45, 0.2]} />
      </mesh>
      <mesh position={[1.8, 0.375, 7.1]} material={wallMat} castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.75, 0.2]} />
      </mesh>
      <mesh position={[1.8, 3.165, 7.1]} material={wallMat} castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.57, 0.2]} />
      </mesh>
      <group position={[1.8, 1.815, 7.06]}>
        <mesh position={[0, 1.05, 0]} material={oliveMat}>
          <boxGeometry args={[2.12, 0.08, 0.16]} />
        </mesh>
        <mesh position={[0, -1.05, 0]} material={oliveMat}>
          <boxGeometry args={[2.12, 0.08, 0.16]} />
        </mesh>
        {[-1.03, 0, 1.03].map((dx, i) => (
          <mesh key={`hcw-${i}`} position={[dx, 0, 0]} material={oliveMat}>
            <boxGeometry args={[0.07, 2.14, 0.14]} />
          </mesh>
        ))}
        <mesh position={[0, 0.42, 0]} material={oliveMat}>
          <boxGeometry args={[2.08, 0.05, 0.12]} />
        </mesh>
        <mesh material={glassMat}>
          <boxGeometry args={[2.04, 2.04, 0.02]} />
        </mesh>
      </group>
      <mesh position={[3.15, 1.725, 7.1]} material={wallMat} castShadow receiveShadow>
        <boxGeometry args={[0.6, 3.45, 0.2]} />
      </mesh>

      {/* === HERO HERZL BAKING WINDOW (x = 3.45 -> 7.75, y = 0.55 -> 2.95) === */}
      <mesh position={[5.6, 0.275, 7.1]} material={wallMat} castShadow receiveShadow>
        <boxGeometry args={[4.3, 0.55, 0.2]} />
      </mesh>
      <mesh position={[5.6, 3.2, 7.1]} material={wallMat} castShadow receiveShadow>
        <boxGeometry args={[4.3, 0.5, 0.2]} />
      </mesh>
      <group position={[5.6, 1.75, 7.05]}>
        <mesh position={[0, 1.2, 0]} material={oliveMat}>
          <boxGeometry args={[4.34, 0.08, 0.18]} />
        </mesh>
        <mesh position={[0, -1.2, 0]} material={oliveMat}>
          <boxGeometry args={[4.34, 0.08, 0.18]} />
        </mesh>
        {[-2.14, -0.72, 0.68, 2.14].map((dx, i) => (
          <mesh key={`bw-v-${i}`} position={[dx, 0, 0]} material={oliveMat}>
            <boxGeometry args={[0.07, 2.42, 0.16]} />
          </mesh>
        ))}
        <mesh position={[0, 0.47, 0]} material={oliveMat}>
          <boxGeometry args={[4.3, 0.08, 0.16]} />
        </mesh>
        <mesh position={[0, -0.35, 0.06]}>
          <boxGeometry args={[0.03, 0.12, 0.04]} />
          <meshStandardMaterial color={BRASS_HEX} metalness={0.86} roughness={0.28} />
        </mesh>
        <mesh position={[0, -0.36, 0]} material={glassMat}>
          <boxGeometry args={[4.24, 1.6, 0.02]} />
        </mesh>
        <mesh position={[-0.72, 0.84, 0]} material={glassMat}>
          <boxGeometry args={[2.8, 0.68, 0.02]} />
        </mesh>
        <mesh position={[1.41, 0.84, 0]} material={glassMat}>
          <boxGeometry args={[1.42, 0.68, 0.02]} />
        </mesh>
      </group>
      <mesh position={[5.6, 0.56, 6.84]} material={oakMat} receiveShadow>
        <boxGeometry args={[4.3, 0.05, 0.34]} />
      </mesh>
      <mesh position={[8.475, 1.725, 7.1]} material={wallMat} castShadow receiveShadow>
        <boxGeometry args={[1.45, 3.45, 0.2]} />
      </mesh>

      {/* === EXTERIOR SIGNAGE, REAL STREET PLAQUES & HOUSE NUMBERS (ROTHSCHILD 12 · HERZL 14) === */}
      <mesh position={[-0.22, 3.24, 3.5]} rotation={[0, -Math.PI / 2, 0]} castShadow>
        <boxGeometry args={[6.9, 0.54, 0.08]} />
        <meshStandardMaterial map={rothschildSign} roughness={0.5} />
      </mesh>
      <mesh position={[4.5, 3.24, 7.22]} castShadow>
        <boxGeometry args={[8.9, 0.54, 0.08]} />
        <meshStandardMaterial map={herzlSign} roughness={0.5} />
      </mesh>
      {/* Tel Aviv Blue-and-White Corner Street Plaques */}
      <mesh position={[-0.22, 2.84, 6.52]} rotation={[0, -Math.PI / 2, 0]}>
        <boxGeometry args={[0.56, 0.28, 0.025]} />
        <meshStandardMaterial map={rothschildStreetSign} roughness={0.32} />
      </mesh>
      <mesh position={[0.38, 2.84, 7.22]}>
        <boxGeometry args={[0.56, 0.28, 0.025]} />
        <meshStandardMaterial map={herzlStreetSign} roughness={0.32} />
      </mesh>
      {/* Real Blue-and-White Tel Aviv House Number Plaques ("12" Rothschild & "14" Herzl!) */}
      <mesh position={[-0.22, 2.38, 4.18]} rotation={[0, -Math.PI / 2, 0]}>
        <boxGeometry args={[0.24, 0.24, 0.022]} />
        <meshStandardMaterial map={num12Tex} roughness={0.3} />
      </mesh>
      <mesh position={[3.15, 2.38, 7.22]}>
        <boxGeometry args={[0.24, 0.24, 0.022]} />
        <meshStandardMaterial map={num14Tex} roughness={0.3} />
      </mesh>

      {/* === STRIPED OLIVE-AND-CREAM CAFÉ AWNINGS + WARM FESTOON STRING LIGHTS === */}
      {/* Rothschild Outdoor Terrace Awning (mounted cleanly below ANNIE'S APPLES fascia!) */}
      <group position={[-0.2, 2.74, 2.35]}>
        <group position={[-0.82, -0.18, 0]} rotation={[0, Math.PI / 2, 0]}>
          <group rotation={[-0.22, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[3.55, 0.045, 1.75]} />
              <meshStandardMaterial map={awningTex} roughness={0.86} />
            </mesh>
          </group>
        </group>
        {/* Scalloped front valance */}
        <mesh position={[-1.67, -0.45, 0]}>
          <boxGeometry args={[0.03, 0.2, 3.55]} />
          <meshStandardMaterial map={awningTex} roughness={0.86} />
        </mesh>
        {/* Warm glowing bistro festoon string lights tucked along awning front edge */}
        {rothschildBulbs.map((bz, bi) => (
          <mesh key={`rb-${bi}`} position={[-1.54, -0.42, bz - 1.0]}>
            <sphereGeometry args={[0.026, 8, 8]} />
            <meshStandardMaterial color="#fff3d1" emissive="#ffc866" emissiveIntensity={2.4} />
          </mesh>
        ))}
      </group>
      {/* Herzl Sidewalk Bench & Bistro Awning */}
      <group position={[2.2, 2.78, 7.22]}>
        <mesh position={[0, -0.14, 0.68]} rotation={[0.22, 0, 0]} castShadow>
          <boxGeometry args={[3.5, 0.045, 1.45]} />
          <meshStandardMaterial map={awningTex} roughness={0.86} />
        </mesh>
        <mesh position={[0, -0.36, 1.38]}>
          <boxGeometry args={[3.5, 0.18, 0.03]} />
          <meshStandardMaterial map={awningTex} roughness={0.86} />
        </mesh>
        {herzlBulbs.map((hx, hi) => (
          <mesh key={`hb-${hi}`} position={[hx - 2.6, -0.34, 1.28]}>
            <sphereGeometry args={[0.026, 8, 8]} />
            <meshStandardMaterial color="#fff3d1" emissive="#ffc866" emissiveIntensity={2.4} />
          </mesh>
        ))}
      </group>

      {/* === OUTDOOR CAFÉ SEATING (ROTHSCHILD TERRACE + HERZL BENCH & BISTRO TABLE — WIDE CLEAR SIDEWALK!) === */}
      {/* Two round marble & brass bistro sets along Rothschild 12 under striped awning */}
      <OutdoorBistroSet position={[-1.45, -0.04, 1.45]} rotationY={0.18} marbleTex={marbleTex} leafMat={leafMat} />
      <OutdoorBistroSet position={[-1.45, -0.04, 3.25]} rotationY={-0.12} marbleTex={marbleTex} leafMat={leafMat} />
      {/* Terracotta herb planter boxes framing the Rothschild terrace cleanly from street edge */}
      <SidewalkHerbPlanter position={[-2.42, -0.04, 0.95]} rotationY={Math.PI / 2} leafMat={leafMat} />
      <SidewalkHerbPlanter position={[-2.42, -0.04, 3.55]} rotationY={Math.PI / 2} leafMat={leafMat} />

      {/* Warm Herzl sidewalk oak bench + cup perch + dog water bowl + 1 aroma-window bistro table */}
      <group position={[1.75, -0.04, 7.62]} name="herzl-sidewalk-bench">
        <mesh position={[0, 0.44, 0]} material={oakMat} castShadow receiveShadow>
          <boxGeometry args={[1.82, 0.06, 0.44]} />
        </mesh>
        <mesh position={[0, 0.78, -0.19]} rotation={[-0.12, 0, 0]} material={oakMat} castShadow>
          <boxGeometry args={[1.82, 0.34, 0.05]} />
        </mesh>
        {[-0.76, 0.76].map((lx, i) => (
          <mesh key={`bsup-${i}`} position={[lx, 0.62, -0.18]} rotation={[-0.12, 0, 0]} material={oliveMat} castShadow>
            <boxGeometry args={[0.045, 0.44, 0.045]} />
          </mesh>
        ))}
        <mesh position={[1.03, 0.54, 0.02]} material={oakMat} castShadow>
          <boxGeometry args={[0.24, 0.04, 0.3]} />
        </mesh>
        <mesh position={[0.92, 0.48, 0.02]} rotation={[0, 0, -0.52]} material={oliveMat} castShadow>
          <boxGeometry args={[0.26, 0.035, 0.05]} />
        </mesh>
        {[-0.76, 0.76].map((lx, i) => (
          <mesh key={`bl-${i}`} position={[lx, 0.22, 0]} material={oliveMat} castShadow>
            <boxGeometry args={[0.06, 0.44, 0.38]} />
          </mesh>
        ))}
        {/* Brass-rimmed stoneware dog water bowl */}
        <group position={[-1.18, 0.038, -0.02]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.115, 0.13, 0.075, 18]} />
            <meshStandardMaterial color="#e8decb" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.095, 0.095, 0.01, 16]} />
            <meshStandardMaterial color="#9dc6d8" roughness={0.08} metalness={0.12} />
          </mesh>
        </group>
      </group>
      {/* Herzl Aroma-Window Outdoor Bistro Two-Top */}
      <OutdoorBistroSet position={[3.35, -0.04, 8.35]} rotationY={0.32} marbleTex={marbleTex} leafMat={leafMat} />

      {/* Wooden A-Frame Sidewalk Chalkboard welcoming passersby at Herzl & Rothschild corner */}
      <group position={[0.15, -0.04, 8.65]} rotation={[0, -0.58, 0]}>
        <mesh position={[0, 0.48, 0.12]} rotation={[-0.18, 0, 0]} material={oakMat} castShadow>
          <boxGeometry args={[0.56, 0.92, 0.035]} />
        </mesh>
        <mesh position={[0, 0.48, 0.14]} rotation={[-0.18, 0, 0]}>
          <planeGeometry args={[0.48, 0.8]} />
          <meshStandardMaterial map={chalkboardTex} roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.48, -0.12]} rotation={[0.18, 0, 0]} material={oakMat} castShadow>
          <boxGeometry args={[0.56, 0.92, 0.035]} />
        </mesh>
      </group>

      {/* Changeable "Next batch at 16:40" brass easel card inside Herzl baking sill */}
      <group position={[3.92, 0.72, 6.79]} rotation={[-0.16, 0.18, 0]}>
        <mesh position={[0, -0.1, -0.02]}>
          <boxGeometry args={[0.26, 0.04, 0.07]} />
          <meshStandardMaterial color={BRASS_HEX} metalness={0.85} roughness={0.3} />
        </mesh>
        <mesh castShadow>
          <boxGeometry args={[0.38, 0.24, 0.012]} />
          <meshStandardMaterial map={nextBatchTex} roughness={0.7} />
        </mesh>
      </group>

      {/* === CEILING + AUTHENTIC 1935 WHITE CITY / ECLECTIC UPPER FLOORS (HIDDEN IN CUTAWAY PLAN) === */}
      {!cutaway && (
        <group name="upper-building-and-ceiling">
          <mesh position={[4.5, 3.5, 3.5]} receiveShadow>
            <boxGeometry args={[9.4, 0.16, 7.4]} />
            <meshStandardMaterial color="#f2eadc" roughness={0.92} />
          </mesh>
          {/* Acoustic oak ceiling slats */}
          {[1.1, 2.0, 2.9, 3.8, 4.7].map((rx, i) => (
            <mesh key={`ac-${i}`} position={[rx, 3.39, 3.2]} material={oakMat}>
              <boxGeometry args={[0.06, 0.07, 5.4]} />
            </mesh>
          ))}
          {/* 2nd & 3rd Story Tel Aviv Bauhaus / White City Stucco Massing */}
          <mesh position={[4.5, 6.8, 3.5]} material={wallMat} castShadow receiveShadow>
            <boxGeometry args={[9.4, 6.5, 7.4]} />
          </mesh>
          {/* Crisp horizontal White City concrete eyebrows & cornices */}
          {[3.62, 6.95, 10.05].map((cy, ci) => (
            <mesh key={`cor-${ci}`} position={[4.5, cy, 3.5]} castShadow>
              <boxGeometry args={[9.85, 0.18, 7.85]} />
              <meshStandardMaterial color="#e7dcc8" roughness={0.86} />
            </mesh>
          ))}
          {/* Authentic Tel Aviv Recessed Balconies facing Rothschild (with wrought-iron rails & lush potted plants) */}
          {[4.4, 7.75].map((by, bi) => (
            <group key={`bal-fl-${bi}`} position={[-0.6, by, 3.5]}>
              <mesh position={[0, -0.58, 0]} castShadow receiveShadow>
                <boxGeometry args={[1.15, 0.18, 4.2]} />
                <meshStandardMaterial color="#e1d6c1" roughness={0.86} />
              </mesh>
              <mesh position={[-0.52, 0.06, 0]}>
                <boxGeometry args={[0.04, 0.04, 4.16]} />
                <meshStandardMaterial color={DARK_IRON} metalness={0.6} roughness={0.45} />
              </mesh>
              {[-1.9, -1.4, -0.9, -0.4, 0.1, 0.6, 1.1, 1.6, 1.95].map((bz, ri) => (
                <mesh key={`br-${bi}-${ri}`} position={[-0.52, -0.24, bz]}>
                  <boxGeometry args={[0.025, 0.64, 0.025]} />
                  <meshStandardMaterial color={DARK_IRON} metalness={0.6} roughness={0.45} />
                </mesh>
              ))}
              {/* Balcony doors & potted bougainvillea/olive */}
              <mesh position={[0.42, 0.3, 0]}>
                <boxGeometry args={[0.08, 1.9, 2.2]} />
                <meshStandardMaterial color="#273224" roughness={0.4} />
              </mesh>
              <mesh position={[-0.18, -0.34, 1.25]} castShadow>
                <cylinderGeometry args={[0.2, 0.16, 0.34, 12]} />
                <meshStandardMaterial color="#b46747" roughness={0.82} />
              </mesh>
              {[0, Math.PI / 3, (2 * Math.PI) / 3].map((r, ri) => (
                <mesh key={`bf-${bi}-${ri}`} position={[-0.18, 0.04, 1.25]} rotation={[0.15, r, 0]} material={leafMat} castShadow>
                  <planeGeometry args={[0.72, 0.72]} />
                </mesh>
              ))}
            </group>
          ))}
          {/* Upper louvered olive shutters (Trisim) & subtle Tel Aviv white AC condenser */}
          {[1.9, 5.1, 7.6].map((wx, i) => (
            <group key={`up-win-${i}`} position={[wx, 5.45, 7.22]}>
              <mesh>
                <boxGeometry args={[1.15, 1.75, 0.08]} />
                <meshStandardMaterial color="#273223" roughness={0.35} />
              </mesh>
              <mesh position={[-0.78, 0, 0.04]} material={oliveMat} castShadow>
                <boxGeometry args={[0.38, 1.75, 0.05]} />
              </mesh>
              <mesh position={[0.78, 0, 0.04]} material={oliveMat} castShadow>
                <boxGeometry args={[0.38, 1.75, 0.05]} />
              </mesh>
            </group>
          ))}
          {/* Classic understated white Tel Aviv wall AC box tucked high on Herzl pier */}
          <mesh position={[8.6, 4.15, 7.36]} castShadow>
            <boxGeometry args={[0.66, 0.44, 0.28]} />
            <meshStandardMaterial color="#e3dfd6" roughness={0.68} />
          </mesh>
        </group>
      )}

      {/* === REAL NEIGHBORING TEL AVIV HERITAGE FACADES & ROTHSCHILD SKYLINE === */}
      {/* Neighbor East along Herzl (#16) */}
      <group position={[14.2, 5.2, 3.2]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[9.8, 10.4, 7.4]} />
          <meshStandardMaterial map={plasterPbr.map} color="#e8decb" roughness={0.92} />
        </mesh>
        <mesh position={[-4.2, -2.8, 3.74]}>
          <boxGeometry args={[0.24, 0.24, 0.022]} />
          <meshStandardMaterial map={num16Tex} roughness={0.3} />
        </mesh>
        {[1.2, 4.4].map((wy, i) => (
          <mesh key={`nh-${i}`} position={[0, wy - 1.5, 3.74]}>
            <boxGeometry args={[7.4, 1.35, 0.08]} />
            <meshStandardMaterial color="#3c443c" roughness={0.4} />
          </mesh>
        ))}
      </group>

      {/* Neighbor North along Rothschild (#10 — 1935 Bauhaus corner continuum!) */}
      <group position={[4.5, 5.4, -4.8]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[9.2, 10.8, 9.0]} />
          <meshStandardMaterial map={plasterPbr.map} color="#efe4cf" roughness={0.92} />
        </mesh>
        <mesh position={[-4.64, -3.0, 3.8]} rotation={[0, -Math.PI / 2, 0]}>
          <boxGeometry args={[0.24, 0.24, 0.022]} />
          <meshStandardMaterial map={num10Tex} roughness={0.3} />
        </mesh>
        {[-1.5, 1.8].map((by, i) => (
          <mesh key={`nr-${i}`} position={[-4.75, by, 0]} castShadow>
            <boxGeometry args={[0.55, 0.16, 8.6]} />
            <meshStandardMaterial color="#dfd3bc" roughness={0.86} />
          </mesh>
        ))}
      </group>

      {/* Beit Eliavson / French Institute across Rothschild (#7 — crisp white 1909 eclectic house from corner_3.jpg!) */}
      <group position={[-25.5, 4.6, 5.2]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[10.5, 9.2, 12.4]} />
          <meshStandardMaterial map={plasterPbr.map} color="#f7f5f0" roughness={0.88} />
        </mesh>
        <mesh position={[5.3, -2.1, 4.8]} rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[0.26, 0.26, 0.025]} />
          <meshStandardMaterial map={num7Tex} roughness={0.3} />
        </mesh>
        {/* Tall framed white eclectic windows */}
        {[-3.4, -0.6, 2.2].map((wz, wi) =>
          [-1.2, 2.1].map((wy, hi) => (
            <mesh key={`be-${wi}-${hi}`} position={[5.28, wy, wz]}>
              <boxGeometry args={[0.08, 1.85, 1.15]} />
              <meshStandardMaterial color="#424e4c" roughness={0.3} metalness={0.2} />
            </mesh>
          ))
        )}
      </group>

      {/* Iconic Modern Tel Aviv Rothschild Glass & White-Balcony Skyline Towers in the Distance (from corner_2.jpg!) */}
      <group position={[-12.5, 16, -24.5]}>
        <mesh>
          <boxGeometry args={[11, 32, 9]} />
          <meshStandardMaterial color="#d8e3ea" metalness={0.35} roughness={0.28} />
        </mesh>
        {/* Crisp white horizontal balcony bands */}
        {Array.from({ length: 10 }).map((_, fi) => (
          <mesh key={`tw1-${fi}`} position={[0, -11 + fi * 2.5, 4.6]}>
            <boxGeometry args={[11.4, 0.32, 0.45]} />
            <meshStandardMaterial color="#f5f3ee" roughness={0.75} />
          </mesh>
        ))}
      </group>
      <group position={[-24.0, 14, -22.0]}>
        <mesh>
          <boxGeometry args={[9, 28, 9]} />
          <meshStandardMaterial color="#b7ccd9" metalness={0.5} roughness={0.22} />
        </mesh>
      </group>
    </group>
  );
}

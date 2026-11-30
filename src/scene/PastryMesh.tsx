import { useMemo } from 'react';
import * as THREE from 'three';
import { getPastryTextures } from '../textures/proceduralTextures';

let cachedWholeGeo: THREE.BufferGeometry | null = null;
let cachedHalfLeftGeo: THREE.BufferGeometry | null = null;
let cachedHalfRightGeo: THREE.BufferGeometry | null = null;

/**
 * Builds a genuinely sculpted, ribbed, laminated croissant crescent BufferGeometry:
 * - Curved crescent spine with pinched curled horns at both ends
 * - Authentic overlapping folded dough ridges (7 scalloped pastry wraps!)
 * - Flattened baked bottom so every pastry rests naturally on parchment & plates
 */
function buildCroissantGeometry(tStart: number, tEnd: number): THREE.BufferGeometry {
  const rings = 34;
  const radial = 18;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= rings; i++) {
    const u = i / rings;
    const t = tStart + u * (tEnd - tStart); // -1..1 across full crescent

    // Crescent centerline curve (~10 cm tip-to-tip, graceful curved horns)
    const angle = t * 1.18;
    const arcR = 0.044;
    const cx = Math.sin(angle) * arcR;
    const cz = (1 - Math.cos(angle)) * arcR * 1.18;

    // Taper smoothly toward pinched crisp croissant tips + sculpted overlapping laminated ridges!
    const env = Math.max(0.18, Math.pow(Math.max(0, 1 - t * t), 0.58));
    // 6 distinct overlapping croissant fold pleats along the spine
    const pleat = 1 + 0.14 * Math.pow(Math.abs(Math.sin(t * Math.PI * 3.0)), 0.75) * (1 - 0.55 * t * t);

    const rx = 0.022 * env * pleat;
    const ry = 0.021 * env * pleat;

    // Tangent direction along crescent arc for perpendicular ring orientation
    const tx = Math.cos(angle) * arcR;
    const tz = Math.sin(angle) * arcR * 1.18;
    const tLen = Math.hypot(tx, tz) || 1;
    const nx = -tz / tLen;
    const nz = tx / tLen;

    for (let j = 0; j <= radial; j++) {
      const v = j / radial;
      const phi = v * Math.PI * 2;
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);

      // Slight organic flaky ripple & gently flattened oven-baked underside
      const flakeRipple = 1 + 0.045 * Math.sin(phi * 5 + t * 9);
      let localY = sinP * ry * flakeRipple + 0.017 * env;
      if (localY < 0.0015) localY = 0.0015 + (localY - 0.0015) * 0.15;

      const localOut = cosP * rx * flakeRipple;
      const px = cx + nx * localOut;
      const pz = cz + nz * localOut;

      positions.push(px, localY, pz);
      uvs.push((t + 1) * 0.5, v);
    }
  }

  const stride = radial + 1;
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function getPastryGeometries() {
  if (!cachedWholeGeo) {
    cachedWholeGeo = buildCroissantGeometry(-0.98, 0.98);
    cachedHalfLeftGeo = buildCroissantGeometry(-0.98, 0.02);
    cachedHalfRightGeo = buildCroissantGeometry(-0.02, 0.98);
  }
  return {
    whole: cachedWholeGeo,
    halfLeft: cachedHalfLeftGeo!,
    halfRight: cachedHalfRightGeo!,
  };
}

interface CrescentProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  cutOpen?: boolean;
  crumbs?: boolean;
}

/**
 * Sculpted laminated Shredded Apple Crescent (8-10 cm palm-sized artisan pastry).
 * Features overlapping croissant folds, egg-washed golden-brown glaze, and when cut open,
 * exposes flaky honeycomb layers around glistening caramelized shredded-apple ribbons.
 */
export function ShreddedAppleCrescent({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  cutOpen = false,
  crumbs = false,
}: CrescentProps) {
  const { crustMap, crustBump, cutMap } = useMemo(() => getPastryTextures(), []);
  const geos = useMemo(() => getPastryGeometries(), []);

  const crustMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: crustMap,
        bumpMap: crustBump,
        bumpScale: 0.0045,
        roughness: 0.44,
        clearcoat: 0.32, // authentic glossy baked egg-wash sheen!
        clearcoatRoughness: 0.36,
        color: '#f2c885',
      }),
    [crustMap, crustBump]
  );

  if (!cutOpen) {
    return (
      <group position={position} rotation={rotation} scale={scale}>
        <mesh geometry={geos.whole} material={crustMat} castShadow receiveShadow />
      </group>
    );
  }

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Left cut half */}
      <group position={[-0.008, 0, 0]} rotation={[0, 0.12, 0]}>
        <mesh geometry={geos.halfLeft} material={crustMat} castShadow receiveShadow />
        {/* Cut cross-section face revealing laminated rings + fine moist baked apple shreds */}
        <mesh position={[0.002, 0.0195, 0.0]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <circleGeometry args={[0.0225, 24]} />
          <meshPhysicalMaterial
            map={cutMap}
            roughness={0.34}
            clearcoat={0.25}
            clearcoatRoughness={0.3}
          />
        </mesh>
      </group>

      {/* Right cut half angled invitingly open so both cross-sections gleam in the light */}
      <group position={[0.022, 0, 0.016]} rotation={[0, -0.58, 0]}>
        <mesh geometry={geos.halfRight} material={crustMat} castShadow receiveShadow />
        <mesh position={[-0.002, 0.0195, 0.0]} rotation={[0, -Math.PI / 2, 0]} castShadow>
          <circleGeometry args={[0.0225, 24]} />
          <meshPhysicalMaterial
            map={cutMap}
            roughness={0.34}
            clearcoat={0.25}
            clearcoatRoughness={0.3}
          />
        </mesh>
      </group>

      {/* Crisp flaky golden pastry crumbs scattered naturally beside the cut */}
      {(crumbs || cutOpen) &&
        [
          [-0.018, 0.0018, 0.024, 0.0032],
          [0.01, 0.0018, 0.032, 0.0024],
          [0.028, 0.0018, -0.018, 0.0028],
          [-0.028, 0.0018, -0.012, 0.0021],
          [0.004, 0.0018, -0.024, 0.0025],
          [0.044, 0.0018, 0.012, 0.0022],
        ].map(([cx, cy, cz, cr], ci) => (
          <mesh key={`crumb-${ci}`} position={[cx, cy, cz]} rotation={[ci, ci * 0.7, 0]}>
            <dodecahedronGeometry args={[cr, 0]} />
            <meshStandardMaterial color="#d89640" roughness={0.7} />
          </mesh>
        ))}
    </group>
  );
}

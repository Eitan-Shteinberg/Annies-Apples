import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePbrSet } from '../textures/pbrAssets';
import { ShreddedAppleCrescent } from './PastryMesh';

const BRASS_HEX = '#c09a54';
const OLIVE_HEX = '#2a3925';

/**
 * Abundant, authentic bakery theater on the Herzl 14 window side:
 * - Glowing 2-deck electric patisserie oven with full trays of sculpted golden Shredded Apple Crescents
 * - Compact brushed-steel exhaust hood + flanged continuous brushed-metal duct ->
 *   circular extractor fan set cleanly in the fixed upper window pane at (6.85, 2.60, 7.05)
 * - 5-tier eye-level cooling speed rack packed abundantly with 46+ sculpted crescents on crinkled parchment
 * - Stainless prep bench with fresh red & Granny Smith orchard apples + wooden rolling pin
 * - Tempered-glass bake-area screen + customer-side honey-oak waiting lean ledge
 */
export function BakeStationAndFan() {
  const bladesRef = useRef<THREE.Group>(null);
  const ovenLightRef = useRef<THREE.PointLight>(null);

  const oakPbr = usePbrSet('oak_veneer_01', [2, 2]);
  const oakMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: oakPbr.map,
        normalMap: oakPbr.normalMap,
        roughnessMap: oakPbr.roughnessMap,
        color: '#d4a66d',
        roughness: 0.56,
      }),
    [oakPbr]
  );

  // Continuous brushed-metal round duct from top of oven hood cleanly into the fixed upper window fan collar
  const ductGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(7.52, 2.34, 5.65),
      new THREE.Vector3(7.52, 2.6, 5.68),
      new THREE.Vector3(7.24, 2.6, 6.08),
      new THREE.Vector3(6.85, 2.6, 6.45),
      new THREE.Vector3(6.85, 2.6, 6.96),
    ]);
    return new THREE.TubeGeometry(curve, 36, 0.135, 22, false);
  }, []);

  useFrame(({ clock }, delta) => {
    if (bladesRef.current) {
      bladesRef.current.rotation.z -= delta * 3.2;
    }
    if (ovenLightRef.current) {
      ovenLightRef.current.intensity = 3.1 + Math.sin(clock.elapsedTime * 1.5) * 0.22;
    }
  });

  // 5 abundant eye-level cooling trays facing the Herzl baking window!
  const coolingTrays = [0.92, 1.12, 1.32, 1.52, 1.72];

  return (
    <group name="bake-station-and-fan">
      {/* === 2-DECK GLOWING PATISSERIE OVEN (x = 7.78, z = 5.65) === */}
      <group position={[7.78, 0, 5.65]}>
        <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.18, 0.88, 1.24]} />
          <meshStandardMaterial color="#3c403c" metalness={0.55} roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.44, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.22, 1.12, 1.3]} />
          <meshStandardMaterial color="#bec2bf" metalness={0.78} roughness={0.28} />
        </mesh>
        <mesh position={[-0.62, 1.44, -0.46]}>
          <boxGeometry args={[0.04, 1.06, 0.34]} />
          <meshStandardMaterial color={OLIVE_HEX} roughness={0.48} />
        </mesh>
        {/* Brass temperature dials & amber oven indicators */}
        {[1.72, 1.54, 1.22, 1.04].map((dy, i) => (
          <mesh key={`dial-${i}`} position={[-0.65, dy, -0.46]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.024, 0.024, 0.03, 12]} />
            <meshStandardMaterial color={BRASS_HEX} metalness={0.86} roughness={0.26} />
          </mesh>
        ))}

        {/* Two Glowing Baking Decks packed with rising golden Shredded Apple Crescents */}
        {[1.18, 1.68].map((deckY, idx) => (
          <group key={`deck-${idx}`} position={[-0.615, deckY, 0.14]}>
            <mesh position={[0.04, 0, 0]}>
              <boxGeometry args={[0.04, 0.33, 0.84]} />
              <meshStandardMaterial
                color="#ffbe5c"
                emissive="#ff9024"
                emissiveIntensity={2.1}
                roughness={0.35}
              />
            </mesh>
            <mesh position={[-0.01, -0.1, 0]}>
              <boxGeometry args={[0.24, 0.014, 0.76]} />
              <meshStandardMaterial color="#454542" metalness={0.6} roughness={0.45} />
            </mesh>
            {[-0.29, -0.145, 0, 0.145, 0.29].map((cz, ci) => (
              <ShreddedAppleCrescent
                key={`oven-c-${idx}-${ci}`}
                position={[-0.01, -0.09, cz]}
                rotation={[0, Math.PI / 2 + (ci % 2 === 0 ? 0.14 : -0.14), 0]}
                scale={0.96}
              />
            ))}
            <mesh position={[-0.028, 0, 0]}>
              <boxGeometry args={[0.014, 0.34, 0.86]} />
              <meshPhysicalMaterial
                color="#ffe5b8"
                transparent
                opacity={0.22}
                roughness={0.07}
                depthWrite={false}
              />
            </mesh>
            <mesh position={[-0.062, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.72, 10]} />
              <meshStandardMaterial color={BRASS_HEX} metalness={0.86} roughness={0.26} />
            </mesh>
          </group>
        ))}

        <pointLight
          ref={ovenLightRef}
          position={[-0.85, 1.48, 0.25]}
          color="#ff9d3f"
          intensity={3.1}
          distance={6.0}
          decay={2}
        />

        {/* Compact Brushed-Steel Exhaust Hood with Brass Lip */}
        <group position={[-0.1, 2.2, 0]}>
          <mesh castShadow>
            <boxGeometry args={[1.38, 0.34, 1.38]} />
            <meshStandardMaterial color="#c8cbc8" metalness={0.82} roughness={0.26} />
          </mesh>
          <mesh position={[0, -0.17, 0]}>
            <boxGeometry args={[1.4, 0.032, 1.4]} />
            <meshStandardMaterial color={BRASS_HEX} metalness={0.88} roughness={0.26} />
          </mesh>
        </group>
      </group>

      {/* === CONTINUOUS BRUSHED-METAL DUCT FROM HOOD TO WINDOW FAN === */}
      <mesh geometry={ductGeometry} castShadow receiveShadow>
        <meshStandardMaterial color="#ccd0cd" metalness={0.84} roughness={0.24} />
      </mesh>
      {[6.25, 6.62].map((dz, i) => (
        <mesh key={`dring-${i}`} position={[6.85 + (i === 0 ? 0.18 : 0), 2.6, dz]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.142, 0.014, 10, 24]} />
          <meshStandardMaterial color={BRASS_HEX} metalness={0.88} roughness={0.26} />
        </mesh>
      ))}
      <mesh position={[6.85, 3.04, 6.62]}>
        <cylinderGeometry args={[0.01, 0.01, 0.88, 8]} />
        <meshStandardMaterial color={BRASS_HEX} metalness={0.82} roughness={0.32} />
      </mesh>

      {/* === ANNIE'S CIRCULAR WINDOW EXTRACTOR FAN (SET IN FIXED UPPER PANE AT x=6.85, y=2.60, z=7.05) === */}
      <group position={[6.85, 2.6, 7.05]} name="annies-window-fan">
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.255, 0.255, 0.16, 32]} />
          <meshStandardMaterial color="#374033" metalness={0.5} roughness={0.42} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.215, 0.215, 0.18, 28, 1, true]} />
          <meshStandardMaterial color="#8f9490" metalness={0.78} roughness={0.32} side={THREE.DoubleSide} />
        </mesh>

        {/* INTERIOR: Rotating 5-blade brass impeller + safety wire cage */}
        <group ref={bladesRef} position={[0, 0, -0.03]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.048, 0.048, 0.06, 16]} />
            <meshStandardMaterial color={BRASS_HEX} metalness={0.88} roughness={0.26} />
          </mesh>
          {[0, 1, 2, 3, 4].map((bi) => {
            const ang = (bi * Math.PI * 2) / 5;
            return (
              <group key={`blade-${bi}`} rotation={[0, 0, ang]}>
                <mesh position={[0.115, 0, 0]} rotation={[0.36, 0, 0]}>
                  <boxGeometry args={[0.15, 0.064, 0.008]} />
                  <meshStandardMaterial color="#d8c69d" metalness={0.78} roughness={0.28} />
                </mesh>
              </group>
            );
          })}
        </group>

        <group position={[0, 0, -0.095]}>
          {[0.08, 0.15, 0.215].map((r, ri) => (
            <mesh key={`ig-${ri}`}>
              <torusGeometry args={[r, 0.005, 8, 28]} />
              <meshStandardMaterial color="#a6aba7" metalness={0.78} roughness={0.32} />
            </mesh>
          ))}
          {[0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4].map((rot, si) => (
            <mesh key={`is-${si}`} rotation={[0, 0, rot]}>
              <boxGeometry args={[0.43, 0.006, 0.006]} />
              <meshStandardMaterial color="#a6aba7" metalness={0.78} roughness={0.32} />
            </mesh>
          ))}
        </group>

        {/* EXTERIOR HERZL SIDE: Aged Brass Round Bezel & Visible Louvers */}
        <group position={[0, 0, 0.095]}>
          <mesh castShadow>
            <torusGeometry args={[0.238, 0.026, 14, 32]} />
            <meshStandardMaterial color={BRASS_HEX} metalness={0.88} roughness={0.26} />
          </mesh>
          {[-0.14, -0.07, 0, 0.07, 0.14].map((ly, li) => {
            const halfChord = Math.sqrt(Math.max(0.01, 0.215 * 0.215 - ly * ly));
            return (
              <mesh key={`louver-${li}`} position={[0, ly, 0.012]} rotation={[0.42, 0, 0]} castShadow>
                <boxGeometry args={[halfChord * 1.92, 0.036, 0.008]} />
                <meshStandardMaterial color="#ba924c" metalness={0.86} roughness={0.3} />
              </mesh>
            );
          })}
        </group>
      </group>

      {/* === ABUNDANT 5-TIER EYE-LEVEL COOLING SPEED RACK AT HERZL BAKING WINDOW === */}
      <group position={[5.08, 0, 6.38]} name="herzl-cooling-rack">
        {[
          [-0.48, -0.28],
          [0.48, -0.28],
          [-0.48, 0.28],
          [0.48, 0.28],
        ].map(([ux, uz], i) => (
          <mesh key={`rk-post-${i}`} position={[ux, 0.96, uz]} castShadow>
            <cylinderGeometry args={[0.016, 0.016, 1.92, 10]} />
            <meshStandardMaterial color="#c4c8c5" metalness={0.8} roughness={0.26} />
          </mesh>
        ))}

        {/* 5 abundant bakery trays filled naturally with 10 sculpted crescents each! */}
        {coolingTrays.map((ty, ti) => (
          <group key={`tray-${ti}`} position={[0, ty, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.92, 0.016, 0.52]} />
              <meshStandardMaterial color="#4c4a46" metalness={0.55} roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.01, 0]} receiveShadow>
              <boxGeometry args={[0.86, 0.004, 0.46]} />
              <meshStandardMaterial color="#f2e6cc" roughness={0.88} />
            </mesh>
            {/* 5 across x 2 rows = 10 golden flaky crescents per tray (natural hand-placed rhythm!) */}
            {[-0.33, -0.165, 0, 0.165, 0.33].map((cx, ci) =>
              [-0.115, 0.115].map((cz, ri) => {
                // Leave 2 sold spaces on the top tray so it feels genuinely active & fresh
                if (ti === 4 && ci >= 3 && ri === 1) return null;
                return (
                  <ShreddedAppleCrescent
                    key={`rc-${ti}-${ci}-${ri}`}
                    position={[cx + ((ri + ti) % 2 - 0.5) * 0.012, 0.013, cz]}
                    rotation={[0, ((ci * 3 + ri * 2 + ti) % 5 - 2) * 0.14, 0]}
                    scale={1.06}
                  />
                );
              })
            )}
          </group>
        ))}
      </group>

      {/* === STAINLESS PREP & LAMINATION BENCH BESIDE OVEN === */}
      <group position={[8.15, 0, 4.48]}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.3, 0.9, 0.72]} />
          <meshStandardMaterial color="#bec2be" metalness={0.72} roughness={0.32} />
        </mesh>
        {/* Wooden bowl brimming with crisp green & red orchard apples */}
        <mesh position={[-0.22, 0.96, 0.06]} castShadow>
          <cylinderGeometry args={[0.18, 0.12, 0.12, 18]} />
          <meshStandardMaterial map={oakPbr.map} color="#c59458" roughness={0.52} />
        </mesh>
        {[
          [-0.28, 1.03, 0.04, '#799b4c'],
          [-0.17, 1.03, 0.1, '#ba4637'],
          [-0.23, 1.05, -0.03, '#8ba854'],
          [-0.14, 1.02, -0.02, '#c85b3f'],
          [-0.21, 1.09, 0.04, '#8aa852'],
        ].map(([ax, ay, az, col], ai) => (
          <mesh key={`ap-${ai}`} position={[ax as number, ay as number, az as number]} castShadow>
            <sphereGeometry args={[0.045, 14, 12]} />
            <meshStandardMaterial color={col as string} roughness={0.34} />
          </mesh>
        ))}
        {/* Wooden French rolling pin & stacked parchment */}
        <mesh position={[0.22, 0.93, 0.14]} rotation={[0, 0.35, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 0.44, 12]} />
          <meshStandardMaterial map={oakPbr.map} color="#d6ad74" roughness={0.5} />
        </mesh>
      </group>

      {/* === TEMPERED GLASS BAKE-AREA SCREEN & CUSTOMER WAITING LEAN LEDGE === */}
      <group position={[4.35, 0, 5.75]}>
        <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.1, 1.04, 2.4]} />
          <meshStandardMaterial color={OLIVE_HEX} roughness={0.56} />
        </mesh>
        {[-1.16, 0, 1.16].map((dz, i) => (
          <mesh key={`bs-p-${i}`} position={[0, 1.72, dz]}>
            <boxGeometry args={[0.07, 1.38, 0.05]} />
            <meshStandardMaterial color={OLIVE_HEX} roughness={0.52} />
          </mesh>
        ))}
        <mesh position={[0, 2.4, 0]}>
          <boxGeometry args={[0.07, 0.05, 2.38]} />
          <meshStandardMaterial color={OLIVE_HEX} roughness={0.52} />
        </mesh>
        <mesh position={[0, 1.72, 0]}>
          <boxGeometry args={[0.015, 1.32, 2.32]} />
          <meshPhysicalMaterial
            color="#f0f6f2"
            transparent
            opacity={0.14}
            roughness={0.05}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[-0.17, 1.05, 0.36]} material={oakMat} castShadow receiveShadow>
          <boxGeometry args={[0.28, 0.05, 1.48]} />
        </mesh>
      </group>
    </group>
  );
}

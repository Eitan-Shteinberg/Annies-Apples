import { useMemo, useState } from 'react';
import * as THREE from 'three';
import { APPLE_TEAS, type AppleTeaBlend } from '../data/shopData';
import { useShopStore } from '../store/useShopStore';
import { usePbrSet } from '../textures/pbrAssets';
import {
  getLooseTeaFillTexture,
  getMenuBoardTexture,
  getTransparentBoxLabelTexture,
  getTravertineTexture,
} from '../textures/proceduralTextures';
import { ShreddedAppleCrescent } from './PastryMesh';

const BRASS_HEX = '#c09a54';
const OLIVE_HEX = '#2a3925';

/**
 * Crystal-clear transparent glass/acrylic apple-tea display box:
 * - Inner visible loose-leaf tea bed (leaves, dried apple chunks, cinnamon/cardamom/peony/chamomile)
 * - Outer gleaming transparent acrylic/glass casing with thin brass trim & sealed honey-oak top lid
 * - Minimalist cream apothecary label on the bottom third so 70% showcases the real tea inside!
 */
function TransparentTeaBox({
  tea,
  position,
  rotation = [0, -Math.PI / 2, 0],
  interactive = false,
}: {
  tea: AppleTeaBlend;
  position: [number, number, number];
  rotation?: [number, number, number];
  interactive?: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const selectTea = useShopStore((s) => s.selectTea);
  const fillTex = useMemo(() => getLooseTeaFillTexture(tea), [tea]);
  const labelTex = useMemo(() => getTransparentBoxLabelTexture(tea), [tea]);

  return (
    <group
      position={position}
      rotation={rotation}
      onPointerOver={
        interactive
          ? (e) => {
              e.stopPropagation();
              setHovered(true);
              document.body.style.cursor = 'pointer';
            }
          : undefined
      }
      onPointerOut={
        interactive
          ? () => {
              setHovered(false);
              document.body.style.cursor = 'auto';
            }
          : undefined
      }
      onClick={
        interactive
          ? (e) => {
              e.stopPropagation();
              selectTea(tea.id);
            }
          : undefined
      }
    >
      {/* 1. VISIBLE LOOSE-LEAF APPLE TEA FILLING INSIDE THE CLEAR BOX (~82% full!) */}
      <mesh position={[0, -0.012, 0]}>
        <boxGeometry args={[0.146, 0.172, 0.098]} />
        <meshStandardMaterial
          map={fillTex}
          roughness={0.86}
          emissive={hovered ? '#ffe4a8' : '#000000'}
          emissiveIntensity={hovered ? 0.22 : 0}
        />
      </mesh>

      {/* Subtle 3D dried apple slices perched on top of the tea bed for tactile depth */}
      <mesh position={[-0.03, 0.078, 0.01]} rotation={[0.18, 0.5, 0.1]}>
        <cylinderGeometry args={[0.022, 0.022, 0.006, 12]} />
        <meshStandardMaterial color={tea.appleChunkHex} roughness={0.75} />
      </mesh>
      <mesh position={[0.028, 0.078, -0.012]} rotation={[-0.14, 1.1, -0.08]}>
        <cylinderGeometry args={[0.02, 0.02, 0.006, 12]} />
        <meshStandardMaterial color={tea.accentBotanicalHex} roughness={0.75} />
      </mesh>

      {/* 2. CRYSTAL-CLEAR TRANSPARENT GLASS / ACRYLIC BOX SHELL */}
      <mesh castShadow>
        <boxGeometry args={[0.164, 0.215, 0.114]} />
        <meshPhysicalMaterial
          color="#f7fbf9"
          transparent
          opacity={0.26}
          roughness={0.06}
          metalness={0.05}
          clearcoat={1.0}
          clearcoatRoughness={0.05}
          reflectivity={0.95}
          depthWrite={false}
        />
      </mesh>

      {/* Thin aged-brass base rim & fitted honey-oak airtight lid with brass knob */}
      <mesh position={[0, -0.106, 0]}>
        <boxGeometry args={[0.168, 0.012, 0.118]} />
        <meshStandardMaterial color={BRASS_HEX} metalness={0.86} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.112, 0]} castShadow>
        <boxGeometry args={[0.17, 0.02, 0.12]} />
        <meshStandardMaterial color="#b98952" roughness={0.48} />
      </mesh>
      <mesh position={[0, 0.128, 0]}>
        <sphereGeometry args={[0.012, 10, 10]} />
        <meshStandardMaterial color={BRASS_HEX} metalness={0.88} roughness={0.26} />
      </mesh>

      {/* 3. MINIMALIST LOWER FRONT LABEL STRIP (leaves upper 65%+ crystal-clear!) */}
      <mesh position={[0, -0.052, 0.059]}>
        <planeGeometry args={[0.15, 0.068]} />
        <meshStandardMaterial map={labelTex} roughness={0.62} />
      </mesh>
    </group>
  );
}

/**
 * Centerpiece of Annie's Apples:
 * - Illuminated Honey-Oak Wall of 7 Unique Apple Teas in TRANSPARENT glass boxes
 * - Fluted honey-oak service counter with honed travertine marble top & brass foot rail
 * - Abundant 2-tier glass pastry vitrine (20 sculpted Shredded Apple Crescents + 2 cut-open hero displays!)
 * - Matte cream readable menu board (prices in NIS, Apple Teas hero, coffee modest)
 * - Dedicated multi-temperature tea water tower (80-100°C), off-queue aroma jars, self-serve water station
 */
export function TeaWallAndBar() {
  const oakPbr = usePbrSet('oak_veneer_01', [2, 2]);
  const marbleTex = useMemo(() => getTravertineTexture(), []);
  const menuTex = useMemo(() => getMenuBoardTexture(), []);
  const setMenuOpen = useShopStore((s) => s.setMenuOpen);
  const selectTea = useShopStore((s) => s.selectTea);
  const [menuHover, setMenuHover] = useState(false);

  const oakMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: oakPbr.map,
        normalMap: oakPbr.normalMap,
        normalScale: new THREE.Vector2(0.45, 0.45),
        roughnessMap: oakPbr.roughnessMap,
        color: '#d4a66d',
        roughness: 0.54,
      }),
    [oakPbr]
  );

  const aromaTeas = useMemo(() => APPLE_TEAS.filter((t) => t.hasAromaJar), []);

  return (
    <group name="tea-wall-and-bar">
      {/* === FLOOR-TO-CEILING BACKLIT HONEY-OAK WALL OF 7 TRANSPARENT APPLE TEA BOXES === */}
      <group position={[8.68, 0, 2.38]} name="apple-tea-wall">
        {/* Back oak cabinet & brass-pulled drawers */}
        <mesh position={[0, 0.46, 0]} material={oakMat} castShadow receiveShadow>
          <boxGeometry args={[0.56, 0.92, 3.85]} />
        </mesh>
        {/* Honed travertine back countertop */}
        <mesh position={[-0.04, 0.935, 0]} receiveShadow>
          <boxGeometry args={[0.66, 0.04, 3.92]} />
          <meshStandardMaterial map={marbleTex} roughness={0.38} />
        </mesh>
        {[-1.4, -0.7, 0, 0.7, 1.4].map((dz, i) => (
          <group key={`drw-${i}`} position={[-0.29, 0.68, dz]}>
            <mesh material={oakMat}>
              <boxGeometry args={[0.03, 0.24, 0.62]} />
            </mesh>
            <mesh position={[-0.03, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.01, 0.01, 0.14, 10]} />
              <meshStandardMaterial color={BRASS_HEX} metalness={0.86} roughness={0.28} />
            </mesh>
          </group>
        ))}

        {/* Warm cream plaster recessed backing behind the clear glass tea boxes so every blend pops! */}
        <mesh position={[0.16, 2.14, 0]} receiveShadow>
          <boxGeometry args={[0.04, 1.68, 3.85]} />
          <meshStandardMaterial color="#f2ead9" roughness={0.88} />
        </mesh>

        {/* Horizontal honey-oak shelves + warm concealed LED shelf under-lighting */}
        {[1.32, 1.67, 2.02, 2.37, 2.72, 3.02].map((sy, i) => (
          <group key={`sh-${i}`} position={[0.02, sy, 0]}>
            <mesh material={oakMat} castShadow receiveShadow>
              <boxGeometry args={[0.32, 0.035, 3.85]} />
            </mesh>
            {i > 0 && (
              <mesh position={[0.06, -0.02, 0]}>
                <boxGeometry args={[0.02, 0.008, 3.76]} />
                <meshStandardMaterial
                  color="#fff3d2"
                  emissive="#ffcf7c"
                  emissiveIntensity={1.45}
                />
              </mesh>
            )}
          </group>
        ))}
        {/* 8 vertical oak bay dividers framing the 7 distinct apple tea families */}
        {Array.from({ length: 8 }).map((_, ci) => {
          const z = -1.9 + ci * (3.8 / 7);
          return (
            <mesh key={`div-${ci}`} position={[0.02, 2.17, z]} material={oakMat} castShadow>
              <boxGeometry args={[0.3, 1.72, 0.03]} />
            </mesh>
          );
        })}

        {/* Populate all 7 unique apple teas in CRYSTAL-CLEAR TRANSPARENT DISPLAY BOXES! */}
        {APPLE_TEAS.map((tea, colIdx) => {
          const colCenterZ = -1.9 + (colIdx + 0.5) * (3.8 / 7);
          return (
            <group key={`tea-col-${tea.id}`}>
              {[1.46, 1.81, 2.16, 2.51].map((ry, rIdx) => (
                <group key={`row-${rIdx}`}>
                  <TransparentTeaBox
                    tea={tea}
                    position={[-0.02, ry, colCenterZ - 0.125]}
                    interactive={rIdx < 3}
                  />
                  {!(rIdx === 3 && colIdx % 3 === 1) && (
                    <TransparentTeaBox
                      tea={tea}
                      position={[-0.02, ry, colCenterZ + 0.125]}
                      interactive={rIdx < 3}
                    />
                  )}
                </group>
              ))}

              {/* Matching glass-top apothecary counter canister on back prep bench for scooping */}
              <group
                position={[-0.14, 1.07, colCenterZ]}
                onClick={(e) => {
                  e.stopPropagation();
                  selectTea(tea.id);
                }}
              >
                <mesh position={[0, -0.01, 0]}>
                  <cylinderGeometry args={[0.064, 0.064, 0.17, 18]} />
                  <meshStandardMaterial map={getLooseTeaFillTexture(tea)} roughness={0.86} />
                </mesh>
                <mesh castShadow>
                  <cylinderGeometry args={[0.072, 0.072, 0.21, 18]} />
                  <meshPhysicalMaterial
                    color="#f7fbf9"
                    transparent
                    opacity={0.28}
                    roughness={0.06}
                    clearcoat={1}
                    depthWrite={false}
                  />
                </mesh>
                <mesh position={[0, 0.112, 0]}>
                  <cylinderGeometry args={[0.075, 0.075, 0.022, 18]} />
                  <meshStandardMaterial color={BRASS_HEX} metalness={0.86} roughness={0.26} />
                </mesh>
              </group>
            </group>
          );
        })}

        {/* Warm brass gallery lights illuminating the backlit glass tea wall */}
        {[-1.1, 0, 1.1].map((lz, i) => (
          <mesh key={`tw-light-${i}`} position={[-0.42, 3.12, lz]} rotation={[0, 0, -0.4]}>
            <cylinderGeometry args={[0.03, 0.045, 0.11, 12]} />
            <meshStandardMaterial color={BRASS_HEX} metalness={0.86} roughness={0.28} />
          </mesh>
        ))}
        <pointLight position={[-0.7, 2.55, 0]} color="#ffe2b0" intensity={2.6} distance={5.6} decay={2} />
      </group>

      {/* === MODEST SECONDARY COFFEE CORNER (Tucked quietly on back bar at x=8.58, z=0.82) === */}
      <group position={[8.58, 0.955, 0.82]} name="modest-coffee-corner">
        <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.36, 0.32, 0.34]} />
          <meshStandardMaterial color="#eae1d0" roughness={0.35} metalness={0.14} />
        </mesh>
        <mesh position={[0, 0.33, 0]}>
          <boxGeometry args={[0.37, 0.03, 0.35]} />
          <meshStandardMaterial color={OLIVE_HEX} roughness={0.44} />
        </mesh>
        <mesh position={[-0.2, 0.21, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.09, 14]} />
          <meshStandardMaterial color="#d4d7d4" metalness={0.88} roughness={0.18} />
        </mesh>
        <mesh position={[-0.28, 0.17, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.011, 0.013, 0.13, 10]} />
          <meshStandardMaterial color="#5c3d22" roughness={0.48} />
        </mesh>
        <mesh position={[-0.2, 0.02, 0]}>
          <boxGeometry args={[0.14, 0.04, 0.28]} />
          <meshStandardMaterial color="#b8bcb9" metalness={0.8} roughness={0.26} />
        </mesh>
        <mesh position={[0, 0.14, -0.28]} castShadow>
          <cylinderGeometry args={[0.06, 0.072, 0.28, 14]} />
          <meshStandardMaterial color={OLIVE_HEX} roughness={0.45} metalness={0.25} />
        </mesh>
      </group>

      {/* === FLUTED HONEY-OAK MAIN SERVICE COUNTER WITH TRAVERTINE TOP & BRASS FOOT RAIL === */}
      <group position={[5.05, 0, 2.78]} name="service-counter">
        <mesh position={[0, 0.47, 0]} material={oakMat} castShadow receiveShadow>
          <boxGeometry args={[0.78, 0.94, 3.56]} />
        </mesh>
        {/* Architectural vertical oak fluting slats along customer face! */}
        {Array.from({ length: 24 }).map((_, fi) => (
          <mesh
            key={`flute-${fi}`}
            position={[-0.4, 0.5, -1.68 + fi * 0.146]}
            material={oakMat}
            castShadow
          >
            <cylinderGeometry args={[0.024, 0.024, 0.84, 8]} />
          </mesh>
        ))}
        {/* Honed travertine marble countertop */}
        <mesh position={[0, 0.96, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.88, 0.05, 3.66]} />
          <meshStandardMaterial map={marbleTex} roughness={0.34} metalness={0.04} />
        </mesh>
        {/* Aged brass customer foot rail along base of counter */}
        <mesh position={[-0.5, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.018, 0.018, 3.4, 12]} />
          <meshStandardMaterial color={BRASS_HEX} metalness={0.88} roughness={0.26} />
        </mesh>
        {[-1.5, -0.5, 0.5, 1.5].map((bz, bi) => (
          <mesh key={`frb-${bi}`} position={[-0.45, 0.14, bz]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.012, 0.012, 0.12, 8]} />
            <meshStandardMaterial color={BRASS_HEX} metalness={0.86} roughness={0.28} />
          </mesh>
        ))}

        {/* 1. ABUNDANT 2-TIER GLASS PASTRY VITRINE — AHEAD OF REGISTER (20 SCULPTED CRESCENTS + 2 CUT-OPEN!) */}
        <group position={[-0.06, 0.985, 1.15]} name="pastry-display-case">
          <mesh position={[0, 0.025, 0]} material={oakMat} receiveShadow>
            <boxGeometry args={[0.64, 0.05, 1.06]} />
          </mesh>
          <mesh position={[0, 0.24, 0]}>
            <boxGeometry args={[0.56, 0.014, 0.98]} />
            <meshPhysicalMaterial color="#eef6f2" transparent opacity={0.32} roughness={0.06} />
          </mesh>
          {/* Brass showcase posts & warm interior strip light */}
          {[
            [-0.3, -0.51],
            [0.3, -0.51],
            [-0.3, 0.51],
            [0.3, 0.51],
          ].map(([px, pz], i) => (
            <mesh key={`pc-p-${i}`} position={[px, 0.25, pz]}>
              <cylinderGeometry args={[0.01, 0.01, 0.48, 8]} />
              <meshStandardMaterial color={BRASS_HEX} metalness={0.88} roughness={0.26} />
            </mesh>
          ))}
          <mesh position={[-0.24, 0.47, 0]}>
            <boxGeometry args={[0.02, 0.014, 0.96]} />
            <meshStandardMaterial color="#fff3d2" emissive="#ffd180" emissiveIntensity={1.6} />
          </mesh>
          <mesh position={[0, 0.25, 0]}>
            <boxGeometry args={[0.62, 0.48, 1.04]} />
            <meshPhysicalMaterial
              color="#f6fbf8"
              transparent
              opacity={0.14}
              roughness={0.05}
              clearcoat={1}
              depthWrite={false}
            />
          </mesh>

          {/* LOWER TIER: Rich abundant olive-wood paddle & crinkled parchment packed with 12 golden crescents! */}
          <mesh position={[0, 0.056, 0]} receiveShadow>
            <boxGeometry args={[0.52, 0.01, 0.94]} />
            <meshStandardMaterial color="#f2e6cf" roughness={0.88} />
          </mesh>
          {[-0.36, -0.21, -0.06, 0.09, 0.24, 0.38].map((cz, ci) =>
            [-0.12, 0.12].map((cx, ri) => (
              <ShreddedAppleCrescent
                key={`vit-bot-${ci}-${ri}`}
                position={[cx + (ci % 2 === 0 ? -0.012 : 0.012), 0.064, cz]}
                rotation={[0, Math.PI / 2 + ((ci + ri) % 3 - 1) * 0.22, 0]}
                scale={1.08}
              />
            ))
          )}

          {/* UPPER TIER: Two proud CUT-OPEN hero Shredded Apple Crescents on ceramic risers + 6 whole crescents! */}
          <mesh position={[-0.05, 0.265, 0.16]} castShadow receiveShadow>
            <cylinderGeometry args={[0.135, 0.115, 0.036, 24]} />
            <meshStandardMaterial color="#f5efe3" roughness={0.3} />
          </mesh>
          <ShreddedAppleCrescent
            position={[-0.06, 0.285, 0.14]}
            rotation={[0, -Math.PI * 0.72, 0]}
            scale={1.28}
            cutOpen
            crumbs
          />
          <mesh position={[-0.05, 0.265, -0.24]} castShadow receiveShadow>
            <cylinderGeometry args={[0.13, 0.11, 0.036, 24]} />
            <meshStandardMaterial color="#f5efe3" roughness={0.3} />
          </mesh>
          <ShreddedAppleCrescent
            position={[-0.06, 0.285, -0.26]}
            rotation={[0, -Math.PI * 0.65, 0]}
            scale={1.24}
            cutOpen
            crumbs
          />
          {[-0.4, -0.04, 0.36].map((cz, ui) => (
            <ShreddedAppleCrescent
              key={`vit-top-${ui}`}
              position={[0.13, 0.25, cz]}
              rotation={[0, Math.PI / 2 + ui * 0.24, 0]}
              scale={1.08}
            />
          ))}
        </group>

        {/* 2. REGISTER / POS ON DIRECT ENTRANCE SIGHTLINE */}
        <group position={[0.04, 0.985, 0.16]} name="register-pos">
          <mesh position={[0, 0.12, 0]} rotation={[0, -0.12, 0.24]} castShadow>
            <boxGeometry args={[0.03, 0.22, 0.3]} />
            <meshStandardMaterial color="#2b302a" roughness={0.35} />
          </mesh>
          <mesh position={[0.04, 0.05, 0]}>
            <cylinderGeometry args={[0.035, 0.06, 0.1, 12]} />
            <meshStandardMaterial color={BRASS_HEX} metalness={0.86} roughness={0.28} />
          </mesh>
          <mesh position={[-0.24, 0.03, 0.08]} rotation={[0, 0, -0.25]} castShadow>
            <boxGeometry args={[0.09, 0.03, 0.12]} />
            <meshStandardMaterial color="#f3eee4" roughness={0.4} />
          </mesh>
        </group>

        {/* 3. DEDICATED MULTI-TEMP TEA BREWING BAR & PICKUP */}
        <group position={[0.08, 0.985, -0.84]} name="dedicated-tea-bar">
          <mesh position={[0.14, 0.22, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.055, 0.44, 16]} />
            <meshStandardMaterial color="#d4d7d4" metalness={0.88} roughness={0.18} />
          </mesh>
          <mesh position={[0.04, 0.4, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.014, 0.014, 0.18, 12]} />
            <meshStandardMaterial color={BRASS_HEX} metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh position={[0.04, 0.008, 0]}>
            <boxGeometry args={[0.24, 0.015, 0.34]} />
            <meshStandardMaterial color="#7b807d" metalness={0.78} roughness={0.34} />
          </mesh>
          <mesh position={[-0.08, 0.015, 0.32]} castShadow>
            <boxGeometry args={[0.15, 0.025, 0.15]} />
            <meshStandardMaterial color="#2e312d" roughness={0.38} />
          </mesh>
          <mesh position={[-0.14, 0.06, 0.5]} castShadow>
            <cylinderGeometry args={[0.024, 0.024, 0.11, 12]} />
            <meshStandardMaterial color={BRASS_HEX} metalness={0.86} roughness={0.26} />
          </mesh>
          {/* Ready Pickup Tray with Stoneware Pot & Drip Dish */}
          <group position={[-0.16, 0.015, -0.6]}>
            <mesh material={oakMat} castShadow receiveShadow>
              <boxGeometry args={[0.32, 0.024, 0.42]} />
            </mesh>
            <mesh position={[0, 0.085, 0.06]} castShadow>
              <sphereGeometry args={[0.072, 18, 14]} />
              <meshStandardMaterial color="#6e7f67" roughness={0.32} />
            </mesh>
            <mesh position={[0.02, 0.024, -0.11]} castShadow>
              <cylinderGeometry args={[0.052, 0.04, 0.022, 16]} />
              <meshStandardMaterial color="#f2eadb" roughness={0.28} />
            </mesh>
          </group>
        </group>
      </group>

      {/* === SUSPENDED MATTE CREAM MENU BOARD (READABLE FROM 3RD IN LINE!) === */}
      <group position={[5.25, 2.52, 3.68]} rotation={[0, -Math.PI / 2, 0]} name="queue-menu-board">
        {[-0.65, 0.65].map((rx, i) => (
          <mesh key={`mrod-${i}`} position={[rx, 0.72, 0]}>
            <cylinderGeometry args={[0.011, 0.011, 0.58, 10]} />
            <meshStandardMaterial color={BRASS_HEX} metalness={0.86} roughness={0.28} />
          </mesh>
        ))}
        <mesh material={oakMat} castShadow>
          <boxGeometry args={[1.64, 1.14, 0.05]} />
        </mesh>
        <mesh
          position={[0, 0, 0.028]}
          onPointerOver={(e) => {
            e.stopPropagation();
            setMenuHover(true);
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            setMenuHover(false);
            document.body.style.cursor = 'auto';
          }}
          onClick={(e) => {
            e.stopPropagation();
            setMenuOpen(true);
          }}
        >
          <planeGeometry args={[1.56, 1.06]} />
          <meshStandardMaterial
            map={menuTex}
            roughness={0.8}
            emissive={menuHover ? '#fff7e2' : '#000000'}
            emissiveIntensity={menuHover ? 0.1 : 0}
          />
        </mesh>
        <mesh position={[0, 0.62, 0.14]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.018, 0.018, 0.72, 12]} />
          <meshStandardMaterial color={BRASS_HEX} metalness={0.88} roughness={0.26} />
        </mesh>
        <pointLight position={[0, 0.42, 0.45]} color="#fff0d4" intensity={1.15} distance={3.2} decay={2} />
      </group>

      {/* === OFF-QUEUE LIDDED GLASS AROMA JARS === */}
      <group position={[4.16, 1.04, 5.02]} name="aroma-jars-nook">
        <mesh material={oakMat} castShadow receiveShadow>
          <boxGeometry args={[0.26, 0.04, 0.76]} />
        </mesh>
        {aromaTeas.map((tea, idx) => {
          const z = -0.24 + idx * 0.24;
          return (
            <group
              key={`aroma-${tea.id}`}
              position={[0, 0.02, z]}
              onClick={(e) => {
                e.stopPropagation();
                selectTea(tea.id);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto';
              }}
            >
              <mesh position={[0, 0.042, 0]}>
                <cylinderGeometry args={[0.04, 0.04, 0.068, 16]} />
                <meshStandardMaterial map={getLooseTeaFillTexture(tea)} roughness={0.86} />
              </mesh>
              <mesh position={[0, 0.06, 0]} castShadow>
                <cylinderGeometry args={[0.047, 0.047, 0.115, 18]} />
                <meshPhysicalMaterial
                  color="#f6fbf9"
                  transparent
                  opacity={0.34}
                  roughness={0.07}
                  clearcoat={1}
                  depthWrite={false}
                />
              </mesh>
              <mesh position={[0, 0.124, 0]}>
                <cylinderGeometry args={[0.048, 0.044, 0.02, 16]} />
                <meshStandardMaterial color="#b38859" roughness={0.76} />
              </mesh>
              <mesh position={[0, 0.144, 0]}>
                <sphereGeometry args={[0.012, 10, 10]} />
                <meshStandardMaterial color={BRASS_HEX} metalness={0.88} roughness={0.26} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* === SELF-SERVE WATER, GLASSES, SPOONS & SWEETENER STATION === */}
      <group position={[4.15, 0, 0.32]} name="self-serve-water-station">
        <mesh position={[0, 0.45, 0]} material={oakMat} castShadow receiveShadow>
          <boxGeometry args={[1.05, 0.9, 0.44]} />
        </mesh>
        <mesh position={[0, 0.91, 0]} receiveShadow>
          <boxGeometry args={[1.1, 0.035, 0.48]} />
          <meshStandardMaterial map={marbleTex} roughness={0.36} />
        </mesh>
        <mesh position={[-0.28, 1.06, 0]} castShadow>
          <cylinderGeometry args={[0.048, 0.068, 0.27, 18]} />
          <meshPhysicalMaterial color="#d8edf5" transparent opacity={0.44} roughness={0.06} clearcoat={1} />
        </mesh>
        {[-0.08, 0.04, 0.16].map((gx, gi) => (
          <mesh key={`wg-${gi}`} position={[gx, 0.98, 0.04]} castShadow>
            <cylinderGeometry args={[0.036, 0.032, 0.1, 14]} />
            <meshPhysicalMaterial color="#eef6f9" transparent opacity={0.38} roughness={0.06} />
          </mesh>
        ))}
        <mesh position={[0.32, 0.975, -0.04]} castShadow>
          <cylinderGeometry args={[0.042, 0.042, 0.095, 14]} />
          <meshStandardMaterial color="#d59436" roughness={0.24} />
        </mesh>
        <mesh position={[0.42, 0.97, 0.06]} castShadow>
          <cylinderGeometry args={[0.036, 0.034, 0.085, 14]} />
          <meshStandardMaterial color="#f2eadc" roughness={0.32} />
        </mesh>
      </group>
    </group>
  );
}

import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useShopStore } from '../store/useShopStore';
import { usePbrSet } from '../textures/pbrAssets';
import {
  getBotanicalWallArtTexture,
  getFoliageLeafTexture,
  getSleeveInnerFlapTexture,
  getSleeveOuterTexture,
  getSteamPuffTexture,
} from '../textures/proceduralTextures';
import { ShreddedAppleCrescent } from './PastryMesh';

const OLIVE_HEX = '#2a3925';
const BRASS_HEX = '#c09a54';
const RUSSET_CUSHION = '#8b513e';

/**
 * Interactive warm-ivory pastry sleeve on the hero table:
 * - Exterior: cotton-grain ivory paper with subtle debossed apple mark
 * - Tap/click unfolds the upper flap smoothly toward the seated guest to reveal "Sweet is optional."
 */
function InteractivePastrySleeve({ position }: { position: [number, number, number] }) {
  const flapRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const sleeveOpen = useShopStore((s) => s.sleeveOpen);
  const toggleSleeve = useShopStore((s) => s.toggleSleeve);

  const outerTex = useMemo(() => getSleeveOuterTexture(), []);
  const innerTex = useMemo(() => getSleeveInnerFlapTexture(), []);

  useFrame((_, delta) => {
    if (!flapRef.current) return;
    const targetRotX = sleeveOpen ? -1.92 : 0.02;
    flapRef.current.rotation.x = THREE.MathUtils.lerp(
      flapRef.current.rotation.x,
      targetRotX,
      Math.min(1, delta * 6.5)
    );
  });

  return (
    <group
      position={position}
      rotation={[0, 1.25, 0]}
      name="interactive-pastry-sleeve"
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
      onClick={(e) => {
        e.stopPropagation();
        toggleSleeve();
      }}
    >
      <mesh position={[0, 0.004, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.155, 0.008, 0.165]} />
        <meshStandardMaterial
          map={outerTex}
          roughness={0.86}
          emissive={hovered ? '#fff7e0' : '#000000'}
          emissiveIntensity={hovered ? 0.16 : 0}
        />
      </mesh>

      {hovered && !sleeveOpen && (
        <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.1, 0.112, 28]} />
          <meshBasicMaterial color={BRASS_HEX} transparent opacity={0.78} />
        </mesh>
      )}

      <group ref={flapRef} position={[0, 0.0085, -0.08]}>
        <mesh position={[0, 0.0022, 0.048]} castShadow>
          <boxGeometry args={[0.154, 0.003, 0.096]} />
          <meshStandardMaterial
            map={outerTex}
            roughness={0.86}
            emissive={hovered ? '#fff7e0' : '#000000'}
            emissiveIntensity={hovered ? 0.14 : 0}
          />
        </mesh>
        <mesh position={[0, -0.0002, 0.048]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.15, 0.09]} />
          <meshStandardMaterial map={innerTex} roughness={0.88} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
}

function TeacupSteam({ position }: { position: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);
  const puffTex = useMemo(() => getSteamPuffTexture(), []);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.children.forEach((child, idx) => {
      const t = (clock.elapsedTime * 0.34 + idx * 0.34) % 1;
      child.position.y = t * 0.13;
      child.position.x = Math.sin(clock.elapsedTime * 1.1 + idx * 2.1) * 0.011 * t;
      const scale = 0.032 + t * 0.042;
      child.scale.set(scale, scale * 1.25, 1);
      const mat = (child as THREE.Sprite).material as THREE.SpriteMaterial;
      mat.opacity = Math.sin(t * Math.PI) * 0.24;
    });
  });

  return (
    <group ref={groupRef} position={position}>
      {[0, 1, 2].map((i) => (
        <sprite key={i}>
          <spriteMaterial map={puffTex} transparent opacity={0.18} depthWrite={false} />
        </sprite>
      ))}
    </group>
  );
}

function CafeChair({
  position,
  rotation = [0, 0, 0],
  withArms = false,
  oakMat,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  withArms?: boolean;
  oakMat: THREE.Material;
}) {
  return (
    <group position={position} rotation={rotation}>
      {[
        [-0.18, -0.18],
        [0.18, -0.18],
        [-0.18, 0.18],
        [0.18, 0.18],
      ].map(([lx, lz], i) => (
        <mesh key={`cl-${i}`} position={[lx, 0.225, lz]} material={oakMat} castShadow>
          <cylinderGeometry args={[0.016, 0.013, 0.45, 10]} />
        </mesh>
      ))}
      <mesh position={[0, 0.45, 0]} material={oakMat} castShadow receiveShadow>
        <boxGeometry args={[0.42, 0.036, 0.42]} />
      </mesh>
      <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.38, 0.032, 0.38]} />
        <meshStandardMaterial color="#4e5d47" roughness={0.78} />
      </mesh>
      {[-0.18, 0.18].map((bx, i) => (
        <mesh key={`bp-${i}`} position={[bx, 0.67, -0.19]} rotation={[-0.08, 0, 0]} material={oakMat} castShadow>
          <cylinderGeometry args={[0.015, 0.015, 0.44, 10]} />
        </mesh>
      ))}
      <mesh position={[0, 0.81, -0.205]} rotation={[-0.08, 0, 0]} material={oakMat} castShadow>
        <boxGeometry args={[0.42, 0.16, 0.03]} />
      </mesh>
      {withArms &&
        [-0.21, 0.21].map((ax, i) => (
          <group key={`arm-${i}`}>
            <mesh position={[ax, 0.65, -0.02]} material={oakMat} castShadow>
              <boxGeometry args={[0.032, 0.028, 0.36]} />
            </mesh>
            <mesh position={[ax, 0.55, 0.14]} material={oakMat} castShadow>
              <cylinderGeometry args={[0.012, 0.012, 0.2, 8]} />
            </mesh>
          </group>
        ))}
    </group>
  );
}

function CafeTwoTopTable({
  position,
  width = 0.78,
  depth = 0.72,
  oakMat,
  withHangingTote = false,
}: {
  position: [number, number, number];
  width?: number;
  depth?: number;
  oakMat: THREE.Material;
  withHangingTote?: boolean;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.74, 0]} material={oakMat} castShadow receiveShadow>
        <boxGeometry args={[width, 0.038, depth]} />
      </mesh>
      <mesh position={[0, 0.37, 0]} castShadow>
        <cylinderGeometry args={[0.038, 0.044, 0.72, 14]} />
        <meshStandardMaterial color={OLIVE_HEX} metalness={0.45} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <cylinderGeometry args={[0.24, 0.26, 0.04, 18]} />
        <meshStandardMaterial color={OLIVE_HEX} metalness={0.45} roughness={0.45} />
      </mesh>
      {/* Under-table aged brass bag hooks */}
      {[-width * 0.42, width * 0.42].map((hx, hi) => (
        <mesh key={`hook-${hi}`} position={[hx, 0.695, depth * 0.36]}>
          <torusGeometry args={[0.018, 0.005, 8, 16, Math.PI * 1.3]} />
          <meshStandardMaterial color={BRASS_HEX} metalness={0.88} roughness={0.26} />
        </mesh>
      ))}
      {/* Lived-in delight: a natural linen canvas tote bag hanging right from the under-table hook! */}
      {withHangingTote && (
        <group position={[width * 0.42, 0.42, depth * 0.36]} rotation={[0, 0.22, 0.04]}>
          <mesh position={[0, 0.16, 0]}>
            <torusGeometry args={[0.085, 0.01, 8, 18, Math.PI]} />
            <meshStandardMaterial color="#d9cdb8" roughness={0.9} />
          </mesh>
          <mesh castShadow>
            <boxGeometry args={[0.26, 0.3, 0.085]} />
            <meshStandardMaterial color="#e4dac6" roughness={0.92} />
          </mesh>
        </group>
      )}
    </group>
  );
}

/**
 * Interior hospitality room, botanical framed art, clickable walnut tabletop radio (for ambience / Heartbeats),
 * hanging tote bag on brass hook, solo reading perch, ceramic tea service, and quiet "Sweet is optional." sleeve.
 */
export function SeatingAndTeaService() {
  const oakPbr = usePbrSet('oak_veneer_01', [2, 2]);
  const art1 = useMemo(() => getBotanicalWallArtTexture(1), []);
  const art2 = useMemo(() => getBotanicalWallArtTexture(2), []);
  const foliageTex = useMemo(() => getFoliageLeafTexture(), []);
  const setAudioOpen = useShopStore((s) => s.setAudioOpen);

  const leafMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: foliageTex,
        alphaTest: 0.35,
        side: THREE.DoubleSide,
        roughness: 0.78,
        color: '#b4c696',
      }),
    [foliageTex]
  );

  const oakMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: oakPbr.map,
        normalMap: oakPbr.normalMap,
        normalScale: new THREE.Vector2(0.45, 0.45),
        roughnessMap: oakPbr.roughnessMap,
        color: '#d4a66d',
        roughness: 0.5,
      }),
    [oakPbr]
  );

  return (
    <group name="seating-and-tea-service">
      {/* === HONEY-OAK BANQUETTE ALONG NORTH WALL === */}
      <group position={[1.9, 0, 0.44]} name="oak-banquette">
        <mesh position={[0, 0.22, 0]} material={oakMat} castShadow receiveShadow>
          <boxGeometry args={[2.76, 0.44, 0.58]} />
        </mesh>
        <mesh position={[0, 0.47, 0.02]} castShadow receiveShadow>
          <boxGeometry args={[2.7, 0.08, 0.52]} />
          <meshStandardMaterial color={RUSSET_CUSHION} roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.78, -0.22]} rotation={[0.1, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.7, 0.48, 0.1]} />
          <meshStandardMaterial color={RUSSET_CUSHION} roughness={0.78} />
        </mesh>
      </group>

      {/* === FRAMED VINTAGE BOTANICAL APPLE PRINTS & WALNUT RADIO SHELF ON NORTH WALL === */}
      {[
        { x: 1.08, tex: art1 },
        { x: 2.55, tex: art2 },
      ].map((p, i) => (
        <group key={`art-${i}`} position={[p.x, 1.98, 0.04]}>
          <mesh material={oakMat} castShadow>
            <boxGeometry args={[0.64, 0.8, 0.032]} />
          </mesh>
          <mesh position={[0, 0, 0.018]}>
            <planeGeometry args={[0.56, 0.72]} />
            <meshStandardMaterial map={p.tex} roughness={0.78} />
          </mesh>
        </group>
      ))}

      {/* Small Floating Oak Hospitality Shelf with Clickable Vintage Walnut Radio & Local Ceramics */}
      <group position={[4.15, 1.82, 0.14]} name="radio-and-ceramics-shelf">
        <mesh material={oakMat} castShadow receiveShadow>
          <boxGeometry args={[1.15, 0.035, 0.24]} />
        </mesh>
        {/* Vintage Tivoli-style walnut tabletop radio — click to open Soundscape & Heartbeats! */}
        <group
          position={[-0.28, 0.09, 0.01]}
          onClick={(e) => {
            e.stopPropagation();
            setAudioOpen(true);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          <mesh castShadow>
            <boxGeometry args={[0.26, 0.14, 0.15]} />
            <meshStandardMaterial color="#6e472b" roughness={0.5} />
          </mesh>
          {/* Warm cream speaker grille & glowing amber analog tuner dial */}
          <mesh position={[-0.045, 0, 0.077]}>
            <planeGeometry args={[0.13, 0.1]} />
            <meshStandardMaterial color="#e6dcc6" roughness={0.85} />
          </mesh>
          <mesh position={[0.07, 0.015, 0.078]}>
            <circleGeometry args={[0.034, 18]} />
            <meshStandardMaterial color="#ffdf9e" emissive="#ffb955" emissiveIntensity={0.8} />
          </mesh>
        </group>
        {/* Hand-thrown local Tel Aviv ceramicist display pitcher + trailing pothos plant */}
        <mesh position={[0.18, 0.11, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.068, 0.18, 16]} />
          <meshStandardMaterial color="#c48a6b" roughness={0.48} />
        </mesh>
        <group position={[0.42, 0.07, 0.02]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.065, 0.05, 0.11, 14]} />
            <meshStandardMaterial color="#ece3d1" roughness={0.5} />
          </mesh>
          {[0, Math.PI / 3, (2 * Math.PI) / 3].map((r, ri) => (
            <mesh key={`pt-${ri}`} position={[0, 0.11, 0.02]} rotation={[0.25, r, 0]} material={leafMat}>
              <planeGeometry args={[0.24, 0.24]} />
            </mesh>
          ))}
        </group>
      </group>

      {/* === TABLE 1 & TABLE 2 === */}
      <CafeTwoTopTable position={[1.1, 0, 1.24]} oakMat={oakMat} />
      <CafeChair position={[1.1, 0, 1.84]} rotation={[0, Math.PI, 0]} oakMat={oakMat} />
      <group position={[1.1, 0.76, 1.24]}>
        <mesh position={[-0.14, 0.06, -0.06]} castShadow>
          <cylinderGeometry args={[0.022, 0.032, 0.12, 14]} />
          <meshStandardMaterial color="#d8cab4" roughness={0.36} />
        </mesh>
        {[0, Math.PI / 2].map((r, ri) => (
          <mesh key={`t1f-${ri}`} position={[-0.14, 0.16, -0.06]} rotation={[0.1, r, 0]} material={leafMat}>
            <planeGeometry args={[0.14, 0.14]} />
          </mesh>
        ))}
      </group>

      <CafeTwoTopTable position={[2.6, 0, 1.24]} oakMat={oakMat} withHangingTote />
      <CafeChair position={[2.6, 0, 1.84]} rotation={[0, Math.PI - 0.15, 0]} oakMat={oakMat} />
      <mesh position={[2.65, 0.762, 1.2]} rotation={[0, 0.22, 0]} castShadow>
        <boxGeometry args={[0.15, 0.006, 0.21]} />
        <meshStandardMaterial color="#f2ead9" roughness={0.82} />
      </mesh>

      {/* === TABLE 3: HERO SEATED VIEW TABLE BY SUNLIT ROTHSCHILD WINDOW (x=1.12, z=3.36) === */}
      <CafeTwoTopTable position={[1.12, 0, 3.36]} width={0.86} depth={0.76} oakMat={oakMat} />
      <CafeChair position={[1.12, 0, 2.68]} rotation={[0, 0.08, 0]} withArms oakMat={oakMat} />
      <CafeChair position={[1.12, 0, 4.02]} rotation={[0, Math.PI - 0.18, 0]} oakMat={oakMat} />

      {/* === HERO CERAMIC TEA SERVICE & QUIET SLEEVE DISCOVERY ON TABLE 3 === */}
      <group position={[1.12, 0.76, 3.36]} name="hero-tea-service">
        {/* 1. STONEWARE TEAPOT */}
        <group position={[-0.19, 0, -0.1]}>
          <mesh position={[0, 0.07, 0]} castShadow receiveShadow>
            <sphereGeometry args={[0.078, 24, 20]} />
            <meshStandardMaterial color="#687a60" roughness={0.28} metalness={0.04} />
          </mesh>
          <mesh position={[0, 0.136, 0]} castShadow>
            <cylinderGeometry args={[0.048, 0.056, 0.018, 18]} />
            <meshStandardMaterial color="#586951" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.154, 0]}>
            <sphereGeometry args={[0.014, 12, 10]} />
            <meshStandardMaterial color="#f2eadb" roughness={0.32} />
          </mesh>
          <mesh position={[0.078, 0.082, 0]} rotation={[0, 0, -0.78]} castShadow>
            <cylinderGeometry args={[0.011, 0.02, 0.08, 12]} />
            <meshStandardMaterial color="#687a60" roughness={0.28} />
          </mesh>
          <mesh position={[-0.078, 0.076, 0]} rotation={[0, 0, 0.12]}>
            <torusGeometry args={[0.042, 0.009, 10, 20, Math.PI * 1.25]} />
            <meshStandardMaterial color="#687a60" roughness={0.28} />
          </mesh>
        </group>

        {/* 2. SHALLOW CERAMIC WET-BASKET DRIP DISH + REMOVED STAINLESS INFUSER BASKET */}
        <group position={[-0.03, 0, -0.17]} name="wet-basket-drip-dish">
          <mesh position={[0, 0.012, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.056, 0.042, 0.022, 24]} />
            <meshStandardMaterial color="#f4ede0" roughness={0.24} />
          </mesh>
          <mesh position={[0, 0.044, 0]} castShadow>
            <cylinderGeometry args={[0.034, 0.028, 0.062, 18]} />
            <meshStandardMaterial color="#c8ccc9" metalness={0.84} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.029, 0.026, 0.024, 14]} />
            <meshStandardMaterial color="#b37f3e" roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.074, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.036, 0.004, 8, 20]} />
            <meshStandardMaterial color="#c8ccc9" metalness={0.86} roughness={0.24} />
          </mesh>
        </group>

        {/* 3. QUIET 3-MINUTE BRASS & GLASS HOURGLASS STEEP TIMER + OPTIONAL HONEY PITCHER */}
        <group position={[-0.25, 0, 0.09]}>
          <mesh position={[0, 0.008, 0]}>
            <cylinderGeometry args={[0.024, 0.024, 0.014, 14]} />
            <meshStandardMaterial color={BRASS_HEX} metalness={0.88} roughness={0.26} />
          </mesh>
          <mesh position={[0, 0.088, 0]}>
            <cylinderGeometry args={[0.024, 0.024, 0.014, 14]} />
            <meshStandardMaterial color={BRASS_HEX} metalness={0.88} roughness={0.26} />
          </mesh>
          <mesh position={[0, 0.048, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.068, 12]} />
            <meshPhysicalMaterial color="#f5f8f6" transparent opacity={0.42} roughness={0.08} />
          </mesh>
          <mesh position={[0, 0.028, 0]}>
            <coneGeometry args={[0.015, 0.028, 12]} />
            <meshStandardMaterial color="#d8bc88" roughness={0.8} />
          </mesh>
        </group>

        {/* Open stoneware honey/milk creamer pitcher with handle & golden honey sheen */}
        <group position={[0.13, 0, -0.18]}>
          <mesh position={[0, 0.034, 0]} castShadow>
            <cylinderGeometry args={[0.024, 0.031, 0.068, 18, 1, true]} />
            <meshStandardMaterial color="#f3ebdc" roughness={0.26} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0.068, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.024, 0.0025, 8, 18]} />
            <meshStandardMaterial color="#f3ebdc" roughness={0.24} />
          </mesh>
          <mesh position={[0, 0.056, 0]}>
            <cylinderGeometry args={[0.022, 0.022, 0.006, 16]} />
            <meshPhysicalMaterial color="#d59028" roughness={0.12} clearcoat={1} />
          </mesh>
          <mesh position={[0.026, 0.038, 0]}>
            <torusGeometry args={[0.014, 0.004, 8, 14, Math.PI * 1.2]} />
            <meshStandardMaterial color="#f3ebdc" roughness={0.26} />
          </mesh>
        </group>

        {/* 4. REAL CERAMIC TEACUP, SAUCER, AMBER STEEPED APPLE TEA, TEASPOON & WISPY STEAM */}
        <group position={[-0.1, 0, 0.13]}>
          <mesh position={[0, 0.008, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.082, 0.062, 0.016, 26]} />
            <meshStandardMaterial color="#f5eee1" roughness={0.24} />
          </mesh>
          <mesh position={[0, 0.048, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.048, 0.036, 0.068, 24, 1, true]} />
            <meshStandardMaterial color="#f6f0e4" roughness={0.24} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0.082, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.047, 0.0035, 8, 24]} />
            <meshStandardMaterial color="#f6f0e4" roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.072, 0]}>
            <cylinderGeometry args={[0.0445, 0.0445, 0.006, 22]} />
            <meshPhysicalMaterial color="#c97c24" roughness={0.08} clearcoat={1} />
          </mesh>
          <mesh position={[0.048, 0.05, 0]}>
            <torusGeometry args={[0.02, 0.0055, 8, 16, Math.PI * 1.2]} />
            <meshStandardMaterial color="#f6f0e4" roughness={0.24} />
          </mesh>
          <mesh position={[-0.015, 0.019, 0.052]} rotation={[0, 0.35, 0]} castShadow>
            <boxGeometry args={[0.105, 0.003, 0.012]} />
            <meshStandardMaterial color={BRASS_HEX} metalness={0.88} roughness={0.22} />
          </mesh>
          <TeacupSteam position={[0, 0.095, 0]} />
        </group>

        {/* 5. BROAD FLAKE-CATCHING PLATE + SCULPTED CUT-OPEN SHREDDED APPLE CRESCENT */}
        <group position={[0.13, 0, -0.02]}>
          <mesh position={[0.01, 0.003, 0.01]} rotation={[0, 0.14, 0]} receiveShadow>
            <boxGeometry args={[0.19, 0.005, 0.19]} />
            <meshStandardMaterial color="#e8decb" roughness={0.92} />
          </mesh>
          <mesh position={[0, 0.012, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.115, 0.096, 0.016, 28]} />
            <meshStandardMaterial color="#f5eee1" roughness={0.26} />
          </mesh>
          <mesh position={[0, 0.0205, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.104, 0.112, 28]} />
            <meshStandardMaterial color="#55664c" roughness={0.32} />
          </mesh>
          <ShreddedAppleCrescent
            position={[-0.015, 0.021, 0.0]}
            rotation={[0, -0.55, 0]}
            scale={1.26}
            cutOpen
            crumbs
          />
          <mesh position={[0.112, 0.008, 0.02]} rotation={[0, 0.12, 0]} castShadow>
            <boxGeometry args={[0.014, 0.004, 0.135]} />
            <meshStandardMaterial color={BRASS_HEX} metalness={0.88} roughness={0.24} />
          </mesh>
        </group>

        {/* 6. INTERACTIVE WARM-IVORY PASTRY SLEEVE ("Sweet is optional.") */}
        <InteractivePastrySleeve position={[0.17, 0.0, 0.2]} />
      </group>

      {/* === SOLO READING PERCH BY HERZL CORNER WINDOW (with open book, reading glasses & mug) === */}
      <group position={[1.8, 0, 6.56]} name="solo-reading-perch">
        <mesh position={[0, 0.78, 0.22]} material={oakMat} castShadow receiveShadow>
          <boxGeometry args={[1.95, 0.045, 0.42]} />
        </mesh>
        <CafeChair position={[0, 0, -0.18]} rotation={[0, Math.PI, 0]} oakMat={oakMat} />
        <mesh position={[-0.25, 0.815, 0.2]} rotation={[0, 0.16, 0]} castShadow>
          <boxGeometry args={[0.24, 0.024, 0.17]} />
          <meshStandardMaterial color="#f4ecdc" roughness={0.85} />
        </mesh>
        {/* Tiny brass reading glasses resting beside the book */}
        <group position={[-0.02, 0.812, 0.22]} rotation={[0, -0.4, 0]}>
          <mesh position={[-0.026, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.018, 0.0025, 8, 16]} />
            <meshStandardMaterial color={BRASS_HEX} metalness={0.88} roughness={0.26} />
          </mesh>
          <mesh position={[0.026, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.018, 0.0025, 8, 16]} />
            <meshStandardMaterial color={BRASS_HEX} metalness={0.88} roughness={0.26} />
          </mesh>
        </group>
        <mesh position={[0.22, 0.84, 0.2]} castShadow>
          <cylinderGeometry args={[0.04, 0.035, 0.085, 16]} />
          <meshStandardMaterial color="#687a60" roughness={0.28} />
        </mesh>
      </group>

      {/* === LUSH INDOOR POTTED OLIVE TREE NEAR ROTHSCHILD PIER (Feathery real leaf clusters!) === */}
      <group position={[0.45, 0, 4.18]}>
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.2, 0.15, 0.44, 18]} />
          <meshStandardMaterial color="#b56a49" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.72, 0]} castShadow>
          <cylinderGeometry args={[0.024, 0.036, 0.82, 8]} />
          <meshStandardMaterial color="#6c5d4c" roughness={0.92} />
        </mesh>
        {[
          [0, 1.22, 0, 0.68, 0.2],
          [0.18, 1.12, 0.12, 0.56, 1.1],
          [-0.16, 1.16, -0.1, 0.58, 2.2],
          [0.05, 1.38, -0.05, 0.52, 0.7],
        ].map(([ox, oy, oz, sz, rot], oi) => (
          <group key={`ol-${oi}`} position={[ox, oy, oz]}>
            {[0, Math.PI / 3, (2 * Math.PI) / 3].map((r, ri) => (
              <mesh key={`olc-${ri}`} rotation={[0.18, rot + r, 0]} material={leafMat} castShadow>
                <planeGeometry args={[sz, sz]} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* === WARM PLEATED LINEN & BRASS TABLE PENDANTS === */}
      {[
        [1.1, 1.24],
        [2.6, 1.24],
        [1.12, 3.36],
        [4.95, 2.5],
      ].map(([px, pz], i) => (
        <group key={`pend-${i}`} position={[px, 2.55, pz]}>
          <mesh position={[0, 0.44, 0]}>
            <cylinderGeometry args={[0.005, 0.005, 0.88, 6]} />
            <meshStandardMaterial color="#3c3730" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.024, 0.028, 0.05, 12]} />
            <meshStandardMaterial color={BRASS_HEX} metalness={0.86} roughness={0.28} />
          </mesh>
          <mesh castShadow>
            <coneGeometry args={[0.17, 0.15, 24, 1, true]} />
            <meshStandardMaterial color="#f2e8d4" roughness={0.62} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, -0.02, 0]}>
            <sphereGeometry args={[0.036, 12, 10]} />
            <meshStandardMaterial color="#fff3d2" emissive="#ffc869" emissiveIntensity={2.1} />
          </mesh>
        </group>
      ))}
      <pointLight position={[1.55, 2.45, 2.4]} color="#ffe5b8" intensity={1.85} distance={6.8} decay={2} />
    </group>
  );
}

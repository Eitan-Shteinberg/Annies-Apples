import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  OrbitControls,
  PerformanceMonitor,
  Sky,
} from '@react-three/drei';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { CAMERA_STOPS } from '../data/shopData';
import { useShopStore } from '../store/useShopStore';
import { ArchitectureAndStreet } from './ArchitectureAndStreet';
import { BakeStationAndFan } from './BakeStationAndFan';
import { TeaWallAndBar } from './TeaWallAndBar';
import { SeatingAndTeaService } from './SeatingAndTeaService';

/**
 * Simple realistic boundary check so a human walker glides smoothly
 * across the Rothschild/Herzl sidewalk, straight through the open Rothschild doorway,
 * and around the interior aisle without clipping through walls or the service counter.
 */
function clampHumanWalkPosition(pos: THREE.Vector3) {
  pos.x = Math.max(-15.5, Math.min(8.2, pos.x));
  pos.z = Math.max(0.55, Math.min(15.5, pos.z));

  // Keep outside of the solid interior service counter block (x > 4.25, z < 4.75)
  if (pos.x > 4.25 && pos.z < 4.75 && pos.z > 0.2) {
    pos.x = 4.25;
  }
  // Keep outside the glass bake station (x > 3.95, z in [4.5, 7.1])
  if (pos.x > 3.95 && pos.z >= 4.5 && pos.z <= 7.15) {
    pos.x = 3.95;
  }
  return pos;
}

/**
 * Natural First-Person Human Walkthrough Controller (Matterport / Street-View style!):
 * - Drag with mouse or single finger: turns your head smoothly right where you stand (never whips you behind walls!)
 * - Hover/Click/Tap anywhere on the sidewalk or shop floor: smoothly walks you right there at natural eye level
 * - Scroll wheel / Two-finger pinch: gently steps forward or backward along where you're looking
 * - Desktop WASD / Arrow keys: smooth walking with gentle wall clamping
 * - Automatically switches to OrbitControls only for Stop 7 (9x7m Cutaway Floor Plan)
 */
function HumanNavigationRig() {
  const { camera, gl, scene, size } = useThree();
  const orbitRef = useRef<OrbitControlsImpl>(null);
  const stepRingRef = useRef<THREE.Mesh>(null);

  const activeStop = useShopStore((s) => s.activeStop);
  const navNonce = useShopStore((s) => s.navNonce);

  const stop = useMemo(
    () => CAMERA_STOPS.find((c) => c.id === activeStop) ?? CAMERA_STOPS[0],
    [activeStop]
  );
  const isOrbitMode = stop.mode === 'orbit';

  // First-person state kept in refs for silky 60fps with zero React re-renders
  const yaw = useRef(0);
  const pitch = useRef(0);
  const targetYaw = useRef(0);
  const targetPitch = useRef(0);
  const targetPos = useRef(new THREE.Vector3(...stop.position));
  const isAutoGliding = useRef(true);

  const pointerDown = useRef(false);
  const pointerMoved = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });
  const pinchDist = useRef<number | null>(null);
  const keys = useRef<Record<string, boolean>>({});
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const ndc = useMemo(() => new THREE.Vector2(), []);

  // Compute yaw/pitch looking from pos -> lookAt
  const setAnglesFromLookAt = (from: THREE.Vector3, to: THREE.Vector3) => {
    const dir = new THREE.Vector3().subVectors(to, from).normalize();
    const computedYaw = Math.atan2(-dir.x, -dir.z);
    const computedPitch = Math.asin(Math.max(-0.85, Math.min(0.85, dir.y)));
    targetYaw.current = computedYaw;
    targetPitch.current = computedPitch;
  };

  // Smoothly walk & turn head whenever a curated stop is chosen + adapt FOV cleanly for portrait phones
  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const portraitBoost = aspect < 0.85 ? 11 : aspect < 1.05 ? 5 : 0;
    if (stop.fov && camera instanceof THREE.PerspectiveCamera) {
      camera.fov = Math.min(64, stop.fov + portraitBoost);
      camera.updateProjectionMatrix();
    }

    const goal = new THREE.Vector3(...stop.position);
    const look = new THREE.Vector3(...stop.lookAt);
    targetPos.current.copy(goal);
    setAnglesFromLookAt(goal, look);
    isAutoGliding.current = true;

    if (isOrbitMode && orbitRef.current) {
      camera.position.copy(goal);
      orbitRef.current.target.copy(look);
      orbitRef.current.update();
    }
  }, [stop, navNonce, isOrbitMode, camera, size.width, size.height]);

  // Mouse & Touch First-Person Look + Tap-Floor-to-Walk + Pinch-to-Step listeners
  useEffect(() => {
    if (isOrbitMode) return;
    const dom = gl.domElement;

    const getFloorHit = (clientX: number, clientY: number): THREE.Vector3 | null => {
      const rect = dom.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const walkable = scene.getObjectByName('walkable-surface');
      if (!walkable) return null;
      const hits = raycaster.intersectObject(walkable, false);
      if (hits.length === 0) return null;
      const p = hits[0].point.clone();
      // Only allow walking within a sensible 12m step radius
      if (p.distanceTo(camera.position) > 15) return null;
      return p;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      pointerDown.current = true;
      pointerMoved.current = false;
      lastPointer.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (pointerDown.current) {
        const dx = e.clientX - lastPointer.current.x;
        const dy = e.clientY - lastPointer.current.y;
        if (Math.hypot(dx, dy) > 4) pointerMoved.current = true;
        lastPointer.current = { x: e.clientX, y: e.clientY };

        // Natural drag-to-look (matches Google Street View & Matterport feel on mouse & touch!)
        const sens = e.pointerType === 'touch' ? 0.0048 : 0.0034;
        targetYaw.current += dx * sens;
        targetPitch.current = Math.max(
          -0.92,
          Math.min(0.72, targetPitch.current + dy * sens)
        );
        isAutoGliding.current = false;
      } else if (e.pointerType === 'mouse' && stepRingRef.current) {
        const hit = getFloorHit(e.clientX, e.clientY);
        if (hit) {
          stepRingRef.current.visible = true;
          stepRingRef.current.position.set(hit.x, 0.025, hit.z);
        } else {
          stepRingRef.current.visible = false;
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!pointerDown.current) return;
      pointerDown.current = false;
      // Clean click/tap without dragging -> walk right to that floor/sidewalk spot!
      if (!pointerMoved.current) {
        // Ignore if user clicked an interactive 3D object (like a tea box, menu, sleeve, or radio)
        if (document.body.style.cursor === 'pointer') return;
        const hit = getFloorHit(e.clientX, e.clientY);
        if (hit) {
          const next = clampHumanWalkPosition(new THREE.Vector3(hit.x, 1.62, hit.z));
          targetPos.current.copy(next);
          isAutoGliding.current = true;
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      // Smooth forward/backward human step along horizontal gaze direction!
      const step = -Math.sign(e.deltaY) * 0.65;
      const forward = new THREE.Vector3(-Math.sin(targetYaw.current), 0, -Math.cos(targetYaw.current));
      targetPos.current.addScaledVector(forward, step);
      clampHumanWalkPosition(targetPos.current);
      targetPos.current.y = activeStop === 'table' && targetPos.current.distanceTo(new THREE.Vector3(1.98, 1.22, 3.74)) < 0.7 ? 1.22 : 1.62;
      isAutoGliding.current = true;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        if (pinchDist.current !== null) {
          const delta = (d - pinchDist.current) * 0.018;
          const forward = new THREE.Vector3(-Math.sin(targetYaw.current), 0, -Math.cos(targetYaw.current));
          targetPos.current.addScaledVector(forward, delta);
          clampHumanWalkPosition(targetPos.current);
          isAutoGliding.current = true;
        }
        pinchDist.current = d;
      }
    };
    const onTouchEnd = () => {
      pinchDist.current = null;
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });
    dom.addEventListener('touchmove', onTouchMove, { passive: true });
    dom.addEventListener('touchend', onTouchEnd);

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      dom.removeEventListener('touchmove', onTouchMove);
      dom.removeEventListener('touchend', onTouchEnd);
    };
  }, [isOrbitMode, gl, camera, scene, ndc, raycaster, activeStop]);

  // Keyboard WASD / Arrow walking + 1..7 hotkeys
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toLowerCase();
      keys.current[k] = true;
      if (k >= '1' && k <= '7') {
        const chosen = CAMERA_STOPS[Number(k) - 1];
        if (chosen) useShopStore.getState().setStop(chosen.id);
      }
    };
    const onUp = (e: KeyboardEvent) => {
      keys.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  useFrame((_, delta) => {
    if (isOrbitMode) {
      orbitRef.current?.update();
      return;
    }

    // Smooth shortest-arc yaw interpolation & pitch damping
    let dy = targetYaw.current - yaw.current;
    while (dy > Math.PI) dy -= Math.PI * 2;
    while (dy < -Math.PI) dy += Math.PI * 2;
    const rotAlpha = Math.min(1, delta * 8.5);
    yaw.current += dy * rotAlpha;
    pitch.current = THREE.MathUtils.lerp(pitch.current, targetPitch.current, rotAlpha);

    // Optional WASD / Arrow keys human walking
    const fwdInput =
      (keys.current['w'] || keys.current['arrowup'] ? 1 : 0) -
      (keys.current['s'] || keys.current['arrowdown'] ? 1 : 0);
    const strafeInput =
      (keys.current['d'] || keys.current['arrowright'] ? 1 : 0) -
      (keys.current['a'] || keys.current['arrowleft'] ? 1 : 0);

    if (fwdInput !== 0 || strafeInput !== 0) {
      const speed = 2.4 * delta;
      const forward = new THREE.Vector3(-Math.sin(yaw.current), 0, -Math.cos(yaw.current));
      const right = new THREE.Vector3(Math.cos(yaw.current), 0, -Math.sin(yaw.current));
      targetPos.current.addScaledVector(forward, fwdInput * speed);
      targetPos.current.addScaledVector(right, strafeInput * speed);
      targetPos.current.y = 1.62;
      clampHumanWalkPosition(targetPos.current);
      isAutoGliding.current = true;
    }

    // Smooth human walking glide toward targetPos
    if (isAutoGliding.current || camera.position.distanceTo(targetPos.current) > 0.01) {
      camera.position.lerp(targetPos.current, Math.min(1, delta * 4.4));
    }

    // Apply natural first-person YXZ Euler head orientation
    camera.rotation.order = 'YXZ';
    camera.rotation.y = yaw.current;
    camera.rotation.x = pitch.current;
    camera.rotation.z = 0;
  });

  if (isOrbitMode) {
    return (
      <OrbitControls
        ref={orbitRef}
        makeDefault
        enableDamping
        dampingFactor={0.07}
        minDistance={3}
        maxDistance={28}
        maxPolarAngle={Math.PI * 0.48}
      />
    );
  }

  return (
    /* Soft warm-brass circular floor-step ring tracking mouse hover on walkable pavers/tiles */
    <mesh ref={stepRingRef} visible={false} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.17, 0.23, 28]} />
      <meshBasicMaterial color="#e8c784" transparent opacity={0.78} depthWrite={false} />
    </mesh>
  );
}

export function ShopScene() {
  const activeStop = useShopStore((s) => s.activeStop);
  const cutawayOverride = useShopStore((s) => s.cutawayOverride);
  const quality = useShopStore((s) => s.quality);

  const isMobile = useMemo(
    () => typeof window !== 'undefined' && window.innerWidth < 768,
    []
  );

  const [dpr, setDpr] = useState(() => (isMobile ? 1.25 : 1.75));
  const [contextLost, setContextLost] = useState(false);

  const effectiveMobile = quality === 'mobile' || (quality === 'auto' && isMobile);
  const shadowSize = effectiveMobile ? 1024 : 2048;
  const cutaway = cutawayOverride ?? activeStop === 'plan';

  useEffect(() => {
    if (quality === 'high') setDpr(2);
    else if (quality === 'mobile') setDpr(1);
    else setDpr(isMobile ? 1.25 : 1.75);
  }, [quality, isMobile]);

  if (contextLost) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#1e1b16] p-6 text-center text-[#f5efe2]">
        <div className="max-w-sm space-y-3 rounded-2xl border border-[#b89452]/30 bg-[#27231c] p-6">
          <p className="font-serif-display text-xl">Graphics context paused</p>
          <p className="text-sm text-[#cfc4b0]">
            Your browser temporarily paused WebGL memory. Tap below to reload the 3D shop.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="rounded-full bg-[#b89452] px-5 py-2 text-sm font-medium text-[#1b1915]"
          >
            Reload Shop
          </button>
        </div>
      </div>
    );
  }

  return (
    <Canvas
      shadows
      dpr={dpr}
      camera={{ position: [-5.8, 1.64, 12.6], fov: 50, near: 0.06, far: 160 }}
      gl={{
        antialias: !effectiveMobile,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.04,
      }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          setContextLost(true);
        });
      }}
      className="h-full w-full touch-none"
    >
      <PerformanceMonitor
        onDecline={() => {
          if (quality === 'auto') setDpr((v) => Math.max(1, v - 0.25));
        }}
        onIncline={() => {
          if (quality === 'auto') setDpr((v) => Math.min(isMobile ? 1.5 : 2, v + 0.15));
        }}
      />

      {/* Warm Tel Aviv Mediterranean late-afternoon sky & gentle aerial haze */}
      <color attach="background" args={['#b8d0e4']} />
      <fog attach="fog" args={['#dfd5c4', 28, 72]} />
      <Sky
        distance={450}
        sunPosition={[-16, 7.5, 11]}
        inclination={0.47}
        azimuth={0.23}
        turbidity={4.2}
        rayleigh={1.15}
      />

      {/* REAL Photoscanned CC0 Golden-Hour HDRI Environment for authentic glass, brass, ceramic & marble reflections! */}
      <Suspense fallback={null}>
        <Environment files="./hdr/telaviv_sun.hdr" environmentIntensity={0.85} />
      </Suspense>

      {/* Late-afternoon 16:40 Tel Aviv sunlight slanting warmly through the Poinciana/Ficus canopy */}
      <hemisphereLight args={['#dce8f2', '#a88360', 0.62]} />
      <directionalLight
        position={[-15.5, 10.6, 11.4]}
        intensity={2.6}
        color="#ffda9e"
        castShadow
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={18}
        shadow-camera-bottom={-16}
        shadow-camera-near={1}
        shadow-camera-far={54}
        shadow-bias={-0.00035}
      />
      <ambientLight intensity={0.22} color="#fff2dc" />

      <Suspense fallback={null}>
        <ArchitectureAndStreet cutaway={cutaway} />
        <BakeStationAndFan />
        <TeaWallAndBar />
        <SeatingAndTeaService />

        {!effectiveMobile && (
          <ContactShadows
            position={[4.5, 0.008, 3.5]}
            opacity={0.36}
            scale={11}
            blur={1.8}
            far={2.6}
            frames={1}
            resolution={512}
            color="#352518"
          />
        )}
      </Suspense>

      {/* Subtle photographic Bloom (oven glow, festoon string lights, backlit tea LEDs) & soft Vignette */}
      {!effectiveMobile && (
        <EffectComposer multisampling={4}>
          <Bloom mipmapBlur luminanceThreshold={1.15} intensity={0.32} />
          <Vignette eskil={false} offset={0.26} darkness={0.32} />
        </EffectComposer>
      )}

      <HumanNavigationRig />
    </Canvas>
  );
}

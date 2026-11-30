import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CupSoda,
  Info,
  Leaf,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import {
  BOTANICAL_PRINT_IMAGE,
  SLEEVE_OPEN_IMAGE,
  WALKTHROUGH_SCENES,
  type SceneHotspot,
  type SceneStopId,
} from '../data/shopData';
import { useShopStore } from '../store/useShopStore';
import { soundscape } from '../audio/soundscape';

const PHOTO_RATIO = 1536 / 1024; // 3:2 editorial full-frame

/**
 * Lightweight golden afternoon sunlit dust-mote overlay so every scene feels warmly alive.
 */
function SunlitAtmosphereCanvas({ teacupSteam }: { teacupSteam?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const motes = Array.from({ length: 28 }, (_, i) => ({
      x: (Math.sin(i * 12.7) * 0.5 + 0.5) * window.innerWidth,
      y: (Math.cos(i * 9.3) * 0.5 + 0.5) * window.innerHeight,
      r: 1.1 + (i % 4) * 0.65,
      vx: 0.08 + (i % 5) * 0.04,
      vy: -0.05 - (i % 3) * 0.04,
      phase: i * 0.85,
    }));

    const render = (time: number) => {
      const t = time * 0.001;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Gentle warm afternoon dust motes drifting softly in golden sunbeams
      for (const m of motes) {
        m.x += m.vx + Math.sin(t * 0.5 + m.phase) * 0.12;
        m.y += m.vy + Math.cos(t * 0.4 + m.phase) * 0.08;
        if (m.x > canvas.width + 10) m.x = -10;
        if (m.y < -10) m.y = canvas.height + 10;

        const alpha = 0.07 + 0.11 * (0.5 + 0.5 * Math.sin(t * 0.9 + m.phase));
        const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 3.5);
        g.addColorStop(0, `rgba(255, 236, 188, ${alpha})`);
        g.addColorStop(1, 'rgba(255, 236, 188, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Whisper-soft animated steam curl rising from the seated ceramic teacup
      if (teacupSteam) {
        const cx = canvas.width * 0.63;
        const cy = canvas.height * 0.44;
        for (let i = 0; i < 4; i++) {
          const cycle = (t * 0.22 + i * 0.25) % 1;
          const sx = cx + Math.sin(t * 1.1 + i * 1.8) * 14 * cycle;
          const sy = cy - cycle * 95;
          const rad = 18 + cycle * 32;
          const op = Math.sin(cycle * Math.PI) * 0.085;
          const sg = ctx.createRadialGradient(sx, sy, 2, sx, sy, rad);
          sg.addColorStop(0, `rgba(255, 248, 235, ${op})`);
          sg.addColorStop(1, 'rgba(255, 248, 235, 0)');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(sx, sy, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [teacupSteam]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-10 h-full w-full"
    />
  );
}

/**
 * Cinema-grade interactive panoramic photo walkthrough stage:
 * - Full-bleed edge-to-edge living photograph with smooth drag/swipe panning, pinch/scroll zoom & subtle cursor parallax
 * - Forward dolly push-zoom crossfade transitions when walking between vantage points
 * - Exact-coordinate spatial pins (walk portals, transparent tea boxes, menu, soundscape, and the "Sweet is optional." sleeve reveal)
 */
export function ImmersivePhotoStage() {
  const activeSceneId = useShopStore((s) => s.activeScene);
  const sleeveOpen = useShopStore((s) => s.sleeveOpen);
  const showPins = useShopStore((s) => s.showPins);
  const highlightedTeaId = useShopStore((s) => s.highlightedTeaId);
  const setScene = useShopStore((s) => s.setScene);
  const setSleeveOpen = useShopStore((s) => s.setSleeveOpen);
  const selectTea = useShopStore((s) => s.selectTea);
  const setTeaFinderOpen = useShopStore((s) => s.setTeaFinderOpen);
  const setBotanicalOpen = useShopStore((s) => s.setBotanicalOpen);
  const setMenuOpen = useShopStore((s) => s.setMenuOpen);
  const setAudioOpen = useShopStore((s) => s.setAudioOpen);

  // Smoothly crossfade outdoor street acoustics vs. warm indoor café acoustics when walking between rooms!
  useEffect(() => {
    soundscape.setScene(activeSceneId);
  }, [activeSceneId]);

  const scene = useMemo(
    () => WALKTHROUGH_SCENES.find((s) => s.id === activeSceneId) ?? WALKTHROUGH_SCENES[0],
    [activeSceneId]
  );

  const currentImage = activeSceneId === 'table' && sleeveOpen ? SLEEVE_OPEN_IMAGE : scene.image;

  // Crossfade + forward-dolly transition state
  const [prevImage, setPrevImage] = useState<string | null>(null);
  const [fading, setFading] = useState(false);
  const [activeStory, setActiveStory] = useState<{ title: string; body: string } | null>(null);
  const [hasPanned, setHasPanned] = useState(false);
  const [viewport, setViewport] = useState({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  });

  // Smooth pan & zoom refs (updated at 60fps via rAF directly on stage element for zero React lag!)
  const stageRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoomDisplay, setZoomDisplay] = useState(1);

  // Normalized pan offset in px from centered image + zoom multiplier (1.0 .. 2.4)
  const targetZoom = useRef(1.06);
  const currentZoom = useRef(1.06);
  const targetPan = useRef({ x: 0, y: 0 });
  const currentPan = useRef({ x: 0, y: 0 });
  const parallax = useRef({ x: 0, y: 0 });

  const dragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const pinchStartDist = useRef<number | null>(null);
  const pinchStartZoom = useRef(1.06);
  const lastShownImageRef = useRef(currentImage);

  // Preload all crisp JPEGs silently right after mount for instant zero-lag transitions
  useEffect(() => {
    const urls = [...WALKTHROUGH_SCENES.map((s) => s.image), SLEEVE_OPEN_IMAGE, BOTANICAL_PRINT_IMAGE];
    urls.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  // Track viewport dimensions cleanly
  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Compute exact base stage dimensions so the 3:2 photo ALWAYS fills 100% of screen cleanly
  // with comfortable natural horizontal/vertical pan freedom on both wide laptops & portrait phones!
  const baseSize = useMemo(() => {
    const vpRatio = viewport.w / Math.max(1, viewport.h);
    if (vpRatio > PHOTO_RATIO) {
      // Wide desktop screen: match width + slight extra for immersive vertical/horizontal look
      const w = viewport.w * 1.04;
      return { w, h: w / PHOTO_RATIO };
    }
    // Narrow/portrait phone or tablet: match height so you can swipe left & right across the whole panoramic shop!
    const h = viewport.h * 1.04;
    return { w: h * PHOTO_RATIO, h };
  }, [viewport]);

  const clampPan = useCallback(
    (px: number, py: number, z: number) => {
      const scaledW = baseSize.w * z;
      const scaledH = baseSize.h * z;
      const maxX = Math.max(0, (scaledW - viewport.w) / 2);
      const maxY = Math.max(0, (scaledH - viewport.h) / 2);
      return {
        x: Math.max(-maxX, Math.min(maxX, px)),
        y: Math.max(-maxY, Math.min(maxY, py)),
      };
    },
    [baseSize, viewport]
  );

  // Trigger silky forward-dolly crossfade whenever scene or sleeve reveal changes
  useEffect(() => {
    if (lastShownImageRef.current !== currentImage) {
      setPrevImage(lastShownImageRef.current);
      setFading(true);
      lastShownImageRef.current = currentImage;
      const timer = window.setTimeout(() => {
        setFading(false);
        setPrevImage(null);
      }, 620);
      return () => clearTimeout(timer);
    }
  }, [currentImage]);

  // Reset framing cleanly to the hero focal point on scene switch
  useEffect(() => {
    setActiveStory(null);
    const z = viewport.w < 768 ? 1.02 : 1.06;
    targetZoom.current = z;
    setZoomDisplay(z);

    // Center initial pan around scene's focal point (0..1)
    // On the unfolded pastry sleeve, center cleanly on "Sweet is optional." (x=18..34%) so even narrow phones show the full line!
    const fx = activeSceneId === 'table' && sleeveOpen ? 0.24 : scene.initialFocus[0];
    const fy = activeSceneId === 'table' && sleeveOpen ? 0.46 : scene.initialFocus[1];
    const desiredX = (0.5 - fx) * baseSize.w * z;
    const desiredY = (0.5 - fy) * baseSize.h * z;
    const clamped = clampPan(desiredX, desiredY, z);
    targetPan.current = clamped;
    currentPan.current = { x: clamped.x * 0.85, y: clamped.y * 0.85 };
    currentZoom.current = Math.max(1, z - 0.05);
  }, [activeSceneId, sleeveOpen, scene.initialFocus, baseSize, clampPan, viewport.w]);

  // Silky 60fps damped physics transform loop
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      currentZoom.current += (targetZoom.current - currentZoom.current) * 0.12;
      const clamped = clampPan(targetPan.current.x, targetPan.current.y, currentZoom.current);
      targetPan.current = clamped;

      const gx = clamped.x + parallax.current.x;
      const gy = clamped.y + parallax.current.y;
      currentPan.current.x += (gx - currentPan.current.x) * 0.14;
      currentPan.current.y += (gy - currentPan.current.y) * 0.14;

      if (stageRef.current) {
        stageRef.current.style.transform = `translate3d(${currentPan.current.x.toFixed(2)}px, ${currentPan.current.y.toFixed(2)}px, 0) scale(${currentZoom.current.toFixed(4)})`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [clampPan]);

  // Pointer drag, subtle cursor parallax, mouse wheel zoom & mobile 2-finger pinch zoom
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('button, a')) return;
      dragging.current = true;
      dragStart.current = { x: e.clientX, y: e.clientY };
      el.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (dragging.current) {
        const dx = e.clientX - dragStart.current.x;
        const dy = e.clientY - dragStart.current.y;
        dragStart.current = { x: e.clientX, y: e.clientY };
        if (Math.hypot(dx, dy) > 4) setHasPanned(true);
        targetPan.current = clampPan(
          targetPan.current.x + dx * 1.15,
          targetPan.current.y + dy * 1.15,
          targetZoom.current
        );
      } else if (e.pointerType === 'mouse') {
        // Gentle subtle human head micro-parallax while moving mouse
        const nx = (e.clientX / Math.max(1, viewport.w) - 0.5) * -18;
        const ny = (e.clientY / Math.max(1, viewport.h) - 0.5) * -10;
        parallax.current = { x: nx, y: ny };
      }
    };

    const onPointerUp = () => {
      dragging.current = false;
      el.style.cursor = 'grab';
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const next = Math.max(1.0, Math.min(2.4, targetZoom.current - Math.sign(e.deltaY) * 0.14));
      targetZoom.current = next;
      setZoomDisplay(next);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        dragging.current = false;
        pinchStartDist.current = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        pinchStartZoom.current = targetZoom.current;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && pinchStartDist.current) {
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const next = Math.max(
          1.0,
          Math.min(2.4, pinchStartZoom.current * (d / pinchStartDist.current))
        );
        targetZoom.current = next;
        setZoomDisplay(next);
      }
    };

    const onTouchEnd = () => {
      pinchStartDist.current = null;
    };

    // Keyboard arrow panning + 1..6 stop switching
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      const k = e.key.toLowerCase();
      if (k >= '1' && k <= '6') {
        const target = WALKTHROUGH_SCENES[Number(k) - 1];
        if (target) setScene(target.id);
      } else if (k === 'arrowleft' || k === 'a') {
        targetPan.current = clampPan(targetPan.current.x + 110, targetPan.current.y, targetZoom.current);
      } else if (k === 'arrowright' || k === 'd') {
        targetPan.current = clampPan(targetPan.current.x - 110, targetPan.current.y, targetZoom.current);
      } else if (k === 'arrowup' || k === 'w') {
        const next = Math.min(2.4, targetZoom.current + 0.16);
        targetZoom.current = next;
        setZoomDisplay(next);
      } else if (k === 'arrowdown' || k === 's') {
        const next = Math.max(1.0, targetZoom.current - 0.16);
        targetZoom.current = next;
        setZoomDisplay(next);
      }
    };

    el.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: true });
    el.addEventListener('touchend', onTouchEnd);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      el.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [clampPan, setScene, viewport]);

  const handleHotspotClick = (h: SceneHotspot) => {
    setActiveStory(null);
    if (h.kind === 'walk' && h.targetScene) {
      setScene(h.targetScene as SceneStopId);
    } else if (h.kind === 'tea' && h.teaId) {
      selectTea(h.teaId);
    } else if (h.kind === 'finder') {
      setTeaFinderOpen(true);
    } else if (h.kind === 'botanical') {
      setBotanicalOpen(true);
    } else if (h.kind === 'menu') {
      setMenuOpen(true);
    } else if (h.kind === 'audio') {
      setAudioOpen(true);
    } else if (h.kind === 'sleeve') {
      soundscape.playPaperUnfold();
      setSleeveOpen(true);
    } else if (h.kind === 'pour') {
      soundscape.playTeaPourAndClink();
      if (h.storyTitle && h.storyBody) {
        setActiveStory({ title: h.storyTitle, body: h.storyBody });
      }
    } else if (h.kind === 'story' && h.storyTitle && h.storyBody) {
      setActiveStory({ title: h.storyTitle, body: h.storyBody });
    }
  };

  const adjustZoom = (delta: number) => {
    const next = Math.max(1.0, Math.min(2.4, targetZoom.current + delta));
    targetZoom.current = next;
    setZoomDisplay(next);
  };

  const resetView = () => {
    const z = viewport.w < 768 ? 1.02 : 1.06;
    targetZoom.current = z;
    setZoomDisplay(z);
    const fx = activeSceneId === 'table' && sleeveOpen ? 0.5 : scene.initialFocus[0];
    const fy = activeSceneId === 'table' && sleeveOpen ? 0.5 : scene.initialFocus[1];
    targetPan.current = clampPan((0.5 - fx) * baseSize.w * z, (0.5 - fy) * baseSize.h * z, z);
  };

  const visibleHotspots = activeSceneId === 'table' && sleeveOpen ? [] : scene.hotspots;

  return (
    <div
      ref={containerRef}
      className="relative flex h-full w-full cursor-grab items-center justify-center overflow-hidden bg-[#181612] select-none touch-none"
    >
      {/* Outgoing photograph with smooth forward-dolly fade */}
      {prevImage && (
        <div
          className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center transition-all duration-600 ease-out"
          style={{
            opacity: fading ? 0 : 1,
            transform: fading ? 'scale(1.12)' : 'scale(1.04)',
          }}
        >
          <img
            src={prevImage}
            alt=""
            draggable={false}
            style={{ width: baseSize.w, height: baseSize.h }}
            className="max-w-none object-cover"
          />
        </div>
      )}

      {/* Active high-resolution interactive stage + locked coordinate spatial pins */}
      <div
        ref={stageRef}
        style={{ width: baseSize.w, height: baseSize.h }}
        className="relative shrink-0 will-change-transform"
      >
        <img
          src={currentImage}
          alt={scene.title}
          draggable={false}
          className="h-full w-full object-cover"
        />

        {/* Subtle photographic edge vignette to keep HUD legible without dulling the sunlit center */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_58%,rgba(16,14,10,0.42)_100%)]" />

        {/* Spatial interactive hotspots locked to exact photo coordinates */}
        {showPins &&
          visibleHotspots.map((h) => {
            const isWalk = h.kind === 'walk';
            const isSleeve = h.kind === 'sleeve';
            const isHighlighted = Boolean(highlightedTeaId && h.teaId === highlightedTeaId);
            return (
              <button
                key={h.id}
                onClick={(e) => {
                  e.stopPropagation();
                  handleHotspotClick(h);
                }}
                style={{ left: `${h.x}%`, top: `${h.y}%` }}
                className={`group absolute z-20 -translate-x-1/2 -translate-y-1/2 transition duration-200 hover:scale-105 ${
                  isHighlighted
                    ? 'flex items-center gap-1.5 rounded-full border-2 border-[#f6d98c] bg-[#2a3824] px-3.5 py-1.5 text-xs font-bold text-[#fff3d2] shadow-[0_0_24px_rgba(246,217,140,0.75)] ring-4 ring-[#f6d98c]/35'
                    : isSleeve || h.kind === 'finder'
                      ? 'flex items-center gap-1.5 rounded-full border border-[#f5dfa9]/80 bg-[#232d1f]/88 px-3.5 py-1.5 text-xs font-medium text-[#f8f2e4] shadow-xl backdrop-blur-md hover:bg-[#2d3b27]'
                      : isWalk
                        ? 'flex items-center gap-1.5 rounded-full border border-[#f5ead4]/65 bg-[#1d2419]/80 px-3 py-1.5 text-xs font-semibold text-[#f8f2e4] shadow-xl backdrop-blur-md hover:border-[#e6c580] hover:bg-[#283322]'
                        : 'flex items-center gap-1.5 rounded-full border border-[#f5ead4]/55 bg-[#f7f0e2]/90 px-2.5 py-1 text-[11px] font-semibold text-[#222c1d] shadow-lg backdrop-blur-md hover:bg-white'
                }`}
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full ${
                    isHighlighted || isSleeve || h.kind === 'finder' || isWalk
                      ? 'bg-[#e3c27e] text-[#1f261b]'
                      : 'bg-[#2a3825] text-[#f5eedf]'
                  }`}
                >
                  {isWalk && <ArrowRight className="h-3 w-3" />}
                  {(isSleeve || h.kind === 'finder') && <Sparkles className="h-3 w-3" />}
                  {h.kind === 'botanical' && <Leaf className="h-3 w-3" />}
                  {(h.kind === 'tea' || h.kind === 'pour') && <CupSoda className="h-3 w-3" />}
                  {h.kind === 'menu' && <BookOpen className="h-3 w-3" />}
                  {h.kind === 'audio' && <Volume2 className="h-3 w-3" />}
                  {h.kind === 'story' && <Info className="h-3 w-3" />}
                </span>
                <span className="whitespace-nowrap">{h.label}</span>
              </button>
            );
          })}
      </div>

      {/* Subtle golden afternoon dust motes + gentle steam above seated cup */}
      <SunlitAtmosphereCanvas teacupSteam={scene.hasTeacupSteam && !sleeveOpen} />

      {/* Gentle self-dismissing pan hint on portrait phones/narrow windows */}
      {!hasPanned && viewport.w < viewport.h && !(activeSceneId === 'table' && sleeveOpen) && (
        <div className="pointer-events-none fixed inset-x-0 top-20 z-20 flex justify-center px-4">
          <div className="rounded-full border border-[#e3c68a]/35 bg-[#1b2218]/75 px-3.5 py-1 text-[11px] font-medium text-[#ede2cc] shadow-lg backdrop-blur-md">
            ← Drag left &amp; right to look around →
          </div>
        </div>
      )}

      {/* Compact editorial Story Popover card when inspecting a detail pin */}
      {activeStory && (
        <div className="pointer-events-none fixed inset-x-0 bottom-36 z-30 flex justify-center px-4 sm:bottom-32">
          <div className="pointer-events-auto relative w-full max-w-md rounded-2xl border border-[#e3c68a]/40 bg-[#1f271c]/94 p-4 text-[#f5efe2] shadow-2xl backdrop-blur-md">
            <button
              onClick={() => setActiveStory(null)}
              aria-label="Close note"
              className="absolute top-3 right-3 rounded-full p-1 text-[#d2c8b4] hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
            <h4 className="font-serif-display pr-6 text-lg font-bold text-[#f4dfb0]">
              {activeStory.title}
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-[#dfd5c3]">{activeStory.body}</p>
          </div>
        </div>
      )}

      {/* Subtle vertical zoom controls on right edge (great for leaning in close on laptops & tablets) */}
      <div className="fixed right-3 bottom-36 z-20 hidden flex-col gap-1.5 sm:flex">
        <button
          onClick={() => adjustZoom(0.25)}
          aria-label="Zoom in"
          className="rounded-full border border-white/15 bg-[#1f261c]/80 p-2 text-[#f4ede0] shadow-lg backdrop-blur-md transition hover:bg-[#2d3828]"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          onClick={() => adjustZoom(-0.25)}
          aria-label="Zoom out"
          className="rounded-full border border-white/15 bg-[#1f261c]/80 p-2 text-[#f4ede0] shadow-lg backdrop-blur-md transition hover:bg-[#2d3828]"
        >
          <Minus className="h-4 w-4" />
        </button>
        {zoomDisplay > 1.12 && (
          <button
            onClick={resetView}
            aria-label="Reset zoom"
            className="rounded-full border border-white/15 bg-[#1f261c]/80 p-2 text-[#e3c384] shadow-lg backdrop-blur-md transition hover:bg-[#2d3828]"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}

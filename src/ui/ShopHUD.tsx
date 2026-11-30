import { useEffect, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  MapPin,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  APPLE_TEAS,
  BOTANICAL_PRINT_IMAGE,
  MODEST_COFFEE_MENU,
  PASTRY_INFO,
  WALKTHROUGH_SCENES,
  type CaffeineTier,
  type TeaMood,
} from '../data/shopData';
import { useShopStore } from '../store/useShopStore';
import { soundscape } from '../audio/soundscape';

export function InspectModals() {
  const selectedTeaId = useShopStore((s) => s.selectedTeaId);
  const selectTea = useShopStore((s) => s.selectTea);
  const teaFinderOpen = useShopStore((s) => s.teaFinderOpen);
  const setTeaFinderOpen = useShopStore((s) => s.setTeaFinderOpen);
  const botanicalOpen = useShopStore((s) => s.botanicalOpen);
  const setBotanicalOpen = useShopStore((s) => s.setBotanicalOpen);
  const setHighlightedTeaId = useShopStore((s) => s.setHighlightedTeaId);
  const setScene = useShopStore((s) => s.setScene);
  const menuOpen = useShopStore((s) => s.menuOpen);
  const setMenuOpen = useShopStore((s) => s.setMenuOpen);
  const audioOpen = useShopStore((s) => s.audioOpen);
  const setAudioOpen = useShopStore((s) => s.setAudioOpen);
  const audioEnabled = useShopStore((s) => s.audioEnabled);
  const setAudioEnabled = useShopStore((s) => s.setAudioEnabled);
  const audioUnlocked = useShopStore((s) => s.audioUnlocked);
  const setAudioUnlocked = useShopStore((s) => s.setAudioUnlocked);
  const fanVol = useShopStore((s) => s.fanVol);
  const streetVol = useShopStore((s) => s.streetVol);
  const ceramicVol = useShopStore((s) => s.ceramicVol);
  const guitarVol = useShopStore((s) => s.guitarVol);
  const setVolumes = useShopStore((s) => s.setVolumes);

  const [finderMood, setFinderMood] = useState<TeaMood | null>(null);
  const [finderCaf, setFinderCaf] = useState<CaffeineTier | 'any' | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        selectTea(null);
        setMenuOpen(false);
        setAudioOpen(false);
        setTeaFinderOpen(false);
        setBotanicalOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectTea, setMenuOpen, setAudioOpen, setTeaFinderOpen, setBotanicalOpen]);

  // Match the barista's 2-question recommendation cleanly across our 7 unique apple teas
  const recommendedTea = (() => {
    if (!finderMood) return null;
    const byMood = APPLE_TEAS.filter((t) => t.mood === finderMood);
    if (finderCaf && finderCaf !== 'any') {
      const exact = byMood.find((t) => t.caffeineTier === finderCaf);
      if (exact) return exact;
      const byCaf = APPLE_TEAS.find((t) => t.caffeineTier === finderCaf);
      if (byCaf) return byCaf;
    }
    return byMood[0] ?? APPLE_TEAS[0];
  })();

  // Start built-in soundscape by default; if browser autoplay pauses AudioContext, unlock seamlessly on first touch/click/key
  useEffect(() => {
    if (audioEnabled) {
      const running = soundscape.start({ fanVol, streetVol, ceramicVol, guitarVol });
      if (running) setAudioUnlocked(true);
    } else {
      soundscape.stop();
      setAudioUnlocked(false);
    }
  }, [audioEnabled, fanVol, streetVol, ceramicVol, guitarVol, setAudioUnlocked]);

  useEffect(() => {
    if (!audioEnabled || audioUnlocked) return;
    const unlock = async () => {
      const ok = await soundscape.tryResume();
      if (ok) {
        setAudioUnlocked(true);
      } else {
        const started = soundscape.start({ fanVol, streetVol, ceramicVol, guitarVol });
        if (started) setAudioUnlocked(true);
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [audioEnabled, audioUnlocked, fanVol, streetVol, ceramicVol, guitarVol, setAudioUnlocked]);

  const selectedIndex = APPLE_TEAS.findIndex((t) => t.id === selectedTeaId);
  const selectedTea = selectedIndex >= 0 ? APPLE_TEAS[selectedIndex] : null;

  const stepTea = (dir: -1 | 1) => {
    if (selectedIndex < 0) return;
    const next = (selectedIndex + dir + APPLE_TEAS.length) % APPLE_TEAS.length;
    selectTea(APPLE_TEAS[next].id);
  };

  return (
    <>
      {/* === 1. TRANSPARENT APPLE TEA BOX INSPECTOR === */}
      {selectedTea && (
        <div
          className="fixed inset-0 z-40 flex items-end justify-center bg-black/55 p-3 backdrop-blur-xs sm:items-center sm:p-6"
          onClick={() => selectTea(null)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-3xl border border-[#d6be8e]/30 bg-[#f6efe0] text-[#242c1f] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="relative px-6 py-5 text-[#f7f2e8]"
              style={{ backgroundColor: selectedTea.labelTint }}
            >
              <button
                onClick={() => selectTea(null)}
                aria-label="Close tea box"
                className="absolute top-4 right-4 rounded-full bg-black/15 p-1.5 transition hover:bg-black/25"
              >
                <X className="h-4 w-4" />
              </button>
              <p className="text-[11px] font-semibold tracking-[0.2em] uppercase opacity-80">
                ANNIE’S APPLES · CLEAR DISPLAY BOX (50G)
              </p>
              <h3 className="font-serif-display mt-1 text-2xl font-bold leading-tight">
                {selectedTea.name}
              </h3>
              <p className="font-he mt-0.5 text-sm opacity-90">{selectedTea.nameHe}</p>
            </div>

            <div className="space-y-4 p-6">
              <p className="text-[15px] leading-relaxed text-[#353d2e]">{selectedTea.notes}</p>

              <div className="rounded-xl border border-[#2d3a27]/12 bg-[#fdfaf2] p-3 text-xs">
                <div className="font-semibold text-[#7b5d3b]">VISIBLE INSIDE THE CLEAR BOX</div>
                <div className="mt-1 text-[#242c1f]">{selectedTea.visibleIngredients}</div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-[#ebe2cf] p-3">
                  <div className="font-semibold text-[#6e5b42]">TEA / HERBAL BASE</div>
                  <div className="mt-1 font-medium text-[#242c1f]">{selectedTea.base}</div>
                </div>
                <div className="rounded-xl bg-[#ebe2cf] p-3">
                  <div className="font-semibold text-[#6e5b42]">CAFFEINE &amp; BREW</div>
                  <div className="mt-1 font-medium text-[#242c1f]">{selectedTea.caffeine}</div>
                  <div className="mt-0.5 text-[#5a5042]">
                    {selectedTea.tempC}°C · {selectedTea.steepMin}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-[#2d3a27]/15 bg-[#fdfaf3] px-4 py-3 text-sm">
                <div>
                  <span className="text-xs text-[#6e6456]">Cup</span>
                  <div className="font-bold">₪{selectedTea.cupPriceNis}</div>
                </div>
                <div className="h-6 w-px bg-[#2d3a27]/15" />
                <div>
                  <span className="text-xs text-[#6e6456]">Pot for 2</span>
                  <div className="font-bold">₪{selectedTea.potPriceNis}</div>
                </div>
                <div className="h-6 w-px bg-[#2d3a27]/15" />
                <div>
                  <span className="text-xs text-[#6e6456]">50g Clear Box</span>
                  <div className="font-bold">₪{selectedTea.boxPriceNis}</div>
                </div>
              </div>

              <p className="text-center text-xs italic text-[#6c604e]">
                Steeped unsweetened with dedicated tea water · Sweeteners always on the side.
              </p>

              <div className="flex items-center justify-between pt-1">
                <button
                  onClick={() => stepTea(-1)}
                  className="flex items-center gap-1 rounded-full border border-[#2d3a27]/20 px-3.5 py-1.5 text-xs font-medium hover:bg-[#ebe2cf]"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev blend
                </button>
                <span className="text-xs text-[#6b604f]">
                  {selectedIndex + 1} / {APPLE_TEAS.length}
                </span>
                <button
                  onClick={() => stepTea(1)}
                  className="flex items-center gap-1 rounded-full border border-[#2d3a27]/20 px-3.5 py-1.5 text-xs font-medium hover:bg-[#ebe2cf]"
                >
                  Next blend
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* === 2. LARGE-PRINT MENU MODAL (PRICES IN ₪ NIS) === */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 flex items-end justify-center bg-black/60 p-2 backdrop-blur-xs sm:items-center sm:p-6"
          onClick={() => setMenuOpen(false)}
        >
          <div
            className="max-h-[88dvh] w-full max-w-2xl overflow-y-auto rounded-3xl border-2 border-[#2d3a27]/35 bg-[#f6efe0] p-5 text-[#222b1e] shadow-2xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#2d3a27]/15 pb-4">
              <div>
                <h2 className="font-serif-display text-3xl font-bold tracking-wide text-[#24301f]">
                  ANNIE’S APPLES · MENU
                </h2>
                <p className="mt-1 text-xs text-[#645949]">
                  Rothschild Blvd 12 · Herzl St 14, Tel Aviv · Prices in NIS (₪) · All teas steeped unsweetened
                </p>
              </div>
              <button
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="rounded-full bg-[#2d3a27]/10 p-2 hover:bg-[#2d3a27]/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5">
              <div className="mb-3 flex items-baseline justify-between">
                <h3 className="text-xs font-bold tracking-[0.18em] text-[#8b3e2f] uppercase">
                  SEVEN UNIQUE APPLE TEAS
                </h3>
                <span className="text-xs font-medium text-[#645949]">Cup / Pot for 2 / Box</span>
              </div>

              <div className="space-y-2.5">
                {APPLE_TEAS.map((tea) => (
                  <button
                    key={tea.id}
                    onClick={() => {
                      setMenuOpen(false);
                      selectTea(tea.id);
                    }}
                    className="flex w-full items-start justify-between gap-3 rounded-2xl bg-[#efe6d4]/80 px-3.5 py-2.5 text-left transition hover:bg-[#e7dcc5]"
                  >
                    <div className="flex items-start gap-2.5">
                      <span
                        className="mt-1.5 h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: tea.labelTint }}
                      />
                      <div>
                        <div className="font-semibold text-[#1f281b]">
                          {tea.name}
                          <span className="font-he ml-2 text-xs font-normal text-[#6a5f4f]">
                            {tea.nameHe}
                          </span>
                        </div>
                        <div className="text-xs text-[#595043]">
                          {tea.base} · {tea.caffeine} · {tea.tempC}°C
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0 text-right text-sm font-bold text-[#24301f]">
                      ₪{tea.cupPriceNis} / ₪{tea.potPriceNis}
                      <div className="text-[11px] font-medium text-[#6a5f4f]">₪{tea.boxPriceNis}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#2d3a27]/15 bg-[#fdfaf3] p-4">
                <div className="text-[11px] font-bold tracking-[0.16em] text-[#8b3e2f] uppercase">
                  BAKED TODAY
                </div>
                <div className="mt-1.5 flex items-baseline justify-between">
                  <div className="font-serif-display text-xl font-bold">{PASTRY_INFO.name}</div>
                  <span className="text-lg font-bold">₪{PASTRY_INFO.priceNis}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#5c5244]">{PASTRY_INFO.desc}</p>
                <div className="mt-2.5 inline-block rounded-lg bg-[#ebe0c8] px-2.5 py-1 text-xs font-semibold text-[#2d3a27]">
                  Next warm tray at {PASTRY_INFO.nextBatchTime}
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl bg-[#2d3a27] p-4 text-[#f5efe2]">
                <div>
                  <div className="text-[11px] font-bold tracking-[0.16em] text-[#e2c283] uppercase">
                    FIRST VISIT PAIRING
                  </div>
                  <div className="font-serif-display mt-1.5 text-xl font-semibold">
                    {PASTRY_INFO.pairingName}
                  </div>
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <span className="text-xs text-[#d6cbb7]">Ask for a complimentary tea taste</span>
                  <span className="text-2xl font-bold text-[#f3dfb0]">
                    ₪{PASTRY_INFO.pairingPriceNis}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 border-t border-[#2d3a27]/15 pt-4">
              <div className="mb-2 text-[11px] font-semibold tracking-[0.15em] text-[#6a6051] uppercase">
                ALSO POURING QUIETLY · COFFEE
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-1.5 text-sm text-[#4a4339]">
                {MODEST_COFFEE_MENU.map((c) => (
                  <span key={c.name}>
                    {c.name} <strong className="text-[#242c1f]">₪{c.priceNis}</strong>
                  </span>
                ))}
              </div>
              <p className="font-serif-display mt-4 border-t border-[#2d3a27]/10 pt-3 text-center text-base italic text-[#3a4733]">
                Not every apple is meant to be sweet.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* === 3. SOUNDSCAPE MIXER + HEARTBEATS LINK === */}
      {audioOpen && (
        <div
          className="fixed inset-0 z-40 flex items-end justify-center bg-black/45 p-3 backdrop-blur-xs sm:items-start sm:justify-end sm:p-6 sm:pt-16"
          onClick={() => setAudioOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl border border-[#d6be8e]/30 bg-[#23291f]/95 p-5 text-[#f5efe2] shadow-2xl backdrop-blur-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                {audioEnabled ? (
                  <Volume2 className="h-4 w-4 text-[#e2c283]" />
                ) : (
                  <VolumeX className="h-4 w-4 text-[#a89f90]" />
                )}
                <h3 className="font-serif-display text-lg font-semibold">Shop Soundscape</h3>
              </div>
              <button
                onClick={() => setAudioOpen(false)}
                aria-label="Close audio mixer"
                className="rounded-full p-1 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <button
              onClick={() => setAudioEnabled(!audioEnabled)}
              className={`mt-4 flex w-full items-center justify-center gap-2 rounded-2xl py-2.5 text-sm font-semibold transition ${
                audioEnabled
                  ? 'bg-[#e2c283] text-[#1d2219]'
                  : 'bg-white/10 text-[#f5efe2] hover:bg-white/15'
              }`}
            >
              {audioEnabled ? (
                <>
                  <Volume2 className="h-4 w-4" /> Ambience Playing — Tap to Mute
                </>
              ) : (
                <>
                  <VolumeX className="h-4 w-4" /> Start Shop Ambience
                </>
              )}
            </button>

            <div className="mt-4 space-y-3 text-xs">
              {[
                { key: 'fanVol' as const, label: 'Soft window fan hum', val: fanVol },
                { key: 'streetVol' as const, label: 'Rothschild breeze & birdsong', val: streetVol },
                { key: 'ceramicVol' as const, label: 'Ceramic cup & saucer clinks', val: ceramicVol },
                { key: 'guitarVol' as const, label: 'Indie-folk fingerpicking guitar (Pixabay)', val: guitarVol },
              ].map((s) => (
                <label key={s.key} className="block">
                  <div className="mb-1 flex justify-between text-[#ded5c5]">
                    <span>{s.label}</span>
                    <span>{Math.round(s.val * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={s.val}
                    onChange={(e) => setVolumes({ [s.key]: parseFloat(e.target.value) })}
                    className="h-1.5 w-full cursor-pointer accent-[#d9b46e]"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* === 4. BARISTA'S 2-TAP "FIND YOUR APPLE TEA" GUIDE === */}
      {teaFinderOpen && (
        <div
          className="fixed inset-0 z-40 flex items-end justify-center bg-black/55 p-3 backdrop-blur-xs sm:items-center sm:p-6"
          onClick={() => setTeaFinderOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-[#d6be8e]/35 bg-[#f6efe0] p-6 text-[#222b1e] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold tracking-[0.18em] text-[#8b3e2f] uppercase">
                  COMPLIMENTARY TASTE GUIDE
                </p>
                <h3 className="font-serif-display mt-0.5 text-2xl font-bold">
                  Find Your Apple Tea
                </h3>
              </div>
              <button
                onClick={() => setTeaFinderOpen(false)}
                aria-label="Close tea finder"
                className="rounded-full bg-[#2d3a27]/10 p-1.5 hover:bg-[#2d3a27]/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-2 text-xs text-[#5d5345]">
              “Not every apple is meant to be sweet. Tell me what feels right this afternoon and I’ll pour you a tiny taste.”
            </p>

            {/* Step 1: Flavor Mood */}
            <div className="mt-4">
              <div className="mb-2 text-[11px] font-bold tracking-wider text-[#6a5b45] uppercase">
                1. Flavor Mood
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { id: 'bright' as const, title: 'Bright & herbal', sub: 'Crisp green apple & citrus' },
                  { id: 'warm' as const, title: 'Warm & spiced', sub: 'Cinnamon or cardamom glow' },
                  { id: 'toasty' as const, title: 'Deep & toasty', sub: 'Smoked black or nutty rice' },
                  { id: 'floral' as const, title: 'Delicate & floral', sub: 'White peony or chamomile' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setFinderMood(opt.id)}
                    className={`rounded-2xl border p-3 text-left transition ${
                      finderMood === opt.id
                        ? 'border-[#2d3a27] bg-[#2d3a27] text-[#f7f0e2]'
                        : 'border-[#2d3a27]/15 bg-[#fdfaf2] hover:bg-[#efe6d4]'
                    }`}
                  >
                    <div className="font-semibold">{opt.title}</div>
                    <div
                      className={`mt-0.5 text-[11px] ${
                        finderMood === opt.id ? 'text-[#dfd3bc]' : 'text-[#6c604e]'
                      }`}
                    >
                      {opt.sub}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Caffeine */}
            <div className="mt-4">
              <div className="mb-2 text-[11px] font-bold tracking-wider text-[#6a5b45] uppercase">
                2. Caffeine Preference
              </div>
              <div className="flex flex-wrap gap-1.5 text-xs">
                {[
                  { id: 'none' as const, label: 'Caffeine-free' },
                  { id: 'light' as const, label: 'Light' },
                  { id: 'full' as const, label: 'Full-bodied' },
                  { id: 'any' as const, label: 'Surprise me' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setFinderCaf(opt.id)}
                    className={`rounded-full px-3 py-1.5 font-medium transition ${
                      finderCaf === opt.id
                        ? 'bg-[#8b3e2f] text-[#faf5eb]'
                        : 'bg-[#ebe2cf] text-[#2d3626] hover:bg-[#e1d5bc]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Recommendation Card */}
            {recommendedTea && (
              <div className="mt-5 rounded-2xl border border-[#2d3a27]/20 bg-[#fdfaf3] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold tracking-wider text-[#8b3e2f] uppercase">
                    POURING FOR YOU
                  </span>
                  <span className="text-xs font-bold text-[#24301f]">
                    ₪{recommendedTea.cupPriceNis} cup · {recommendedTea.tempC}°C
                  </span>
                </div>
                <div className="font-serif-display mt-1 text-xl font-bold text-[#1f281b]">
                  {recommendedTea.name}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#574d40]">
                  {recommendedTea.notes}
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => {
                      setHighlightedTeaId(recommendedTea.id);
                      setTeaFinderOpen(false);
                      setScene('teawall');
                    }}
                    className="flex-1 rounded-full bg-[#2d3a27] py-2 text-xs font-semibold text-[#f7f1e3] transition hover:bg-[#3a4b33]"
                  >
                    Spotlight on Tea Wall
                  </button>
                  <button
                    onClick={() => {
                      setTeaFinderOpen(false);
                      selectTea(recommendedTea.id);
                    }}
                    className="rounded-full border border-[#2d3a27]/25 px-4 py-2 text-xs font-semibold text-[#24301f] hover:bg-[#ebe2cf]"
                  >
                    Brew Notes
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* === 5. FRAMED BOTANICAL PRINT LIGHTBOX: ARTEMISIA ANNUA ("SWEET ANNIE") === */}
      {botanicalOpen && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs sm:p-6"
          onClick={() => setBotanicalOpen(false)}
        >
          <div
            className="relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-[#e2c68e]/35 bg-[#f6efe0] text-[#222b1e] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setBotanicalOpen(false)}
              aria-label="Close botanical print"
              className="absolute top-3 right-3 z-10 rounded-full bg-[#1e261a]/75 p-2 text-[#f6efe0] backdrop-blur-md transition hover:bg-[#1e261a]"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={BOTANICAL_PRINT_IMAGE}
              alt="Framed vintage botanical print of Artemisia annua"
              className="max-h-[58dvh] w-full object-cover"
            />
            <div className="space-y-2 p-5">
              <p className="text-[11px] font-bold tracking-[0.18em] text-[#8b3e2f] uppercase">
                ON THE WALL · BOTANICAL TRIVIA
              </p>
              <h3 className="font-serif-display text-2xl font-bold italic text-[#1f281b]">
                Artemisia annua <span className="not-italic font-medium text-[#5e5242]">(“Sweet Annie”)</span>
              </h3>
              <p className="text-xs leading-relaxed text-[#4b4338]">
                Despite its gentle common name, <em>Artemisia annua</em> (Sweet Wormwood) is a wild, fierce,
                fragrant medicinal herb—famous as the source of Nobel Prize–winning artemisinin—and is
                unapologetically sharp, herbal, and <strong>not sweet</strong>.
              </p>
              <p className="font-serif-display pt-1 text-sm italic text-[#36442f]">
                Not every apple is meant to be sweet.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function ShopHUD() {
  const activeScene = useShopStore((s) => s.activeScene);
  const setScene = useShopStore((s) => s.setScene);
  const setMenuOpen = useShopStore((s) => s.setMenuOpen);
  const audioOpen = useShopStore((s) => s.audioOpen);
  const setAudioOpen = useShopStore((s) => s.setAudioOpen);
  const audioEnabled = useShopStore((s) => s.audioEnabled);
  const audioUnlocked = useShopStore((s) => s.audioUnlocked);
  const showPins = useShopStore((s) => s.showPins);
  const togglePins = useShopStore((s) => s.togglePins);
  const sleeveOpen = useShopStore((s) => s.sleeveOpen);
  const toggleSleeve = useShopStore((s) => s.toggleSleeve);
  const setTeaFinderOpen = useShopStore((s) => s.setTeaFinderOpen);

  const stopIdx = WALKTHROUGH_SCENES.findIndex((s) => s.id === activeScene);
  const currentStop = WALKTHROUGH_SCENES[stopIdx] ?? WALKTHROUGH_SCENES[0];

  const goStop = (delta: -1 | 1) => {
    const next = (stopIdx + delta + WALKTHROUGH_SCENES.length) % WALKTHROUGH_SCENES.length;
    setScene(WALKTHROUGH_SCENES[next].id);
  };

  return (
    <>
      {/* === CLEAN ENGLISH-ONLY TOP FLOATING BAR === */}
      <header
        className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-2 p-3 sm:p-4"
        style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}
      >
        <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-[#e3ca94]/30 bg-[#1d2419]/80 px-3 py-1.5 text-[#f6efe0] shadow-lg backdrop-blur-md sm:gap-2.5 sm:px-3.5 sm:py-2">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#dfb970] sm:h-4 sm:w-4" />
          <div className="leading-tight">
            <div className="font-serif-display whitespace-nowrap text-sm font-bold tracking-wide sm:text-lg">
              Annie’s Apples
            </div>
            <div className="hidden text-[11px] text-[#d5c9b4] sm:block">
              Rothschild 12 &amp; Herzl 14 · Tel Aviv
            </div>
          </div>
        </div>

        <div className="pointer-events-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => setMenuOpen(true)}
            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#e3ca94]/35 bg-[#f5eedf]/95 px-3 py-1.5 text-xs font-semibold text-[#24301f] shadow-md backdrop-blur-md transition hover:bg-white sm:px-3.5 sm:py-2"
          >
            <BookOpen className="h-3.5 w-3.5 shrink-0" />
            <span>Menu ₪</span>
          </button>

          <button
            onClick={togglePins}
            title={showPins ? 'Hide interactive pins for pure photo view' : 'Show interactive pins'}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold shadow-md backdrop-blur-md transition ${
              !showPins
                ? 'border-[#e2c283] bg-[#e2c283] text-[#1e241b]'
                : 'border-white/15 bg-[#1d2419]/80 text-[#f4ede0] hover:bg-[#2a3424]'
            }`}
          >
            {showPins ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{showPins ? 'Pins On' : 'Clean View'}</span>
          </button>

          <button
            onClick={() => setAudioOpen(!audioOpen)}
            aria-label="Shop soundscape"
            className={`flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold shadow-md backdrop-blur-md transition ${
              audioEnabled
                ? 'border-[#e2c283] bg-[#36492f] text-[#f7e7be]'
                : 'border-white/15 bg-[#1d2419]/80 text-[#f4ede0] hover:bg-[#2a3424]'
            }`}
          >
            {audioEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">
              {audioEnabled && !audioUnlocked ? 'Tap for Sound' : 'Sound'}
            </span>
          </button>
        </div>
      </header>

      {/* === SUBTLE CONTEXTUAL ACTIONS ON TEA WALL & SEATED TABLE === */}
      {activeScene === 'teawall' && (
        <div className="pointer-events-none fixed inset-x-0 bottom-36 z-20 flex justify-center px-4 sm:bottom-32">
          <button
            onClick={() => setTeaFinderOpen(true)}
            className="pointer-events-auto flex items-center gap-2 rounded-full border border-[#e3ca94]/55 bg-[#20291c]/90 px-4 py-2 text-xs font-medium text-[#f5eedf] shadow-xl backdrop-blur-md transition hover:bg-[#2d3a27]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#e4c17a]" />
            Not sure which tea? Find your match
          </button>
        </div>
      )}

      {activeScene === 'table' && (
        <div className="pointer-events-none fixed inset-x-0 bottom-36 z-20 flex justify-center px-4 sm:bottom-32">
          <button
            onClick={() => {
              if (!sleeveOpen) soundscape.playPaperUnfold();
              toggleSleeve();
            }}
            className="pointer-events-auto flex items-center gap-2 rounded-full border border-[#e3ca94]/55 bg-[#20291c]/90 px-4 py-2 text-xs font-medium text-[#f5eedf] shadow-xl backdrop-blur-md transition hover:bg-[#2d3a27]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#e4c17a]" />
            {sleeveOpen ? 'Back to the table view' : 'Open the pastry sleeve'}
          </button>
        </div>
      )}

      {/* === BOTTOM WALKTHROUGH DOCK === */}
      <footer
        className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2 p-2.5 sm:p-4"
        style={{ paddingBottom: 'max(0.65rem, env(safe-area-inset-bottom))' }}
      >
        <div className="pointer-events-auto w-full max-w-3xl rounded-3xl border border-[#e3ca94]/25 bg-[#1a2017]/84 px-3 py-2.5 text-[#f5efe2] shadow-2xl backdrop-blur-md sm:px-4 sm:py-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-2">
                <span className="font-serif-display truncate text-base font-bold text-[#f7f0e2] sm:text-lg">
                  {activeScene === 'table' && sleeveOpen
                    ? 'Inside the Pastry Sleeve'
                    : currentStop.title}
                </span>
                <span className="hidden text-[11px] text-[#b9ae9a] md:inline">
                  Drag to look · Pinch or scroll to zoom · Tap pins to step inside
                </span>
              </div>
              <p className="line-clamp-2 text-xs leading-snug text-[#d4cab7] sm:line-clamp-1">
                {activeScene === 'table' && sleeveOpen
                  ? 'Warm-ivory cotton paper, debossed apple outside, quiet letterpress inside.'
                  : currentStop.subtitle}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                onClick={() => goStop(-1)}
                aria-label="Previous stop"
                className="rounded-full bg-white/10 p-1.5 text-[#f4ede0] transition hover:bg-white/20"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => goStop(1)}
                aria-label="Next stop"
                className="rounded-full bg-white/10 p-1.5 text-[#f4ede0] transition hover:bg-white/20"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="no-scrollbar mt-2 flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {WALKTHROUGH_SCENES.map((st) => {
              const active = activeScene === st.id;
              return (
                <button
                  key={st.id}
                  onClick={() => setScene(st.id)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-[#e3c384] text-[#1c2318] shadow-xs'
                      : 'bg-white/8 text-[#dfd6c5] hover:bg-white/15'
                  }`}
                >
                  {st.shortLabel}
                </button>
              );
            })}
          </div>
        </div>
      </footer>
    </>
  );
}

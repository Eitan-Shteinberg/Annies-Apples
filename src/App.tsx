import { useProgress } from '@react-three/drei';
import { ShopScene } from './scene/ShopScene';
import { InspectModals, ShopHUD } from './ui/ShopHUD';

function LoadingVeil() {
  const { active, progress } = useProgress();
  if (!active && progress >= 100) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#232d1f] text-[#f5eee0] transition-opacity duration-500">
      <img src="./apple-favicon.svg" alt="" className="mb-4 h-14 w-14 rounded-2xl shadow-lg" />
      <h1 className="font-serif-display text-3xl font-bold tracking-wide">Annie’s Apples</h1>
      <p className="mt-1 text-xs tracking-[0.2em] text-[#d6c7a8] uppercase">
        Rothschild 12 &amp; Herzl 14 · Tel Aviv
      </p>
      <div className="mt-5 h-1 w-44 overflow-hidden rounded-full bg-white/15">
        <div
          className="h-full rounded-full bg-[#e3c384] transition-all duration-300"
          style={{ width: `${Math.max(12, Math.round(progress))}%` }}
        />
      </div>
    </div>
  );
}

export function App() {
  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-[#1e1b16]">
      <ShopScene />
      <ShopHUD />
      <InspectModals />
      <LoadingVeil />
    </main>
  );
}

export default App;

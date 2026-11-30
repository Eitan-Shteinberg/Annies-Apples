import { ImmersivePhotoStage } from './components/ImmersivePhotoStage';
import { InspectModals, ShopHUD } from './ui/ShopHUD';

export function App() {
  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-[#181612]">
      <ImmersivePhotoStage />
      <ShopHUD />
      <InspectModals />
    </main>
  );
}

export default App;

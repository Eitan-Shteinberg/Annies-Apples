import { create } from 'zustand';
import type { SceneStopId } from '../data/shopData';

interface ShopState {
  activeScene: SceneStopId;
  sleeveOpen: boolean;
  selectedTeaId: string | null;
  highlightedTeaId: string | null;
  teaFinderOpen: boolean;
  botanicalOpen: boolean;
  menuOpen: boolean;
  audioOpen: boolean;
  audioEnabled: boolean;
  audioUnlocked: boolean;
  showPins: boolean;
  fanVol: number;
  streetVol: number;
  ceramicVol: number;
  guitarVol: number;
  setScene: (scene: SceneStopId) => void;
  setSleeveOpen: (open: boolean) => void;
  toggleSleeve: () => void;
  selectTea: (teaId: string | null) => void;
  setHighlightedTeaId: (teaId: string | null) => void;
  setTeaFinderOpen: (open: boolean) => void;
  setBotanicalOpen: (open: boolean) => void;
  setMenuOpen: (open: boolean) => void;
  setAudioOpen: (open: boolean) => void;
  setAudioEnabled: (enabled: boolean) => void;
  setAudioUnlocked: (unlocked: boolean) => void;
  togglePins: () => void;
  setVolumes: (partial: Partial<Pick<ShopState, 'fanVol' | 'streetVol' | 'ceramicVol' | 'guitarVol'>>) => void;
}

export const useShopStore = create<ShopState>((set) => ({
  activeScene: 'corner',
  sleeveOpen: false,
  selectedTeaId: null,
  highlightedTeaId: null,
  teaFinderOpen: false,
  botanicalOpen: false,
  menuOpen: false,
  audioOpen: false,
  audioEnabled: true,
  audioUnlocked: false,
  showPins: true,
  fanVol: 0.45,
  streetVol: 0.52,
  ceramicVol: 0.45,
  guitarVol: 0.52,

  setScene: (activeScene) =>
    set({
      activeScene,
      sleeveOpen: false,
    }),
  setSleeveOpen: (sleeveOpen) => set({ sleeveOpen }),
  toggleSleeve: () => set((s) => ({ sleeveOpen: !s.sleeveOpen })),
  selectTea: (selectedTeaId) => set({ selectedTeaId }),
  setHighlightedTeaId: (highlightedTeaId) => set({ highlightedTeaId }),
  setTeaFinderOpen: (teaFinderOpen) => set({ teaFinderOpen }),
  setBotanicalOpen: (botanicalOpen) => set({ botanicalOpen }),
  setMenuOpen: (menuOpen) => set({ menuOpen }),
  setAudioOpen: (audioOpen) => set({ audioOpen }),
  setAudioEnabled: (audioEnabled) => set({ audioEnabled }),
  setAudioUnlocked: (audioUnlocked) => set({ audioUnlocked }),
  togglePins: () => set((s) => ({ showPins: !s.showPins })),
  setVolumes: (partial) => set((s) => ({ ...s, ...partial })),
}));

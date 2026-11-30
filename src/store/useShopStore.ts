import { create } from 'zustand';
import type { CameraStopId } from '../data/shopData';

export type QualityTier = 'auto' | 'high' | 'mobile';

interface ShopState {
  activeStop: CameraStopId;
  navNonce: number;
  walkTarget: [number, number, number] | null;
  sleeveOpen: boolean;
  selectedTeaId: string | null;
  menuOpen: boolean;
  audioOpen: boolean;
  audioEnabled: boolean;
  fanVol: number;
  streetVol: number;
  ceramicVol: number;
  guitarVol: number;
  quality: QualityTier;
  cutawayOverride: boolean | null;
  setStop: (stop: CameraStopId) => void;
  walkTo: (pos: [number, number, number]) => void;
  clearWalkTarget: () => void;
  toggleSleeve: () => void;
  selectTea: (teaId: string | null) => void;
  setMenuOpen: (open: boolean) => void;
  setAudioOpen: (open: boolean) => void;
  setAudioEnabled: (enabled: boolean) => void;
  setVolumes: (partial: Partial<Pick<ShopState, 'fanVol' | 'streetVol' | 'ceramicVol' | 'guitarVol'>>) => void;
  setQuality: (q: QualityTier) => void;
  toggleCutaway: () => void;
}

export const useShopStore = create<ShopState>((set) => ({
  activeStop: 'corner',
  navNonce: 0,
  walkTarget: null,
  sleeveOpen: false,
  selectedTeaId: null,
  menuOpen: false,
  audioOpen: false,
  audioEnabled: false,
  fanVol: 0.45,
  streetVol: 0.52,
  ceramicVol: 0.45,
  guitarVol: 0.42,
  quality: 'auto',
  cutawayOverride: null,

  setStop: (stop) =>
    set((s) => ({
      activeStop: stop,
      walkTarget: null,
      navNonce: s.navNonce + 1,
      cutawayOverride: stop === 'plan' ? true : false,
    })),

  walkTo: (pos) =>
    set({
      walkTarget: pos,
    }),

  clearWalkTarget: () => set({ walkTarget: null }),
  toggleSleeve: () => set((s) => ({ sleeveOpen: !s.sleeveOpen })),
  selectTea: (selectedTeaId) => set({ selectedTeaId }),
  setMenuOpen: (menuOpen) => set({ menuOpen }),
  setAudioOpen: (audioOpen) => set({ audioOpen }),
  setAudioEnabled: (audioEnabled) => set({ audioEnabled }),
  setVolumes: (partial) => set((s) => ({ ...s, ...partial })),
  setQuality: (quality) => set({ quality }),
  toggleCutaway: () =>
    set((s) => {
      const cur = s.cutawayOverride ?? s.activeStop === 'plan';
      return { cutawayOverride: !cur };
    }),
}));

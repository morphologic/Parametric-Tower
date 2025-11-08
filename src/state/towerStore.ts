import { create } from 'zustand';

import type { GradientRange, TowerParams } from './types';

export const cloneParams = (params: TowerParams): TowerParams => ({
  ...params,
  twist: { ...params.twist },
  scale: { ...params.scale },
});

export const MAX_FLOORS = 300;

export const defaultParams: TowerParams = {
  floorCount: 36,
  floorHeight: 3.6,
  baseRadius: 5,
  twist: { min: 0, max: 135, easing: 'easeInOut' },
  scale: { min: 0.55, max: 1.15, easing: 'easeOut' },
  colorBottom: '#1768ac',
  colorTop: '#f0f757',
};

interface TowerState {
  params: TowerParams;
  setParams: (partial: Partial<TowerParams>) => void;
  setGradient: (key: keyof Pick<TowerParams, 'twist' | 'scale'>, partial: Partial<GradientRange>) => void;
  reset: () => void;
}

export const towerStore = create<TowerState>((set) => ({
  params: cloneParams(defaultParams),
  setParams: (partial) =>
    set((state) => ({
      params: {
        ...state.params,
        ...partial,
        floorCount: clampValue(partial.floorCount ?? state.params.floorCount, 1, MAX_FLOORS),
      },
    })),
  setGradient: (key, partial) =>
    set((state) => ({
      params: {
        ...state.params,
        [key]: {
          ...state.params[key],
          ...partial,
        },
      },
    })),
  reset: () => set({ params: cloneParams(defaultParams) }),
}));

const clampValue = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export type TowerStore = typeof towerStore;

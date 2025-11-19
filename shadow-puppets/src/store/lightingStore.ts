import { create } from 'zustand';

export interface DirectionalLightState {
  intensity: number;
  position: [number, number, number];
  color: string;
  enabled: boolean;
}

export interface SpotLightState {
  intensity: number;
  position: [number, number, number];
  angle: number;
  penumbra: number;
  color: string;
  enabled: boolean;
}

interface LightingState {
  ambientIntensity: number;
  ambientColor: string;
  directional: DirectionalLightState;
  fill: DirectionalLightState;
  spotlight: SpotLightState;
  setAmbientIntensity: (value: number) => void;
  setAmbientColor: (value: string) => void;
  setDirectional: (update: Partial<DirectionalLightState>) => void;
  setFill: (update: Partial<DirectionalLightState>) => void;
  setSpotlight: (update: Partial<SpotLightState>) => void;
}

export const useLightingStore = create<LightingState>((set) => ({
  ambientIntensity: 0.35,
  ambientColor: '#94a3b8',
  directional: {
    intensity: 2.4,
    position: [3, 5, 4],
    color: '#facc15',
    enabled: true,
  },
  fill: {
    intensity: 1.2,
    position: [-4, 3, -2],
    color: '#38bdf8',
    enabled: true,
  },
  spotlight: {
    intensity: 4,
    position: [0, 5, 2],
    angle: Math.PI / 4,
    penumbra: 0.45,
    color: '#fb7185',
    enabled: true,
  },
  setAmbientIntensity: (value) => set({ ambientIntensity: value }),
  setAmbientColor: (value) => set({ ambientColor: value }),
  setDirectional: (update) =>
    set((state) => ({
      directional: {
        ...state.directional,
        ...update,
      },
    })),
  setFill: (update) =>
    set((state) => ({
      fill: {
        ...state.fill,
        ...update,
      },
    })),
  setSpotlight: (update) =>
    set((state) => ({
      spotlight: {
        ...state.spotlight,
        ...update,
      },
    })),
}));

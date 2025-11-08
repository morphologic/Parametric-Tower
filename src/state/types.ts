export type EasingName = 'linear' | 'easeIn' | 'easeOut' | 'easeInOut';

export interface GradientRange {
  min: number;
  max: number;
  easing: EasingName;
}

export interface TowerParams {
  floorCount: number;
  floorHeight: number;
  baseRadius: number;
  twist: GradientRange;
  scale: GradientRange;
  colorBottom: string;
  colorTop: string;
}

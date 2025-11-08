import type { EasingName } from '@/state/types';

export const easingOptions: Array<{ label: string; value: EasingName }> = [
  { label: 'Linear', value: 'linear' },
  { label: 'Ease In', value: 'easeIn' },
  { label: 'Ease Out', value: 'easeOut' },
  { label: 'Ease In/Out', value: 'easeInOut' },
];

export const evaluateEasing = (t: number, easing: EasingName): number => {
  const clamped = Math.min(1, Math.max(0, t));

  switch (easing) {
    case 'easeIn':
      return clamped * clamped;
    case 'easeOut':
      return clamped * (2 - clamped);
    case 'easeInOut':
      return clamped < 0.5 ? 2 * clamped * clamped : -1 + (4 - 2 * clamped) * clamped;
    case 'linear':
    default:
      return clamped;
  }
};

/**
 * Spacing tokens — 8-point grid. Mirrors DESIGN.md §Spacing.
 * Minimum padding for any container of body copy: 16px (md).
 */

export const spacing = {
  '2xs': 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
  '4xl': 96,
} as const;

export type SpacingToken = keyof typeof spacing;

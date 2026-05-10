/** Border radii — DESIGN.md §Radii. */
export const radii = {
  sm: 6,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 9999,
} as const;

export type RadiusToken = keyof typeof radii;

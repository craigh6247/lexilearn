/**
 * Motion tokens — DESIGN.md §Motion. Hard cap 300ms. Fades only.
 * Allowed properties: opacity, color, background-color, border-color,
 * transform: translate(...), transform: scale(0.95–1.05).
 * Forbidden: rotation > 5°, bounce/spring easing, flashing, strobing, parallax.
 */

export const durations = {
  fast: 150,
  base: 250,
  slow: 300,
} as const;

export const easings = {
  standard: 'cubic-bezier(0.2, 0, 0, 1)',
  emphasised: 'cubic-bezier(0.3, 0, 0, 1)',
} as const;

/** Hard upper bound — never set a duration above this. Enforced by tests. */
export const MAX_DURATION_MS = 300;

export type DurationToken = keyof typeof durations;
export type EasingToken = keyof typeof easings;

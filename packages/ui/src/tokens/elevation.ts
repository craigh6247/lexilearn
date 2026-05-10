/** Elevation tokens — DESIGN.md §Elevation. Subtle shadows only. */

export const elevation = {
  e0: 'none',
  e1: '0 1px 2px rgba(15,23,42,0.04), 0 1px 1px rgba(15,23,42,0.06)',
  e2: '0 4px 8px rgba(15,23,42,0.06)',
  e3: '0 12px 24px rgba(15,23,42,0.10)',
} as const;

/** Dark theme variants — alpha multiplied by 1.5 for visibility per DESIGN.md. */
export const elevationDark = {
  e0: 'none',
  e1: '0 1px 2px rgba(15,23,42,0.06), 0 1px 1px rgba(15,23,42,0.09)',
  e2: '0 4px 8px rgba(15,23,42,0.09)',
  e3: '0 12px 24px rgba(15,23,42,0.15)',
} as const;

export type ElevationToken = keyof typeof elevation;

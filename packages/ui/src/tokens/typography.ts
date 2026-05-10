/**
 * Typography tokens — mirrors DESIGN.md §Typography.
 * Body text floor is 18px (FR-AX-02). Line-height ≥1.5 (FR-AX-10). Letter-spacing ≥0.12em.
 */

export const fontStacks = {
  default: '"OpenDyslexic", "Atkinson Hyperlegible", system-ui, sans-serif',
  alternate: '"Atkinson Hyperlegible", system-ui, sans-serif',
  mono: '"JetBrains Mono", ui-monospace, monospace',
} as const;

export type SizeTheme = 'default' | 'large' | 'extra-large';

/** Multipliers applied to the size scale per FR-AX-02. */
export const sizeThemeMultiplier: Record<SizeTheme, number> = {
  default: 1,
  large: 1.22,
  'extra-large': 1.44,
};

export interface TypeStep {
  /** px at the default size theme. Multiply by `sizeThemeMultiplier` for other themes. */
  readonly fontSize: number;
  readonly lineHeight: number;
  readonly letterSpacing: string;
  /** Whether this style is allowed for instructional copy. Caption is metadata-only. */
  readonly instructional: boolean;
}

export const typeScale = {
  display: { fontSize: 48, lineHeight: 1.2, letterSpacing: '0.04em', instructional: false },
  h1: { fontSize: 40, lineHeight: 1.25, letterSpacing: '0.04em', instructional: true },
  h2: { fontSize: 32, lineHeight: 1.3, letterSpacing: '0.04em', instructional: true },
  h3: { fontSize: 26, lineHeight: 1.4, letterSpacing: '0.06em', instructional: true },
  h4: { fontSize: 22, lineHeight: 1.45, letterSpacing: '0.08em', instructional: true },
  bodyLg: { fontSize: 20, lineHeight: 1.65, letterSpacing: '0.12em', instructional: true },
  body: { fontSize: 18, lineHeight: 1.65, letterSpacing: '0.12em', instructional: true },
  caption: { fontSize: 16, lineHeight: 1.5, letterSpacing: '0.10em', instructional: false },
} as const satisfies Record<string, TypeStep>;

export type TypeStepName = keyof typeof typeScale;

export const weights = {
  regular: 400,
  bold: 700,
} as const;

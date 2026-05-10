import { describe, expect, it } from 'bun:test';
import { cream, dark } from '../src/tokens/colors.ts';
import { MAX_DURATION_MS, durations } from '../src/tokens/motion.ts';
import { spacing } from '../src/tokens/spacing.ts';
import { sizeThemeMultiplier, typeScale } from '../src/tokens/typography.ts';

/** Compute relative luminance per WCAG 2.1. */
const luminance = (hex: string): number => {
  const m = hex.replace('#', '').match(/.{2}/g);
  if (!m) throw new Error(`Bad hex ${hex}`);
  const [r, g, b] = m.map((c) => Number.parseInt(c, 16) / 255) as [number, number, number];
  const lin = (v: number): number => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};

const contrast = (a: string, b: string): number => {
  const la = luminance(a);
  const lb = luminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
};

describe('typography tokens', () => {
  it('every instructional type step is at least 18px (FR-AX-02)', () => {
    for (const [name, step] of Object.entries(typeScale)) {
      if (step.instructional) {
        expect(step.fontSize, `typeScale.${name}.fontSize`).toBeGreaterThanOrEqual(18);
      }
    }
  });

  it('body and bodyLg have line-height ≥ 1.5 (FR-AX-10)', () => {
    expect(typeScale.body.lineHeight).toBeGreaterThanOrEqual(1.5);
    expect(typeScale.bodyLg.lineHeight).toBeGreaterThanOrEqual(1.5);
  });

  it('body uses ≥ 0.12em letter-spacing (FR-AX-10)', () => {
    expect(typeScale.body.letterSpacing).toBe('0.12em');
    expect(typeScale.bodyLg.letterSpacing).toBe('0.12em');
  });

  it('three size theme multipliers exist and cover 1× / 1.22× / 1.44×', () => {
    expect(sizeThemeMultiplier.default).toBe(1);
    expect(sizeThemeMultiplier.large).toBe(1.22);
    expect(sizeThemeMultiplier['extra-large']).toBe(1.44);
  });

  it('extra-large theme keeps body above the 18px floor', () => {
    expect(typeScale.body.fontSize * sizeThemeMultiplier['extra-large']).toBeGreaterThan(18);
  });
});

describe('motion tokens', () => {
  it('every duration is at or below the 300ms cap (FR-AX-09)', () => {
    for (const [name, ms] of Object.entries(durations)) {
      expect(ms, `durations.${name}`).toBeLessThanOrEqual(MAX_DURATION_MS);
    }
  });
});

describe('spacing tokens', () => {
  it('follows the 8-point grid except for the 2xs (4px) and sm (12px) micro-steps', () => {
    const allowed = new Set([4, 8, 12, 16, 24, 32, 48, 64, 96]);
    for (const [name, px] of Object.entries(spacing)) {
      expect(allowed.has(px), `spacing.${name} = ${px} not in scale`).toBe(true);
    }
  });
});

describe('colour contrast (WCAG AA — 4.5:1 for body text)', () => {
  it('cream theme: text-primary on bg-canvas ≥ 7:1 (AAA)', () => {
    expect(contrast(cream.textPrimary, cream.bgCanvas)).toBeGreaterThanOrEqual(7);
  });

  it('cream theme: text-primary on bg-surface ≥ 7:1', () => {
    expect(contrast(cream.textPrimary, cream.bgSurface)).toBeGreaterThanOrEqual(7);
  });

  it('cream theme: text-secondary on bg-canvas ≥ 4.5:1', () => {
    expect(contrast(cream.textSecondary, cream.bgCanvas)).toBeGreaterThanOrEqual(4.5);
  });

  it('dark theme: text-primary on bg-canvas ≥ 7:1', () => {
    expect(contrast(dark.textPrimary, dark.bgCanvas)).toBeGreaterThanOrEqual(7);
  });

  it('dark theme: text-secondary on bg-canvas ≥ 4.5:1', () => {
    expect(contrast(dark.textSecondary, dark.bgCanvas)).toBeGreaterThanOrEqual(4.5);
  });

  it('cream theme avoids pure white background (DESIGN.md principle)', () => {
    expect(cream.bgCanvas).not.toBe('#FFFFFF');
  });

  it('cream theme avoids pure black text (DESIGN.md principle)', () => {
    expect(cream.textPrimary).not.toBe('#000000');
  });

  it('dark theme avoids pure black background', () => {
    expect(dark.bgCanvas).not.toBe('#000000');
  });

  it('dark theme avoids pure white text', () => {
    expect(dark.textPrimary).not.toBe('#FFFFFF');
  });
});

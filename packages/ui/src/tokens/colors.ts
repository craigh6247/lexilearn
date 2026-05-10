/**
 * Colour tokens — single source of truth mirrors DESIGN.md §Colours.
 * If you need a colour that isn't here, update DESIGN.md first.
 */

export const cream = {
  bgCanvas: '#FBF6EC',
  bgSurface: '#FFFFFF',
  bgElevated: '#F5EFDF',
  bgSunken: '#F1EAD6',
  borderSubtle: '#E5DDC9',
  borderStrong: '#C9BEA3',
  textPrimary: '#1F2937',
  textSecondary: '#4B5563',
  textMuted: '#6B7280',
  textOnPrimary: '#FFFFFF',
} as const;

export const dark = {
  bgCanvas: '#11151C',
  bgSurface: '#1C2230',
  bgElevated: '#242B3B',
  bgSunken: '#0C1018',
  borderSubtle: '#2D3548',
  borderStrong: '#3F4861',
  textPrimary: '#F4EFE2',
  textSecondary: '#C7CEDA',
  textMuted: '#94A0B5',
  textOnPrimary: '#FFFFFF',
} as const;

export const brand = {
  primary: '#1F6FB2',
  primaryHover: '#185889',
  primaryPress: '#114669',
  primarySoftLight: '#E0EDF7',
  primarySoftDark: '#1A3047',
} as const;

export const rating = {
  easy: '#2B6CB0',
  gotIt: '#2F855A',
  hard: '#B7791F',
  missed: '#B2533F',
} as const;

export const semantic = {
  success: '#2F855A',
  info: '#2B6CB0',
  warning: '#B7791F',
  danger: '#C53030',
} as const;

export const accent = {
  voiceActive: '#C26B3B',
  sideQuest: '#6B46C1',
  streak: '#D69E2E',
} as const;

export type Theme = 'cream' | 'dark';

export const themePalette = (theme: Theme): typeof cream | typeof dark =>
  theme === 'cream' ? cream : dark;

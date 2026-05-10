/**
 * Local user-preferences store. Mirrors the userProfile.* fields from the Convex
 * schema. Real persistence will go through Convex once the user runs `convex dev`;
 * until then this keeps preferences working in the browser.
 */

export type ThemePref = 'cream' | 'dark';
export type SizePref = 'default' | 'large' | 'extra-large';
export type FontPref = 'OpenDyslexic' | 'Atkinson Hyperlegible';

export interface SettingsValue {
  readonly themePref: ThemePref;
  readonly sizePref: SizePref;
  readonly fontPref: FontPref;
  readonly cloudModeOptIn: boolean;
}

const STORAGE_KEY = 'lexilearn:settings:v1';

const DEFAULT: SettingsValue = {
  themePref: 'cream',
  sizePref: 'default',
  fontPref: 'OpenDyslexic',
  cloudModeOptIn: false,
};

export const settingsStore = {
  read: (): SettingsValue => {
    if (typeof window === 'undefined') return DEFAULT;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT;
      const parsed = JSON.parse(raw) as Partial<SettingsValue>;
      return { ...DEFAULT, ...parsed };
    } catch {
      return DEFAULT;
    }
  },
  write: (value: SettingsValue): void => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    // Apply visually right away so the change is immediate.
    const root = document.documentElement;
    root.dataset.theme = value.themePref;
    root.dataset.size = value.sizePref;
  },
  apply: (value: SettingsValue): void => {
    if (typeof window === 'undefined') return;
    const root = document.documentElement;
    root.dataset.theme = value.themePref;
    root.dataset.size = value.sizePref;
  },
};

export const DEFAULT_SETTINGS = DEFAULT;

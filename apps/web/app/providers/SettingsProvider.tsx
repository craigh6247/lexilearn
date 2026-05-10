'use client';

import { type ReactNode, createContext, useContext, useEffect, useState } from 'react';
import { DEFAULT_SETTINGS, type SettingsValue, settingsStore } from '../../lib/settings-store.ts';

interface SettingsContextValue {
  readonly settings: SettingsValue;
  readonly update: (patch: Partial<SettingsValue>) => void;
}

const SettingsContext = createContext<SettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  update: () => {},
});

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const [settings, setSettings] = useState<SettingsValue>(DEFAULT_SETTINGS);

  useEffect(() => {
    const initial = settingsStore.read();
    setSettings(initial);
    settingsStore.apply(initial);
  }, []);

  const update = (patch: Partial<SettingsValue>): void => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      settingsStore.write(next);
      return next;
    });
  };

  return (
    <SettingsContext.Provider value={{ settings, update }}>{children}</SettingsContext.Provider>
  );
};

export const useSettings = (): SettingsContextValue => useContext(SettingsContext);

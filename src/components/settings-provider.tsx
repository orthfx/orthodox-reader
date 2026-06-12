import { createContext, useContext, useEffect, useState } from "react";

export interface Settings {
  // Display Settings
  redLetter: boolean;
  headings: boolean;
  verseNumbers: boolean;
  footnotes: boolean;
  crossrefs: boolean;
  personalNotes: boolean;
  myHighlights: boolean;

  // Layout Settings
  bookIllustrations: boolean;
  justifiedText: boolean;
  verseByVerse: boolean;
  infiniteScrolling: boolean;

  // Copy and Paste Settings
  retainHeadings: boolean;
  retainVerseNumbers: boolean;
  retainFootnotes: boolean;
  retainCrossrefs: boolean;
}

type SettingsProviderProps = {
  children: React.ReactNode;
  defaultSettings?: Partial<Settings>;
  storageKey?: string;
};

type SettingsProviderState = {
  settings: Settings;
  updateSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  resetSettings: () => void;
};

const defaultSettingsValues: Settings = {
  redLetter: true,
  headings: true,
  verseNumbers: true,
  footnotes: true,
  crossrefs: true,
  personalNotes: true,
  myHighlights: true,
  bookIllustrations: true,
  justifiedText: false,
  verseByVerse: false,
  infiniteScrolling: true,
  retainHeadings: true,
  retainVerseNumbers: true,
  retainFootnotes: false,
  retainCrossrefs: false,
};

const initialState: SettingsProviderState = {
  settings: defaultSettingsValues,
  updateSetting: () => null,
  resetSettings: () => null,
};

const SettingsProviderContext = createContext<SettingsProviderState>(initialState);

export function SettingsProvider({
  children,
  defaultSettings = {},
  storageKey = "ortho-bible-settings",
  ...props
}: SettingsProviderProps) {
  const [settings, setSettings] = useState<Settings>(() => {
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      try {
        return { ...defaultSettingsValues, ...defaultSettings, ...JSON.parse(stored) };
      } catch {
        return { ...defaultSettingsValues, ...defaultSettings };
      }
    }
    return { ...defaultSettingsValues, ...defaultSettings };
  });

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(settings));
  }, [settings, storageKey]);

  const value = {
    settings,
    updateSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => {
      setSettings((prev) => ({ ...prev, [key]: value }));
    },
    resetSettings: () => {
      setSettings({ ...defaultSettingsValues, ...defaultSettings });
    },
  };

  return (
    <SettingsProviderContext.Provider {...props} value={value}>
      {children}
    </SettingsProviderContext.Provider>
  );
}

export const useSettings = () => {
  const context = useContext(SettingsProviderContext);

  if (context === undefined) throw new Error("useSettings must be used within a SettingsProvider");

  return context;
};

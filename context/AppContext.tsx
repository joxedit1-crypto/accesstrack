import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme } from 'react-native';
import { translations, Language } from '@/constants/translations';

export type ThemeMode = 'light' | 'dark' | 'system';
export type CodeStatus = 'active' | 'used';

export interface Code {
  id: string;
  platformId: string;
  code: string;
  status: CodeStatus;
  receiverName?: string;
  copiedAt?: string;
  createdAt: string;
}

export interface Settings {
  language: Language;
  themeMode: ThemeMode;
  biometricEnabled: boolean;
  lowStockThreshold: number;
  welcomeName: string;
  isFirstLaunch: boolean;
}

const PLATFORMS = [
  { id: 'nova', name: 'Nova', nameAr: 'نوفا', color: '#8B5CF6' },
  { id: 'xiptv', name: 'Xiptv', nameAr: 'اكس آي بي تي في', color: '#06B6D4' },
  { id: 'marvel', name: 'Marvel', nameAr: 'مارفل', color: '#EF4444' },
  { id: 'alfa', name: 'Alfa', nameAr: 'الفا', color: '#10B981' },
  { id: 'oscar', name: 'Oscar', nameAr: 'أوسكار', color: '#F59E0B' },
] as const;

export type PlatformId = typeof PLATFORMS[number]['id'];
export type Platform = typeof PLATFORMS[number];

const DEFAULT_SETTINGS: Settings = {
  language: 'en',
  themeMode: 'dark',
  biometricEnabled: false,
  lowStockThreshold: 5,
  welcomeName: 'Walid',
  isFirstLaunch: true,
};

const SETTINGS_KEY = '@accesstrack/settings';
const CODES_KEY = '@accesstrack/codes';

interface AppContextType {
  settings: Settings;
  codes: Code[];
  platforms: typeof PLATFORMS;
  isLoaded: boolean;
  isDark: boolean;
  isRTL: boolean;
  isAuthenticated: boolean;
  t: (key: keyof typeof translations.en) => string;
  updateSettings: (partial: Partial<Settings>) => Promise<void>;
  addCodes: (platformId: string, newCodes: string[]) => { added: number; duplicates: number };
  copyCode: (codeId: string, receiverName: string) => void;
  restoreCode: (codeId: string) => void;
  deleteCode: (codeId: string) => void;
  getActiveCodes: (platformId: string) => Code[];
  getHistoryCodes: (platformId: string) => Code[];
  getAllHistory: () => Code[];
  setAuthenticated: (v: boolean) => void;
  clearAllData: () => Promise<void>;
  getPlatform: (id: string) => Platform | undefined;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [codes, setCodes] = useState<Code[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isAuthenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [rawSettings, rawCodes] = await Promise.all([
        AsyncStorage.getItem(SETTINGS_KEY),
        AsyncStorage.getItem(CODES_KEY),
      ]);
      if (rawSettings) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(rawSettings) });
      if (rawCodes) setCodes(JSON.parse(rawCodes));
    } catch {
      // ignore load errors, use defaults
    } finally {
      setIsLoaded(true);
    }
  }

  const saveSettings = useCallback(async (s: Settings) => {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  }, []);

  const saveCodes = useCallback(async (c: Code[]) => {
    await AsyncStorage.setItem(CODES_KEY, JSON.stringify(c));
  }, []);

  const updateSettings = useCallback(async (partial: Partial<Settings>) => {
    setSettings(prev => {
      const next = { ...prev, ...partial };
      saveSettings(next);
      return next;
    });
  }, [saveSettings]);

  const addCodes = useCallback((platformId: string, newCodeStrings: string[]) => {
    let added = 0;
    let duplicates = 0;
    setCodes(prev => {
      const existingCodes = new Set(prev.map(c => c.code.trim().toLowerCase()));
      const toAdd: Code[] = [];
      for (const raw of newCodeStrings) {
        const trimmed = raw.trim();
        if (!trimmed) continue;
        if (existingCodes.has(trimmed.toLowerCase())) {
          duplicates++;
        } else {
          existingCodes.add(trimmed.toLowerCase());
          toAdd.push({
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            platformId,
            code: trimmed,
            status: 'active',
            createdAt: new Date().toISOString(),
          });
          added++;
        }
      }
      const next = [...prev, ...toAdd];
      saveCodes(next);
      return next;
    });
    return { added, duplicates };
  }, [saveCodes]);

  const copyCode = useCallback((codeId: string, receiverName: string) => {
    setCodes(prev => {
      const next = prev.map(c =>
        c.id === codeId
          ? { ...c, status: 'used' as CodeStatus, receiverName, copiedAt: new Date().toISOString() }
          : c
      );
      saveCodes(next);
      return next;
    });
  }, [saveCodes]);

  const restoreCode = useCallback((codeId: string) => {
    setCodes(prev => {
      const next = prev.map(c =>
        c.id === codeId
          ? { ...c, status: 'active' as CodeStatus, receiverName: undefined, copiedAt: undefined }
          : c
      );
      saveCodes(next);
      return next;
    });
  }, [saveCodes]);

  const deleteCode = useCallback((codeId: string) => {
    setCodes(prev => {
      const next = prev.filter(c => c.id !== codeId);
      saveCodes(next);
      return next;
    });
  }, [saveCodes]);

  const getActiveCodes = useCallback((platformId: string) =>
    codes.filter(c => c.platformId === platformId && c.status === 'active'),
  [codes]);

  const getHistoryCodes = useCallback((platformId: string) =>
    codes.filter(c => c.platformId === platformId && c.status === 'used'),
  [codes]);

  const getAllHistory = useCallback(() =>
    codes.filter(c => c.status === 'used').sort((a, b) =>
      new Date(b.copiedAt ?? b.createdAt).getTime() - new Date(a.copiedAt ?? a.createdAt).getTime()
    ),
  [codes]);

  const clearAllData = useCallback(async () => {
    setCodes([]);
    await saveCodes([]);
  }, [saveCodes]);

  const t = useCallback((key: keyof typeof translations.en): string => {
    return (translations[settings.language] as Record<string, string>)[key as string] ?? key;
  }, [settings.language]);

  const getPlatform = useCallback((id: string) => PLATFORMS.find(p => p.id === id), []);

  const isDark = settings.themeMode === 'dark' ||
    (settings.themeMode === 'system' && systemScheme === 'dark');
  const isRTL = settings.language === 'ar';

  return (
    <AppContext.Provider value={{
      settings,
      codes,
      platforms: PLATFORMS,
      isLoaded,
      isDark,
      isRTL,
      isAuthenticated,
      t,
      updateSettings,
      addCodes,
      copyCode,
      restoreCode,
      deleteCode,
      getActiveCodes,
      getHistoryCodes,
      getAllHistory,
      setAuthenticated,
      clearAllData,
      getPlatform,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

export { PLATFORMS };

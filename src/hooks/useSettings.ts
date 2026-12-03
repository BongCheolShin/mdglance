import { useState } from 'react';
import { TabItem } from './useTabs';
import { adapter } from '../adapters';

interface AppSettings {
  tabs: TabItem[];
  activeTabId: string | null;
  currentFolder: string | null;
  showSidebar: boolean;
  showOutline: boolean;
}

const SETTINGS_STORAGE_KEY = 'mdglance_app_settings';

// Mock 환경(브라우저 개발)에서만 가상 fixtures 기본 제공
const DEFAULT_MOCK_SETTINGS: AppSettings = {
  tabs: [
    {
      id: '/fixtures/sample-basic.md',
      path: '/fixtures/sample-basic.md',
      title: 'sample-basic.md',
      isPreview: false,
    },
  ],
  activeTabId: '/fixtures/sample-basic.md',
  currentFolder: '/fixtures',
  showSidebar: true,
  showOutline: true,
};

// 네이티브 데스크톱 환경에서는 초기 클린 상태
const DEFAULT_NATIVE_SETTINGS: AppSettings = {
  tabs: [],
  activeTabId: null,
  currentFolder: null,
  showSidebar: true,
  showOutline: true,
};

function isAbsoluteFilePath(path: string | null | undefined): boolean {
  if (!path) return false;
  // Windows: C:\... or C:/... or \\...
  if (/^[a-zA-Z]:[/\\]/.test(path) || path.startsWith('\\\\')) return true;
  // Unix/macOS: /... (except virtual mock /fixtures)
  if (path.startsWith('/') && !path.startsWith('/fixtures')) return true;
  return false;
}

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(() => {
    const isMock = adapter.platformName === 'mock';
    const fallback = isMock ? DEFAULT_MOCK_SETTINGS : DEFAULT_NATIVE_SETTINGS;

    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (!isMock) {
            // 네이티브 환경에서는 유효한 절대 경로만 복원하고, 상대경로나 가상 fixtures 경로는 무시
            const validTabs = (parsed.tabs || []).filter((t: TabItem) => isAbsoluteFilePath(t.path));
            const validActiveTabId = isAbsoluteFilePath(parsed.activeTabId)
              ? parsed.activeTabId
              : (validTabs[0]?.id || null);
            const validCurrentFolder = isAbsoluteFilePath(parsed.currentFolder)
              ? parsed.currentFolder
              : null;

            return {
              ...DEFAULT_NATIVE_SETTINGS,
              ...parsed,
              tabs: validTabs,
              activeTabId: validActiveTabId,
              currentFolder: validCurrentFolder,
            };
          }
          return { ...fallback, ...parsed };
        }
      } catch (err) {
        console.warn('Failed to load settings from localStorage:', err);
      }
    }
    return fallback;
  });

  const saveSettings = (partial: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
      } catch (err) {
        console.warn('Failed to save settings:', err);
      }
      return next;
    });
  };

  return {
    settings,
    saveSettings,
  };
}

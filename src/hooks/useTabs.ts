import { useState, useCallback, useEffect } from 'react';

export interface TabItem {
  id: string;
  path: string;
  title: string;
  isPreview: boolean;
}

export function useTabs(initialTabs: TabItem[] = [], initialActiveId?: string) {
  const [tabs, setTabs] = useState<TabItem[]>(initialTabs);
  const [activeTabId, setActiveTabId] = useState<string | null>(
    initialActiveId || (initialTabs.length > 0 ? initialTabs[0].id : null)
  );

  const getFileName = (path: string): string => {
    return path.split(/[/\\]/).pop() || 'Untitled.md';
  };

  /**
   * 파일 열기
   * @param path 파일 절대 경로
   * @param isPreview true면 단일 클릭 임시 미리보기, false면 더블클릭/다이얼로그 영구 열기
   */
  const openTab = useCallback((path: string, isPreview: boolean = false) => {
    setTabs((prevTabs) => {
      // 1. 이미 열린 탭이 있는지 확인 (중복 오픈 방지)
      const existingIndex = prevTabs.findIndex((t) => t.path === path);

      if (existingIndex !== -1) {
        // 이미 열려 있는 경우: isPreview가 false라면 영구 탭으로 승격
        if (!isPreview && prevTabs[existingIndex].isPreview) {
          const updated = [...prevTabs];
          updated[existingIndex] = { ...updated[existingIndex], isPreview: false };
          setActiveTabId(updated[existingIndex].id);
          return updated;
        }
        setActiveTabId(prevTabs[existingIndex].id);
        return prevTabs;
      }

      // 2. 새로 열어야 하는 경우
      const title = getFileName(path);
      const newTab: TabItem = {
        id: path, // 경로를 고유 ID로 사용
        path,
        title,
        isPreview,
      };

      if (isPreview) {
        // 기존에 임시 미리보기 탭이 있는지 확인
        const previewIndex = prevTabs.findIndex((t) => t.isPreview);
        if (previewIndex !== -1) {
          // 기존 미리보기 탭을 교체 (Replace)
          const updated = [...prevTabs];
          updated[previewIndex] = newTab;
          setActiveTabId(newTab.id);
          return updated;
        }
      }

      // 새 탭 추가
      setActiveTabId(newTab.id);
      return [...prevTabs, newTab];
    });
  }, []);

  /**
   * 임시 탭을 영구 탭으로 고정(Pin)
   */
  const pinTab = useCallback((tabId: string) => {
    setTabs((prevTabs) =>
      prevTabs.map((t) => (t.id === tabId ? { ...t, isPreview: false } : t))
    );
  }, []);

  /**
   * 탭 닫기
   */
  const closeTab = useCallback((tabId: string) => {
    setTabs((prevTabs) => {
      const targetIndex = prevTabs.findIndex((t) => t.id === tabId);
      if (targetIndex === -1) return prevTabs;

      const remaining = prevTabs.filter((t) => t.id !== tabId);

      // 닫으려는 탭이 현재 활성화된 탭이었다면 포커스 이전/다음으로 이동
      setActiveTabId((currentActiveId) => {
        if (currentActiveId === tabId) {
          if (remaining.length === 0) return null;
          const nextIndex = Math.min(targetIndex, remaining.length - 1);
          return remaining[nextIndex].id;
        }
        return currentActiveId;
      });

      return remaining;
    });
  }, []);

  /**
   * 현재 활성 탭 닫기 (Cmd/Ctrl + W)
   */
  const closeActiveTab = useCallback(() => {
    if (activeTabId) {
      closeTab(activeTabId);
    }
  }, [activeTabId, closeTab]);

  // 키보드 단축키 바인딩 (Cmd+W / Ctrl+W)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'w') {
        e.preventDefault();
        closeActiveTab();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeActiveTab]);

  const activeTab = tabs.find((t) => t.id === activeTabId) || null;

  return {
    tabs,
    activeTabId,
    activeTab,
    openTab,
    pinTab,
    closeTab,
    closeActiveTab,
    setActiveTabId,
    setTabs,
  };
}

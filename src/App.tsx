import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { adapter, FileEntry } from './adapters';
import { useTabs } from './hooks/useTabs';
import { useMarkdown } from './hooks/useMarkdown';
import { useTheme } from './hooks/useTheme';
import { useSettings } from './hooks/useSettings';
import { useSearch } from './hooks/useSearch';
import { useFontScale } from './hooks/useFontScale';
import { useFileWatcher } from './hooks/useFileWatcher';
import { TabBar } from './components/TabBar';
import { Sidebar } from './components/Sidebar';
import { Outline } from './components/Outline';
import { Drawer } from './components/Drawer';
import { SearchBar } from './components/Search';
import { MarkdownViewer } from './components/Viewer';
import { ErrorBoundary } from './components/Common/ErrorBoundary';
import { HelpModal } from './components/Help/HelpModal';
import { MenuBar } from './components/MenuBar';
import { StatusBar } from './components/StatusBar';
import {
  FolderOpen,
  FolderPlus,
  Sidebar as SidebarIcon,
  ListTree,
  Sun,
  Moon,
  Laptop,
  FileCode2,
  Maximize2,
  Minimize2,
  Search as SearchIcon,
  UploadCloud,
  HelpCircle,
} from 'lucide-react';

export const App: React.FC = () => {
  // 테마 관리 훅 (FR-005)
  const { theme, resolvedTheme, cycleTheme } = useTheme();

  // 설정 저장 및 복원 훅 (FR-011)
  const { settings, saveSettings } = useSettings();

  const [showSidebar, setShowSidebar] = useState<boolean>(settings.showSidebar);
  const [showOutline, setShowOutline] = useState<boolean>(settings.showOutline);
  const [isFocusMode, setIsFocusMode] = useState<boolean>(false);
  const [prevPanelsState, setPrevPanelsState] = useState<{ sidebar: boolean; outline: boolean }>({
    sidebar: settings.showSidebar,
    outline: settings.showOutline,
  });

  // 모바일 뷰포트 감지 및 드로어 상태
  const [isMobile, setIsMobile] = useState<boolean>(
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );
  const [mobileDrawer, setMobileDrawer] = useState<'files' | 'outline' | null>(null);

  const [currentFolder, setCurrentFolder] = useState<string | null>(settings.currentFolder);
  const [fileTree, setFileTree] = useState<FileEntry[]>([]);
  const [content, setContent] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [showHelp, setShowHelp] = useState<boolean>(false);

  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/.test(navigator.platform);
  const modKey = isMac ? 'Cmd' : 'Ctrl';

  // Windows/데스크톱 윈도우 타이틀바 다크모드/라이트모드 실시간 동기화
  useEffect(() => {
    if (typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window) {
      invoke('set_window_theme', { theme: resolvedTheme }).catch(() => {});
    }
  }, [resolvedTheme]);

  // 뷰어 DOM 참조 (검색 하이라이트용)
  const viewerRef = useRef<HTMLDivElement>(null);

  // 탭 관리 훅 (FR-012, FR-013, FR-011 설정 복원)
  const {
    tabs,
    activeTabId,
    activeTab,
    openTab,
    pinTab,
    closeTab,
    setActiveTabId,
  } = useTabs(settings.tabs, settings.activeTabId || undefined);

  // 마크다운 유틸 (실시간 헤딩 파싱)
  const { headings } = useMarkdown(content, activeTab?.path || '');

  // 문서 내 검색 훅 (FR-009)
  const {
    isOpen: isSearchOpen,
    query: searchQuery,
    currentIndex: searchIndex,
    totalMatches,
    openSearch,
    closeSearch,
    handleQueryChange,
    nextMatch,
    prevMatch,
    reapplySearch,
  } = useSearch(viewerRef);

  // 폰트 사이즈 줌 훅 (FR-021, ADR-020)
  const {
    scalePercent: fontScalePercent,
    zoomIn,
    zoomOut,
    resetZoom,
  } = useFontScale();

  // 활성 문서 새로고침 함수 (스크롤 위치 및 검색 보존)
  const reloadActiveDocument = useCallback(async () => {
    if (!activeTab) return;
    try {
      const scrollPos = viewerRef.current?.scrollTop;
      const data = await adapter.readFile(activeTab.path);
      setContent(data);
      setTimeout(() => {
        if (viewerRef.current && scrollPos !== undefined) {
          viewerRef.current.scrollTop = scrollPos;
        }
        reapplySearch();
      }, 50);
    } catch (err) {
      console.warn('Failed to reload file:', err);
    }
  }, [activeTab, reapplySearch]);

  // 외부 파일 수정 실시간 감지 훅 (FR-022, ADR-021)
  const { isWatching, fileSizeBytes } = useFileWatcher(
    activeTab?.path,
    reloadActiveDocument
  );

  // 마우스 Ctrl + Wheel 줌 지원 (FR-021)
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        if (e.deltaY < 0) {
          zoomIn();
        } else if (e.deltaY > 0) {
          zoomOut();
        }
      }
    };
    const viewerEl = viewerRef.current;
    if (viewerEl) {
      viewerEl.addEventListener('wheel', handleWheel, { passive: false });
      return () => viewerEl.removeEventListener('wheel', handleWheel);
    }
  }, [zoomIn, zoomOut]);

  // 탭 또는 패널 상태 변경 시 설정 영구 저장 (FR-011)
  useEffect(() => {
    saveSettings({
      tabs,
      activeTabId,
      currentFolder,
      showSidebar,
      showOutline,
    });
  }, [tabs, activeTabId, currentFolder, showSidebar, showOutline]);

  // 활성 탭에 따른 문서 타이틀 및 윈도우 타이틀 동기화 (PDF 저장 기본 파일명 연동)
  useEffect(() => {
    if (activeTab) {
      const baseName = activeTab.title.replace(/\.(md|markdown|mdown|mkdn)$/i, '');
      // document.title은 macOS/WebKit의 인쇄 다이얼로그에서 PDF 기본 파일명으로 사용됨
      document.title = baseName || activeTab.title;

      if (typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window) {
        import('@tauri-apps/api/window')
          .then(({ getCurrentWindow }) => {
            getCurrentWindow().setTitle(`${activeTab.title} — MDGlance`).catch(() => {});
          })
          .catch(() => {});
      }
    } else {
      document.title = 'MDGlance';
      if (typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window) {
        import('@tauri-apps/api/window')
          .then(({ getCurrentWindow }) => {
            getCurrentWindow().setTitle('MDGlance').catch(() => {});
          })
          .catch(() => {});
      }
    }
  }, [activeTab]);

  // 윈도우 리사이즈 감지
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 폴더 트리 로드 함수
  const loadFolderTree = useCallback(async (folderPath: string) => {
    try {
      setCurrentFolder(folderPath);
      const entries = await adapter.readDirectoryTree(folderPath);
      setFileTree(entries);
    } catch (err) {
      console.error('Failed to load folder tree:', err);
    }
  }, []);

  // 초기 폴더 트리 로드
  useEffect(() => {
    if (currentFolder) {
      loadFolderTree(currentFolder);
    } else if (adapter.platformName === 'mock') {
      loadFolderTree('/fixtures');
    }
  }, [currentFolder, loadFolderTree]);

  // Finder '다음으로 열기' 및 파일 더블클릭 자동 오픈 (Cold Start & 실시간 이벤트)
  useEffect(() => {
    // 1. 앱 시작 시 대기 중인 파일 열기
    if (adapter.getInitialFilePath) {
      adapter.getInitialFilePath().then((filePath) => {
        if (filePath) {
          openTab(filePath, false);
          const parent = adapter.getParentPath(filePath);
          if (parent) {
            loadFolderTree(parent);
          }
        }
      });
    }

    // 2. 앱 실행 중 Finder에서 추가 파일 열기 (Apple Event: RunEvent::Opened)
    let unlisten: (() => void) | undefined;
    if (typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window) {
      import('@tauri-apps/api/event').then(({ listen }) => {
        listen<string>('open-file', (event) => {
          if (event.payload) {
            openTab(event.payload, false);
            const parent = adapter.getParentPath(event.payload);
            if (parent) {
              loadFolderTree(parent);
            }
          }
        }).then((fn) => {
          unlisten = fn;
        });
      });
    }

    return () => {
      if (unlisten) unlisten();
    };
  }, [openTab, loadFolderTree]);

  // 활성 탭 변경 시 문서 내용 읽기
  useEffect(() => {
    if (!activeTab) {
      setContent('');
      return;
    }

    let isMounted = true;
    setIsLoading(true);

    adapter.readFile(activeTab.path)
      .then((data) => {
        if (isMounted) {
          setContent(data);
          setIsLoading(false);
          setTimeout(reapplySearch, 100);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setContent(`# 파일을 읽을 수 없습니다.\n\n경로: \`${activeTab.path}\`\n오류: ${err.message || err}`);
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [activeTab]);

  // 집중 읽기 모드 토글 (FR-010)
  const toggleFocusMode = useCallback(() => {
    if (isFocusMode) {
      setShowSidebar(prevPanelsState.sidebar);
      setShowOutline(prevPanelsState.outline);
      setIsFocusMode(false);
    } else {
      setPrevPanelsState({ sidebar: showSidebar, outline: showOutline });
      setShowSidebar(false);
      setShowOutline(false);
      setIsFocusMode(true);
    }
  }, [isFocusMode, showSidebar, showOutline, prevPanelsState]);

  // 파일 열기 대화상자 (FR-001)
  const handleOpenFileDialog = useCallback(async () => {
    const filePath = await adapter.openFileDialog();
    if (!filePath) return;

    openTab(filePath, false);
    const parent = adapter.getParentPath(filePath);
    if (parent && parent !== currentFolder) {
      await loadFolderTree(parent);
    }
  }, [openTab, currentFolder, loadFolderTree]);

  // 폴더 열기 대화상자 (FR-002)
  const handleOpenFolderDialog = useCallback(async () => {
    const folderPath = await adapter.openFolderDialog();
    if (!folderPath) return;
    await loadFolderTree(folderPath);
  }, [loadFolderTree]);

  // 파일 트리에서 파일 클릭 (FR-013)
  const handleOpenFileFromTree = (path: string, isPreview: boolean) => {
    openTab(path, isPreview);
    if (isMobile) {
      setMobileDrawer(null);
    }
  };

  // 로컬 .md 링크 클릭 시 열기 (FR-007)
  const handleOpenLocalDocument = (path: string) => {
    openTab(path, false);
  };

  // 전체 화면 토글 (F11)
  const handleToggleFullscreen = useCallback(async () => {
    if (typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window) {
      try {
        const { invoke } = await import('@tauri-apps/api/core');
        await invoke('toggle_fullscreen');
        return;
      } catch (err) {
        console.warn('Rust toggle_fullscreen failed, falling back to window API:', err);
        try {
          const { getCurrentWindow } = await import('@tauri-apps/api/window');
          const win = getCurrentWindow();
          const full = await win.isFullscreen();
          await win.setFullscreen(!full);
          return;
        } catch {
          // ignore
        }
      }
    }
    // Web / HTML5 fallback
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  // 인쇄 및 PDF 내보내기 (Tauri 네이티브 WebviewWindow.print() 우선 호출)
  const triggerPrint = useCallback(async () => {
    if (typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window) {
      try {
        const { invoke } = await import('@tauri-apps/api/core');
        await invoke('print_window');
        return;
      } catch (err) {
        console.warn('Native print_window invoke error, falling back to window.print():', err);
      }
    }
    window.print();
  }, []);

  // 전역 단축키 핸들러 (Cmd/Ctrl+O, Alt+Z, F11, F1, Cmd/Ctrl+W 등)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // F1: 사용법 및 도움말 모달
      if (e.key === 'F1' || e.code === 'F1') {
        e.preventDefault();
        setShowHelp((prev) => !prev);
        return;
      }

      // F11: 전체 화면 토글
      if (e.key === 'F11' || e.code === 'F11') {
        e.preventDefault();
        handleToggleFullscreen();
        return;
      }

      // ESC: 도움말 모달 닫기
      if (e.key === 'Escape' || e.code === 'Escape') {
        if (showHelp) {
          e.preventDefault();
          setShowHelp(false);
          return;
        }
      }

      // Alt + Z: 집중 읽기 모드 토글 (FR-010)
      if (e.altKey && !e.ctrlKey && !e.metaKey && (e.key.toLowerCase() === 'z' || e.code === 'KeyZ')) {
        e.preventDefault();
        toggleFocusMode();
        return;
      }

      if (e.metaKey || e.ctrlKey) {
        // Cmd/Ctrl + Shift + W: 모든 탭 닫기
        if (e.shiftKey && (e.key.toLowerCase() === 'w' || e.code === 'KeyW')) {
          e.preventDefault();
          tabs.forEach((t) => closeTab(t.id));
          return;
        }

        // Cmd/Ctrl + W: 현재 탭 닫기
        if (!e.shiftKey && (e.key.toLowerCase() === 'w' || e.code === 'KeyW')) {
          e.preventDefault();
          if (activeTabId) closeTab(activeTabId);
          return;
        }

        // Cmd/Ctrl + Shift + O: 폴더 열기
        if (e.shiftKey && (e.key.toLowerCase() === 'o' || e.code === 'KeyO')) {
          e.preventDefault();
          handleOpenFolderDialog();
          return;
        }

        // Cmd/Ctrl + O: 파일 열기
        if (!e.shiftKey && (e.key.toLowerCase() === 'o' || e.code === 'KeyO')) {
          e.preventDefault();
          handleOpenFileDialog();
          return;
        }

        // Cmd/Ctrl + 1: 사이드바 토글
        if (e.key === '1' || e.code === 'Digit1') {
          e.preventDefault();
          setShowSidebar((prev) => !prev);
          return;
        }

        // Cmd/Ctrl + 2: 목차 토글
        if (e.key === '2' || e.code === 'Digit2') {
          e.preventDefault();
          setShowOutline((prev) => !prev);
          return;
        }

        // Cmd/Ctrl + T: 테마 전환
        if (e.key.toLowerCase() === 't' || e.code === 'KeyT') {
          e.preventDefault();
          cycleTheme();
          return;
        }

        // Cmd/Ctrl + P: 인쇄 / PDF 내보내기 (FR-023)
        if (e.key.toLowerCase() === 'p' || e.code === 'KeyP') {
          e.preventDefault();
          triggerPrint();
          return;
        }

        // Cmd/Ctrl + R: 문서 새로고침 (FR-022)
        if (e.key.toLowerCase() === 'r' || e.code === 'KeyR') {
          e.preventDefault();
          reloadActiveDocument();
          return;
        }

        // Cmd/Ctrl + + / =: 글자 크기 확대 (FR-021)
        if (e.key === '+' || e.key === '=' || e.code === 'Equal') {
          e.preventDefault();
          zoomIn();
          return;
        }

        // Cmd/Ctrl + -: 글자 크기 축소 (FR-021)
        if (e.key === '-' || e.code === 'Minus') {
          e.preventDefault();
          zoomOut();
          return;
        }

        // Cmd/Ctrl + 0: 글자 기본 크기(100%) 복원 (FR-021)
        if (e.key === '0' || e.code === 'Digit0') {
          e.preventDefault();
          resetZoom();
          return;
        }
      }

      // F5 단독: 새로고침
      if (e.key === 'F5') {
        e.preventDefault();
        reloadActiveDocument();
        return;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    handleOpenFileDialog,
    handleOpenFolderDialog,
    cycleTheme,
    showHelp,
    toggleFocusMode,
    handleToggleFullscreen,
    activeTabId,
    tabs,
    closeTab,
    reloadActiveDocument,
    zoomIn,
    zoomOut,
    resetZoom,
  ]);

  // Tauri 네이티브 메뉴 이벤트 리스너 연동 (ADR-015)
  useEffect(() => {
    let unlistenMenu: (() => void) | undefined;

    const setupMenuListener = async () => {
      if (typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window) {
        try {
          const { listen } = await import('@tauri-apps/api/event');
          unlistenMenu = await listen<string>('menu-action', (event) => {
            switch (event.payload) {
              case 'open_file':
                handleOpenFileDialog();
                break;
              case 'open_folder':
                handleOpenFolderDialog();
                break;
              case 'close_tab':
                if (activeTabId) closeTab(activeTabId);
                break;
              case 'close_all_tabs':
                tabs.forEach((t) => closeTab(t.id));
                break;
              case 'toggle_sidebar':
                setShowSidebar((prev) => !prev);
                break;
              case 'toggle_outline':
                setShowOutline((prev) => !prev);
                break;
              case 'toggle_focus':
                toggleFocusMode();
                break;
              case 'open_search':
                openSearch();
                break;
              case 'cycle_theme':
                cycleTheme();
                break;
              case 'reload_document':
                reloadActiveDocument();
                break;
              case 'print_document':
                triggerPrint();
                break;
              case 'zoom_in':
                zoomIn();
                break;
              case 'zoom_out':
                zoomOut();
                break;
              case 'reset_zoom':
                resetZoom();
                break;
              case 'open_help':
                setShowHelp(true);
                break;
              case 'open_github':
                adapter.openExternal('https://github.com/BongCheolShin/mdglance');
                break;
            }
          });
        } catch (err) {
          console.warn('Tauri menu listener error:', err);
        }
      }
    };

    setupMenuListener();
    return () => {
      if (unlistenMenu) unlistenMenu();
    };
  }, [
    handleOpenFileDialog,
    handleOpenFolderDialog,
    activeTabId,
    closeTab,
    tabs,
    toggleFocusMode,
    openSearch,
    cycleTheme,
    reloadActiveDocument,
    zoomIn,
    zoomOut,
    resetZoom,
  ]);

  // Tauri 파일 드래그 앤 드롭 이벤트 리스너 (FR-008)
  useEffect(() => {
    let unlisten: (() => void) | undefined;

    const setupTauriDrop = async () => {
      if (typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window) {
        try {
          const { getCurrentWebviewWindow } = await import('@tauri-apps/api/webviewWindow');
          unlisten = await getCurrentWebviewWindow().onDragDropEvent((event) => {
            if (event.payload.type === 'enter' || event.payload.type === 'over') {
              setIsDragging(true);
            } else if (event.payload.type === 'drop') {
              setIsDragging(false);
              const paths = event.payload.paths;
              if (paths && paths.length > 0) {
                const first = paths[0];
                openTab(first, false);
                const parent = adapter.getParentPath(first);
                if (parent) loadFolderTree(parent);
              }
            } else {
              setIsDragging(false);
            }
          });
        } catch (err) {
          console.warn('Tauri drag drop setup error:', err);
        }
      }
    };

    setupTauriDrop();
    return () => {
      if (unlisten) unlisten();
    };
  }, [openTab, loadFolderTree]);

  // HTML5 Drag & Drop Fallback
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      // File object with path property on Electron/Tauri
      const path = (file as unknown as { path?: string }).path;
      if (path) {
        openTab(path, false);
        const parent = adapter.getParentPath(path);
        if (parent) loadFolderTree(parent);
      }
    }
  };

  // 헤딩 클릭 시 스무스 점프
  const handleHeadingClick = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (isMobile) {
      setMobileDrawer(null);
    }
  };

  // 사이드바 엘리먼트 메모이제이션
  const sidebarElement = useMemo(
    () => (
      <Sidebar
        currentFolder={currentFolder}
        fileTree={fileTree}
        activeFilePath={activeTab?.path || null}
        onOpenFile={handleOpenFileFromTree}
        onOpenFolderDialog={handleOpenFolderDialog}
        onRefresh={() => currentFolder && loadFolderTree(currentFolder)}
      />
    ),
    [currentFolder, fileTree, activeTab?.path, isMobile]
  );

  // 아웃라인 엘리먼트 메모이제이션
  const outlineElement = useMemo(
    () => <Outline headings={headings} onHeadingClick={handleHeadingClick} />,
    [headings, isMobile]
  );

  return (
    <div
      className="app-container"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Windows / In-App 메뉴바 (ADR-018) */}
      {!isMac && !isFocusMode && (
        <MenuBar
          onOpenFile={handleOpenFileDialog}
          onOpenFolder={handleOpenFolderDialog}
          onCloseTab={() => {
            if (activeTabId) closeTab(activeTabId);
          }}
          onCloseAllTabs={() => {
            tabs.forEach((t) => closeTab(t.id));
          }}
          onReloadDocument={reloadActiveDocument}
          onPrintDocument={triggerPrint}
          hasActiveTab={!!activeTabId}
          hasTabs={tabs.length > 0}
          showSidebar={showSidebar}
          onToggleSidebar={() => {
            if (isMobile) {
              setMobileDrawer(mobileDrawer === 'files' ? null : 'files');
            } else {
              setShowSidebar(!showSidebar);
              if (isFocusMode) setIsFocusMode(false);
            }
          }}
          showOutline={showOutline}
          onToggleOutline={() => {
            if (isMobile) {
              setMobileDrawer(mobileDrawer === 'outline' ? null : 'outline');
            } else {
              setShowOutline(!showOutline);
              if (isFocusMode) setIsFocusMode(false);
            }
          }}
          isFocusMode={isFocusMode}
          onToggleFocusMode={toggleFocusMode}
          onOpenSearch={isSearchOpen ? closeSearch : openSearch}
          onCycleTheme={cycleTheme}
          currentTheme={theme}
          onOpenHelp={() => setShowHelp(true)}
          onToggleFullscreen={handleToggleFullscreen}
          onZoomIn={zoomIn}
          onZoomOut={zoomOut}
          onResetZoom={resetZoom}
          fontScalePercent={fontScalePercent}
          modKey={modKey}
        />
      )}

      {/* Top Bar with Brand, Tabs and Viewport Controls */}
      <header className="top-bar">
        <div className="top-bar-left">
          <div className="app-brand" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10B981', flexShrink: 0 }} />
            <span>MDGlance</span>
          </div>
          <button
            className="btn-open"
            title={`Markdown 파일 열기 (${modKey} + O)`}
            onClick={handleOpenFileDialog}
          >
            <FolderOpen size={13} />
            <span>열기</span>
          </button>
        </div>

        {/* Tab Bar Component */}
        <TabBar
          tabs={tabs}
          activeTabId={activeTabId}
          onSelectTab={setActiveTabId}
          onPinTab={pinTab}
          onCloseTab={closeTab}
          onOpenFile={handleOpenFileDialog}
        />

        {/* Top Bar Right: Panel Toggles, Search & Theme */}
        <div className="top-bar-right">
          {/* 문서 내 검색 토글 (FR-009, Cmd/Ctrl+F) */}
          <button
            className={`icon-btn ${isSearchOpen ? 'active' : ''}`}
            title={`문서 내 검색 (${modKey} + F)`}
            onClick={isSearchOpen ? closeSearch : openSearch}
          >
            <SearchIcon size={15} />
          </button>

          <div className="top-bar-divider" />

          {/* 집중 읽기 모드 토글 (FR-010) */}
          <button
            className={`icon-btn ${isFocusMode ? 'active' : ''}`}
            title={`집중 읽기 모드 (Alt+Z) - ${isFocusMode ? '해제' : '실행'}`}
            onClick={toggleFocusMode}
          >
            {isFocusMode ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>

          {/* Files 패널 토글 (Cmd+1) */}
          <button
            className={`icon-btn ${showSidebar || mobileDrawer === 'files' ? 'active' : ''}`}
            title={`파일 탐색기 패널 토글 (${modKey} + 1)`}
            onClick={() => {
              if (isMobile) {
                setMobileDrawer(mobileDrawer === 'files' ? null : 'files');
              } else {
                setShowSidebar(!showSidebar);
                if (isFocusMode) setIsFocusMode(false);
              }
            }}
          >
            <SidebarIcon size={15} />
          </button>

          {/* Outline 패널 토글 (Cmd+2) */}
          <button
            className={`icon-btn ${showOutline || mobileDrawer === 'outline' ? 'active' : ''}`}
            title={`목차 (Outline) 패널 토글 (${modKey} + 2)`}
            onClick={() => {
              if (isMobile) {
                setMobileDrawer(mobileDrawer === 'outline' ? null : 'outline');
              } else {
                setShowOutline(!showOutline);
                if (isFocusMode) setIsFocusMode(false);
              }
            }}
          >
            <ListTree size={15} />
          </button>

          <div className="top-bar-divider" />

          {/* 도움말 및 단축키 안내 (F1) */}
          <button
            className="icon-btn"
            title="사용법 및 단축키 안내 (F1)"
            onClick={() => setShowHelp(true)}
          >
            <HelpCircle size={15} />
          </button>

          {/* 테마 전환 버튼 (FR-005, Cmd+T) */}
          <button
            className="icon-btn"
            title={`테마 전환 (Cmd/Ctrl + T / 현재: ${theme})`}
            onClick={cycleTheme}
          >
            {theme === 'light' ? (
              <Sun size={15} />
            ) : theme === 'dark' ? (
              <Moon size={15} />
            ) : (
              <Laptop size={15} />
            )}
          </button>
        </div>

        {/* Floating Search Bar (FR-009) */}
        <SearchBar
          isOpen={isSearchOpen}
          onClose={closeSearch}
          query={searchQuery}
          onQueryChange={handleQueryChange}
          currentIndex={searchIndex}
          totalMatches={totalMatches}
          onNextMatch={nextMatch}
          onPrevMatch={prevMatch}
        />
      </header>

      {/* Main Content Area */}
      <main className="main-content">
        {/* Desktop Files Panel (FR-003) */}
        {!isMobile && (
          <aside className={`sidebar-panel ${!showSidebar ? 'collapsed' : ''}`}>
            {sidebarElement}
          </aside>
        )}

        {/* Center Viewer Panel */}
        <section className={`viewer-panel ${isFocusMode ? 'focus-mode' : ''}`}>
          <div className="viewer-inner" ref={viewerRef}>
            {activeTab ? (
              <div>
                {isLoading ? (
                  <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
                    문서 로딩 중...
                  </div>
                ) : (
                  <ErrorBoundary fallbackTitle="문서를 렌더링하는 중 오류가 발생했습니다.">
                    <MarkdownViewer
                      content={content}
                      docPath={activeTab.path}
                      onOpenDocument={handleOpenLocalDocument}
                    />
                  </ErrorBoundary>
                )}
              </div>
            ) : (
              /* Welcome Screen when no tab is open */
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: 460,
                  gap: 20,
                  color: 'var(--text-muted)',
                }}
              >
                <div
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: 18,
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--accent-color)',
                  }}
                >
                  <FileCode2 size={40} strokeWidth={1.5} />
                </div>

                <div style={{ textAlign: 'center' }}>
                  <h2 style={{ color: 'var(--text-primary)', fontSize: 20, marginBottom: 8, fontWeight: 600 }}>
                    MDGlance에 오신 것을 환영합니다
                  </h2>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', maxWidth: 440, lineHeight: 1.6 }}>
                    로컬 Markdown 파일을 가볍고 빠르게 읽는 뷰어입니다.<br />
                    아래 버튼을 누르거나 파일을 창으로 드래그하여 바로 열어보세요.
                  </p>
                </div>

                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    className="btn-open"
                    style={{ padding: '8px 18px', fontSize: 13 }}
                    onClick={handleOpenFileDialog}
                  >
                    <FolderOpen size={16} />
                    <span>Markdown 파일 열기 ({modKey}+O)</span>
                  </button>

                  <button
                    className="btn-open"
                    style={{ padding: '8px 18px', fontSize: 13 }}
                    onClick={handleOpenFolderDialog}
                  >
                    <FolderPlus size={16} />
                    <span>폴더 열기</span>
                  </button>
                </div>

                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 12 }}>
                  단축키: <code>{modKey}+O</code> 파일 열기 • <code>{modKey}+W</code> 탭 닫기 • <code>{modKey}+F</code> 검색 • <code>Alt+Z</code> 집중 모드
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Desktop Outline Panel (FR-004) */}
        {!isMobile && (
          <aside className={`outline-panel ${!showOutline ? 'collapsed' : ''}`}>
            {outlineElement}
          </aside>
        )}
      </main>

      {/* Drag & Drop Visual Overlay (FR-008) */}
      {isDragging && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(37, 99, 235, 0.08)',
            border: '3px dashed var(--accent-color)',
            zIndex: 9999,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            pointerEvents: 'none',
            backdropFilter: 'blur(2px)',
          }}
        >
          <UploadCloud size={48} color="var(--accent-color)" />
          <span style={{ fontSize: 16, fontWeight: 600, color: 'var(--accent-color)' }}>
            여기에 Markdown 파일을 놓으면 열립니다
          </span>
        </div>
      )}

      {/* Mobile Drawers (FR-015) */}
      {isMobile && (
        <>
          <Drawer
            isOpen={mobileDrawer === 'files'}
            onClose={() => setMobileDrawer(null)}
            position="left"
            title="Files"
          >
            {sidebarElement}
          </Drawer>

          <Drawer
            isOpen={mobileDrawer === 'outline'}
            onClose={() => setMobileDrawer(null)}
            position="right"
            title="Outline"
          >
            {outlineElement}
          </Drawer>
        </>
      )}

      {/* Status Bar (FR-024, ADR-023) */}
      <StatusBar
        activePath={activeTab?.path}
        content={content}
        fileSizeBytes={fileSizeBytes}
        headingsCount={headings.length}
        fontScalePercent={fontScalePercent}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onResetZoom={resetZoom}
        isWatching={isWatching}
      />

      {/* 도움말 및 단축키 안내 모달 (F1 / 메뉴바) */}
      <HelpModal
        isOpen={showHelp}
        onClose={() => setShowHelp(false)}
        onOpenGithub={() => adapter.openExternal('https://github.com/BongCheolShin/mdglance')}
      />
    </div>
  );
};

export default App;

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { adapter } from '../../adapters';
import './MenuBar.css';

export interface MenuBarProps {
  onOpenFile: () => void;
  onOpenFolder: () => void;
  onCloseTab: () => void;
  onCloseAllTabs: () => void;
  onReloadDocument?: () => void;
  onPrintDocument?: () => void;
  hasActiveTab: boolean;
  hasTabs: boolean;
  showSidebar: boolean;
  onToggleSidebar: () => void;
  showOutline: boolean;
  onToggleOutline: () => void;
  isFocusMode: boolean;
  onToggleFocusMode: () => void;
  onOpenSearch: () => void;
  onCycleTheme: () => void;
  currentTheme: string;
  onOpenHelp: () => void;
  onToggleFullscreen?: () => void;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onResetZoom?: () => void;
  fontScalePercent?: number;
  modKey: string;
}

export const MenuBar: React.FC<MenuBarProps> = ({
  onOpenFile,
  onOpenFolder,
  onCloseTab,
  onCloseAllTabs,
  onReloadDocument,
  onPrintDocument,
  hasActiveTab,
  hasTabs,
  showSidebar,
  onToggleSidebar,
  showOutline,
  onToggleOutline,
  isFocusMode,
  onToggleFocusMode,
  onOpenSearch,
  onCycleTheme,
  currentTheme,
  onOpenHelp,
  onToggleFullscreen,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  fontScalePercent = 100,
  modKey,
}) => {
  const [activeMenu, setActiveMenu] = useState<'file' | 'view' | 'help' | null>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const menuBarRef = useRef<HTMLDivElement>(null);

  // 메뉴 닫기
  const closeMenu = useCallback(() => {
    setActiveMenu(null);
  }, []);

  // 외부 클릭 시 메뉴 닫기
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuBarRef.current && !menuBarRef.current.contains(e.target as Node)) {
        closeMenu();
      }
    };

    if (activeMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [activeMenu, closeMenu]);

  // Alt 단축키 (Alt+F, Alt+V, Alt+H) 및 ESC 키 처리
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeMenu) {
        e.preventDefault();
        closeMenu();
        return;
      }

      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        const key = e.key.toLowerCase();
        const code = e.code;
        if (key === 'f' || code === 'KeyF') {
          e.preventDefault();
          setActiveMenu((prev) => (prev === 'file' ? null : 'file'));
        } else if (key === 'v' || code === 'KeyV') {
          e.preventDefault();
          setActiveMenu((prev) => (prev === 'view' ? null : 'view'));
        } else if (key === 'h' || code === 'KeyH') {
          e.preventDefault();
          setActiveMenu((prev) => (prev === 'help' ? null : 'help'));
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeMenu, closeMenu]);

  // 전체 화면 토글
  const handleToggleFullscreen = async () => {
    closeMenu();
    if (onToggleFullscreen) {
      onToggleFullscreen();
      setIsFullscreen((prev) => !prev);
      return;
    }
    try {
      if (typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window) {
        const { getCurrentWindow } = await import('@tauri-apps/api/window');
        const win = getCurrentWindow();
        const full = await win.isFullscreen();
        await win.setFullscreen(!full);
        setIsFullscreen(!full);
      } else {
        if (!document.fullscreenElement) {
          await document.documentElement.requestFullscreen();
          setIsFullscreen(true);
        } else {
          await document.exitFullscreen();
          setIsFullscreen(false);
        }
      }
    } catch {
      // ignore
    }
  };

  // 앱 종료
  const handleExit = async () => {
    closeMenu();
    try {
      if (typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window) {
        const { getCurrentWindow } = await import('@tauri-apps/api/window');
        await getCurrentWindow().close();
      } else {
        window.close();
      }
    } catch {
      // ignore
    }
  };

  const handleMenuClick = (menu: 'file' | 'view' | 'help') => {
    setActiveMenu((prev) => (prev === menu ? null : menu));
  };

  const handleMenuHover = (menu: 'file' | 'view' | 'help') => {
    if (activeMenu !== null && activeMenu !== menu) {
      setActiveMenu(menu);
    }
  };

  return (
    <nav className="app-menubar" ref={menuBarRef} aria-label="메인 메뉴">
      {/* 1. 파일(F) 메뉴 */}
      <div className="menubar-item-wrapper">
        <button
          type="button"
          className={`menubar-btn ${activeMenu === 'file' ? 'active' : ''}`}
          onClick={() => handleMenuClick('file')}
          onMouseEnter={() => handleMenuHover('file')}
          aria-haspopup="true"
          aria-expanded={activeMenu === 'file'}
        >
          파일(<u>F</u>)
        </button>

        {activeMenu === 'file' && (
          <div className="menubar-dropdown" role="menu">
            <button
              type="button"
              className="menubar-action"
              onClick={() => {
                closeMenu();
                onOpenFile();
              }}
            >
              <span>파일 열기...</span>
              <kbd>{modKey}+O</kbd>
            </button>
            <button
              type="button"
              className="menubar-action"
              onClick={() => {
                closeMenu();
                onOpenFolder();
              }}
            >
              <span>폴더 열기...</span>
              <kbd>{modKey}+Shift+O</kbd>
            </button>

            <div className="menubar-separator" role="separator" />

            <button
              type="button"
              className="menubar-action"
              disabled={!hasActiveTab}
              onClick={() => {
                closeMenu();
                onCloseTab();
              }}
            >
              <span>현재 탭 닫기</span>
              <kbd>{modKey}+W</kbd>
            </button>
            <button
              type="button"
              className="menubar-action"
              disabled={!hasTabs}
              onClick={() => {
                closeMenu();
                onCloseAllTabs();
              }}
            >
              <span>모든 탭 닫기</span>
              <kbd>{modKey}+Shift+W</kbd>
            </button>

            <div className="menubar-separator" role="separator" />

            <button
              type="button"
              className="menubar-action"
              disabled={!hasActiveTab}
              onClick={() => {
                closeMenu();
                if (onReloadDocument) onReloadDocument();
              }}
            >
              <span>새로고침</span>
              <kbd>{modKey}+R</kbd>
            </button>
            <button
              type="button"
              className="menubar-action"
              disabled={!hasActiveTab}
              onClick={() => {
                closeMenu();
                if (onPrintDocument) onPrintDocument();
              }}
            >
              <span>인쇄 / PDF로 내보내기...</span>
              <kbd>{modKey}+P</kbd>
            </button>

            <div className="menubar-separator" role="separator" />

            <button
              type="button"
              className="menubar-action"
              onClick={handleExit}
            >
              <span>끝내기</span>
              <kbd>Alt+F4</kbd>
            </button>
          </div>
        )}
      </div>

      {/* 2. 보기(V) 메뉴 */}
      <div className="menubar-item-wrapper">
        <button
          type="button"
          className={`menubar-btn ${activeMenu === 'view' ? 'active' : ''}`}
          onClick={() => handleMenuClick('view')}
          onMouseEnter={() => handleMenuHover('view')}
          aria-haspopup="true"
          aria-expanded={activeMenu === 'view'}
        >
          보기(<u>V</u>)
        </button>

        {activeMenu === 'view' && (
          <div className="menubar-dropdown" role="menu">
            <button
              type="button"
              className="menubar-action"
              onClick={() => {
                closeMenu();
                onToggleSidebar();
              }}
            >
              <span>{showSidebar ? '✓ 파일 탐색기 패널 숨기기' : '  파일 탐색기 패널 표시'}</span>
              <kbd>{modKey}+1</kbd>
            </button>
            <button
              type="button"
              className="menubar-action"
              onClick={() => {
                closeMenu();
                onToggleOutline();
              }}
            >
              <span>{showOutline ? '✓ 목차 (Outline) 패널 숨기기' : '  목차 (Outline) 패널 표시'}</span>
              <kbd>{modKey}+2</kbd>
            </button>

            <div className="menubar-separator" role="separator" />

            <button
              type="button"
              className="menubar-action"
              onClick={() => {
                closeMenu();
                onToggleFocusMode();
              }}
            >
              <span>{isFocusMode ? '✓ 집중 읽기 모드 해제' : '  집중 읽기 모드'}</span>
              <kbd>Alt+Z</kbd>
            </button>
            <button
              type="button"
              className="menubar-action"
              onClick={handleToggleFullscreen}
            >
              <span>{isFullscreen ? '✓ 전체 화면 종료' : '  전체 화면'}</span>
              <kbd>F11</kbd>
            </button>

            <div className="menubar-separator" role="separator" />

            <button
              type="button"
              className="menubar-action"
              onClick={() => {
                closeMenu();
                onOpenSearch();
              }}
            >
              <span>문서 내 검색...</span>
              <kbd>{modKey}+F</kbd>
            </button>

            <div className="menubar-separator" role="separator" />

            <button
              type="button"
              className="menubar-action"
              onClick={() => {
                closeMenu();
                if (onZoomIn) onZoomIn();
              }}
            >
              <span>글자 크기 확대</span>
              <kbd>{modKey}++</kbd>
            </button>
            <button
              type="button"
              className="menubar-action"
              onClick={() => {
                closeMenu();
                if (onZoomOut) onZoomOut();
              }}
            >
              <span>글자 크기 축소</span>
              <kbd>{modKey}+-</kbd>
            </button>
            <button
              type="button"
              className="menubar-action"
              onClick={() => {
                closeMenu();
                if (onResetZoom) onResetZoom();
              }}
            >
              <span>기본 크기 복원 ({fontScalePercent}%)</span>
              <kbd>{modKey}+0</kbd>
            </button>

            <div className="menubar-separator" role="separator" />

            <button
              type="button"
              className="menubar-action"
              onClick={() => {
                closeMenu();
                onCycleTheme();
              }}
            >
              <span>테마 전환 (현재: {currentTheme})</span>
              <kbd>{modKey}+T</kbd>
            </button>
          </div>
        )}
      </div>

      {/* 3. 도움말(H) 메뉴 */}
      <div className="menubar-item-wrapper">
        <button
          type="button"
          className={`menubar-btn ${activeMenu === 'help' ? 'active' : ''}`}
          onClick={() => handleMenuClick('help')}
          onMouseEnter={() => handleMenuHover('help')}
          aria-haspopup="true"
          aria-expanded={activeMenu === 'help'}
        >
          도움말(<u>H</u>)
        </button>

        {activeMenu === 'help' && (
          <div className="menubar-dropdown" role="menu">
            <button
              type="button"
              className="menubar-action"
              onClick={() => {
                closeMenu();
                onOpenHelp();
              }}
            >
              <span>MDGlance 사용법 및 단축키 안내</span>
              <kbd>F1</kbd>
            </button>

            <div className="menubar-separator" role="separator" />

            <button
              type="button"
              className="menubar-action"
              onClick={() => {
                closeMenu();
                adapter.openExternal('https://github.com/BongCheolShin/mdglance');
              }}
            >
              <span>GitHub 저장소 방문</span>
            </button>

            <div className="menubar-separator" role="separator" />

            <button
              type="button"
              className="menubar-action"
              onClick={() => {
                closeMenu();
                onOpenHelp();
              }}
            >
              <span>MDGlance 정보... (v0.1)</span>
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

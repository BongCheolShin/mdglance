import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useSettings } from './useSettings';

describe('useSettings - FR-011 로컬 설정 영구 저장 및 복원 검증', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('기본 설정값 로드 및 saveSettings 호출 시 localStorage에 영구 보관', () => {
    const { result } = renderHook(() => useSettings());

    expect(result.current.settings.showSidebar).toBe(true);
    expect(result.current.settings.showOutline).toBe(true);

    act(() => {
      result.current.saveSettings({
        showSidebar: false,
        activeTabId: '/custom/doc.md',
      });
    });

    expect(result.current.settings.showSidebar).toBe(false);
    expect(result.current.settings.activeTabId).toBe('/custom/doc.md');

    // localStorage에 저장되었는지 확인
    const saved = JSON.parse(localStorage.getItem('mdglance_app_settings') || '{}');
    expect(saved.showSidebar).toBe(false);
    expect(saved.activeTabId).toBe('/custom/doc.md');
  });

  it('앱 재실행 시 localStorage에 저장된 탭 및 패널 상태 복원', () => {
    const storedState = {
      tabs: [{ id: '/prev.md', path: '/prev.md', title: 'prev.md', isPreview: false }],
      activeTabId: '/prev.md',
      currentFolder: '/prev',
      showSidebar: false,
      showOutline: false,
    };
    localStorage.setItem('mdglance_app_settings', JSON.stringify(storedState));

    const { result } = renderHook(() => useSettings());
    expect(result.current.settings.activeTabId).toBe('/prev.md');
    expect(result.current.settings.showSidebar).toBe(false);
    expect(result.current.settings.tabs).toHaveLength(1);
  });
});

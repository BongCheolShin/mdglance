import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTheme } from './useTheme';

describe('useTheme - FR-005 테마 전환 및 저장/복원 검증', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('기본 테마는 dark이며 순환 전환(cycleTheme)이 동작함', () => {
    const { result } = renderHook(() => useTheme());

    expect(result.current.theme).toBe('dark');

    // dark -> light
    act(() => {
      result.current.cycleTheme();
    });
    expect(result.current.theme).toBe('light');
    expect(localStorage.getItem('mdglance_theme_mode')).toBe('light');

    // light -> system
    act(() => {
      result.current.cycleTheme();
    });
    expect(result.current.theme).toBe('system');
    expect(localStorage.getItem('mdglance_theme_mode')).toBe('system');

    // system -> dark
    act(() => {
      result.current.cycleTheme();
    });
    expect(result.current.theme).toBe('dark');
  });

  it('localStorage에 저장된 이전 테마를 복원함', () => {
    localStorage.setItem('mdglance_theme_mode', 'light');

    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('light');
  });
});

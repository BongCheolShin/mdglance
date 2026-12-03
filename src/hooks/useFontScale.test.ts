import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useFontScale } from './useFontScale';

describe('useFontScale', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.style.removeProperty('--content-font-scale');
  });

  it('기본 배율은 100%(1.0)이고 CSS 변수를 설정한다', () => {
    const { result } = renderHook(() => useFontScale());
    expect(result.current.scale).toBe(1.0);
    expect(result.current.scalePercent).toBe(100);
    expect(document.documentElement.style.getPropertyValue('--content-font-scale')).toBe('1');
  });

  it('zoomIn 및 zoomOut이 10% 단위로 증감하고 상하한을 준수한다', () => {
    const { result } = renderHook(() => useFontScale());

    act(() => {
      result.current.zoomIn();
    });
    expect(result.current.scale).toBe(1.1);
    expect(result.current.scalePercent).toBe(110);

    act(() => {
      result.current.zoomOut();
      result.current.zoomOut();
    });
    expect(result.current.scale).toBe(0.9);
    expect(result.current.scalePercent).toBe(90);

    act(() => {
      result.current.resetZoom();
    });
    expect(result.current.scale).toBe(1.0);
  });

  it('localStorage에 저장된 설정을 불러온다', () => {
    localStorage.setItem('mdglance_font_scale', '1.3');
    const { result } = renderHook(() => useFontScale());
    expect(result.current.scale).toBe(1.3);
    expect(result.current.scalePercent).toBe(130);
  });
});

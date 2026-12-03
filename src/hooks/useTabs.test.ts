import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTabs } from './useTabs';

describe('useTabs - FR-012 및 FR-013 코어 로직 검증', () => {
  it('기본 탭 열기 및 활성 탭 포커스 이동', () => {
    const { result } = renderHook(() => useTabs());

    act(() => {
      result.current.openTab('/path/to/doc1.md', false);
    });

    expect(result.current.tabs).toHaveLength(1);
    expect(result.current.tabs[0].title).toBe('doc1.md');
    expect(result.current.tabs[0].isPreview).toBe(false);
    expect(result.current.activeTabId).toBe('/path/to/doc1.md');
  });

  it('FR-012: 중복 오픈 방지 - 이미 열린 문서를 다시 열면 새 탭이 추가되지 않고 해당 탭으로 포커스 이동', () => {
    const { result } = renderHook(() => useTabs());

    act(() => {
      result.current.openTab('/path/to/doc1.md', false);
      result.current.openTab('/path/to/doc2.md', false);
    });

    expect(result.current.tabs).toHaveLength(2);
    expect(result.current.activeTabId).toBe('/path/to/doc2.md');

    // 다시 doc1.md 열기 시도
    act(() => {
      result.current.openTab('/path/to/doc1.md', false);
    });

    // 탭 개수는 여전히 2개여야 하며, 포커스만 doc1.md로 이동
    expect(result.current.tabs).toHaveLength(2);
    expect(result.current.activeTabId).toBe('/path/to/doc1.md');
  });

  it('FR-013: 임시 미리보기 탭 - 단일 클릭 시 미리보기 탭 생성 및 다른 파일 클릭 시 교체(Replace)', () => {
    const { result } = renderHook(() => useTabs());

    // 1. 영구 탭 1개 열기
    act(() => {
      result.current.openTab('/path/to/permanent.md', false);
    });
    expect(result.current.tabs).toHaveLength(1);

    // 2. 단일 클릭으로 임시 미리보기 탭 열기
    act(() => {
      result.current.openTab('/path/to/preview1.md', true);
    });
    expect(result.current.tabs).toHaveLength(2);
    expect(result.current.tabs[1].isPreview).toBe(true);
    expect(result.current.activeTabId).toBe('/path/to/preview1.md');

    // 3. 다른 파일을 다시 임시 미리보기로 열기 -> 기존 미리보기 탭이 교체되어야 함!
    act(() => {
      result.current.openTab('/path/to/preview2.md', true);
    });
    expect(result.current.tabs).toHaveLength(2);
    expect(result.current.tabs[1].path).toBe('/path/to/preview2.md');
    expect(result.current.tabs[1].isPreview).toBe(true);
    expect(result.current.activeTabId).toBe('/path/to/preview2.md');
  });

  it('FR-013: 임시 미리보기 탭 고정(Pin) - 핀 고정 시 영구 탭으로 전환되어 후속 미리보기에 교체되지 않음', () => {
    const { result } = renderHook(() => useTabs());

    // 1. 임시 미리보기 탭 생성
    act(() => {
      result.current.openTab('/path/to/preview1.md', true);
    });
    expect(result.current.tabs[0].isPreview).toBe(true);

    // 2. 탭 고정(Pin) 실행
    act(() => {
      result.current.pinTab('/path/to/preview1.md');
    });
    expect(result.current.tabs[0].isPreview).toBe(false);

    // 3. 새 임시 미리보기 탭 열기 -> 앞의 고정된 탭은 유지되고 새 미리보기 탭이 추가되어야 함
    act(() => {
      result.current.openTab('/path/to/preview2.md', true);
    });
    expect(result.current.tabs).toHaveLength(2);
    expect(result.current.tabs[0].path).toBe('/path/to/preview1.md');
    expect(result.current.tabs[0].isPreview).toBe(false);
    expect(result.current.tabs[1].path).toBe('/path/to/preview2.md');
    expect(result.current.tabs[1].isPreview).toBe(true);
  });

  it('탭 닫기 및 활성 탭 자동 재할당', () => {
    const { result } = renderHook(() => useTabs());

    act(() => {
      result.current.openTab('/path/to/doc1.md', false);
      result.current.openTab('/path/to/doc2.md', false);
      result.current.openTab('/path/to/doc3.md', false);
    });

    expect(result.current.activeTabId).toBe('/path/to/doc3.md');

    // doc3.md 닫기 -> doc2.md로 포커스 이동
    act(() => {
      result.current.closeTab('/path/to/doc3.md');
    });
    expect(result.current.tabs).toHaveLength(2);
    expect(result.current.activeTabId).toBe('/path/to/doc2.md');
  });
});

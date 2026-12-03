import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useFileWatcher } from './useFileWatcher';
import { adapter } from '../adapters';

describe('useFileWatcher', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('파일 경로가 주어지면 1초 스마트 폴링으로 mtime 변경을 감지하여 콜백을 호출한다', async () => {
    let mockMtime = 1000;
    const mockGetFileMetadata = vi.fn().mockImplementation(async () => {
      return { size: 2048, mtimeMs: mockMtime };
    });
    adapter.getFileMetadata = mockGetFileMetadata;

    const onFileChange = vi.fn();

    const { result } = renderHook(() =>
      useFileWatcher('/test/doc.md', onFileChange, { pollIntervalActiveMs: 1000 })
    );

    // 초기 실행
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });

    expect(result.current.isWatching).toBe(true);
    expect(result.current.fileSizeBytes).toBe(2048);
    expect(onFileChange).not.toHaveBeenCalled();

    // 1초 후 mtime 동일
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    expect(onFileChange).not.toHaveBeenCalled();

    // 파일 수정됨 (mtime 증가)
    mockMtime = 2000;
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });

    expect(onFileChange).toHaveBeenCalledTimes(1);
  });

  it('창 포커스 복귀 시 즉시 1회 검사를 실행한다', async () => {
    let mockMtime = 1000;
    const mockGetFileMetadata = vi.fn().mockImplementation(async () => {
      return { size: 1024, mtimeMs: mockMtime };
    });
    adapter.getFileMetadata = mockGetFileMetadata;

    const onFileChange = vi.fn();

    renderHook(() => useFileWatcher('/test/doc.md', onFileChange));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });

    // 외부에서 파일 변경 후 창 포커스 복귀
    mockMtime = 3000;
    await act(async () => {
      window.dispatchEvent(new Event('focus'));
    });

    expect(onFileChange).toHaveBeenCalledTimes(1);
  });
});

import { useEffect, useRef, useState, useCallback } from 'react';
import { adapter } from '../adapters';

interface UseFileWatcherOptions {
  enabled?: boolean;
  pollIntervalActiveMs?: number;
  pollIntervalInactiveMs?: number;
}

export function useFileWatcher(
  filePath: string | null | undefined,
  onFileChange: () => void,
  options: UseFileWatcherOptions = {}
) {
  const {
    enabled = true,
    pollIntervalActiveMs = 1000,
    pollIntervalInactiveMs = 3000,
  } = options;

  const [isWatching, setIsWatching] = useState<boolean>(false);
  const [fileSizeBytes, setFileSizeBytes] = useState<number | undefined>(undefined);

  const lastMtimeRef = useRef<number>(0);
  const onFileChangeRef = useRef(onFileChange);
  onFileChangeRef.current = onFileChange;

  const isWindowFocusedRef = useRef<boolean>(true);
  const timerRef = useRef<any>(null);

  // mtime 및 파일 크기 체크 함수
  const checkFile = useCallback(async () => {
    if (!filePath || !adapter.getFileMetadata) return;

    try {
      const meta = await adapter.getFileMetadata(filePath);
      if (!meta) return;

      setFileSizeBytes(meta.size);

      if (lastMtimeRef.current === 0) {
        // 첫 진입 시에는 현재 mtime을 기준점으로만 기록
        lastMtimeRef.current = meta.mtimeMs;
      } else if (meta.mtimeMs > lastMtimeRef.current) {
        // 파일이 외부에서 수정됨 감지
        lastMtimeRef.current = meta.mtimeMs;
        onFileChangeRef.current();
      }
    } catch (err) {
      // 파일 접근 중 일시적 오류 무시
    }
  }, [filePath]);

  // 주기적 폴링 루프
  useEffect(() => {
    if (!enabled || !filePath || !adapter.getFileMetadata) {
      setIsWatching(false);
      setFileSizeBytes(undefined);
      lastMtimeRef.current = 0;
      if (timerRef.current) clearTimeout(timerRef.current);
      return;
    }

    setIsWatching(true);
    lastMtimeRef.current = 0;

    // 즉시 1회 초기 메타데이터 로드
    checkFile();

    let isSubscribed = true;

    const scheduleNextCheck = () => {
      if (!isSubscribed) return;
      const interval = isWindowFocusedRef.current
        ? pollIntervalActiveMs
        : pollIntervalInactiveMs;

      timerRef.current = setTimeout(async () => {
        if (!isSubscribed) return;
        await checkFile();
        scheduleNextCheck();
      }, interval);
    };

    scheduleNextCheck();

    // 윈도우 포커스 / 블러 이벤트 핸들링 (스마트 감지)
    const handleFocus = async () => {
      isWindowFocusedRef.current = true;
      // 창으로 복귀하는 순간 즉시 1회 검사
      await checkFile();
    };

    const handleBlur = () => {
      isWindowFocusedRef.current = false;
    };

    window.addEventListener('focus', handleFocus);
    window.addEventListener('blur', handleBlur);

    return () => {
      isSubscribed = false;
      if (timerRef.current) clearTimeout(timerRef.current);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('blur', handleBlur);
    };
  }, [enabled, filePath, checkFile, pollIntervalActiveMs, pollIntervalInactiveMs]);

  return {
    isWatching,
    fileSizeBytes,
    checkNow: checkFile,
  };
}

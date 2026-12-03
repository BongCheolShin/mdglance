import React, { useMemo } from 'react';
import { calcReadingStats, formatFileSize } from '../../utils/readingStats';
import { ZoomIn, ZoomOut } from 'lucide-react';

interface StatusBarProps {
  activePath?: string;
  content?: string;
  fileSizeBytes?: number;
  headingsCount: number;
  fontScalePercent: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  isWatching?: boolean;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  activePath,
  content = '',
  fileSizeBytes,
  headingsCount,
  fontScalePercent,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  isWatching,
}) => {
  const stats = useMemo(() => calcReadingStats(content), [content]);

  const computedSize = useMemo(() => {
    if (fileSizeBytes !== undefined && fileSizeBytes >= 0) {
      return formatFileSize(fileSizeBytes);
    }
    if (content) {
      // UTF-8 바이트 크기 근사치
      const bytes = new TextEncoder().encode(content).length;
      return formatFileSize(bytes);
    }
    return '0 B';
  }, [fileSizeBytes, content]);

  return (
    <footer className="status-bar" role="status" aria-label="문서 상태 및 도구">
      {/* 1. 좌측: 인코딩, 파일 크기, 파일 경로 */}
      <div className="status-bar-section status-bar-left">
        <span className="status-badge">UTF-8</span>
        {activePath ? (
          <>
            <span className="status-separator">•</span>
            <span className="status-file-size" title={`파일 크기: ${computedSize}`}>
              {computedSize}
            </span>
            <span className="status-separator">•</span>
            <span className="status-path" title={activePath}>
              {activePath}
            </span>
          </>
        ) : (
          <span className="status-empty">열린 문서 없음</span>
        )}
      </div>

      {/* 2. 중앙: 독서 통계 (공백제외 글자수, 단어수, 예상 읽기 시간) */}
      <div className="status-bar-section status-bar-center">
        {activePath && content.trim() ? (
          <span
            className="status-reading-stats"
            title={`공백 제외: ${stats.charCountNoSpaces.toLocaleString()}자\n단어 수: ${stats.wordCount.toLocaleString()}단어\n예상 독서 시간: ${stats.readingTimeLabel}`}
          >
            <span>{stats.charCountNoSpaces.toLocaleString()}자</span>
            <span className="status-separator">•</span>
            <span>{stats.wordCount.toLocaleString()}단어</span>
            <span className="status-separator">•</span>
            <span className="status-reading-time">{stats.readingTimeLabel}</span>
          </span>
        ) : null}
      </div>

      {/* 3. 우측: 폰트 줌 컨트롤러, 목차 수, 실시간 상태 */}
      <div className="status-bar-section status-bar-right">
        {/* 폰트 줌 컨트롤러 */}
        <div className="status-zoom-group">
          <button
            type="button"
            className="status-btn"
            onClick={onZoomOut}
            title="글자 크기 축소 (Cmd/Ctrl + -)"
            aria-label="글자 크기 축소"
          >
            <ZoomOut size={12} />
          </button>
          <button
            type="button"
            className="status-zoom-display"
            onClick={onResetZoom}
            title="기본 크기 100% 복원 (Cmd/Ctrl + 0)"
            aria-label="폰트 기본 크기 복원"
          >
            {fontScalePercent}%
          </button>
          <button
            type="button"
            className="status-btn"
            onClick={onZoomIn}
            title="글자 크기 확대 (Cmd/Ctrl + +)"
            aria-label="글자 크기 확대"
          >
            <ZoomIn size={12} />
          </button>
        </div>

        <span className="status-separator">•</span>
        <span className="status-headings">{headingsCount}개 목차</span>

        {isWatching && (
          <>
            <span className="status-separator">•</span>
            <span className="status-live-sync" title="외부 저장 감지 시 자동 갱신 활성화됨">
              실시간 동기화
            </span>
          </>
        )}
      </div>
    </footer>
  );
};

/**
 * 문서 통계 (글자수, 단어수, 읽기시간) 및 파일 크기 유틸리티
 */

export interface ReadingStats {
  charCountNoSpaces: number;
  wordCount: number;
  readingTimeMinutes: number;
  readingTimeLabel: string;
}

export function formatFileSize(bytes: number): string {
  if (bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function calcReadingStats(content: string): ReadingStats {
  if (!content || !content.trim()) {
    return {
      charCountNoSpaces: 0,
      wordCount: 0,
      readingTimeMinutes: 0,
      readingTimeLabel: '0분',
    };
  }

  // 1. 공백 제외 글자 수
  const charCountNoSpaces = content.replace(/\s/g, '').length;

  // 2. 단어 수 (공백 구분)
  const words = content.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  // 3. 한글/한자/일본어(CJK) 문자 수 카운트
  const cjkMatches = content.match(/[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F\u4E00-\u9FFF\u3040-\u30FF]/g);
  const cjkCharCount = cjkMatches ? cjkMatches.length : 0;
  const nonCjkWords = Math.max(0, wordCount - Math.round(cjkCharCount / 2.5));

  // 4. 읽기 시간 계산: CJK 500자/분, 영문 200단어/분
  const minutes = (cjkCharCount / 500) + (nonCjkWords / 200);
  const roundedMinutes = Math.max(1, Math.round(minutes));

  let readingTimeLabel = `약 ${roundedMinutes}분`;
  if (minutes < 0.8) {
    readingTimeLabel = '1분 미만';
  }

  return {
    charCountNoSpaces,
    wordCount,
    readingTimeMinutes: roundedMinutes,
    readingTimeLabel,
  };
}

import { describe, it, expect } from 'vitest';
import { calcReadingStats, formatFileSize } from './readingStats';

describe('readingStats', () => {
  it('빈 문자열일 때 0으로 계산한다', () => {
    const stats = calcReadingStats('');
    expect(stats.charCountNoSpaces).toBe(0);
    expect(stats.wordCount).toBe(0);
    expect(stats.readingTimeLabel).toBe('0분');
  });

  it('공백 제외 글자수와 단어수를 정확히 센다', () => {
    const sample = 'Hello world  이것은 테스트 문서입니다.';
    const stats = calcReadingStats(sample);
    // 'Hello world 이것은 테스트 문서입니다.'
    // 공백 제외: H-e-l-l-o(5) + w-o-r-l-d(5) + 이것은(3) + 테스트(3) + 문서입니다.(6) = 22자
    expect(stats.charCountNoSpaces).toBe(22);
    expect(stats.wordCount).toBe(5);
    expect(stats.readingTimeLabel).toBe('1분 미만');
  });

  it('긴 한국어 문서의 예상 읽기 시간을 분당 500자 기준으로 계산한다', () => {
    // 1500자의 한글 문서 생성
    const longKorean = '가'.repeat(1500);
    const stats = calcReadingStats(longKorean);
    expect(stats.charCountNoSpaces).toBe(1500);
    expect(stats.readingTimeMinutes).toBe(3);
    expect(stats.readingTimeLabel).toBe('약 3분');
  });

  it('파일 크기를 올바르게 포맷팅한다', () => {
    expect(formatFileSize(0)).toBe('0 B');
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(1536)).toBe('1.5 KB');
    expect(formatFileSize(2097152)).toBe('2.0 MB');
  });
});

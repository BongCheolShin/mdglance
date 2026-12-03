import { describe, it, expect } from 'vitest';
import { extractHeadings, resolveRelativePath } from './useMarkdown';

describe('useMarkdown - FR-006, FR-007 Markdown 유틸리티 검증', () => {
  it('extractHeadings: 헤딩 계층 추출 및 코드 블록 내 샵(#) 기호 무시', () => {
    const md = `
# 제목 1 (H1)
본문 내용입니다.

## 소제목 2 (H2)
설명글입니다.

\`\`\`bash
# 이것은 코드 블록 안의 주석이므로 헤딩으로 추출되면 안 됩니다.
echo "hello"
\`\`\`

### 세부 항목 3 (H3)
- 항목 A
- 항목 B
`;

    const headings = extractHeadings(md);
    expect(headings).toHaveLength(3);
    expect(headings[0]).toEqual({
      id: '제목-1-h1',
      level: 1,
      text: '제목 1 (H1)',
    });
    expect(headings[1]).toEqual({
      id: '소제목-2-h2',
      level: 2,
      text: '소제목 2 (H2)',
    });
    expect(headings[2]).toEqual({
      id: '세부-항목-3-h3',
      level: 3,
      text: '세부 항목 3 (H3)',
    });
  });

  it('extractHeadings: Windows CRLF(\\r\\n) 개행 문서에서도 모든 헤딩 정확히 추출', () => {
    const crlfMd = "# 윈도우 대제목\r\n본문 내용\r\n## 중제목 2\r\n내용\r\n### 소제목 3\r\n";
    const headings = extractHeadings(crlfMd);
    expect(headings).toHaveLength(3);
    expect(headings[0].text).toBe('윈도우 대제목');
    expect(headings[1].text).toBe('중제목 2');
    expect(headings[2].text).toBe('소제목 3');
  });

  it('resolveRelativePath: 상대 경로 해석 및 상위 디렉터리 탐색', () => {
    const docPath = '/Users/test/workspace/docs/guide.md';

    // 1. 동일 디렉터리 내 파일
    const rel1 = resolveRelativePath(docPath, './intro.md');
    expect(rel1).toBe('/Users/test/workspace/docs/intro.md');

    // 2. 상위 디렉터리 참조 (..)
    const rel2 = resolveRelativePath(docPath, '../README.md');
    expect(rel2).toBe('/Users/test/workspace/README.md');

    // 3. 하위 디렉터리 이미지
    const rel3 = resolveRelativePath(docPath, './images/screenshot.png');
    expect(rel3).toBe('/Users/test/workspace/docs/images/screenshot.png');

    // 4. 외부 절대 URL (http/https)은 그대로 보존
    const extUrl = 'https://example.com/logo.png';
    expect(resolveRelativePath(docPath, extUrl)).toBe(extUrl);
  });
});

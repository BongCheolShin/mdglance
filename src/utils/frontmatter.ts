export interface FrontmatterEntry {
  key: string;
  value: string;
}

export interface ParsedMarkdown {
  metadata: FrontmatterEntry[] | null;
  body: string;
}

/**
 * 마크다운 문서 최상단의 YAML Frontmatter (--- ... ---) 블록을 파싱하여
 * 메타데이터 키-값 목록과 실제 본문으로 분리합니다.
 */
export function parseFrontmatter(rawContent: string): ParsedMarkdown {
  if (!rawContent) {
    return { metadata: null, body: '' };
  }

  // 최상단이 --- 로 시작하는지 검사
  const match = rawContent.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) {
    return { metadata: null, body: rawContent };
  }

  const rawYaml = match[1];
  const body = rawContent.slice(match[0].length);

  const lines = rawYaml.split(/\r?\n/);
  const metadata: FrontmatterEntry[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const colonIdx = line.indexOf(':');
    if (colonIdx > 0) {
      const key = line.slice(0, colonIdx).trim();
      let value = line.slice(colonIdx + 1).trim();

      // 양끝 따옴표 제거
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }

      metadata.push({ key, value });
    }
  }

  return {
    metadata: metadata.length > 0 ? metadata : null,
    body,
  };
}

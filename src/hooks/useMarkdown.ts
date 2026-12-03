import { useMemo } from 'react';
import { adapter } from '../adapters';
import { createSlugTracker } from '../utils/slug';

export interface HeadingItem {
  id: string;
  level: number;
  text: string;
}

export function resolveRelativePath(docPath: string, relativePath: string): string {
  // 웹 URL 또는 절대 경로는 그대로 반환
  if (/^(https?:|\/\/|data:)/i.test(relativePath)) {
    return relativePath;
  }
  const isWindows = docPath.includes('\\');
  if (isWindows && /^[a-zA-Z]:[/\\]/.test(relativePath)) {
    return relativePath;
  }
  if (!isWindows && relativePath.startsWith('/')) {
    return relativePath;
  }

  const separator = isWindows ? '\\' : '/';
  const parts = docPath.split(separator).filter(Boolean);
  parts.pop(); // 문서 파일명 제거

  const relParts = relativePath.split(/[/\\]/);
  for (const part of relParts) {
    if (part === '.' || part === '') continue;
    if (part === '..') {
      if (parts.length > 0) parts.pop();
    } else {
      parts.push(part);
    }
  }

  const joined = parts.join(separator);
  return isWindows ? joined : '/' + joined;
}

export function extractHeadings(markdown: string): HeadingItem[] {
  const headings: HeadingItem[] = [];
  // Windows CRLF(\r\n) 및 Mac CR(\r) 개행 문자 완전 정규화
  const lines = markdown.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  let inCodeBlock = false;
  const tracker = createSlugTracker();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim().startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    const match = line.match(/^(#{1,6})\s+(.+)$/);
    if (match) {
      const level = match[1].length;
      const text = match[2].trim().replace(/[*_~`]/g, '');
      const id = tracker(text);

      headings.push({
        id,
        level,
        text,
      });
    }
  }

  return headings;
}

export function useMarkdown(content: string, docPath: string) {
  const headings = useMemo(() => extractHeadings(content), [content]);

  const resolveImage = useMemo(
    () => (imgSrc: string) => {
      if (/^(https?:|\/\/|data:)/i.test(imgSrc)) {
        return imgSrc;
      }
      const absolutePath = resolveRelativePath(docPath, imgSrc);
      return adapter.convertAssetUrl(absolutePath);
    },
    [docPath]
  );

  const resolveDocLink = useMemo(
    () => (href: string) => {
      if (/^(https?:|\/\/|mailto:)/i.test(href)) {
        return { isExternal: true, path: href };
      }
      const absolutePath = resolveRelativePath(docPath, href);
      return { isExternal: false, path: absolutePath };
    },
    [docPath]
  );

  return {
    headings,
    resolveImage,
    resolveDocLink,
  };
}

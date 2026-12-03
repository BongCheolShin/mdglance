import { describe, it, expect } from 'vitest';
import { parseFrontmatter } from './frontmatter';

describe('parseFrontmatter', () => {
  it('frontmatter가 없는 문서는 원본 그대로 반환한다', () => {
    const raw = '# Hello\nThis is text.';
    const result = parseFrontmatter(raw);
    expect(result.metadata).toBeNull();
    expect(result.body).toBe(raw);
  });

  it('YAML frontmatter를 파싱하여 키-값 배열과 본문으로 분리한다', () => {
    const raw = `---
title: MDGlance v0.1 All-Device Fast MVP 사양서
project: mdglance
doc_type: specification
version: 0.1
created_at: 2026-11-06
updated_at: 2026-11-07
status: active
---

# 1. 대상 및 전략
내용입니다.`;

    const result = parseFrontmatter(raw);
    expect(result.metadata).not.toBeNull();
    expect(result.metadata).toEqual([
      { key: 'title', value: 'MDGlance v0.1 All-Device Fast MVP 사양서' },
      { key: 'project', value: 'mdglance' },
      { key: 'doc_type', value: 'specification' },
      { key: 'version', value: '0.1' },
      { key: 'created_at', value: '2026-11-06' },
      { key: 'updated_at', value: '2026-11-07' },
      { key: 'status', value: 'active' },
    ]);
    expect(result.body.trim().startsWith('# 1. 대상 및 전략')).toBe(true);
  });

  it('따옴표가 있는 값도 올바르게 정제한다', () => {
    const raw = `---
title: "안녕, 세상"
author: 'BongCheol'
---
body text`;

    const result = parseFrontmatter(raw);
    expect(result.metadata).toEqual([
      { key: 'title', value: '안녕, 세상' },
      { key: 'author', value: 'BongCheol' },
    ]);
    expect(result.body.trim()).toBe('body text');
  });
});

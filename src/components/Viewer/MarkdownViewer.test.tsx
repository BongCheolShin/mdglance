import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MarkdownViewer } from './MarkdownViewer';

// Mock Lucide icons
vi.mock('lucide-react', () => ({
  ExternalLink: () => <span data-testid="icon-external" />,
  FileText: () => <span data-testid="icon-file" />,
  Info: () => <span data-testid="icon-info" />,
  Copy: () => <span data-testid="icon-copy" />,
  Check: () => <span data-testid="icon-check" />,
}));

describe('MarkdownViewer with Frontmatter', () => {
  it('YAML Frontmatter가 있을 때 메타데이터 카드 표를 상단에 렌더링한다', () => {
    const rawContent = `---
title: MDGlance 사양서
doc_type: specification
version: 0.1
---

# 본문 제목
본문 내용입니다.
`;

    const { container } = render(
      <MarkdownViewer
        content={rawContent}
        docPath="/mock/docs/spec.md"
        onOpenDocument={() => {}}
      />
    );

    const card = container.querySelector('.frontmatter-card');
    expect(card).not.toBeNull();

    // Check title, doc_type, version keys exist
    expect(screen.getByText('title')).toBeDefined();
    expect(screen.getByText('MDGlance 사양서')).toBeDefined();
    expect(screen.getByText('doc_type')).toBeDefined();
    expect(screen.getByText('specification')).toBeDefined();
    expect(screen.getByText('version')).toBeDefined();
    expect(screen.getByText('0.1')).toBeDefined();

    // Check body title rendered
    expect(screen.getByText('본문 제목')).toBeDefined();
  });

  it('Frontmatter가 없는 일반 마크다운 문서에서는 메타데이터 카드가 표시되지 않는다', () => {
    const rawContent = `# 일반 제목\n\n일반 마크다운 본문입니다.`;

    const { container } = render(
      <MarkdownViewer
        content={rawContent}
        docPath="/mock/docs/plain.md"
        onOpenDocument={() => {}}
      />
    );

    const card = container.querySelector('.frontmatter-card');
    expect(card).toBeNull();
    expect(screen.getByText('일반 제목')).toBeDefined();
  });

  it('LaTeX / KaTeX 인라인 및 블록 수식을 KaTeX 요소로 렌더링한다', () => {
    const mathContent = `# 수식 테스트\n\n인라인 수식: $E = mc^2$\n\n블록 수식:\n$$\\int_a^b f(x)dx$$`;

    const { container } = render(
      <MarkdownViewer
        content={mathContent}
        docPath="/mock/docs/math.md"
        onOpenDocument={() => {}}
      />
    );

    const katexElements = container.querySelectorAll('.katex');
    expect(katexElements.length).toBeGreaterThan(0);
  });

  it('Mermaid 코드 블록을 감지하여 Mermaid 다이어그램 래퍼를 렌더링한다', () => {
    const mermaidContent = `# 다이어그램\n\n\`\`\`mermaid\ngraph LR\n  A --> B\n\`\`\``;

    const { container } = render(
      <MarkdownViewer
        content={mermaidContent}
        docPath="/mock/docs/diagram.md"
        onOpenDocument={() => {}}
      />
    );

    const mermaidWrapper = container.querySelector('.mermaid-wrapper');
    expect(mermaidWrapper).not.toBeNull();
  });
});

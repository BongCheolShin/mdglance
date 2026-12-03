import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MermaidBlock } from './MermaidBlock';
import mermaid from 'mermaid';

// Mock mermaid module
vi.mock('mermaid', () => ({
  default: {
    initialize: vi.fn(),
    render: vi.fn().mockImplementation(async (_id: string, code: string) => {
      if (code.includes('syntax error')) {
        throw new Error('Parse error on line 1: syntax error');
      }
      return { svg: `<svg data-testid="mermaid-svg"><text>${code}</text></svg>` };
    }),
  },
}));

describe('MermaidBlock Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('올바른 Mermaid 코드 입력 시 SVG를 성공적으로 렌더링한다', async () => {
    const validCode = 'graph TD\nA --> B';
    const { container } = render(<MermaidBlock code={validCode} />);

    await waitFor(() => {
      const svg = container.querySelector('svg');
      expect(svg).not.toBeNull();
      expect(screen.getByTestId('mermaid-svg')).toBeDefined();
    });

    expect(mermaid.initialize).toHaveBeenCalled();
    expect(mermaid.render).toHaveBeenCalled();
  });

  it('Mermaid 문법 오류 발생 시 크래시 없이 에러 메시지와 원본 코드를 표시한다', async () => {
    const errorCode = 'syntax error in diagram';
    render(<MermaidBlock code={errorCode} />);

    await waitFor(() => {
      expect(screen.getByText('Mermaid 문법 오류')).toBeDefined();
      expect(screen.getByText(/Parse error on line 1/)).toBeDefined();
      expect(screen.getByText('syntax error in diagram')).toBeDefined();
    });
  });

  it('빈 코드가 전달될 경우 빈 wrapper만 렌더링한다', async () => {
    const { container } = render(<MermaidBlock code="" />);
    const svg = container.querySelector('svg');
    expect(svg).toBeNull();
  });
});

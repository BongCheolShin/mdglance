import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Outline } from './Outline';
import { HeadingItem } from '../../hooks/useMarkdown';

describe('Outline 컴포넌트 검증 (FR-004)', () => {
  const mockHeadings: HeadingItem[] = [
    { id: '제목-1-0', level: 1, text: '제목 1' },
    { id: '소제목-2-1', level: 2, text: '소제목 2' },
    { id: '세부-항목-3-2', level: 3, text: '세부 항목 3' },
  ];

  it('헤딩 목록 및 개수가 정상 표시됨', () => {
    render(<Outline headings={mockHeadings} />);

    expect(screen.getByText('제목 1')).toBeDefined();
    expect(screen.getByText('소제목 2')).toBeDefined();
    expect(screen.getByText('세부 항목 3')).toBeDefined();
    expect(screen.getByText('3개')).toBeDefined();
  });

  it('헤딩 항목 클릭 시 onHeadingClick 콜백이 올바른 ID로 호출됨', () => {
    const handleHeadingClick = vi.fn();
    render(<Outline headings={mockHeadings} onHeadingClick={handleHeadingClick} />);

    const item = screen.getByText('소제목 2');
    fireEvent.click(item);

    expect(handleHeadingClick).toHaveBeenCalledWith('소제목-2-1');
  });

  it('헤딩이 없을 때 빈 목차 안내 메시지 표시', () => {
    render(<Outline headings={[]} />);
    expect(screen.getByText('목차가 없습니다.')).toBeDefined();
  });
});

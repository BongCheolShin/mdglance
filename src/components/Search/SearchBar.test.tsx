import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SearchBar } from './SearchBar';

describe('SearchBar - FR-009 문서 내 검색 UI 검증', () => {
  it('isOpen이 true일 때 검색어 입력 및 매칭 카운트가 표시됨', () => {
    const handleQueryChange = vi.fn();
    const handleClose = vi.fn();
    const handleNext = vi.fn();
    const handlePrev = vi.fn();

    render(
      <SearchBar
        isOpen={true}
        onClose={handleClose}
        query="테스트"
        onQueryChange={handleQueryChange}
        currentIndex={1}
        totalMatches={4}
        onNextMatch={handleNext}
        onPrevMatch={handlePrev}
      />
    );

    // 검색어 표시 확인
    const input = screen.getByPlaceholderText('문서 내 검색...') as HTMLInputElement;
    expect(input.value).toBe('테스트');

    // 2 / 4 매칭 카운트 확인 (currentIndex: 1 -> "2 / 4")
    expect(screen.getByText('2 / 4')).toBeDefined();

    // 다음 버튼 클릭
    const nextBtn = screen.getByTitle('다음 일치 항목 (Enter)');
    fireEvent.click(nextBtn);
    expect(handleNext).toHaveBeenCalledTimes(1);

    // 닫기 버튼 클릭
    const closeBtn = screen.getByTitle('검색 닫기 (ESC)');
    fireEvent.click(closeBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('isOpen이 false일 때는 화면에 렌더링되지 않음', () => {
    const { container } = render(
      <SearchBar
        isOpen={false}
        onClose={() => {}}
        query=""
        onQueryChange={() => {}}
        currentIndex={0}
        totalMatches={0}
        onNextMatch={() => {}}
        onPrevMatch={() => {}}
      />
    );
    expect(container.firstChild).toBeNull();
  });
});

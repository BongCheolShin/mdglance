import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { StatusBar } from './StatusBar';

describe('StatusBar', () => {
  it('문서가 없을 때 안내 문구를 렌더링한다', () => {
    render(
      <StatusBar
        headingsCount={0}
        fontScalePercent={100}
        onZoomIn={vi.fn()}
        onZoomOut={vi.fn()}
        onResetZoom={vi.fn()}
      />
    );
    expect(screen.getByText('열린 문서 없음')).toBeDefined();
    expect(screen.getByText('UTF-8')).toBeDefined();
  });

  it('문서 내용이 있을 때 파일 크기, 글자수, 단어수, 폰트 배율을 표시한다', () => {
    const handleZoomIn = vi.fn();
    const handleZoomOut = vi.fn();
    const handleResetZoom = vi.fn();

    render(
      <StatusBar
        activePath="/sample/test.md"
        content="Hello world 안녕하세요"
        fileSizeBytes={1024}
        headingsCount={3}
        fontScalePercent={110}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onResetZoom={handleResetZoom}
        isWatching={true}
      />
    );

    expect(screen.getByText('1.0 KB')).toBeDefined();
    expect(screen.getByText('/sample/test.md')).toBeDefined();
    expect(screen.getByText('15자')).toBeDefined(); // Hello(5) + world(5) + 안녕하세요(5)
    expect(screen.getByText('3단어')).toBeDefined();
    expect(screen.getByText('110%')).toBeDefined();
    expect(screen.getByText('3개 목차')).toBeDefined();
    expect(screen.getByText('실시간 동기화')).toBeDefined();

    // 줌 버튼 인터랙션
    fireEvent.click(screen.getByLabelText('글자 크기 확대'));
    expect(handleZoomIn).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByLabelText('글자 크기 축소'));
    expect(handleZoomOut).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByLabelText('폰트 기본 크기 복원'));
    expect(handleResetZoom).toHaveBeenCalledTimes(1);
  });
});

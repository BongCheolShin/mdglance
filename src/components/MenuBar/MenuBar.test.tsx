import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MenuBar } from './MenuBar';

describe('MenuBar - Windows / In-App 메뉴바 컴포넌트 검증', () => {
  const defaultProps = {
    onOpenFile: vi.fn(),
    onOpenFolder: vi.fn(),
    onCloseTab: vi.fn(),
    onCloseAllTabs: vi.fn(),
    hasActiveTab: true,
    hasTabs: true,
    showSidebar: true,
    onToggleSidebar: vi.fn(),
    showOutline: true,
    onToggleOutline: vi.fn(),
    isFocusMode: false,
    onToggleFocusMode: vi.fn(),
    onOpenSearch: vi.fn(),
    onCycleTheme: vi.fn(),
    currentTheme: 'dark',
    onOpenHelp: vi.fn(),
    modKey: 'Ctrl',
  };

  it('기본 메뉴바 버튼(파일, 보기, 도움말)이 올바르게 렌더링됨', () => {
    render(<MenuBar {...defaultProps} />);

    expect(screen.getByText(/파일/)).toBeDefined();
    expect(screen.getByText(/보기/)).toBeDefined();
    expect(screen.getByText(/도움말/)).toBeDefined();
  });

  it('파일 메뉴 클릭 시 드롭다운이 열리고 파일 열기 동작 호출', () => {
    const onOpenFile = vi.fn();
    render(<MenuBar {...defaultProps} onOpenFile={onOpenFile} />);

    const fileBtn = screen.getByText(/파일/).closest('button')!;
    fireEvent.click(fileBtn);

    const openFileAction = screen.getByText('파일 열기...');
    expect(openFileAction).toBeDefined();

    fireEvent.click(openFileAction);
    expect(onOpenFile).toHaveBeenCalledTimes(1);
  });

  it('파일 메뉴 클릭 시 인쇄 / PDF로 내보내기 항목이 노출되고 클릭 시 onPrintDocument 호출', () => {
    const onPrintDocument = vi.fn();
    render(<MenuBar {...defaultProps} onPrintDocument={onPrintDocument} />);

    const fileBtn = screen.getByText(/파일/).closest('button')!;
    fireEvent.click(fileBtn);

    const printAction = screen.getByText(/인쇄 \/ PDF로 내보내기/);
    expect(printAction).toBeDefined();

    fireEvent.click(printAction);
    expect(onPrintDocument).toHaveBeenCalledTimes(1);
  });

  it('보기 메뉴 클릭 시 파일 탐색기 토글 동작 호출', () => {
    const onToggleSidebar = vi.fn();
    render(<MenuBar {...defaultProps} onToggleSidebar={onToggleSidebar} />);

    const viewBtn = screen.getByText(/보기/).closest('button')!;
    fireEvent.click(viewBtn);

    const toggleSidebarAction = screen.getByText(/파일 탐색기 패널/);
    expect(toggleSidebarAction).toBeDefined();

    fireEvent.click(toggleSidebarAction);
    expect(onToggleSidebar).toHaveBeenCalledTimes(1);
  });
});

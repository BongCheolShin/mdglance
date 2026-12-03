import React, { useEffect, useRef } from 'react';
import { Search, ChevronUp, ChevronDown, X } from 'lucide-react';

interface SearchBarProps {
  isOpen: boolean;
  onClose: () => void;
  query: string;
  onQueryChange: (query: string) => void;
  currentIndex: number;
  totalMatches: number;
  onNextMatch: () => void;
  onPrevMatch: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  isOpen,
  onClose,
  query,
  onQueryChange,
  currentIndex,
  totalMatches,
  onNextMatch,
  onPrevMatch,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  // 검색 바가 열릴 때 인풋에 포커스
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      }, 50);
    }
  }, [isOpen]);

  // 키보드 단축키 (Enter: 다음, Shift+Enter: 이전, ESC: 닫기)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (e.shiftKey) {
        onPrevMatch();
      } else {
        onNextMatch();
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="search-bar-container">
      <div className="search-input-wrapper">
        <Search size={14} className="search-icon" />
        <input
          ref={inputRef}
          type="text"
          className="search-input"
          placeholder="문서 내 검색..."
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onKeyDown={handleKeyDown}
        />
      </div>

      <div className="search-status">
        {query ? (
          <span>
            {totalMatches > 0 ? `${currentIndex + 1} / ${totalMatches}` : '일치 없음'}
          </span>
        ) : (
          <span style={{ color: 'var(--text-muted)' }}>0 건</span>
        )}
      </div>

      <div className="search-buttons">
        <button
          className="search-nav-btn"
          title="이전 일치 항목 (Shift+Enter)"
          disabled={totalMatches === 0}
          onClick={onPrevMatch}
        >
          <ChevronUp size={14} />
        </button>
        <button
          className="search-nav-btn"
          title="다음 일치 항목 (Enter)"
          disabled={totalMatches === 0}
          onClick={onNextMatch}
        >
          <ChevronDown size={14} />
        </button>
        <button
          className="search-close-btn"
          title="검색 닫기 (ESC)"
          onClick={onClose}
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
};

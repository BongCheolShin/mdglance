import { useState, useEffect, useCallback, useRef } from 'react';

const MAX_SEARCH_MATCHES = 1000;
const MAX_FALLBACK_MARKS = 200;

function isCustomHighlightSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof (window as any).Highlight !== 'undefined' &&
    typeof CSS !== 'undefined' &&
    typeof (CSS as any).highlights !== 'undefined'
  );
}

export function useSearch(containerRef: React.RefObject<HTMLElement | null>) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [query, setQuery] = useState<string>('');
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [totalMatches, setTotalMatches] = useState<number>(0);

  const matchedRangesRef = useRef<Range[]>([]);
  const fallbackMarksRef = useRef<HTMLElement[]>([]);
  const debounceTimerRef = useRef<any>(null);
  const hasFocusedRef = useRef<boolean>(false);

  // 하이라이트 제거
  const clearHighlights = useCallback(() => {
    // 1. CSS Custom Highlight API 제거
    if (isCustomHighlightSupported()) {
      try {
        (CSS as any).highlights.delete('search-results');
        (CSS as any).highlights.delete('search-current');
      } catch (err) {
        console.warn('CSS.highlights delete error:', err);
      }
    }

    // 2. Fallback <mark> 제거 (normalize 호출 배제로 React 19 Fiber DOM 참조 보존)
    if (containerRef.current) {
      const marks = containerRef.current.querySelectorAll('mark.search-highlight');
      if (marks.length > 0) {
        marks.forEach((mark) => {
          const parent = mark.parentNode;
          if (parent) {
            parent.replaceChild(document.createTextNode(mark.textContent || ''), mark);
          }
        });
      }
    }

    matchedRangesRef.current = [];
    fallbackMarksRef.current = [];
    hasFocusedRef.current = false;
    setTotalMatches(0);
    setCurrentIndex(0);
  }, [containerRef]);

  // 특정 매치로 포커스 및 스크롤 이동
  const focusMatch = useCallback((index: number, rangesOverride?: Range[]) => {
    const ranges = rangesOverride || matchedRangesRef.current;
    if (ranges.length === 0) return;

    const targetRange = ranges[index];
    if (!targetRange) return;

    if (isCustomHighlightSupported()) {
      try {
        const currentHighlight = new (window as any).Highlight(targetRange);
        (CSS as any).highlights.set('search-current', currentHighlight);
      } catch {}
    } else {
      const marks = fallbackMarksRef.current;
      marks.forEach((m) => m.classList.remove('current'));
      if (marks[index]) {
        marks[index].classList.add('current');
      }
    }

    // 대상 위치로 부드럽게 스크롤
    try {
      const parentEl = targetRange.startContainer.parentElement;
      if (parentEl) {
        parentEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    } catch {}
  }, []);

  // 검색어에 따른 본문 검색 및 하이라이트 적용
  const applyHighlights = useCallback(
    (searchQuery: string) => {
      clearHighlights();

      const trimmed = searchQuery.trim();
      if (!trimmed || !containerRef.current) {
        return;
      }

      const container = containerRef.current;
      const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      let regex: RegExp;
      try {
        regex = new RegExp(escaped, 'gi');
      } catch {
        return;
      }

      const walker = document.createTreeWalker(
        container,
        NodeFilter.SHOW_TEXT,
        {
          acceptNode: (node) => {
            const parent = node.parentElement;
            if (!parent) return NodeFilter.FILTER_REJECT;
            const tag = parent.tagName;
            if (
              tag === 'SCRIPT' ||
              tag === 'STYLE' ||
              parent.classList.contains('code-block-header')
            ) {
              return NodeFilter.FILTER_REJECT;
            }
            return NodeFilter.FILTER_ACCEPT;
          },
        }
      );

      const ranges: Range[] = [];
      const textNodes: Text[] = [];
      let currentNode: Node | null;

      // 텍스트 노드 순회 및 Range 매칭 (DOM 변형 없음)
      while ((currentNode = walker.nextNode())) {
        const textNode = currentNode as Text;
        const text = textNode.nodeValue || '';
        if (!text) continue;

        regex.lastIndex = 0;
        let match: RegExpExecArray | null;

        while ((match = regex.exec(text)) !== null) {
          try {
            const range = document.createRange();
            range.setStart(textNode, match.index);
            range.setEnd(textNode, match.index + match[0].length);
            ranges.push(range);
          } catch {}

          if (match[0].length === 0) {
            regex.lastIndex++;
          }

          if (ranges.length >= MAX_SEARCH_MATCHES) {
            break;
          }
        }

        if (ranges.length >= MAX_SEARCH_MATCHES) {
          break;
        }

        if (!isCustomHighlightSupported() && ranges.length <= MAX_FALLBACK_MARKS) {
          textNodes.push(textNode);
        }
      }

      matchedRangesRef.current = ranges;
      setTotalMatches(ranges.length);
      setCurrentIndex(0);

      if (ranges.length === 0) {
        return;
      }

      // 모드 분기
      if (isCustomHighlightSupported()) {
        // [Primary] CSS Custom Highlight API: DOM 변형 0건, React 가상 DOM 완전 무결
        // C++ 렌더러 스택 초과 크래시 방지: new Highlight(...ranges) 전개 연산자 대신 .add() 점진 등록
        try {
          const resultsHighlight = new (window as any).Highlight();
          for (let i = 0; i < ranges.length; i++) {
            resultsHighlight.add(ranges[i]);
          }
          (CSS as any).highlights.set('search-results', resultsHighlight);
        } catch (err) {
          console.warn('CSS.highlights set error:', err);
        }
      } else {
        // [Fallback] DOM <mark> 치환 (JSDOM/구형 환경 전용, 최대 200건 제한)
        const matchedMarks: HTMLElement[] = [];
        textNodes.forEach((textNode) => {
          if (matchedMarks.length >= MAX_FALLBACK_MARKS) return;
          const text = textNode.nodeValue || '';
          if (!text) return;

          regex.lastIndex = 0;
          if (!regex.test(text)) return;
          regex.lastIndex = 0;

          const fragment = document.createDocumentFragment();
          let lastIndex = 0;
          let match: RegExpExecArray | null;

          while ((match = regex.exec(text)) !== null && matchedMarks.length < MAX_FALLBACK_MARKS) {
            if (match.index > lastIndex) {
              fragment.appendChild(document.createTextNode(text.substring(lastIndex, match.index)));
            }

            const mark = document.createElement('mark');
            mark.className = 'search-highlight';
            mark.textContent = match[0];
            fragment.appendChild(mark);
            matchedMarks.push(mark);

            lastIndex = regex.lastIndex;
            if (match[0].length === 0) {
              regex.lastIndex++;
            }
          }

          if (lastIndex < text.length) {
            fragment.appendChild(document.createTextNode(text.substring(lastIndex)));
          }

          try {
            textNode.parentNode?.replaceChild(fragment, textNode);
          } catch {}
        });
        fallbackMarksRef.current = matchedMarks;
      }

      // ADR-019: 타이핑 중에는 하이라이트와 건수만 갱신하고 강제 스크롤하지 않음 (화면 울렁거림 방지)
      // 사용자가 Enter를 누르거나 [다음]/[이전] 버튼을 누를 때 정확히 포커스 스크롤 이동
    },
    [clearHighlights, containerRef]
  );

  // 검색어 입력 핸들러 (150ms 디바운스 적용)
  const handleQueryChange = useCallback(
    (newQuery: string) => {
      setQuery(newQuery);
      hasFocusedRef.current = false;

      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      if (!newQuery.trim()) {
        clearHighlights();
        return;
      }

      debounceTimerRef.current = setTimeout(() => {
        applyHighlights(newQuery);
      }, 150);
    },
    [applyHighlights, clearHighlights]
  );

  // 다음/이전 매치 이동
  const nextMatch = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      applyHighlights(query);
    }
    const total = matchedRangesRef.current.length;
    if (total === 0) return;

    let targetIdx: number;
    if (!hasFocusedRef.current) {
      targetIdx = 0;
      hasFocusedRef.current = true;
    } else {
      targetIdx = (currentIndex + 1) % total;
    }
    setCurrentIndex(targetIdx);
    focusMatch(targetIdx);
  }, [currentIndex, focusMatch, applyHighlights, query]);

  const prevMatch = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      applyHighlights(query);
    }
    const total = matchedRangesRef.current.length;
    if (total === 0) return;

    let targetIdx: number;
    if (!hasFocusedRef.current) {
      targetIdx = total - 1;
      hasFocusedRef.current = true;
    } else {
      targetIdx = (currentIndex - 1 + total) % total;
    }
    setCurrentIndex(targetIdx);
    focusMatch(targetIdx);
  }, [currentIndex, focusMatch, applyHighlights, query]);

  const openSearch = useCallback(() => {
    setIsOpen(true);
    if (query) {
      applyHighlights(query);
    }
  }, [query, applyHighlights]);

  const closeSearch = useCallback(() => {
    setIsOpen(false);
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    clearHighlights();
  }, [clearHighlights]);

  // 언마운트 시 타이머 및 하이라이트 정리
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      clearHighlights();
    };
  }, [clearHighlights]);

  // 단축키 Cmd+F / Ctrl+F 바인딩
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key.toLowerCase() === 'f' || e.code === 'KeyF')) {
        e.preventDefault();
        openSearch();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openSearch]);

  return {
    isOpen,
    query,
    currentIndex,
    totalMatches,
    openSearch,
    closeSearch,
    handleQueryChange,
    nextMatch,
    prevMatch,
    reapplySearch: () => applyHighlights(query),
  };
}

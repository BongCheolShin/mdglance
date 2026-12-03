import React, { useEffect, useState } from 'react';
import { HeadingItem } from '../../hooks/useMarkdown';
import { ListTree } from 'lucide-react';

interface OutlineProps {
  headings: HeadingItem[];
  onHeadingClick?: (id: string) => void;
}

export const Outline: React.FC<OutlineProps> = ({ headings, onHeadingClick }) => {
  const [activeHeadingId, setActiveHeadingId] = useState<string | null>(null);

  const handleScrollToHeading = (id: string) => {
    setActiveHeadingId(id);
    if (onHeadingClick) {
      onHeadingClick(id);
      return;
    }

    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // 스크롤 시 뷰포트 내 활성 헤딩 자동 감지
  useEffect(() => {
    if (headings.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveHeadingId(entry.target.id);
            break;
          }
        }
      },
      {
        rootMargin: '-10% 0px -70% 0px',
        threshold: 0,
      }
    );

    headings.forEach((h) => {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [headings]);

  return (
    <aside className="outline-container">
      <div className="outline-header">
        <div className="outline-title">
          <ListTree size={14} />
          <span>Outline</span>
        </div>
        <span className="outline-count">{headings.length}개</span>
      </div>

      <div className="outline-list">
        {headings.length > 0 ? (
          headings.map((heading) => {
            const isActive = activeHeadingId === heading.id;
            const indentLevel = Math.max(0, heading.level - 1);

            return (
              <div
                key={heading.id}
                className={`outline-item level-${heading.level} ${isActive ? 'active' : ''}`}
                style={{ paddingLeft: `${indentLevel * 12 + 10}px` }}
                onClick={() => handleScrollToHeading(heading.id)}
                title={`H${heading.level}: ${heading.text}`}
              >
                <span className="outline-level-badge">H{heading.level}</span>
                <span className="outline-text">{heading.text}</span>
              </div>
            );
          })
        ) : (
          <div className="empty-outline-message">
            <p>목차가 없습니다.</p>
            <span style={{ fontSize: 11 }}>문서에 # 헤딩을 추가하면 여기에 표시됩니다.</span>
          </div>
        )}
      </div>
    </aside>
  );
};

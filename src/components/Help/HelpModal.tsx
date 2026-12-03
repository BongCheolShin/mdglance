import React from 'react';
import { X, Keyboard, BookOpen, Sparkles, CheckCircle2 } from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenGithub?: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose, onOpenGithub }) => {
  if (!isOpen) return null;

  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/.test(navigator.platform);
  const mod = isMac ? 'Cmd' : 'Ctrl';

  const shortcuts = [
    { key: `${mod} + O`, desc: 'Markdown 파일 열기' },
    { key: `${mod} + Shift + O`, desc: '폴더 열기 (사이드바 로드)' },
    { key: `${mod} + W`, desc: '현재 탭 닫기' },
    { key: `${mod} + Shift + W`, desc: '모든 탭 닫기' },
    { key: `${mod} + R`, desc: '문서 새로고침' },
    { key: `${mod} + P`, desc: '인쇄 / PDF로 내보내기' },
    { key: `${mod} + F`, desc: '문서 내 텍스트 검색' },
    { key: `${mod} + 1`, desc: 'Files 파일 탐색기 패널 토글' },
    { key: `${mod} + 2`, desc: 'Outline 목차 패널 토글' },
    { key: `${mod} + +`, desc: '글자 크기 확대 (최대 200%)' },
    { key: `${mod} + -`, desc: '글자 크기 축소 (최소 80%)' },
    { key: `${mod} + 0`, desc: '글자 기본 크기(100%) 복원' },
    { key: 'Alt + Z', desc: '집중 읽기 모드 (Focus Mode)' },
    { key: 'F11', desc: '전체 화면 토글 (Full Screen)' },
    { key: `${mod} + T`, desc: '테마 전환 (Light / Dark / System)' },
    { key: 'F1', desc: '사용법 및 단축키 안내 (현재 창)' },
    { key: 'ESC', desc: '검색 바 닫기 / 모달 닫기' },
  ];

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10000,
        backgroundColor: 'rgba(0, 0, 0, 0.55)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 580,
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-color)',
          borderRadius: 14,
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.4)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          color: 'var(--text-primary)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--bg-tertiary)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                background: 'linear-gradient(135deg, #10B981, #047857)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
              }}
            >
              <BookOpen size={16} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>MDGlance 사용법 및 단축키</h3>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>로컬 전용 가볍고 빠른 Markdown 뷰어 v0.1</span>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: 4,
              borderRadius: 6,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            title="닫기 (ESC)"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '20px 24px', maxHeight: '70vh', overflowY: 'auto' }}>
          {/* Key Features Quick Tips */}
          <div style={{ marginBottom: 20 }}>
            <h4 style={{ margin: '0 0 10px 0', fontSize: 12, fontWeight: 600, color: 'var(--accent-color)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              💡 핵심 활용 팁
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                <CheckCircle2 size={14} color="#10B981" style={{ flexShrink: 0, marginTop: 2 }} />
                <span><strong>파일 드래그 앤 드롭</strong>: Finder나 데스크톱에서 <code>.md</code> 파일을 창으로 끌어다 놓으면 즉시 열립니다.</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                <CheckCircle2 size={14} color="#10B981" style={{ flexShrink: 0, marginTop: 2 }} />
                <span><strong>다중 탭 관리</strong>: 여러 문서를 탭으로 열어둘 수 있으며, 이미 열린 파일은 중복 없이 포커스 이동됩니다.</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                <CheckCircle2 size={14} color="#10B981" style={{ flexShrink: 0, marginTop: 2 }} />
                <span><strong>목차 스크롤 점프</strong>: 우측 Outline 패널에서 원하는 목차를 누르면 해당 위치로 부드럽게 스크롤됩니다.</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                <CheckCircle2 size={14} color="#10B981" style={{ flexShrink: 0, marginTop: 2 }} />
                <span><strong>코드 원클릭 복사</strong>: 본문의 코드 블록 우측 상단 '복사' 버튼을 눌러 클립보드로 복사할 수 있습니다.</span>
              </div>
            </div>
          </div>

          {/* Shortcuts Table */}
          <div>
            <h4 style={{ margin: '0 0 10px 0', fontSize: 12, fontWeight: 600, color: 'var(--accent-color)', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Keyboard size={14} />
              <span>주요 단축키 일람</span>
            </h4>

            <div
              style={{
                border: '1px solid var(--border-color)',
                borderRadius: 8,
                overflow: 'hidden',
                background: 'var(--bg-primary)',
              }}
            >
              {shortcuts.map((sc, idx) => (
                <div
                  key={sc.key}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 14px',
                    fontSize: 12,
                    borderBottom: idx < shortcuts.length - 1 ? '1px solid var(--border-color)' : 'none',
                    backgroundColor: idx % 2 === 1 ? 'var(--bg-secondary)' : 'transparent',
                  }}
                >
                  <span style={{ color: 'var(--text-secondary)' }}>{sc.desc}</span>
                  <kbd
                    style={{
                      padding: '2px 7px',
                      borderRadius: 4,
                      fontSize: 11,
                      fontFamily: 'inherit',
                      fontWeight: 600,
                      background: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-primary)',
                      boxShadow: '0 1px 1px rgba(0,0,0,0.1)',
                    }}
                  >
                    {sc.key}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div
          style={{
            padding: '12px 20px',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--bg-tertiary)',
            fontSize: 11.5,
            color: 'var(--text-muted)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={13} color="#10B981" />
            <span>MDGlance — 읽기 전용 로컬 Markdown 뷰어</span>
            {onOpenGithub && (
              <button
                type="button"
                onClick={onOpenGithub}
                style={{
                  marginLeft: 10,
                  background: 'none',
                  border: 'none',
                  color: 'var(--accent-primary, #10B981)',
                  cursor: 'pointer',
                  fontSize: 11.5,
                  textDecoration: 'underline',
                  padding: 0,
                }}
              >
                GitHub 저장소
              </button>
            )}
          </div>
          <button
            onClick={onClose}
            style={{
              padding: '5px 14px',
              borderRadius: 6,
              border: '1px solid var(--border-color)',
              background: 'var(--bg-primary)',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              fontWeight: 500,
              fontSize: 12,
            }}
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
};

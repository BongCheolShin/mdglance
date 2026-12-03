import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  position?: 'left' | 'right';
  title?: string;
  children: React.ReactNode;
}

export const Drawer: React.FC<DrawerProps> = ({
  isOpen,
  onClose,
  position = 'left',
  title,
  children,
}) => {
  // ESC 키로 드로어 닫기
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <div
        className={`drawer-panel drawer-${position}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-header">
          {title && <span className="drawer-title">{title}</span>}
          <button
            className="drawer-close-btn"
            onClick={onClose}
            title="닫기"
          >
            <X size={16} />
          </button>
        </div>
        <div className="drawer-content">{children}</div>
      </div>
    </div>
  );
};

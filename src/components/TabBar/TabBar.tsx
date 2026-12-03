import React from 'react';
import { TabItem } from '../../hooks/useTabs';
import { FileText, X, Plus } from 'lucide-react';

interface TabBarProps {
  tabs: TabItem[];
  activeTabId: string | null;
  onSelectTab: (tabId: string) => void;
  onPinTab: (tabId: string) => void;
  onCloseTab: (tabId: string) => void;
  onOpenFile: () => void;
}

export const TabBar: React.FC<TabBarProps> = ({
  tabs,
  activeTabId,
  onSelectTab,
  onPinTab,
  onCloseTab,
  onOpenFile,
}) => {
  return (
    <div className="tabs-container">
      {tabs.map((tab) => {
        const isActive = activeTabId === tab.id;
        return (
          <div
            key={tab.id}
            className={`tab-item ${isActive ? 'active' : ''} ${
              tab.isPreview ? 'preview' : ''
            }`}
            onClick={() => onSelectTab(tab.id)}
            onDoubleClick={() => onPinTab(tab.id)}
            title={`${tab.path}${tab.isPreview ? ' (임시 미리보기 - 더블클릭하여 고정)' : ''}`}
          >
            <FileText size={14} className="tab-icon" />
            <span className="tab-title">{tab.title}</span>
            <button
              className="tab-close-btn"
              title={`탭 닫기 (${typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/.test(navigator.platform) ? 'Cmd' : 'Ctrl'}+W)`}
              onClick={(e) => {
                e.stopPropagation();
                onCloseTab(tab.id);
              }}
            >
              <X size={12} />
            </button>
          </div>
        );
      })}

      <button
        className="tab-add-btn"
        title="파일 열기"
        onClick={onOpenFile}
      >
        <Plus size={14} />
      </button>
    </div>
  );
};

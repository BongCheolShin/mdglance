import React, { useState } from 'react';
import { FileEntry } from '../../adapters';
import {
  Folder,
  FolderOpen,
  ChevronRight,
  ChevronDown,
  FileText,
  FolderPlus,
  RefreshCw,
} from 'lucide-react';

interface SidebarProps {
  currentFolder: string | null;
  fileTree: FileEntry[];
  activeFilePath: string | null;
  onOpenFile: (path: string, isPreview: boolean) => void;
  onOpenFolderDialog: () => void;
  onRefresh: () => void;
}

interface TreeNodeProps {
  entry: FileEntry;
  depth: number;
  activeFilePath: string | null;
  onOpenFile: (path: string, isPreview: boolean) => void;
}

const TreeNode: React.FC<TreeNodeProps> = ({
  entry,
  depth,
  activeFilePath,
  onOpenFile,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(true);

  if (entry.isDirectory) {
    return (
      <div className="tree-node-directory">
        <div
          className="tree-item folder-item"
          style={{ paddingLeft: `${depth * 14 + 8}px` }}
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <span className="chevron-icon">
            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </span>
          {isExpanded ? (
            <FolderOpen size={15} className="folder-icon" />
          ) : (
            <Folder size={15} className="folder-icon" />
          )}
          <span className="entry-name">{entry.name}</span>
        </div>
        {isExpanded && entry.children && (
          <div className="folder-children">
            {entry.children.map((child) => (
              <TreeNode
                key={child.path}
                entry={child}
                depth={depth + 1}
                activeFilePath={activeFilePath}
                onOpenFile={onOpenFile}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  const isActive = activeFilePath === entry.path;

  return (
    <div
      className={`tree-item file-item ${isActive ? 'active' : ''}`}
      style={{ paddingLeft: `${depth * 14 + 22}px` }}
      onClick={() => onOpenFile(entry.path, true)}
      onDoubleClick={() => onOpenFile(entry.path, false)}
      title={`${entry.path}\n단일 클릭: 임시 미리보기 / 더블 클릭: 영구 열기`}
    >
      <FileText size={14} className="file-icon" />
      <span className="entry-name">{entry.name}</span>
    </div>
  );
};

export const Sidebar: React.FC<SidebarProps> = ({
  currentFolder,
  fileTree,
  activeFilePath,
  onOpenFile,
  onOpenFolderDialog,
  onRefresh,
}) => {
  const folderName = currentFolder
    ? currentFolder.split(/[/\\]/).filter(Boolean).pop() || currentFolder
    : '선택된 폴더 없음';

  return (
    <aside className="sidebar-container">
      <div className="sidebar-header">
        <div className="sidebar-title" title={currentFolder || ''}>
          <Folder size={14} />
          <span className="folder-title-text">{folderName}</span>
        </div>
        <div className="sidebar-actions">
          <button
            className="icon-btn"
            title="새로고침"
            onClick={onRefresh}
          >
            <RefreshCw size={13} />
          </button>
          <button
            className="icon-btn"
            title="다른 폴더 열기"
            onClick={onOpenFolderDialog}
          >
            <FolderPlus size={14} />
          </button>
        </div>
      </div>

      <div className="file-tree-container">
        {fileTree.length > 0 ? (
          fileTree.map((entry) => (
            <TreeNode
              key={entry.path}
              entry={entry}
              depth={0}
              activeFilePath={activeFilePath}
              onOpenFile={onOpenFile}
            />
          ))
        ) : (
          <div className="empty-tree-message">
            <p>표시할 Markdown 파일이 없습니다.</p>
            <button className="open-folder-prompt-btn" onClick={onOpenFolderDialog}>
              폴더 열기
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};

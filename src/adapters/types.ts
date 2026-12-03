export interface FileEntry {
  name: string;
  path: string;
  isDirectory: boolean;
  children?: FileEntry[];
}

export interface PlatformAdapter {
  platformName: 'tauri' | 'mock';
  isDesktop: boolean;
  isMobile: boolean;

  openFileDialog(): Promise<string | null>;
  openFolderDialog(): Promise<string | null>;
  readFile(path: string): Promise<string>;
  readDirectory(path: string): Promise<FileEntry[]>;
  readDirectoryTree(path: string, maxDepth?: number): Promise<FileEntry[]>;
  openExternal(url: string): Promise<void>;
  getParentPath(path: string): string;
  convertAssetUrl(absoluteFilePath: string): string;
  getInitialFilePath?(): Promise<string | null>;
  getFileMetadata?(path: string): Promise<{ size: number; mtimeMs: number } | null>;
}

import { PlatformAdapter, FileEntry } from './types';
import { open as openDialog } from '@tauri-apps/plugin-dialog';
import { openUrl } from '@tauri-apps/plugin-opener';
import { convertFileSrc, invoke } from '@tauri-apps/api/core';

export class TauriAdapter implements PlatformAdapter {
  platformName = 'tauri' as const;
  isDesktop = true;
  isMobile = false;

  constructor() {
    const userAgent = navigator.userAgent.toLowerCase();
    if (/android|iphone|ipad|ipod/.test(userAgent)) {
      this.isMobile = true;
      this.isDesktop = false;
    }
  }

  async openFileDialog(): Promise<string | null> {
    const selected = await openDialog({
      multiple: false,
      directory: false,
      filters: [
        {
          name: 'Markdown',
          extensions: ['md', 'markdown', 'mdown', 'mkdn', 'txt'],
        },
      ],
    });

    if (typeof selected === 'string') {
      return selected;
    }
    return null;
  }

  async openFolderDialog(): Promise<string | null> {
    const selected = await openDialog({
      multiple: false,
      directory: true,
    });

    if (typeof selected === 'string') {
      return selected;
    }
    return null;
  }

  async readFile(path: string): Promise<string> {
    return await invoke<string>('read_text_file', { path });
  }

  async readDirectory(path: string): Promise<FileEntry[]> {
    return this.readDirectoryTree(path, 1);
  }

  async readDirectoryTree(path: string, maxDepth: number = 3): Promise<FileEntry[]> {
    try {
      const entries = await invoke<FileEntry[]>('read_dir_tree', {
        path,
        maxDepth,
      });
      return entries || [];
    } catch (err) {
      console.warn('Failed to read directory:', path, err);
      return [];
    }
  }

  async openExternal(url: string): Promise<void> {
    await openUrl(url);
  }

  getParentPath(path: string): string {
    const isWindows = path.includes('\\');
    const separator = isWindows ? '\\' : '/';
    const parts = path.split(separator).filter(Boolean);
    if (parts.length <= 1) return separator;
    parts.pop();
    const joined = parts.join(separator);
    return isWindows ? joined : '/' + joined;
  }

  convertAssetUrl(absoluteFilePath: string): string {
    return convertFileSrc(absoluteFilePath);
  }

  async getInitialFilePath(): Promise<string | null> {
    try {
      return await invoke<string | null>('get_initial_file_path');
    } catch {
      return null;
    }
  }

  async getFileMetadata(path: string): Promise<{ size: number; mtimeMs: number } | null> {
    try {
      return await invoke<{ size: number; mtimeMs: number }>('get_file_metadata', { path });
    } catch (err) {
      console.warn('Failed to get file metadata:', path, err);
      return null;
    }
  }
}

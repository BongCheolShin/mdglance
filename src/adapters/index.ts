import { PlatformAdapter } from './types';
import { TauriAdapter } from './tauri-adapter';
import { MockAdapter } from './mock-adapter';

// Check if Tauri is present in window object or Tauri IPC available
const isTauri = typeof window !== 'undefined' && ('__TAURI_INTERNALS__' in window || '__TAURI__' in window);

export const adapter: PlatformAdapter = isTauri ? new TauriAdapter() : new MockAdapter();
export * from './types';

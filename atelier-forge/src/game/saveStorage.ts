import type { StateStorage } from 'zustand/middleware';

const SAVE_KEY = 'atelier-forge-save-v4';
const STORE_FILE = 'mist-atelier-save.json';

type TauriStore = {
  get: (key: string) => Promise<unknown>;
  set: (key: string, value: unknown) => Promise<void>;
  save: () => Promise<void>;
};

let tauriStorePromise: Promise<TauriStore | null> | null = null;

function isTauriRuntime() {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

async function getTauriStore(): Promise<TauriStore | null> {
  if (!isTauriRuntime()) return null;
  if (!tauriStorePromise) {
    tauriStorePromise = (async () => {
      try {
        const { LazyStore } = await import('@tauri-apps/plugin-store');
        const store = new LazyStore(STORE_FILE);
        return store as unknown as TauriStore;
      } catch {
        return null;
      }
    })();
  }
  return tauriStorePromise;
}

/** 浏览器用 localStorage；macOS Tauri 壳用本机 store 文件 */
export const saveStorage: StateStorage = {
  getItem: async (name) => {
    const store = await getTauriStore();
    if (store) {
      const value = await store.get(name);
      if (value == null) return null;
      return typeof value === 'string' ? value : JSON.stringify(value);
    }
    return localStorage.getItem(name);
  },
  setItem: async (name, value) => {
    const store = await getTauriStore();
    if (store) {
      await store.set(name, value);
      await store.save();
      return;
    }
    localStorage.setItem(name, value);
  },
  removeItem: async (name) => {
    const store = await getTauriStore();
    if (store) {
      await (store as TauriStore & { delete: (k: string) => Promise<boolean> }).delete(
        name,
      );
      await store.save();
      return;
    }
    localStorage.removeItem(name);
  },
};

export { SAVE_KEY };

/** 导出 JSON 存档（Safari / 浏览器备份） */
export async function exportSaveBlob(): Promise<Blob | null> {
  const raw = await saveStorage.getItem(SAVE_KEY);
  if (!raw) return null;
  return new Blob([raw], { type: 'application/json' });
}

export async function importSaveText(text: string) {
  JSON.parse(text);
  await saveStorage.setItem(SAVE_KEY, text);
}

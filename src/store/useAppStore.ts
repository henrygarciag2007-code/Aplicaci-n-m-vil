import { create } from 'zustand';

export type FilterType = 'all' | 'completed' | 'pending';
export type SyncStatus = 'idle' | 'syncing' | 'success' | 'error';

interface AppState {
  // Estado de filtro
  filter: FilterType;
  setFilter: (filter: FilterType) => void;

  // Estado de sincronización
  syncStatus: SyncStatus;
  syncError: string | null;
  lastSyncAt: number | null;
  setSyncStatus: (status: SyncStatus, error?: string) => void;
  setLastSyncAt: (timestamp: number) => void;

  // Estado de cámara/adjunto
  activeTaskId: string | null;
  setActiveTaskId: (id: string | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  filter: 'all',
  setFilter: (filter) => set({ filter }),

  syncStatus: 'idle',
  syncError: null,
  lastSyncAt: null,
  setSyncStatus: (status, error = null) =>
    set({ syncStatus: status, syncError: error ?? null }),
  setLastSyncAt: (timestamp) => set({ lastSyncAt: timestamp }),

  activeTaskId: null,
  setActiveTaskId: (id) => set({ activeTaskId: id }),
}));

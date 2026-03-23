import { useCallback } from 'react';
import { database } from '@/database';
import { Task } from '@/database/models/Task';
import { fetchRemoteTasks, ApiError } from '@/api/tasksApi';
import { useAppStore } from '@/store/useAppStore';
import { useNetworkStatus } from './useNetworkStatus';

interface UseSyncTasksReturn {
  syncTasks: () => Promise<void>;
}

export const useSyncTasks = (): UseSyncTasksReturn => {
  const { setSyncStatus, setLastSyncAt } = useAppStore();
  const { isConnected } = useNetworkStatus();

  const syncTasks = useCallback(async (): Promise<void> => {
    if (!isConnected) {
      setSyncStatus('error', 'Sin conexión a internet');
      return;
    }

    setSyncStatus('syncing');

    try {
      const remoteTasks = await fetchRemoteTasks();
      const tasksCollection = database.get<Task>('tasks');

      await database.write(async () => {
        const existingTasks = await tasksCollection.query().fetch();
        const existingMap = new Map(existingTasks.map((t) => [t.remoteId, t]));

        for (const remoteTask of remoteTasks) {
          const existing = existingMap.get(remoteTask.id);

          if (existing) {
            // Respeta el estado completed local — solo sincroniza título
            await existing.update((task: any) => {
              task._setRaw('title', remoteTask.todo);
              task._setRaw('synced_at', Date.now());
            });
          } else {
            await tasksCollection.create((task: any) => {
              task._setRaw('remote_id', remoteTask.id);
              task._setRaw('title', remoteTask.todo);
              task._setRaw('completed', remoteTask.completed);
              task._setRaw('user_id', remoteTask.userId);
              task._setRaw('synced_at', Date.now());
            });
          }
        }
      });

      setLastSyncAt(Date.now());
      setSyncStatus('success');
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : 'Error desconocido al sincronizar';
      setSyncStatus('error', message);
      console.error('[useSyncTasks]', error);
    }
  }, [isConnected, setSyncStatus, setLastSyncAt]);

  return { syncTasks };
};

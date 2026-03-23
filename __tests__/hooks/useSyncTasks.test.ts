import { renderHook, act } from '@testing-library/react-native';
import { useSyncTasks } from '@/hooks/useSyncTasks';
import { fetchRemoteTasks } from '@/api/tasksApi';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';

jest.mock('@/api/tasksApi');
jest.mock('@/hooks/useNetworkStatus');
jest.mock('@/database', () => ({
  database: {
    get: jest.fn().mockReturnValue({
      query: jest.fn().mockReturnValue({ fetch: jest.fn().mockResolvedValue([]) }),
    }),
    write: jest.fn().mockImplementation(async (fn: () => Promise<void>) => fn()),
  },
}));
jest.mock('@/store/useAppStore', () => ({
  useAppStore: () => ({ setSyncStatus: jest.fn(), setLastSyncAt: jest.fn() }),
}));

describe('useSyncTasks', () => {
  beforeEach(() => jest.clearAllMocks());

  it('no sincroniza sin conexión', async () => {
    (useNetworkStatus as jest.Mock).mockReturnValue({ isConnected: false });
    const { result } = renderHook(() => useSyncTasks());
    await act(async () => {
      await result.current.syncTasks();
    });
    expect(fetchRemoteTasks).not.toHaveBeenCalled();
  });

  it('llama fetchRemoteTasks con conexión', async () => {
    (useNetworkStatus as jest.Mock).mockReturnValue({ isConnected: true });
    (fetchRemoteTasks as jest.Mock).mockResolvedValue([
      { id: 1, todo: 'Test', completed: false, userId: 1 },
    ]);
    const { result } = renderHook(() => useSyncTasks());
    await act(async () => {
      await result.current.syncTasks();
    });
    expect(fetchRemoteTasks).toHaveBeenCalledTimes(1);
  });

  it('maneja error de API sin romper', async () => {
    (useNetworkStatus as jest.Mock).mockReturnValue({ isConnected: true });
    (fetchRemoteTasks as jest.Mock).mockRejectedValue(new Error('Network error'));
    const { result } = renderHook(() => useSyncTasks());
    await expect(
      act(async () => {
        await result.current.syncTasks();
      }),
    ).resolves.not.toThrow();
  });
});

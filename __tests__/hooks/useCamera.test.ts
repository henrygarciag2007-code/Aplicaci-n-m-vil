import { renderHook } from '@testing-library/react-native';
import { useCamera } from '@/hooks/useCamera';

jest.mock('react-native', () => ({
  ...jest.requireActual('react-native'),
  NativeModules: { CameraModule: { openCamera: jest.fn() } },
  Alert: { alert: jest.fn() },
}));
jest.mock('expo-file-system', () => ({
  documentDirectory: 'file://docs/',
  makeDirectoryAsync: jest.fn().mockResolvedValue(undefined),
  copyAsync: jest.fn().mockResolvedValue(undefined),
}));
jest.mock('@/database', () => ({
  database: {
    get: jest.fn().mockReturnValue({
      query: jest.fn().mockReturnValue({ fetch: jest.fn().mockResolvedValue([]) }),
      create: jest.fn(),
    }),
    write: jest.fn().mockImplementation(async (fn: () => Promise<void>) => fn()),
  },
}));

describe('useCamera', () => {
  it('expone capturePhoto y getAttachment', () => {
    const { result } = renderHook(() => useCamera());
    expect(typeof result.current.capturePhoto).toBe('function');
    expect(typeof result.current.getAttachment).toBe('function');
  });

  it('inicia con isCapturing en false', () => {
    const { result } = renderHook(() => useCamera());
    expect(result.current.isCapturing).toBe(false);
  });
});

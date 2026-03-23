import { useEffect, useState, useCallback } from 'react';
import * as Network from 'expo-network';

interface NetworkStatus {
  isConnected: boolean;
  isChecking: boolean;
  recheck: () => Promise<void>;
}

export const useNetworkStatus = (): NetworkStatus => {
  const [isConnected, setIsConnected] = useState(true);
  const [isChecking, setIsChecking] = useState(false);

  const check = useCallback(async (): Promise<void> => {
    setIsChecking(true);
    try {
      const state = await Network.getNetworkStateAsync();
      setIsConnected(state.isConnected ?? true);
    } catch {
      setIsConnected(false);
    } finally {
      setIsChecking(false);
    }
  }, []);

  useEffect(() => {
    void check();
    const interval = setInterval(() => void check(), 5_000);
    return () => clearInterval(interval);
  }, [check]);

  return { isConnected, isChecking, recheck: check };
};

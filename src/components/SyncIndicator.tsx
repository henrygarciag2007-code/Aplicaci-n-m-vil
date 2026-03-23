import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useAppStore } from '@/store/useAppStore';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';
import { spacing } from '@/theme/spacing';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';

export const SyncIndicator: React.FC = () => {
  const { syncStatus, syncError, lastSyncAt } = useAppStore();

  const getStatusColor = (): string => {
    switch (syncStatus) {
      case 'syncing':
        return colors.info;
      case 'success':
        return colors.success;
      case 'error':
        return colors.error;
      default:
        return colors.textSecondary;
    }
  };

  const getStatusText = (): string => {
    switch (syncStatus) {
      case 'syncing':
        return 'Sincronizando...';
      case 'success':
        return lastSyncAt
          ? `Sync ${formatDistanceToNow(lastSyncAt, { addSuffix: true, locale: es })}`
          : 'Sincronizado';
      case 'error':
        return syncError ?? 'Error de sync';
      default:
        return lastSyncAt
          ? `Sync ${formatDistanceToNow(lastSyncAt, { addSuffix: true, locale: es })}`
          : '';
    }
  };

  const statusText = getStatusText();
  if (!statusText) return null;

  return (
    <View style={styles.container}>
      {syncStatus === 'syncing' && (
        <ActivityIndicator size="small" color={colors.info} style={styles.spinner} />
      )}
      {syncStatus !== 'syncing' && (
        <View style={[styles.dot, { backgroundColor: getStatusColor() }]} />
      )}
      <Text style={[styles.text, { color: getStatusColor() }]} numberOfLines={1}>
        {statusText}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    maxWidth: 180,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  spinner: { marginRight: 2 },
  text: { ...typography.bodyMedium, flexShrink: 1 },
});

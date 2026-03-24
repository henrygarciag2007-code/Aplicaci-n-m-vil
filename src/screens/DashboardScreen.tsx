import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  RefreshControl,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { Task } from '@/database/models/Task';
import { TaskItem } from '@/components/TaskItem';
import { FilterBar } from '@/components/FilterBar';
import { SyncIndicator } from '@/components/SyncIndicator';
import { EmptyState } from '@/components/EmptyState';
import { NetworkBanner } from '@/components/NetworkBanner';
import { useTasks } from '@/hooks/useTasks';
import { useSyncTasks } from '@/hooks/useSyncTasks';
import { useAppStore } from '@/store/useAppStore';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';
import { spacing } from '@/theme/spacing';

export const DashboardScreen: React.FC = () => {
  const { filter, syncStatus } = useAppStore();
  const { tasks, isLoading, completedCount, pendingCount, totalCount } = useTasks(filter);
  const { syncTasks } = useSyncTasks();

  // Sincronización inicial al primer montaje
  useEffect(() => {
    void syncTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRefresh = useCallback(async (): Promise<void> => {
    await syncTasks();
  }, [syncTasks]);

  const renderItem = useCallback(
    ({ item }: { item: Task }) => <TaskItem task={item} />,
    [],
  );

  const keyExtractor = useCallback((item: Task) => item.id, []);

  const ListHeader = useCallback(() => <FilterBar />, []);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* Banner offline animado */}
      <NetworkBanner />

      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Mi Dashboard</Text>
            <Text style={styles.headerSubtitle}>
              {totalCount > 0
                ? `${completedCount} completadas · ${pendingCount} pendientes`
                : 'Haz pull-to-refresh para cargar'}
            </Text>
          </View>
          <SyncIndicator />
        </View>

        {/* Lista principal */}
        <FlashList<Task>
          key={filter}
          data={tasks}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          estimatedItemSize={110}
          ListHeaderComponent={ListHeader}
          ListEmptyComponent={!isLoading ? <EmptyState filter={filter} /> : null}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={syncStatus === 'syncing'}
              onRefresh={() => void handleRefresh()}
              tintColor={colors.primary}
              colors={[colors.primary]}
              progressBackgroundColor={colors.surface}
              title="Actualizando tareas..."
              titleColor={colors.textSecondary}
            />
          }
        />
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    paddingTop: spacing.base,
    paddingBottom: spacing.sm,
  },
  headerTitle: { ...typography.displayMedium, color: colors.textPrimary },
  headerSubtitle: { ...typography.bodyMedium, color: colors.textSecondary, marginTop: 4 },
  listContent: { paddingBottom: spacing.xxxl },
});

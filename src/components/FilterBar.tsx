import React from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { FilterType, useAppStore } from '@/store/useAppStore';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';
import { spacing } from '@/theme/spacing';

const FILTERS: { key: FilterType; label: string; emoji: string }[] = [
  { key: 'all', label: 'Todas', emoji: '📋' },
  { key: 'completed', label: 'Completadas', emoji: '✅' },
  { key: 'pending', label: 'Pendientes', emoji: '⏳' },
];

export const FilterBar: React.FC = () => {
  const { filter, setFilter } = useAppStore();

  return (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false} 
      contentContainerStyle={styles.container}
    >
      {FILTERS.map((f) => {
        const isActive = filter === f.key;
        return (
          <TouchableOpacity
            key={f.key}
            style={[styles.pill, isActive && styles.pillActive]}
            onPress={() => setFilter(f.key)}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={`Filtrar por ${f.label}`}
          >
            <Text style={styles.emoji}>{f.emoji}</Text>
            <Text style={[styles.label, isActive ? styles.labelActive : styles.labelInactive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: 4,
  },
  pillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  emoji: { fontSize: 12 },
  label: { ...typography.labelLarge },
  labelActive: { color: colors.textOnPrimary },
  labelInactive: { color: colors.textSecondary },
});

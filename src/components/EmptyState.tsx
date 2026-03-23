import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FilterType } from '@/store/useAppStore';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';
import { spacing } from '@/theme/spacing';

interface EmptyStateProps {
  filter: FilterType;
}

const MESSAGES: Record<FilterType, { emoji: string; title: string; subtitle: string }> = {
  all: {
    emoji: '📋',
    title: 'Sin tareas aún',
    subtitle: 'Haz pull-to-refresh para cargar tus tareas desde el servidor',
  },
  completed: {
    emoji: '🎉',
    title: '¡Todo pendiente!',
    subtitle: 'Aún no has completado ninguna tarea',
  },
  pending: {
    emoji: '✅',
    title: '¡Todo listo!',
    subtitle: 'No tienes tareas pendientes. ¡Excelente trabajo!',
  },
};

export const EmptyState: React.FC<EmptyStateProps> = ({ filter }) => {
  const { emoji, title, subtitle } = MESSAGES[filter];
  return (
    <View style={styles.container} accessibilityRole="text">
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: spacing.xxxl,
    paddingHorizontal: spacing.xxl,
    gap: spacing.md,
  },
  emoji: { fontSize: 56 },
  title: { ...typography.titleLarge, color: colors.textPrimary, textAlign: 'center' },
  subtitle: { ...typography.bodyMedium, color: colors.textSecondary, textAlign: 'center' },
});

import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Task } from '@/database/models/Task';
import { TaskAttachment } from '@/database/models/TaskAttachment';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';
import { spacing } from '@/theme/spacing';
import { AvatarView } from './AvatarView';
import { AttachmentButton } from './AttachmentButton';
import { AttachmentThumbnail } from './AttachmentThumbnail';
import { getUserNameFromId } from '@/utils/avatarUtils';
import { useCamera } from '@/hooks/useCamera';
import { RootStackParamList } from '@/navigation/types';

interface TaskItemProps {
  task: Task;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task }) => {
  const [attachment, setAttachment] = useState<TaskAttachment | null>(null);
  const { getAttachment } = useCamera();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const scale = useSharedValue(1);
  const checkOpacity = useSharedValue(task.completed ? 1 : 0);

  // Sincroniza la animación del checkbox cuando WatermelonDB actualiza task.completed
  useEffect(() => {
    checkOpacity.value = withTiming(task.completed ? 1 : 0, { duration: 180 });
  }, [task.completed, checkOpacity]);

  // Carga el adjunto desde la BD local al montar
  useEffect(() => {
    void getAttachment(task.id).then(setAttachment);
  }, [task.id, getAttachment]);

  const handleToggle = useCallback(async () => {
    scale.value = withSpring(0.95, { damping: 12 }, () => {
      scale.value = withSpring(1);
    });
    // Anima al estado INVERTIDO (lo que será después del toggle)
    const nextCompleted = !task.completed;
    checkOpacity.value = withTiming(nextCompleted ? 1 : 0, { duration: 180 });

    try {
      await task.toggleCompleted();
    } catch {
      // Revertir animación al estado ORIGINAL si falla
      checkOpacity.value = withTiming(task.completed ? 1 : 0, { duration: 180 });
      Alert.alert('Error', 'No se pudo actualizar la tarea. Intenta de nuevo.');
    }
  }, [task, scale, checkOpacity]);

  const containerAnimated = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const checkAnimated = useAnimatedStyle(() => ({
    opacity: checkOpacity.value,
    transform: [{ scale: checkOpacity.value }],
  }));

  const userName = getUserNameFromId(task.userId);

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => navigation.navigate('TaskDetail', { taskId: task.id })}
    >
      <Animated.View
        style={[
          styles.container,
          task.completed && styles.containerCompleted,
          containerAnimated,
        ]}
        accessibilityRole="button"
        accessibilityLabel={`Tarea: ${task.title}. Estado: ${task.completed ? 'completada' : 'pendiente'}`}
      >
        {/* Fila principal */}
        <View style={styles.row}>
          <AvatarView name={userName} size={38} />

          <View style={styles.content}>
            <Text
              style={[styles.title, task.completed && styles.titleCompleted]}
              numberOfLines={2}
            >
              {task.title}
            </Text>

            <View style={styles.metaRow}>
              <View
                style={[
                  styles.badge,
                  {
                    backgroundColor: task.completed
                      ? `${colors.success}22`
                      : `${colors.primary}22`,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.badgeText,
                    { color: task.completed ? colors.success : colors.primary },
                  ]}
                >
                  {task.completed ? 'COMPLETADA' : 'PENDIENTE'}
                </Text>
              </View>
              <Text style={styles.userId}>User #{task.userId}</Text>
            </View>
          </View>

          {/* Checkbox con animación */}
          <TouchableOpacity
            style={[styles.checkbox, task.completed && styles.checkboxDone]}
            onPress={() => void handleToggle()}
            activeOpacity={0.8}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: task.completed }}
            accessibilityLabel="Marcar tarea como completada"
          >
            <Animated.Text style={[styles.checkmark, checkAnimated]}>✓</Animated.Text>
          </TouchableOpacity>
        </View>

        {/* Fila de adjunto — siempre visible */}
        <View style={styles.attachmentRow}>
          {attachment ? <AttachmentThumbnail uri={attachment.uri} size={44} /> : null}
          <AttachmentButton taskId={task.id} hasAttachment={!!attachment} />
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    marginHorizontal: spacing.base,
    marginVertical: 5,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  containerCompleted: {
    borderColor: `${colors.success}44`,
    backgroundColor: colors.surface,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  content: { flex: 1, gap: 6 },
  title: { ...typography.bodyLarge, color: colors.textPrimary },
  titleCompleted: { textDecorationLine: 'line-through', color: colors.textSecondary },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  badge: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: 6 },
  badgeText: { ...typography.labelSmall },
  userId: { ...typography.bodyMedium, color: colors.textDisabled },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceElevated,
  },
  checkboxDone: { backgroundColor: colors.success, borderColor: colors.success },
  checkmark: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  attachmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});

import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Image } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { database } from '@/database';
import { Task } from '@/database/models/Task';
import { TaskAttachment } from '@/database/models/TaskAttachment';
import { useCamera } from '@/hooks/useCamera';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';
import { spacing } from '@/theme/spacing';
import { AvatarView } from '@/components/AvatarView';
import { getUserNameFromId } from '@/utils/avatarUtils';
import { RootStackParamList } from '@/navigation/types';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withSpring } from 'react-native-reanimated';

type TaskDetailRouteProp = RouteProp<RootStackParamList, 'TaskDetail'>;

const formatDate = (timestamp: number): string => {
  const date = new Date(timestamp);
  const months = ['enero','febrero','marzo','abril','mayo','junio',
    'julio','agosto','septiembre','octubre','noviembre','diciembre'];
  return `${date.getDate()} de ${months[date.getMonth()]} de ${date.getFullYear()}`;
};

const formatDateTime = (timestamp: number): string => {
  const date = new Date(timestamp);
  const hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const h12 = hours % 12 || 12;
  return `${formatDate(timestamp)} a las ${h12}:${minutes} ${ampm}`;
};

export const TaskDetailScreen: React.FC = () => {
  const route = useRoute<TaskDetailRouteProp>();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { taskId } = route.params;

  const [task, setTask] = useState<Task | null>(null);
  const [attachment, setAttachment] = useState<TaskAttachment | null>(null);
  
  const { isCapturing, capturePhoto, getAttachment } = useCamera();
  const checkOpacity = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    // Suscripción al Task
    const sub = database.get<Task>('tasks').findAndObserve(taskId).subscribe((t) => {
      setTask(t);
      checkOpacity.value = withTiming(t.completed ? 1 : 0, { duration: 180 });
    });
    return () => sub.unsubscribe();
  }, [taskId, checkOpacity]);

  useEffect(() => {
    void getAttachment(taskId).then(setAttachment);
  }, [taskId, getAttachment]);

  const handleToggle = useCallback(async () => {
    if (!task) return;
    scale.value = withSpring(0.95, { damping: 12 }, () => {
      scale.value = withSpring(1);
    });
    
    const nextCompleted = !task.completed;
    checkOpacity.value = withTiming(nextCompleted ? 1 : 0, { duration: 180 });

    try {
      await task.toggleCompleted();
    } catch {
      checkOpacity.value = withTiming(task.completed ? 1 : 0, { duration: 180 });
      Alert.alert('Error', 'No se pudo actualizar la tarea. Intenta de nuevo.');
    }
  }, [task, scale, checkOpacity]);

  const handleAttach = useCallback(async () => {
    await capturePhoto(taskId);
    getAttachment(taskId).then(setAttachment);
  }, [taskId, capturePhoto, getAttachment]);

  const checkAnimated = useAnimatedStyle(() => ({
    opacity: checkOpacity.value,
    transform: [{ scale: checkOpacity.value }],
  }));

  const buttonAnimated = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  if (!task) {
    return (
      <View style={[styles.root, styles.center]}>
        <Text style={styles.loadingText}>Cargando...</Text>
      </View>
    );
  }

  const userName = getUserNameFromId(task.userId);

  return (
    <View style={styles.root}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton} accessibilityRole="button">
          <Text style={styles.backButtonText}>← Volver</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Title & Badge */}
        <View style={styles.topSection}>
          <View style={[
            styles.badge,
            { backgroundColor: task.completed ? `${colors.success}22` : `${colors.primary}22` }
          ]}>
            <Text style={[
              styles.badgeText,
              { color: task.completed ? colors.success : colors.primary }
            ]}>
              {task.completed ? 'COMPLETADA' : 'PENDIENTE'}
            </Text>
          </View>
          <Text style={[styles.title, task.completed && styles.titleCompleted]}>
            {task.title}
          </Text>
        </View>

        {/* User Info */}
        <View style={styles.userSection}>
          <AvatarView name={userName} size={48} />
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{userName}</Text>
            <Text style={styles.dates}>
              Creada el {formatDate(task.createdAt)}
            </Text>
            {task.completed && (
              <Text style={styles.datesDone}>
                Completada el {formatDateTime(task.updatedAt)}
              </Text>
            )}
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsSection}>
          <Animated.View style={buttonAnimated}>
            <TouchableOpacity 
              style={[styles.actionButton, task.completed && styles.actionButtonDone]} 
              onPress={() => void handleToggle()}
              activeOpacity={0.8}
            >
              <Animated.Text style={[styles.checkmark, checkAnimated]}>✓</Animated.Text>
              <Text style={[styles.actionButtonText, task.completed && styles.actionButtonTextDone]}>
                {task.completed ? 'Marcar como pendiente' : 'Marcar como completada'}
              </Text>
            </TouchableOpacity>
          </Animated.View>

          <TouchableOpacity 
            style={[styles.outlineButton, attachment && styles.outlineButtonReplace]} 
            onPress={() => void handleAttach()}
            disabled={isCapturing}
          >
            <Text style={styles.outlineButtonText}>
              {isCapturing ? '📷...' : (attachment ? '🔄 Reemplazar foto' : '📷 Tomar foto')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Attachment Image */}
        {attachment && attachment.uri ? (
          <Image
            source={{ uri: attachment.uri }}
            style={{ width: '100%', aspectRatio: 16/9, borderRadius: 12 }}
            resizeMode="cover"
            onError={(e) => console.log('[Image] error:', e.nativeEvent.error)}
            onLoad={() => console.log('[Image] cargó correctamente:', attachment.uri)}
          />
        ) : (
          <View style={styles.noPhotoPlaceholder}>
            <Text style={styles.noPhotoText}>📷 Sin foto adjunta</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0F0F1A' },
  center: { alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: colors.textSecondary, ...typography.bodyLarge },
  header: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: { padding: spacing.sm },
  backButtonText: { color: colors.primary, ...typography.labelLarge, fontSize: 16 },
  scrollContent: { padding: spacing.lg, paddingBottom: spacing.xxxl },
  topSection: { marginBottom: spacing.xl, alignItems: 'flex-start' },
  badge: { paddingHorizontal: spacing.md, paddingVertical: 4, borderRadius: 8, marginBottom: spacing.md },
  badgeText: { ...typography.labelMedium, fontWeight: '700' },
  title: { ...typography.displaySmall, color: colors.textPrimary },
  titleCompleted: { color: colors.textSecondary, textDecorationLine: 'line-through' },
  userSection: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.xl },
  userInfo: { flex: 1, justifyContent: 'center' },
  userName: { ...typography.titleMedium, color: colors.textPrimary, marginBottom: 2 },
  dates: { ...typography.bodyMedium, color: colors.textSecondary },
  datesDone: { ...typography.bodyMedium, color: colors.success, marginTop: 2 },
  actionsSection: { gap: spacing.md, marginBottom: spacing.xxl },
  actionButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: `${colors.primary}22`,
    borderWidth: 1, borderColor: colors.primary,
    paddingVertical: spacing.md, borderRadius: 12, gap: 8
  },
  actionButtonDone: {
    backgroundColor: `${colors.success}22`, borderColor: colors.success
  },
  actionButtonText: { color: colors.primary, ...typography.labelLarge, fontSize: 16 },
  actionButtonTextDone: { color: colors.success },
  checkmark: { color: colors.success, fontSize: 16, fontWeight: 'bold' },
  outlineButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1, borderColor: colors.border,
    paddingVertical: spacing.md, borderRadius: 12,
  },
  outlineButtonReplace: { borderColor: colors.warning },
  outlineButtonText: { color: colors.textPrimary, ...typography.labelLarge, fontSize: 16 },
  imageContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.shimmer,
    borderWidth: 1,
    borderColor: colors.border,
  },
  image: { flex: 1, width: '100%', height: '100%' },
  noPhotoPlaceholder: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 12,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  noPhotoText: {
    ...typography.bodyLarge,
    color: colors.textSecondary,
  },
});

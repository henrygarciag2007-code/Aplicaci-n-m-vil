import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useCamera } from '@/hooks/useCamera';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';
import { spacing } from '@/theme/spacing';

interface AttachmentButtonProps {
  taskId: string;
  hasAttachment: boolean;
}

export const AttachmentButton: React.FC<AttachmentButtonProps> = ({
  taskId,
  hasAttachment,
}) => {
  const { isCapturing, capturePhoto } = useCamera();

  return (
    <TouchableOpacity
      style={[styles.button, hasAttachment && styles.buttonReplace]}
      onPress={() => void capturePhoto(taskId)}
      disabled={isCapturing}
      activeOpacity={0.75}
      accessibilityRole="button"
      accessibilityLabel={hasAttachment ? 'Reemplazar foto adjunta' : 'Adjuntar foto'}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      {isCapturing ? (
        <ActivityIndicator size="small" color={colors.primary} />
      ) : (
        <Text style={styles.text}>
          {hasAttachment ? '🔄 Reemplazar foto' : '📷 Adjuntar foto'}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: `${colors.primary}18`,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 32,
  },
  buttonReplace: {
    borderColor: colors.warning,
    backgroundColor: `${colors.warning}18`,
  },
  text: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
  },
});

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { colors } from '@/theme/colors';

interface AttachmentThumbnailProps {
  uri: string;
  size?: number;
}

/**
 * Miniatura de foto adjunta. Lee EXCLUSIVAMENTE desde la BD local (URI local).
 * Usa expo-image para caché eficiente y placeholders de carga.
 */
export const AttachmentThumbnail: React.FC<AttachmentThumbnailProps> = ({
  uri,
  size = 48,
}) => {
  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Image
        source={{ uri }}
        style={[styles.image, { width: size, height: size, borderRadius: size * 0.2 }]}
        contentFit="cover"
        placeholder={{ color: colors.shimmer }}
        transition={200}
        accessibilityLabel="Foto adjunta a la tarea"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
  },
  image: {
    backgroundColor: colors.shimmer,
  },
});

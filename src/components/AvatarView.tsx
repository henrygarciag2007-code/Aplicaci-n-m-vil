import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { getInitials, generateColorFromName } from '@/utils/avatarUtils';

interface AvatarViewProps {
  name: string;
  size?: number;
  style?: ViewStyle;
}

export const AvatarView: React.FC<AvatarViewProps> = ({
  name,
  size = 40,
  style,
}) => {
  const bgColor = generateColorFromName(name);
  const initials = getInitials(name);
  const fontSize = Math.floor(size * 0.38);

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: bgColor,
        },
        style,
      ]}
      accessibilityLabel={`Avatar de ${name}`}
    >
      <Text style={[styles.initials, { fontSize }]}>{initials}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: '#FFFFFF',
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
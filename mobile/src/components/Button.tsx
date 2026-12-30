import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, ViewStyle, StyleProp, TextStyle } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { COLORS, RADIUS, SHADOWS } from '../theme';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'dangerOutline' | 'success' | 'light';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  icon?: string;
  iconPosition?: 'left' | 'right';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  icon,
  iconPosition = 'left',
  size = 'md',
  fullWidth = false,
  style,
  textStyle,
}) => {
  const isDisabled = disabled || loading;

  const getColors = () => {
    switch (variant) {
      case 'primary':
        return { bg: COLORS.primary, fg: COLORS.white, border: COLORS.primary, shadow: true };
      case 'secondary':
        return { bg: COLORS.secondaryLight, fg: COLORS.primary, border: 'transparent', shadow: false };
      case 'outline':
        return { bg: COLORS.white, fg: COLORS.primary, border: COLORS.primary, shadow: false };
      case 'ghost':
        return { bg: 'transparent', fg: COLORS.primary, border: 'transparent', shadow: false };
      case 'danger':
        return { bg: COLORS.danger, fg: COLORS.white, border: COLORS.danger, shadow: false };
      case 'dangerOutline':
        return { bg: COLORS.dangerLight, fg: COLORS.danger, border: '#F8C9CB', shadow: false };
      case 'success':
        return { bg: COLORS.success, fg: COLORS.white, border: COLORS.success, shadow: true };
      case 'light':
        return { bg: COLORS.background, fg: COLORS.text, border: COLORS.border, shadow: false };
    }
  };

  const c = getColors();
  const padV = size === 'sm' ? 9 : size === 'lg' ? 15 : 13;
  const padH = size === 'sm' ? 12 : size === 'lg' ? 22 : 18;
  const fontSize = size === 'sm' ? 13 : size === 'lg' ? 16 : 14.5;
  const iconSize = size === 'sm' ? 16 : 19;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.82}
      style={[
        styles.base,
        {
          backgroundColor: c.bg,
          borderColor: c.border,
          borderWidth: variant === 'ghost' ? 0 : 1.4,
          paddingVertical: padV,
          paddingHorizontal: padH,
          opacity: isDisabled ? 0.55 : 1,
        },
        c.shadow && !isDisabled && SHADOWS.card,
        (fullWidth || variant !== 'ghost') && fullWidth ? { width: '100%' } : null,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={c.fg} size="small" />
      ) : (
        <>
          {icon && iconPosition === 'left' ? <Ionicons name={icon} size={iconSize} color={c.fg} style={styles.leftIcon} /> : null}
          <Text style={[{ color: c.fg, fontSize, fontWeight: '700' }, textStyle]} numberOfLines={2}>
            {title}
          </Text>
          {icon && iconPosition === 'right' ? <Ionicons name={icon} size={iconSize} color={c.fg} style={styles.rightIcon} /> : null}
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.md,
  },
  leftIcon: { marginRight: 7 },
  rightIcon: { marginLeft: 7 },
});

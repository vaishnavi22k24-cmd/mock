import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../theme';

interface HeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightIcon?: string;
  onRightPress?: () => void;
  rightElement?: React.ReactNode;
  transparent?: boolean;
  light?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  onBack,
  rightIcon,
  onRightPress,
  rightElement,
  transparent = false,
  light = false,
}) => {
  const insets = useSafeAreaInsets();
  const fg = light ? COLORS.white : COLORS.text;

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top + 10, backgroundColor: transparent ? 'transparent' : COLORS.white },
        !transparent && styles.border,
      ]}
    >
      <View style={styles.row}>
        {onBack ? (
          <TouchableOpacity onPress={onBack} style={[styles.backBtn, light && { backgroundColor: 'rgba(255,255,255,0.16)' }]} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Ionicons name="chevron-back" size={22} color={fg} />
          </TouchableOpacity>
        ) : (
          <View style={styles.backSpacer} />
        )}
        <View style={styles.titleWrap}>
          <Text style={[styles.title, { color: fg }]} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={[styles.subtitle, light && { color: 'rgba(255,255,255,0.8)' }]} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {rightElement ? (
          rightElement
        ) : rightIcon && onRightPress ? (
          <TouchableOpacity onPress={onRightPress} style={[styles.backBtn, light && { backgroundColor: 'rgba(255,255,255,0.16)' }]}>
            <Ionicons name={rightIcon} size={20} color={fg} />
          </TouchableOpacity>
        ) : (
          <View style={styles.backSpacer} />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, paddingBottom: 14 },
  border: { borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 40 },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backSpacer: { width: 38 },
  titleWrap: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
  title: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  subtitle: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
});

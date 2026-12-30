import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS } from '../theme';

interface BadgeProps {
  label: string;
  variant?: 'success' | 'warning' | 'primary' | 'neutral' | 'danger';
}

export const Badge: React.FC<BadgeProps> = ({ label, variant }) => {
  const resolved = variant || (label.toLowerCase() === 'published' ? 'success' : 'warning');
  const map = {
    success: { bg: COLORS.successLight, fg: COLORS.success },
    warning: { bg: COLORS.warningLight, fg: COLORS.warning },
    primary: { bg: COLORS.primaryLight, fg: COLORS.primary },
    neutral: { bg: COLORS.background, fg: COLORS.textSecondary },
    danger: { bg: COLORS.dangerLight, fg: COLORS.danger },
  };
  const c = map[resolved];
  return (
    <View style={[styles.badge, { backgroundColor: c.bg }]}>
      <View style={[styles.dot, { backgroundColor: c.fg }]} />
      <Text style={[styles.text, { color: c.fg }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.pill, alignSelf: 'flex-start' },
  dot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  text: { fontSize: 12, fontWeight: '700', textTransform: 'capitalize' },
});

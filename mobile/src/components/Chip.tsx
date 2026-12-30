import React from 'react';
import { StyleSheet, Text, TouchableOpacity, ViewStyle, StyleProp } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { COLORS, RADIUS } from '../theme';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  onRemove?: () => void;
  icon?: string;
  color?: string;
  style?: StyleProp<ViewStyle>;
}

export const Chip: React.FC<ChipProps> = ({ label, selected = false, onPress, onRemove, icon, color, style }) => {
  const activeColor = color || COLORS.primary;
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.8}
      style={[
        styles.chip,
        selected
          ? { backgroundColor: activeColor, borderColor: activeColor }
          : { backgroundColor: COLORS.white, borderColor: COLORS.border },
        style,
      ]}
    >
      {icon ? <Ionicons name={icon} size={14} color={selected ? COLORS.white : COLORS.textSecondary} style={{ marginRight: 5 }} /> : null}
      <Text style={[styles.text, selected && { color: COLORS.white }]}>{label}</Text>
      {onRemove ? (
        <TouchableOpacity onPress={onRemove} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} style={{ marginLeft: 6 }}>
          <Ionicons name="close-circle" size={16} color={selected ? COLORS.white : COLORS.muted} />
        </TouchableOpacity>
      ) : null}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    borderWidth: 1.3,
  },
  text: { fontSize: 13, fontWeight: '600', color: COLORS.text },
});

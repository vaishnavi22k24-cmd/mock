import React from 'react';
import { StyleSheet, View } from 'react-native';
import { COLORS } from '../theme';

export const ProgressBar: React.FC<{ progress: number; color?: string; height?: number }> = ({
  progress,
  color = COLORS.primary,
  height = 7,
}) => {
  const pct = Math.max(0, Math.min(100, progress || 0));
  return (
    <View style={[styles.track, { height, borderRadius: height / 2 }]}>
      <View style={[styles.fill, { width: `${pct}%`, backgroundColor: color, borderRadius: height / 2 }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  track: { backgroundColor: COLORS.primaryLight, overflow: 'hidden', width: '100%' },
  fill: { height: '100%' },
});

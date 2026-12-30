import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../theme';

export const LoadingView: React.FC<{ message?: string; fullScreen?: boolean }> = ({
  message = 'Loading…',
  fullScreen = false,
}) => (
  <View style={[styles.container, fullScreen && styles.fullScreen]}>
    <ActivityIndicator size="large" color={COLORS.primary} />
    {message ? <Text style={styles.text}>{message}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 36, paddingHorizontal: 24 },
  fullScreen: { flex: 1, backgroundColor: COLORS.background },
  text: { marginTop: 14, fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', fontWeight: '500' },
});

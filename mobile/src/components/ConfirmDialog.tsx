import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { COLORS, RADIUS } from '../theme';
import { Button } from './Button';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  children?: React.ReactNode;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
  children,
}) => (
  <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
    <View style={styles.overlay}>
      <View style={styles.dialog}>
        <View style={[styles.iconWrap, destructive ? { backgroundColor: COLORS.dangerLight } : { backgroundColor: COLORS.primaryLight }]}>
          <Ionicons
            name={destructive ? 'warning-outline' : 'help-circle-outline'}
            size={28}
            color={destructive ? COLORS.danger : COLORS.primary}
          />
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
        {children}
        <View style={styles.actions}>
          <View style={styles.btnHalf}>
            <Button title={cancelLabel} onPress={onCancel} variant="light" fullWidth disabled={loading} />
          </View>
          <View style={styles.btnHalf}>
            <Button
              title={confirmLabel}
              onPress={onConfirm}
              variant={destructive ? 'danger' : 'primary'}
              loading={loading}
              fullWidth
            />
          </View>
        </View>
      </View>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: COLORS.overlay, justifyContent: 'center', alignItems: 'center', padding: 24 },
  dialog: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 24, width: '100%', maxWidth: 400 },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 16,
  },
  title: { fontSize: 19, fontWeight: '700', color: COLORS.text, textAlign: 'center', marginBottom: 8 },
  message: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 21, marginBottom: 18 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  btnHalf: { flex: 1 },
});

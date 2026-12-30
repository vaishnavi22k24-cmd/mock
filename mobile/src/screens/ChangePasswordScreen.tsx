import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { RootStackParamList } from '../types';
import { COLORS, RADIUS } from '../theme';
import { Header } from '../components/Header';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { userService } from '../services/userService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { isStrongPassword } from '../utils/validation';

type Props = NativeStackScreenProps<RootStackParamList, 'ChangePassword'>;

export const ChangePasswordScreen: React.FC<Props> = ({ navigation }) => {
  const { showToast } = useToast();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{ current?: string; next?: string; confirm?: string; general?: string }>({});
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const next: typeof errors = {};
    if (!currentPassword) next.current = 'Current password is required.';
    if (!isStrongPassword(newPassword)) next.next = 'Use 8–128 characters with at least one letter and one number.';
    if (newPassword !== confirmPassword) next.confirm = 'Passwords do not match.';
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      const message = await userService.changePassword({ currentPassword, newPassword, confirmPassword });
      showToast(message || 'Password changed successfully.', 'success');
      navigation.goBack();
    } catch (err) {
      setErrors({ general: getErrorMessage(err, 'Could not change password.') });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Header title="Change Password" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.infoBox}>
            <Ionicons name="shield-checkmark-outline" size={22} color={COLORS.primary} />
            <Text style={styles.infoText}>Use a strong password you don't use on other websites. Minimum 8 characters with a letter and a number.</Text>
          </View>

          {errors.general ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
              <Text style={styles.errorText}>{errors.general}</Text>
            </View>
          ) : null}

          <Input
            label="Current Password"
            value={currentPassword}
            onChangeText={(t) => {
              setCurrentPassword(t);
              setErrors((e) => ({ ...e, current: undefined, general: undefined }));
            }}
            secureTextEntry
            leftIcon="lock-closed-outline"
            placeholder="Enter current password"
            error={errors.current}
          />
          <Input
            label="New Password"
            value={newPassword}
            onChangeText={(t) => {
              setNewPassword(t);
              setErrors((e) => ({ ...e, next: undefined, general: undefined }));
            }}
            secureTextEntry
            leftIcon="key-outline"
            placeholder="Enter new password"
            error={errors.next}
          />
          <Input
            label="Confirm New Password"
            value={confirmPassword}
            onChangeText={(t) => {
              setConfirmPassword(t);
              setErrors((e) => ({ ...e, confirm: undefined, general: undefined }));
            }}
            secureTextEntry
            leftIcon="lock-closed-outline"
            placeholder="Re-enter new password"
            error={errors.confirm}
          />

          <Button title="Update Password" onPress={submit} loading={loading} size="lg" fullWidth icon="checkmark-circle-outline" />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  content: { padding: 22 },
  infoBox: { flexDirection: 'row', backgroundColor: COLORS.primaryLight, padding: 14, borderRadius: RADIUS.md, gap: 10, marginBottom: 20 },
  infoText: { flex: 1, fontSize: 13, color: COLORS.primaryDark, lineHeight: 19 },
  errorBox: { flexDirection: 'row', backgroundColor: COLORS.dangerLight, padding: 12, borderRadius: RADIUS.md, marginBottom: 16, gap: 8 },
  errorText: { flex: 1, color: COLORS.danger, fontSize: 13, lineHeight: 19 },
});

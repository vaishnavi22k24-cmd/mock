import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { AuthStackParamList, RootStackParamList } from '../../types';
import { COLORS, RADIUS } from '../../theme';
import { Header } from '../../components/Header';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { authService } from '../../services/authService';
import { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { isStrongPassword } from '../../utils/validation';

type Props = CompositeScreenProps<
  NativeStackScreenProps<AuthStackParamList, 'ResetPassword'>,
  NativeStackScreenProps<RootStackParamList>
>;

export const ResetPasswordScreen: React.FC<Props> = ({ route, navigation }) => {
  const { setSession } = useAuth();
  const { showToast } = useToast();
  const [token, setToken] = useState(route.params?.token || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!token.trim()) {
      setError('Reset token is required.');
      return;
    }
    if (!isStrongPassword(password)) {
      setError('Password must be 8–128 characters with at least one letter and one number.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Password and confirm password do not match.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await authService.resetPassword({ token: token.trim(), password, confirmPassword });
      if (res.token && res.user) {
        await setSession(res.token, res.user);
        showToast('Password reset! You are now signed in.', 'success');
        navigation.getParent()?.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
      } else {
        showToast(res.message || 'Password reset successfully. Please log in.', 'success');
        navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Could not reset password.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Header title="Reset Password" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.iconCircle}>
            <Ionicons name="shield-checkmark-outline" size={34} color={COLORS.primary} />
          </View>
          <Text style={styles.title}>Choose a New Password</Text>
          <Text style={styles.subtitle}>Enter your reset token and pick a strong new password.</Text>

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Input
            label="Reset Token"
            value={token}
            onChangeText={(t) => {
              setToken(t);
              setError('');
            }}
            placeholder="Paste your reset token"
            autoCapitalize="none"
            leftIcon="key-outline"
          />
          <Input
            label="New Password"
            value={password}
            onChangeText={(t) => {
              setPassword(t);
              setError('');
            }}
            secureTextEntry
            placeholder="Minimum 8 characters, letter + number"
            leftIcon="lock-closed-outline"
          />
          <Input
            label="Confirm New Password"
            value={confirmPassword}
            onChangeText={(t) => {
              setConfirmPassword(t);
              setError('');
            }}
            secureTextEntry
            placeholder="Re-enter new password"
            leftIcon="lock-closed-outline"
          />
          <Button title="Reset Password & Sign In" onPress={submit} loading={loading} size="lg" fullWidth icon="refresh-outline" />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  content: { padding: 24 },
  iconCircle: { width: 74, height: 74, borderRadius: 37, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.text, marginBottom: 8 },
  subtitle: { fontSize: 14.5, color: COLORS.textSecondary, marginBottom: 22, lineHeight: 21 },
  errorBox: { flexDirection: 'row', backgroundColor: COLORS.dangerLight, padding: 12, borderRadius: RADIUS.md, marginBottom: 16, gap: 8 },
  errorText: { flex: 1, color: COLORS.danger, fontSize: 13, lineHeight: 19 },
});

import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { AuthStackParamList } from '../../types';
import { COLORS, RADIUS } from '../../theme';
import { Header } from '../../components/Header';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { authService } from '../../services/authService';
import { getErrorMessage } from '../../services/api';
import { isValidEmail } from '../../utils/validation';

type Props = NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>;

export const ForgotPasswordScreen: React.FC<Props> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ message: string; resetToken?: string; note?: string } | null>(null);

  const submit = async () => {
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await authService.forgotPassword(email.trim());
      setResult(res);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not request password reset.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Header title="Forgot Password" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.iconCircle}>
            <Ionicons name="key-outline" size={34} color={COLORS.primary} />
          </View>
          <Text style={styles.title}>Reset Your Password</Text>
          <Text style={styles.subtitle}>
            Enter the email associated with your account and we'll generate a secure password reset token.
          </Text>

          {result ? (
            <View>
              <View style={styles.successBox}>
                <Ionicons name="checkmark-circle-outline" size={20} color={COLORS.success} />
                <Text style={styles.successText}>{result.message}</Text>
              </View>

              {result.resetToken ? (
                <View style={styles.tokenBox}>
                  <View style={styles.tokenHeader}>
                    <Ionicons name="information-circle" size={18} color="#92400E" />
                    <Text style={styles.tokenTitle}>Dev Reset Token (SMTP not configured)</Text>
                  </View>
                  <Text style={styles.tokenNote}>
                    {result.note || 'Email delivery is not configured on this server, so your token is provided below:'}
                  </Text>
                  <View style={styles.tokenValueBox}>
                    <Text style={styles.tokenValue} selectable>
                      {result.resetToken}
                    </Text>
                  </View>
                  <Button
                    title="Continue to Reset Password"
                    onPress={() => navigation.navigate('ResetPassword', { token: result.resetToken, email })}
                    icon="arrow-forward"
                    iconPosition="right"
                    fullWidth
                    style={{ marginTop: 14 }}
                  />
                </View>
              ) : (
                <Button
                  title="Go to Reset Password"
                  onPress={() => navigation.navigate('ResetPassword', { email })}
                  icon="arrow-forward"
                  iconPosition="right"
                  fullWidth
                  style={{ marginTop: 10 }}
                />
              )}
            </View>
          ) : null}

          <View style={{ marginTop: 18 }}>
            <Input
              label="Email Address"
              value={email}
              onChangeText={(t) => {
                setEmail(t);
                setError('');
              }}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              leftIcon="mail-outline"
              error={error}
            />
            <Button title={result ? 'Send Another Reset Token' : 'Generate Reset Token'} onPress={submit} loading={loading} variant={result ? 'outline' : 'primary'} fullWidth size="lg" />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  content: { padding: 24 },
  iconCircle: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: { fontSize: 25, fontWeight: '800', color: COLORS.text, marginBottom: 8 },
  subtitle: { fontSize: 14.5, color: COLORS.textSecondary, lineHeight: 22, marginBottom: 20 },
  successBox: { flexDirection: 'row', backgroundColor: COLORS.successLight, borderRadius: RADIUS.md, padding: 14, gap: 10 },
  successText: { flex: 1, color: '#166534', fontSize: 13.5, lineHeight: 20 },
  tokenBox: { backgroundColor: COLORS.warningLight, borderRadius: RADIUS.lg, padding: 16, marginTop: 14 },
  tokenHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  tokenTitle: { fontSize: 13.5, fontWeight: '700', color: '#92400E' },
  tokenNote: { fontSize: 12.5, color: '#92400E', lineHeight: 18, marginBottom: 10 },
  tokenValueBox: { backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: 12, borderWidth: 1, borderColor: '#FDE68A' },
  tokenValue: { fontSize: 12, fontFamily: 'monospace', color: COLORS.text },
});

import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { AuthStackParamList, RootStackParamList } from '../../types';
import { COLORS, RADIUS } from '../../theme';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Header } from '../../components/Header';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { isStrongPassword, isValidEmail } from '../../utils/validation';

type Props = CompositeScreenProps<
  NativeStackScreenProps<AuthStackParamList, 'SignUp'>,
  NativeStackScreenProps<RootStackParamList>
>;

export const SignUpScreen: React.FC<Props> = ({ navigation }) => {
  const { register } = useAuth();
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string; confirm?: string; general?: string }>({});
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const next: typeof errors = {};
    if (name.trim().length < 2) next.name = 'Please enter your full name (at least 2 characters).';
    if (!isValidEmail(email)) next.email = 'Enter a valid email address.';
    if (!isStrongPassword(password)) next.password = 'Use 8–128 characters with at least one letter and one number.';
    if (password !== confirmPassword) next.confirm = 'Passwords do not match.';
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password, confirmPassword);
      showToast('Account created! Let’s build your first portfolio.', 'success');
      navigation.getParent()?.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
    } catch (err) {
      setErrors({ general: getErrorMessage(err, 'Could not create your account.') });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Header title="Create Account" subtitle="Start building your professional presence" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {errors.general ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
              <Text style={styles.errorText}>{errors.general}</Text>
            </View>
          ) : null}

          <Input
            label="Full Name"
            value={name}
            onChangeText={(t) => {
              setName(t);
              if (errors.name) setErrors((e) => ({ ...e, name: undefined }));
            }}
            placeholder="Alex Johnson"
            autoCapitalize="words"
            leftIcon="person-outline"
            error={errors.name}
          />
          <Input
            label="Email Address"
            value={email}
            onChangeText={(t) => {
              setEmail(t);
              if (errors.email) setErrors((e) => ({ ...e, email: undefined }));
            }}
            placeholder="alex@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            leftIcon="mail-outline"
            error={errors.email}
          />
          <Input
            label="Password"
            value={password}
            onChangeText={(t) => {
              setPassword(t);
              if (errors.password) setErrors((e) => ({ ...e, password: undefined }));
            }}
            placeholder="At least 8 characters, letter + number"
            secureTextEntry
            leftIcon="lock-closed-outline"
            error={errors.password}
            helperText={!errors.password ? 'Must be 8–128 characters and include a letter and a number.' : undefined}
          />
          <Input
            label="Confirm Password"
            value={confirmPassword}
            onChangeText={(t) => {
              setConfirmPassword(t);
              if (errors.confirm) setErrors((e) => ({ ...e, confirm: undefined }));
            }}
            placeholder="Re-enter your password"
            secureTextEntry
            leftIcon="shield-checkmark-outline"
            error={errors.confirm}
          />

          <Button title="Create Account" onPress={submit} loading={loading} size="lg" fullWidth icon="person-add-outline" style={{ marginTop: 6 }} />

          <View style={styles.loginRow}>
            <Text style={styles.mutedText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.linkText}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  content: { padding: 22, paddingBottom: 40 },
  errorBanner: { flexDirection: 'row', backgroundColor: COLORS.dangerLight, borderRadius: RADIUS.md, padding: 12, marginBottom: 16, gap: 8 },
  errorText: { flex: 1, color: COLORS.danger, fontSize: 13, lineHeight: 19 },
  loginRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  mutedText: { color: COLORS.textSecondary, fontSize: 14 },
  linkText: { color: COLORS.primary, fontSize: 14, fontWeight: '700' },
});

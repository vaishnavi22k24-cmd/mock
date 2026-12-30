import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { AuthStackParamList, RootStackParamList } from '../../types';
import { COLORS, RADIUS } from '../../theme';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { ServerConfigModal } from '../../components/ServerConfigModal';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { isValidEmail } from '../../utils/validation';

type Props = CompositeScreenProps<
  NativeStackScreenProps<AuthStackParamList, 'Login'>,
  NativeStackScreenProps<RootStackParamList>
>;

export const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const { login, apiBaseUrl } = useAuth();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({});
  const [loading, setLoading] = useState(false);
  const [serverModalVisible, setServerModalVisible] = useState(false);

  const submit = async () => {
    const nextErrors: typeof errors = {};
    if (!isValidEmail(email)) nextErrors.email = 'Enter a valid email address.';
    if (!password) nextErrors.password = 'Password is required.';
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      await login(email, password);
      showToast('Welcome back to PortfolioPilot!', 'success');
      navigation.getParent()?.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
    } catch (err) {
      setErrors({ general: getErrorMessage(err, 'Login failed. Please check your credentials and server URL.') });
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.headerTop}>
          <TouchableOpacity style={styles.serverPill} onPress={() => setServerModalVisible(true)} activeOpacity={0.8}>
            <View style={styles.greenDot} />
            <Text style={styles.serverPillText} numberOfLines={1}>{apiBaseUrl.replace(/^https?:\/\//, '')}</Text>
            <Ionicons name="settings-outline" size={14} color={COLORS.primary} style={{ marginLeft: 4 }} />
          </TouchableOpacity>
        </View>

        <View style={styles.logoBox}>
          <Ionicons name="briefcase-outline" size={32} color={COLORS.white} />
        </View>
        <Text style={styles.title}>Welcome Back!</Text>
        <Text style={styles.subtitle}>Sign in to manage, customize and share your portfolios.</Text>

        {errors.general ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
            <Text style={styles.errorBannerText}>{errors.general}</Text>
          </View>
        ) : null}

        <Input
          label="Email Address"
          value={email}
          onChangeText={(t) => {
            setEmail(t);
            if (errors.email) setErrors((e) => ({ ...e, email: undefined }));
          }}
          placeholder="you@example.com"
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
          placeholder="Enter your password"
          secureTextEntry
          leftIcon="lock-closed-outline"
          error={errors.password}
        />

        <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')} style={styles.forgotWrap}>
          <Text style={styles.forgotText}>Forgot Password?</Text>
        </TouchableOpacity>

        <Button title="Sign In" onPress={submit} loading={loading} size="lg" fullWidth icon="log-in-outline" />

        <View style={styles.dividerRow}>
          <View style={styles.divider} />
          <Text style={styles.dividerText}>New to PortfolioPilot?</Text>
          <View style={styles.divider} />
        </View>

        <Button title="Create a Free Account" onPress={() => navigation.navigate('SignUp')} variant="outline" size="lg" fullWidth />

        <View style={styles.footerNote}>
          <Ionicons name="shield-checkmark-outline" size={15} color={COLORS.textSecondary} />
          <Text style={styles.footerNoteText}>Your data is secured with JWT authentication and encrypted passwords.</Text>
        </View>
      </ScrollView>
      <ServerConfigModal visible={serverModalVisible} onClose={() => setServerModalVisible(false)} />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 24, paddingTop: 34, paddingBottom: 40 },
  headerTop: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 20 },
  serverPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 11,
    paddingVertical: 6,
    maxWidth: '100%',
  },
  greenDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.success, marginRight: 6 },
  serverPillText: { fontSize: 11.5, color: COLORS.textSecondary, fontWeight: '600', flexShrink: 1 },
  logoBox: {
    width: 68,
    height: 68,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },
  title: { fontSize: 30, fontWeight: '800', color: COLORS.text, letterSpacing: -0.5 },
  subtitle: { fontSize: 14.5, color: COLORS.textSecondary, marginTop: 8, marginBottom: 26, lineHeight: 21 },
  errorBanner: {
    flexDirection: 'row',
    backgroundColor: COLORS.dangerLight,
    borderWidth: 1,
    borderColor: '#FAD2D3',
    borderRadius: RADIUS.md,
    padding: 12,
    marginBottom: 18,
    alignItems: 'flex-start',
    gap: 8,
  },
  errorBannerText: { flex: 1, color: COLORS.danger, fontSize: 13, lineHeight: 19 },
  forgotWrap: { alignSelf: 'flex-end', marginBottom: 20, marginTop: -4 },
  forgotText: { color: COLORS.primary, fontSize: 13.5, fontWeight: '700' },
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 24 },
  divider: { flex: 1, height: 1, backgroundColor: COLORS.border },
  dividerText: { marginHorizontal: 12, fontSize: 12.5, color: COLORS.textSecondary, fontWeight: '500' },
  footerNote: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 30, gap: 6, paddingHorizontal: 10 },
  footerNoteText: { fontSize: 12, color: COLORS.textSecondary, flexShrink: 1, textAlign: 'center' },
});

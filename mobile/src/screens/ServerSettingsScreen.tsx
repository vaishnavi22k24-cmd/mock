import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import axios from 'axios';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { RootStackParamList } from '../types';
import { COLORS, RADIUS } from '../theme';
import { Header } from '../components/Header';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { SERVER_PRESETS, getCurrentBaseUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

type Props = NativeStackScreenProps<RootStackParamList, 'ServerSettings'>;

const buildHealthUrl = (base: string) => {
  let clean = base.trim().replace(/\/+$/, '');
  if (!/^https?:\/\//i.test(clean)) clean = `http://${clean}`;
  if (clean.endsWith('/api')) clean = clean.slice(0, -4);
  return `${clean}/api/health`;
};

export const ServerSettingsScreen: React.FC<Props> = ({ navigation }) => {
  const { changeServerUrl, apiBaseUrl } = useAuth();
  const { showToast } = useToast();
  const [url, setUrl] = useState(getCurrentBaseUrl());
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; text: string } | null>(null);

  const testConnection = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await axios.get(buildHealthUrl(url), { timeout: 10000 });
      const d = res.data || {};
      if (d.success || d.status === 'ok') {
        const services = d.services ? Object.entries(d.services).map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : String(v)}`).join(' · ') : '';
        setTestResult({
          ok: true,
          text: `Connected to PortfolioPilot API!\nMongoDB: ${d.dbStatus || 'connected'}${services ? `\nServices: ${services}` : ''}`,
        });
      } else {
        setTestResult({ ok: false, text: 'Server responded, but /api/health did not return success.' });
      }
    } catch (err: unknown) {
      const e = err as { message?: string; response?: { status?: number } };
      setTestResult({
        ok: false,
        text: `Could not reach ${buildHealthUrl(url)}\n${e.response ? `HTTP ${e.response.status}` : e.message || 'Network error'}\n\nCheck that:\n• Backend is running (npm run dev in backend/)\n• Phone and PC are on the same Wi-Fi (for LAN IP)\n• Windows Firewall allows inbound port 5000`,
      });
    } finally {
      setTesting(false);
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      const updated = await changeServerUrl(url);
      showToast(`Server URL saved: ${updated}`, 'success');
      setUrl(updated);
      setTestResult(null);
    } catch (err) {
      showToast((err as Error)?.message || 'Please enter a valid server URL (e.g. http://192.168.1.10:5000/api).', 'error', 4500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.root}>
      <Header title="Server Settings" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.currentBox}>
            <Ionicons name="server-outline" size={20} color={COLORS.primary} />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.currentLabel}>Active API Base URL</Text>
              <Text style={styles.currentValue}>{apiBaseUrl}</Text>
            </View>
          </View>

          <Text style={styles.help}>
            Choose how your device reaches the PortfolioPilot backend. Public portfolio links and image previews also load from this server.
          </Text>

          {SERVER_PRESETS.map((preset) => {
            const active = url.trim().replace(/\/+$/, '') === preset.url.replace(/\/+$/, '');
            return (
              <TouchableOpacity
                key={preset.label}
                style={[styles.presetCard, active && styles.presetActive]}
                onPress={() => {
                  setUrl(preset.url);
                  setTestResult(null);
                }}
                activeOpacity={0.85}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.presetTitle}>{preset.label}</Text>
                  <Text style={styles.presetUrl}>{preset.url}</Text>
                  <Text style={styles.presetHint}>{preset.hint}</Text>
                </View>
                <Ionicons name={active ? 'radio-button-on' : 'radio-button-off'} size={21} color={COLORS.primary} />
              </TouchableOpacity>
            );
          })}

          <Input
            label="Custom API Base URL"
            value={url}
            onChangeText={(t) => {
              setUrl(t);
              setTestResult(null);
            }}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            placeholder="http://192.168.x.x:5000/api"
            leftIcon="link-outline"
            helperText="Include /api at the end. Example: http://192.168.120.72:5000/api"
          />

          <Button title="Test Connection" onPress={testConnection} variant="outline" icon="pulse-outline" loading={testing} fullWidth size="lg" />

          {testResult ? (
            <View style={[styles.resultBox, { backgroundColor: testResult.ok ? COLORS.successLight : COLORS.dangerLight }]}>
              <Ionicons name={testResult.ok ? 'checkmark-circle' : 'alert-circle'} size={19} color={testResult.ok ? COLORS.success : COLORS.danger} />
              <Text style={[styles.resultText, { color: testResult.ok ? '#166534' : COLORS.danger }]}>{testResult.text}</Text>
            </View>
          ) : null}

          <View style={{ marginTop: 20 }}>
            <Button title="Save & Apply" onPress={save} loading={saving} fullWidth size="lg" icon="checkmark-circle-outline" />
          </View>

          <View style={styles.tipBox}>
            <Text style={styles.tipTitle}>Connection Tips</Text>
            <Text style={styles.tipText}>• Physical Android phone on Wi-Fi: use your PC's Wi-Fi IPv4 address (run ipconfig).{'\n'}• Android Emulator: use 10.0.2.2.{'\n'}• USB cable with adb reverse tcp:5000 tcp:5000: use 127.0.0.1.{'\n'}• After tapping Save & Apply, come back and try signing in or pull-to-refresh.</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20, paddingBottom: 40 },
  currentBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.md, padding: 14, marginBottom: 14 },
  currentLabel: { fontSize: 11.5, fontWeight: '700', color: COLORS.primaryDark, textTransform: 'uppercase' },
  currentValue: { fontSize: 14.5, fontWeight: '700', color: COLORS.text, marginTop: 3 },
  help: { fontSize: 13.5, color: COLORS.textSecondary, lineHeight: 20, marginBottom: 16 },
  presetCard: { backgroundColor: COLORS.white, borderWidth: 1.4, borderColor: COLORS.border, borderRadius: RADIUS.md, padding: 14, marginBottom: 10, flexDirection: 'row', alignItems: 'center' },
  presetActive: { borderColor: COLORS.primary, backgroundColor: '#FBFAFF' },
  presetTitle: { fontSize: 14.5, fontWeight: '700', color: COLORS.text },
  presetUrl: { fontSize: 12.5, color: COLORS.primary, fontWeight: '700', marginTop: 3 },
  presetHint: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3 },
  resultBox: { flexDirection: 'row', padding: 14, borderRadius: RADIUS.md, marginTop: 14, alignItems: 'flex-start', gap: 9 },
  resultText: { flex: 1, fontSize: 12.5, lineHeight: 19 },
  tipBox: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 16, marginTop: 22, borderWidth: 1, borderColor: COLORS.borderLight },
  tipTitle: { fontSize: 14, fontWeight: '800', color: COLORS.text, marginBottom: 8 },
  tipText: { fontSize: 12.5, color: COLORS.textSecondary, lineHeight: 20 },
});

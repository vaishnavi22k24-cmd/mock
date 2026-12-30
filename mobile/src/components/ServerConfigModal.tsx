import React, { useState } from 'react';
import { ActivityIndicator, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import axios from 'axios';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { SERVER_PRESETS, getCurrentBaseUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS } from '../theme';
import { Button } from './Button';
import { Input } from './Input';
import { useToast } from '../context/ToastContext';

interface ServerConfigModalProps {
  visible: boolean;
  onClose: () => void;
  onSaved?: (url: string) => void;
}

export const ServerConfigModal: React.FC<ServerConfigModalProps> = ({ visible, onClose, onSaved }) => {
  const { changeServerUrl } = useAuth();
  const { showToast } = useToast();
  const [url, setUrl] = useState(getCurrentBaseUrl());
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  React.useEffect(() => {
    if (visible) {
      setUrl(getCurrentBaseUrl());
      setTestResult(null);
    }
  }, [visible]);

  const buildHealthUrl = (base: string) => {
    let clean = base.trim().replace(/\/+$/, '');
    if (!/^https?:\/\//i.test(clean)) clean = `http://${clean}`;
    if (clean.endsWith('/api')) clean = clean.slice(0, -4);
    return `${clean}/api/health`;
  };

  const testConnection = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await axios.get(buildHealthUrl(url), { timeout: 10000 });
      const data = res.data;
      if (data?.success) {
        setTestResult({
          ok: true,
          text: `Connected! Service: ${data.service || 'PortfolioPilot API'} · MongoDB: ${data.dbStatus || 'connected'}`,
        });
      } else {
        setTestResult({ ok: false, text: 'Server responded, but health payload was unexpected.' });
      }
    } catch (err: unknown) {
      const e = err as { message?: string; response?: { status?: number } };
      setTestResult({
        ok: false,
        text: `Cannot reach ${buildHealthUrl(url)} (${e.response ? `HTTP ${e.response.status}` : e.message || 'network error'}). Verify backend is running on port 5000 and phone is on same Wi-Fi.`,
      });
    } finally {
      setTesting(false);
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      const updated = await changeServerUrl(url);
      showToast(`Server updated to ${updated}`, 'success');
      onSaved?.(updated);
      onClose();
    } catch (err: unknown) {
      showToast((err as Error)?.message || 'Invalid server URL', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Ionicons name="server-outline" size={22} color={COLORS.primary} />
            <Text style={styles.title}>Server Settings</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <Text style={styles.help}>
              PortfolioPilot connects to your backend API. Physical phones on Wi-Fi use your PC's LAN IP (e.g. 192.168.x.x); Android emulators use 10.0.2.2.
            </Text>

            {SERVER_PRESETS.map((preset) => {
              const active = url.trim().replace(/\/+$/, '') === preset.url;
              return (
                <TouchableOpacity
                  key={preset.label}
                  style={[styles.presetCard, active && styles.presetActive]}
                  onPress={() => {
                    setUrl(preset.url);
                    setTestResult(null);
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.presetTitle}>{preset.label}</Text>
                    <Text style={styles.presetUrl}>{preset.url}</Text>
                    <Text style={styles.presetHint}>{preset.hint}</Text>
                  </View>
                  <Ionicons name={active ? 'radio-button-on' : 'radio-button-off'} size={20} color={COLORS.primary} />
                </TouchableOpacity>
              );
            })}

            <View style={{ marginTop: 12 }}>
              <Input
                label="API Base URL"
                value={url}
                onChangeText={(t) => {
                  setUrl(t);
                  setTestResult(null);
                }}
                autoCapitalize="none"
                keyboardType="url"
                placeholder="http://192.168.120.72:5000/api"
              />
            </View>

            <Button title="Test Connection" onPress={testConnection} variant="outline" icon="pulse-outline" loading={testing} fullWidth />

            {testResult ? (
              <View style={[styles.resultBox, testResult.ok ? { backgroundColor: COLORS.successLight } : { backgroundColor: COLORS.dangerLight }]}>
                <Ionicons
                  name={testResult.ok ? 'checkmark-circle' : 'alert-circle'}
                  size={18}
                  color={testResult.ok ? COLORS.success : COLORS.danger}
                />
                <Text style={[styles.resultText, { color: testResult.ok ? '#166534' : COLORS.danger }]}>{testResult.text}</Text>
              </View>
            ) : null}

            <View style={{ flexDirection: 'row', marginTop: 18, gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Button title="Cancel" onPress={onClose} variant="light" fullWidth />
              </View>
              <View style={{ flex: 1.4 }}>
                <Button title="Save & Apply" onPress={save} loading={saving} fullWidth />
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: COLORS.overlay, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 28,
    maxHeight: '90%',
  },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 14, gap: 10 },
  title: { flex: 1, fontSize: 18, fontWeight: '700', color: COLORS.text },
  help: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 19, marginBottom: 14 },
  presetCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1.4,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 13,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  presetActive: { borderColor: COLORS.primary, backgroundColor: '#FBFAFF' },
  presetTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  presetUrl: { fontSize: 12.5, color: COLORS.primary, fontWeight: '600', marginTop: 3 },
  presetHint: { fontSize: 11.5, color: COLORS.textSecondary, marginTop: 3 },
  resultBox: { flexDirection: 'row', padding: 12, borderRadius: RADIUS.md, marginTop: 12, alignItems: 'flex-start', gap: 8 },
  resultText: { flex: 1, fontSize: 12.5, lineHeight: 18 },
});

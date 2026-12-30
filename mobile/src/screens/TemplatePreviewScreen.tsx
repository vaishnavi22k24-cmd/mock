import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { RootStackParamList, TemplateItem } from '../types';
import { COLORS, RADIUS } from '../theme';
import { Header } from '../components/Header';
import { Button } from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { getApiOrigin } from '../utils/formatting';
import { templateService } from '../services/templateService';
import { useToast } from '../context/ToastContext';

type Props = NativeStackScreenProps<RootStackParamList, 'TemplatePreview'>;

type DeviceMode = 'mobile' | 'tablet' | 'desktop';

const DEVICE_WIDTHS: Record<DeviceMode, number> = {
  mobile: 0, // full screen width
  tablet: 820,
  desktop: 1280,
};

export const TemplatePreviewScreen: React.FC<Props> = ({ route, navigation }) => {
  const { templateKey, templateName } = route.params;
  const { apiBaseUrl } = useAuth();
  const { showToast } = useToast();
  const origin = getApiOrigin(apiBaseUrl);

  const [deviceMode, setDeviceMode] = useState<DeviceMode>('mobile');
  const [template, setTemplate] = useState<TemplateItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [stageSize, setStageSize] = useState({ width: Dimensions.get('window').width, height: 600 });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    templateService
      .getByKey(templateKey)
      .then(setTemplate)
      .catch(() => {
        // Preview still renders via sample data even if template metadata fails
      });
  }, [templateKey]);

  const targetViewportWidth = DEVICE_WIDTHS[deviceMode] || stageSize.width;
  const scale = targetViewportWidth > stageSize.width ? stageSize.width / targetViewportWidth : 1;
  const webViewWidth = targetViewportWidth;
  const webViewHeight = stageSize.height / scale;

  const previewUrl = `${origin}/preview/${templateKey}`;

  const sharePreview = async () => {
    try {
      await Share.share({ message: `Check out the ${displayName} template on PortfolioPilot: ${previewUrl}` });
    } catch {
      showToast('Could not share preview link.', 'error');
    }
  };

  const displayName = template?.name || templateName || templateKey.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <View style={styles.root}>
      <Header
        title={displayName}
        subtitle={`${template?.category || 'Template'} · Live interactive preview`}
        onBack={() => navigation.goBack()}
        rightIcon="share-social-outline"
        onRightPress={sharePreview}
      />

      <View style={styles.toolbar}>
        <View style={styles.deviceSwitch}>
          {(
            [
              { key: 'mobile', label: 'Mobile', icon: 'phone-portrait-outline' },
              { key: 'tablet', label: 'Tablet', icon: 'tablet-portrait-outline' },
              { key: 'desktop', label: 'Desktop', icon: 'desktop-outline' },
            ] as const
          ).map((m) => (
            <TouchableOpacity
              key={m.key}
              onPress={() => setDeviceMode(m.key)}
              style={[styles.deviceBtn, deviceMode === m.key && styles.deviceBtnActive]}
            >
              <Ionicons name={m.icon} size={15} color={deviceMode === m.key ? COLORS.white : COLORS.textSecondary} />
              <Text style={[styles.deviceBtnText, deviceMode === m.key && { color: COLORS.white }]}>{m.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity
          onPress={() => {
            setLoadError('');
            setLoading(true);
            setReloadKey((k) => k + 1);
          }}
          style={styles.refreshBtn}
        >
          <Ionicons name="refresh" size={19} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <View
        style={styles.stage}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          setStageSize({ width, height });
        }}
      >
        <View
          style={[
            styles.scaledWrapper,
            {
              width: webViewWidth,
              height: webViewHeight,
              transform: [{ scale }],
              left: (stageSize.width - webViewWidth * scale) / 2,
              top: 0,
            },
          ]}
        >
          <WebView
            key={`${templateKey}-${deviceMode}-${reloadKey}`}
            source={{ uri: previewUrl }}
            style={{ width: webViewWidth, height: webViewHeight, backgroundColor: COLORS.white }}
            originWhitelist={['*']}
            javaScriptEnabled
            domStorageEnabled
            onLoadStart={() => setLoading(true)}
            onLoadEnd={() => setLoading(false)}
            onError={(e) => {
              setLoading(false);
              setLoadError(e.nativeEvent.description || 'Unable to reach preview server.');
            }}
            onHttpError={(e) => {
              if (e.nativeEvent.statusCode >= 400) {
                setLoading(false);
                setLoadError(`Preview server responded with HTTP ${e.nativeEvent.statusCode}.`);
              }
            }}
          />
        </View>

        {loading ? (
          <View style={styles.loadingOverlay} pointerEvents="none">
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loadingText}>Rendering live template preview…</Text>
          </View>
        ) : null}

        {loadError ? (
          <View style={styles.errorOverlay}>
            <Ionicons name="cloud-offline-outline" size={40} color={COLORS.primary} />
            <Text style={styles.errorTitle}>Preview server not reachable</Text>
            <Text style={styles.errorDesc}>{loadError}{'\n\n'}Make sure the backend is running on port 5000 and Server Settings point to a reachable address.</Text>
            <Button
              title="Retry Preview"
              onPress={() => {
                setLoadError('');
                setLoading(true);
                setReloadKey((k) => k + 1);
              }}
              icon="refresh"
              style={{ marginTop: 16 }}
            />
          </View>
        ) : null}
      </View>

      <View style={styles.footer}>
        {template?.description ? (
          <Text style={styles.footerDesc} numberOfLines={2}>
            {template.description}
          </Text>
        ) : null}
        <Button
          title="Use This Template"
          onPress={() =>
            navigation.navigate('PortfolioWizard', {
              templateKey,
              templateName: displayName,
            })
          }
          icon="rocket-outline"
          size="lg"
          fullWidth
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  deviceSwitch: { flexDirection: 'row', backgroundColor: COLORS.background, borderRadius: RADIUS.md, padding: 3, borderWidth: 1, borderColor: COLORS.border },
  deviceBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 11, paddingVertical: 7, borderRadius: 9, gap: 5 },
  deviceBtnActive: { backgroundColor: COLORS.primary },
  deviceBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary, marginLeft: 4 },
  refreshBtn: { padding: 8 },
  stage: { flex: 1, backgroundColor: '#E9E8F4', overflow: 'hidden', position: 'relative' },
  scaledWrapper: { position: 'absolute', backgroundColor: COLORS.white, overflow: 'hidden' },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(247,247,252,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: { marginTop: 12, fontSize: 13.5, color: COLORS.textSecondary, fontWeight: '600' },
  errorOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: COLORS.background, padding: 30, alignItems: 'center', justifyContent: 'center' },
  errorTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text, marginTop: 14, marginBottom: 8 },
  errorDesc: { fontSize: 13.5, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20 },
  footer: { padding: 16, backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.borderLight },
  footerDesc: { fontSize: 12.5, color: COLORS.textSecondary, lineHeight: 18, marginBottom: 10 },
});

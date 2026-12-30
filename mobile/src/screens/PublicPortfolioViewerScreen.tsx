import React, { useState } from 'react';
import { ActivityIndicator, Linking, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { WebView } from 'react-native-webview';
import Clipboard from '@react-native-clipboard/clipboard';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { RootStackParamList } from '../types';
import { COLORS } from '../theme';
import { Header } from '../components/Header';
import { Button } from '../components/Button';
import { useToast } from '../context/ToastContext';

type Props = NativeStackScreenProps<RootStackParamList, 'PublicPortfolioViewer'>;

export const PublicPortfolioViewerScreen: React.FC<Props> = ({ route, navigation }) => {
  const { url, title } = route.params;
  const { showToast } = useToast();
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [desktopMode, setDesktopMode] = useState(false);
  const [httpError, setHttpError] = useState<number | null>(null);

  const copyUrl = () => {
    Clipboard.setString(url);
    showToast('Portfolio URL copied to clipboard.', 'success');
  };

  const shareUrl = async () => {
    try {
      await Share.share({ message: `Check out ${title || 'my portfolio'}: ${url}`, url });
    } catch {
      showToast('Could not open share sheet.', 'error');
    }
  };

  const openExternal = async () => {
    try {
      await Linking.openURL(url);
    } catch {
      showToast('No browser available to open this URL.', 'error');
    }
  };

  return (
    <View style={styles.root}>
      <Header
        title={title || 'Public Portfolio'}
        subtitle={url}
        onBack={() => navigation.goBack()}
        rightIcon="share-social-outline"
        onRightPress={shareUrl}
      />

      <View style={styles.urlBar}>
        <Ionicons name="globe-outline" size={15} color={COLORS.success} />
        <Text style={styles.urlText} numberOfLines={1}>
          {url}
        </Text>
        <TouchableOpacity onPress={copyUrl} style={styles.urlBtn}>
          <Ionicons name="copy-outline" size={17} color={COLORS.primary} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setDesktopMode((d) => !d)} style={styles.urlBtn}>
          <Ionicons name={desktopMode ? 'phone-portrait-outline' : 'desktop-outline'} size={17} color={COLORS.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => {
            setError('');
            setHttpError(null);
            setReloadKey((k) => k + 1);
          }}
          style={styles.urlBtn}
        >
          <Ionicons name="refresh-outline" size={18} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {httpError === 404 ? (
        <View style={styles.unavailableWrap}>
          <Ionicons name="lock-closed-outline" size={48} color={COLORS.primary} />
          <Text style={styles.unavailableTitle}>This portfolio is not public right now</Text>
          <Text style={styles.unavailableSub}>
            It may have been unpublished or the link changed. Public links only work while the portfolio status is Published.
          </Text>
          <Button
            title="Reload Page"
            onPress={() => {
              setHttpError(null);
              setReloadKey((k) => k + 1);
            }}
            variant="outline"
            style={{ marginTop: 18 }}
          />
        </View>
      ) : (
        <View style={styles.webWrap}>
          <WebView
            key={`${url}-${reloadKey}-${desktopMode}`}
            source={{ uri: url }}
            style={styles.webview}
            originWhitelist={['*']}
            javaScriptEnabled
            domStorageEnabled
            scalesPageToFit={desktopMode}
            onLoadStart={() => {
              setLoading(true);
              setError('');
            }}
            onLoadEnd={() => setLoading(false)}
            onError={(e) => {
              setLoading(false);
              setError(e.nativeEvent.description || 'Unable to load the public portfolio page.');
            }}
            onHttpError={(e) => {
              if (e.nativeEvent.statusCode >= 400) {
                setLoading(false);
                setHttpError(e.nativeEvent.statusCode);
              }
            }}
          />
          {loading ? (
            <View style={styles.loadingOverlay} pointerEvents="none">
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={styles.loadingText}>Loading live website…</Text>
            </View>
          ) : null}
          {error ? (
            <View style={styles.errorOverlay}>
              <Ionicons name="cloud-offline-outline" size={40} color={COLORS.danger} />
              <Text style={styles.errorTitle}>Cannot reach public URL</Text>
              <Text style={styles.errorText}>{error}</Text>
              <Text style={styles.errorHint}>Make sure your phone can reach the server hosting this link (same Wi-Fi for LAN URLs).</Text>
              <Button title="Try Again" onPress={() => setReloadKey((k) => k + 1)} icon="refresh-outline" style={{ marginTop: 16 }} />
            </View>
          ) : null}
        </View>
      )}

      <View style={styles.footer}>
        <Button title="Open in Browser" onPress={openExternal} variant="light" icon="open-outline" style={{ flex: 1, marginRight: 8 }} />
        <Button title="Copy Link" onPress={copyUrl} icon="copy-outline" style={{ flex: 1 }} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  urlBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, paddingHorizontal: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.borderLight, gap: 8 },
  urlText: { flex: 1, fontSize: 12, color: COLORS.text, fontWeight: '500' },
  urlBtn: { padding: 5 },
  webWrap: { flex: 1, position: 'relative', backgroundColor: COLORS.white },
  webview: { flex: 1, backgroundColor: COLORS.white },
  loadingOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center' },
  loadingText: { marginTop: 12, color: COLORS.textSecondary, fontSize: 13.5 },
  errorOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center', padding: 28 },
  errorTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text, marginTop: 12 },
  errorText: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginTop: 8, lineHeight: 19 },
  errorHint: { fontSize: 12, color: COLORS.muted, textAlign: 'center', marginTop: 8, lineHeight: 18 },
  unavailableWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28 },
  unavailableTitle: { fontSize: 19, fontWeight: '800', color: COLORS.text, marginTop: 16, textAlign: 'center' },
  unavailableSub: { fontSize: 13.5, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20, marginTop: 10 },
  footer: { flexDirection: 'row', padding: 12, backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.borderLight },
});

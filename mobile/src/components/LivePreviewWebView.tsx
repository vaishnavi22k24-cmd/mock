import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { Portfolio } from '../types';
import { getApiOrigin } from '../utils/formatting';
import { Button } from './Button';
import { COLORS } from '../theme';

interface LivePreviewWebViewProps {
  portfolio: Partial<Portfolio>;
  apiBaseUrl: string;
  deviceMode?: 'mobile' | 'desktop';
  onLoadStateChange?: (loading: boolean) => void;
}

export const LivePreviewWebView: React.FC<LivePreviewWebViewProps> = ({
  portfolio,
  apiBaseUrl,
  deviceMode = 'mobile',
  onLoadStateChange,
}) => {
  const webRef = useRef<WebView>(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState('');
  const origin = getApiOrigin(apiBaseUrl);

  const buildInjection = useCallback(
    (p: Partial<Portfolio>) => {
      const safeJson = JSON.stringify(p).replace(/</g, '\\u003c');
      return `
        (function() {
          var payload = ${safeJson};
          window.__PP_LIVE_PORTFOLIO__ = payload;
          var msg = JSON.stringify({ type: 'live-preview', portfolio: payload });
          window.postMessage(msg, '*');
          window.dispatchEvent(new MessageEvent('message', { data: msg }));
        })();
        true;
      `;
    },
    []
  );

  useEffect(() => {
    if (!initialLoading && !error && webRef.current) {
      webRef.current.injectJavaScript(buildInjection(portfolio));
    }
  }, [portfolio, initialLoading, error, buildInjection]);

  const reload = () => {
    setError('');
    setInitialLoading(true);
    onLoadStateChange?.(true);
    webRef.current?.reload();
  };

  return (
    <View style={styles.container}>
      <WebView
        key={deviceMode}
        ref={webRef}
        source={{ uri: `${origin}/preview/live` }}
        style={styles.webview}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        scalesPageToFit={deviceMode === 'desktop'}
        injectedJavaScriptBeforeContentLoaded={buildInjection(portfolio)}
        onLoadStart={() => {
          onLoadStateChange?.(true);
        }}
        onLoadEnd={() => {
          setInitialLoading(false);
          onLoadStateChange?.(false);
          webRef.current?.injectJavaScript(buildInjection(portfolio));
        }}
        onError={(e) => {
          setInitialLoading(false);
          onLoadStateChange?.(false);
          setError(e.nativeEvent.description || 'Could not load live preview from the server.');
        }}
        onHttpError={(e) => {
          if (e.nativeEvent.statusCode >= 500) {
            setInitialLoading(false);
            onLoadStateChange?.(false);
            setError(`Preview server returned HTTP ${e.nativeEvent.statusCode}. Make sure portfolio-web is built and backend is running.`);
          }
        }}
        onMessage={(_event: WebViewMessageEvent) => {
          // reserved for future messages from preview iframe
        }}
      />
      {initialLoading && !error ? (
        <View style={styles.overlay} pointerEvents="none">
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Rendering your live portfolio…</Text>
        </View>
      ) : null}
      {error ? (
        <View style={styles.overlay}>
          <Text style={styles.errorTitle}>Preview unavailable</Text>
          <Text style={styles.errorText}>{error}</Text>
          <Button title="Retry" onPress={reload} icon="refresh-outline" style={{ marginTop: 16 }} />
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white, position: 'relative' },
  webview: { flex: 1, backgroundColor: COLORS.white },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },
  loadingText: { marginTop: 14, color: COLORS.textSecondary, fontSize: 14, fontWeight: '500' },
  errorTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  errorText: { fontSize: 13.5, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20 },
});

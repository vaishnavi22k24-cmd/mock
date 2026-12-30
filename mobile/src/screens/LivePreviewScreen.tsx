import React, { useEffect, useState } from 'react';
import { Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Portfolio, RootStackParamList } from '../types';
import { COLORS, RADIUS } from '../theme';
import { Header } from '../components/Header';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { LoadingView } from '../components/LoadingView';
import { EmptyState } from '../components/EmptyState';
import { LivePreviewWebView } from '../components/LivePreviewWebView';
import { portfolioService } from '../services/portfolioService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { buildPublicUrl } from '../utils/formatting';

type Props = NativeStackScreenProps<RootStackParamList, 'LivePreview'>;

export const LivePreviewScreen: React.FC<Props> = ({ route, navigation }) => {
  const { apiBaseUrl } = useAuth();
  const { showToast } = useToast();
  const { portfolio: initialPortfolio, portfolioId, templateKey, isDraftPreview } = route.params || {};

  const [portfolio, setPortfolio] = useState<Portfolio | null>(initialPortfolio || null);
  const [loading, setLoading] = useState(!initialPortfolio && Boolean(portfolioId));
  const [error, setError] = useState('');
  const [deviceMode, setDeviceMode] = useState<'mobile' | 'desktop'>('mobile');
  const [reloadKey, setReloadKey] = useState(0);

  const loadPortfolio = async (forceFromServer = false) => {
    if (!portfolioId || (!forceFromServer && portfolio)) {
      if (portfolio) {
        setReloadKey((k) => k + 1);
        return;
      }
      if (!portfolioId) {
        setError('No portfolio data provided for preview.');
        setLoading(false);
        return;
      }
    }
    if (!portfolio) setLoading(true);
    setError('');
    try {
      const res = await portfolioService.getById(portfolioId);
      setPortfolio(res.portfolio);
      setReloadKey((k) => k + 1);
    } catch (err) {
      if (!portfolio) setError(getErrorMessage(err, 'Could not load portfolio for live preview.'));
      else showToast(getErrorMessage(err, 'Could not refresh portfolio preview.'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!portfolio && portfolioId) {
      loadPortfolio();
    } else if (!portfolio && templateKey) {
      setPortfolio({
        _id: 'template-preview',
        title: templateKey,
        slug: 'preview',
        status: 'draft',
        category: 'Software Developer',
        selectedTemplate: templateKey,
        personalInformation: { fullName: 'Your Name', professionalTitle: 'Creative Professional' },
        skills: [],
        education: [],
        experience: [],
        projects: [],
        certifications: [],
        achievements: [],
        contactInformation: {},
        customization: {} as Portfolio['customization'],
      });
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [portfolioId]);

  const isPublished = portfolio?.status === 'published' && Boolean(portfolio?.slug);
  const publicUrl = portfolio ? portfolio.publicUrl || buildPublicUrl(portfolio.slug, apiBaseUrl) : '';

  const shareLink = async () => {
    if (!isPublished || !publicUrl) {
      showToast('Publish your portfolio first to get a public link you can share.', 'info', 4000);
      return;
    }
    try {
      await Share.share({ message: `Check out my portfolio "${portfolio?.title}"! ${publicUrl}`, url: publicUrl });
    } catch {
      showToast('Could not share link.', 'error');
    }
  };

  return (
    <View style={styles.root}>
      <Header
        title="Live Preview"
        subtitle={portfolio ? `${portfolio.title} · ${deviceMode === 'mobile' ? 'Mobile' : 'Desktop'} view` : 'Portfolio preview'}
        onBack={() => navigation.goBack()}
        rightIcon="refresh-outline"
        onRightPress={() => {
          if (portfolioId && !isDraftPreview) {
            loadPortfolio(true);
          } else {
            setReloadKey((k) => k + 1);
          }
        }}
      />

      {loading ? (
        <LoadingView message="Preparing live preview…" />
      ) : error || !portfolio ? (
        <View style={{ padding: 24 }}>
          <EmptyState icon="eye-off-outline" title="Preview unavailable" description={error || 'Portfolio data could not be loaded.'} />
          <Button title="Retry" onPress={() => loadPortfolio(true)} variant="outline" fullWidth />
        </View>
      ) : (
        <>
          <View style={styles.toolbar}>
            <View style={styles.statusWrap}>
              <Badge label={isPublished ? 'Published' : 'Draft Preview'} variant={isPublished ? 'success' : 'warning'} />
            </View>
            <View style={styles.switchWrap}>
              <TouchableOpacity
                onPress={() => setDeviceMode('mobile')}
                style={[styles.modeBtn, deviceMode === 'mobile' && styles.modeBtnActive]}
              >
                <Ionicons name="phone-portrait-outline" size={14} color={deviceMode === 'mobile' ? COLORS.white : COLORS.textSecondary} />
                <Text style={[styles.modeText, deviceMode === 'mobile' && { color: COLORS.white }]}>Mobile</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setDeviceMode('desktop')}
                style={[styles.modeBtn, deviceMode === 'desktop' && styles.modeBtnActive]}
              >
                <Ionicons name="desktop-outline" size={14} color={deviceMode === 'desktop' ? COLORS.white : COLORS.textSecondary} />
                <Text style={[styles.modeText, deviceMode === 'desktop' && { color: COLORS.white }]}>Desktop</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity onPress={shareLink} style={styles.iconAction}>
              <Ionicons name="share-social-outline" size={20} color={COLORS.primary} />
            </TouchableOpacity>
          </View>

          {!isPublished ? (
            <View style={styles.draftBanner}>
              <Ionicons name="information-circle-outline" size={15} color="#92400E" />
              <Text style={styles.draftBannerText}>Private draft preview — only you can see this. Publish to get a public URL.</Text>
            </View>
          ) : null}

          <View style={styles.previewBox}>
            <LivePreviewWebView
              key={`${deviceMode}-${reloadKey}`}
              portfolio={portfolio}
              apiBaseUrl={apiBaseUrl}
              deviceMode={deviceMode}
            />
          </View>

          <View style={styles.footer}>
            {isPublished ? (
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Button
                    title="Open Public Page"
                    onPress={() => navigation.navigate('PublicPortfolioViewer', { url: publicUrl, title: portfolio.title })}
                    variant="outline"
                    icon="globe-outline"
                    fullWidth
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Button title="Share Link" onPress={shareLink} icon="share-outline" fullWidth />
                </View>
              </View>
            ) : (
              <Button
                title="Customize Design"
                onPress={() =>
                  portfolio._id !== 'preview-draft' && portfolio._id !== 'template-preview'
                    ? navigation.navigate('Customization', { portfolioId: portfolio._id, portfolio })
                    : showToast('Save your portfolio first to customize and publish it.', 'info')
                }
                icon="color-palette-outline"
                fullWidth
              />
            )}
          </View>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 9, backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.borderLight, gap: 8 },
  statusWrap: { flexShrink: 1 },
  switchWrap: { flexDirection: 'row', backgroundColor: COLORS.background, borderRadius: RADIUS.sm, padding: 3, borderWidth: 1, borderColor: COLORS.border },
  modeBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 6, gap: 4 },
  modeBtnActive: { backgroundColor: COLORS.primary },
  modeText: { fontSize: 11.5, fontWeight: '700', color: COLORS.textSecondary, marginLeft: 3 },
  iconAction: { padding: 6 },
  draftBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.warningLight, paddingHorizontal: 12, paddingVertical: 7, gap: 6 },
  draftBannerText: { fontSize: 11.5, color: '#92400E', flex: 1 },
  previewBox: { flex: 1, backgroundColor: COLORS.white },
  footer: { padding: 12, backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.borderLight },
});

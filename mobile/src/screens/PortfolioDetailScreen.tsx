import React, { useCallback, useState } from 'react';
import { Image, Linking, RefreshControl, ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import Clipboard from '@react-native-clipboard/clipboard';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Portfolio, PortfolioAnalytics, RootStackParamList } from '../types';
import { COLORS, RADIUS } from '../theme';
import { Header } from '../components/Header';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { LoadingView } from '../components/LoadingView';
import { EmptyState } from '../components/EmptyState';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { portfolioService } from '../services/portfolioService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getTemplateImage } from '../utils/templateImages';
import { buildPublicUrl, formatNumber, timeAgo } from '../utils/formatting';

type Props = NativeStackScreenProps<RootStackParamList, 'PortfolioDetail'>;

export const PortfolioDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const { portfolioId } = route.params;
  const { apiBaseUrl } = useAuth();
  const { showToast } = useToast();

  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [analytics, setAnalytics] = useState<PortfolioAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmUnpublish, setConfirmUnpublish] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [publishError, setPublishError] = useState('');

  const load = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      setError('');
      try {
        const res = await portfolioService.getById(portfolioId);
        setPortfolio(res.portfolio);
        setAnalytics(res.analytics);
      } catch (err) {
        setError(getErrorMessage(err, 'Unable to load portfolio details.'));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [portfolioId]
  );

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const publicUrl = portfolio ? portfolio.publicUrl || buildPublicUrl(portfolio.slug, apiBaseUrl) : '';
  const isPublished = portfolio?.status === 'published';

  const handlePublish = async () => {
    if (!portfolio) return;
    setBusy(true);
    setPublishError('');
    try {
      const res = await portfolioService.publish(portfolio._id);
      setPortfolio({ ...res.portfolio, publicUrl: res.publicUrl });
      showToast('Portfolio is now live! Share your link with anyone.', 'success', 4000);
      load(true);
    } catch (err) {
      const msg = getErrorMessage(err, 'Could not publish portfolio.');
      setPublishError(msg);
      showToast(msg, 'error', 7000);
    } finally {
      setBusy(false);
    }
  };

  const handleUnpublish = async () => {
    setBusy(true);
    try {
      const updated = await portfolioService.unpublish(portfolioId);
      setPortfolio(updated);
      setConfirmUnpublish(false);
      showToast('Portfolio unpublished. Public URL is now offline.', 'info');
      load(true);
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not unpublish portfolio.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    try {
      await portfolioService.remove(portfolioId);
      setConfirmDelete(false);
      showToast('Portfolio deleted.', 'success');
      navigation.goBack();
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not delete portfolio.'), 'error');
      setBusy(false);
    }
  };

  const copyLink = () => {
    Clipboard.setString(publicUrl);
    showToast('Public link copied!', 'success');
  };

  const shareLink = async () => {
    try {
      await Share.share({
        title: portfolio?.title,
        message: `Check out my portfolio "${portfolio?.title}" — ${publicUrl}`,
        url: publicUrl,
      });
    } catch {
      showToast('Could not open share sheet.', 'error');
    }
  };

  return (
    <View style={styles.root}>
      <Header title="Portfolio Details" onBack={() => navigation.goBack()} />

      {loading ? (
        <LoadingView message="Loading portfolio…" />
      ) : error || !portfolio ? (
        <View style={{ padding: 24 }}>
          <EmptyState icon="folder-open-outline" title="Portfolio not found" description={error} />
          <Button title="Retry" onPress={() => load()} variant="outline" fullWidth />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} colors={[COLORS.primary]} />}
        >
          <View style={styles.heroCard}>
            <Image source={getTemplateImage(portfolio.selectedTemplate)} style={styles.heroImage} resizeMode="cover" />
            <View style={styles.heroBody}>
              <View style={styles.badgeRow}>
                <Badge label={portfolio.status} />
                <Text style={styles.categoryText}>{portfolio.category}</Text>
              </View>
              <Text style={styles.title}>{portfolio.title}</Text>
              <Text style={styles.subtitle}>{portfolio.professionalTitle || portfolio.personalInformation?.professionalTitle || 'Portfolio Website'}</Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{formatNumber(analytics?.views ?? portfolio.views ?? 0)}</Text>
              <Text style={styles.statLabel}>Views</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{formatNumber(analytics?.uniqueVisitors ?? 0)}</Text>
              <Text style={styles.statLabel}>Unique Visitors</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statNum, { fontSize: 14 }]}>{analytics?.lastViewedAt ? timeAgo(analytics.lastViewedAt) : 'Never'}</Text>
              <Text style={styles.statLabel}>Last Viewed</Text>
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name={isPublished ? 'globe-outline' : 'lock-closed-outline'} size={20} color={isPublished ? COLORS.success : COLORS.warning} />
              <Text style={styles.cardTitle}>{isPublished ? 'Public Portfolio Link (Live)' : 'Public Link (Inactive While Draft)'}</Text>
            </View>
            <Text style={styles.urlText} selectable>
              {publicUrl}
            </Text>
            <Text style={styles.slugHint}>Slug: /{portfolio.slug} · Updated {timeAgo(portfolio.updatedAt)}</Text>
            {isPublished ? (
              <View style={styles.linkActionsRow}>
                <Button title="Copy" onPress={copyLink} variant="light" size="sm" icon="copy-outline" style={{ flex: 1, marginRight: 6 }} />
                <Button title="Share" onPress={shareLink} variant="light" size="sm" icon="share-social-outline" style={{ flex: 1, marginRight: 6 }} />
                <Button title="Browser" onPress={() => Linking.openURL(publicUrl).catch(() => showToast('Could not open browser', 'error'))} variant="light" size="sm" icon="open-outline" style={{ flex: 1 }} />
              </View>
            ) : null}
          </View>

          {publishError ? (
            <View style={styles.publishErrorBox}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <Ionicons name="alert-circle" size={19} color={COLORS.danger} />
                <Text style={styles.publishErrorTitle}>Portfolio isn't ready to publish</Text>
              </View>
              <Text style={styles.publishErrorText}>{publishError}</Text>
              <Button title="Open Wizard to Fix Missing Fields" onPress={() => navigation.navigate('PortfolioWizard', { portfolioId: portfolio._id })} size="sm" style={{ marginTop: 12 }} />
            </View>
          ) : null}

          <Text style={styles.sectionTitle}>Build & Customize</Text>
          <View style={styles.grid2}>
            <Button title="Edit Content" onPress={() => navigation.navigate('PortfolioWizard', { portfolioId: portfolio._id })} icon="create-outline" fullWidth style={{ flex: 1, marginRight: 8 }} />
            <Button title="Customize Design" onPress={() => navigation.navigate('Customization', { portfolioId: portfolio._id, portfolio })} icon="color-palette-outline" variant="secondary" fullWidth style={{ flex: 1 }} />
          </View>

          <View style={[styles.grid2, { marginTop: 10 }]}>
            <Button title="Live Preview" onPress={() => navigation.navigate('LivePreview', { portfolioId: portfolio._id, portfolio })} icon="eye-outline" variant="outline" fullWidth style={{ flex: 1, marginRight: 8 }} />
            <Button
              title="Analytics"
              onPress={() => navigation.navigate('Analytics', { portfolioId: portfolio._id, portfolioTitle: portfolio.title })}
              icon="bar-chart-outline"
              variant="outline"
              fullWidth
              style={{ flex: 1 }}
            />
          </View>

          <Text style={styles.sectionTitle}>Publishing</Text>
          {isPublished ? (
            <View>
              <Button
                title="View Public Website"
                onPress={() => navigation.navigate('PublicPortfolioViewer', { url: publicUrl, title: portfolio.title })}
                icon="globe-outline"
                size="lg"
                fullWidth
              />
              <View style={{ marginTop: 10 }}>
                <Button title="Unpublish (Make Private)" onPress={() => setConfirmUnpublish(true)} variant="dangerOutline" fullWidth icon="cloud-offline-outline" disabled={busy} />
              </View>
            </View>
          ) : (
            <Button title="Publish Portfolio" onPress={handlePublish} loading={busy} variant="success" size="lg" fullWidth icon="rocket-outline" />
          )}

          <View style={{ marginTop: 28 }}>
            <Button title="Delete Portfolio" onPress={() => setConfirmDelete(true)} variant="ghost" textStyle={{ color: COLORS.danger }} icon="trash-outline" fullWidth disabled={busy} />
          </View>
        </ScrollView>
      )}

      <ConfirmDialog
        visible={confirmUnpublish}
        title="Unpublish Portfolio?"
        message={`Visitors opening your link will no longer see your portfolio:\n${publicUrl}`}
        confirmLabel="Unpublish"
        destructive
        loading={busy}
        onConfirm={handleUnpublish}
        onCancel={() => setConfirmUnpublish(false)}
      />
      <ConfirmDialog
        visible={confirmDelete}
        title="Delete This Portfolio?"
        message={`"${portfolio?.title}" and all its analytics data will be permanently deleted.`}
        confirmLabel="Delete Forever"
        destructive
        loading={busy}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20, paddingBottom: 40 },
  heroCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.borderLight },
  heroImage: { width: '100%', height: 165, backgroundColor: COLORS.primaryLight },
  heroBody: { padding: 16 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  categoryText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  title: { fontSize: 21, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 13.5, color: COLORS.textSecondary, marginTop: 4 },
  statsRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  statBox: { flex: 1, backgroundColor: COLORS.white, borderRadius: RADIUS.md, paddingVertical: 14, alignItems: 'center', borderWidth: 1, borderColor: COLORS.borderLight },
  statNum: { fontSize: 21, fontWeight: '800', color: COLORS.text },
  statLabel: { fontSize: 11.5, color: COLORS.textSecondary, marginTop: 4 },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 16, marginTop: 12, borderWidth: 1, borderColor: COLORS.borderLight },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  cardTitle: { fontSize: 14.5, fontWeight: '700', color: COLORS.text },
  urlText: { fontSize: 13, color: COLORS.primary, fontWeight: '600', lineHeight: 19 },
  slugHint: { fontSize: 11.5, color: COLORS.muted, marginTop: 6 },
  linkActionsRow: { flexDirection: 'row', marginTop: 12 },
  publishErrorBox: { backgroundColor: COLORS.dangerLight, borderRadius: RADIUS.lg, padding: 14, marginTop: 14, borderWidth: 1, borderColor: '#FAD2D3' },
  publishErrorTitle: { fontSize: 14, fontWeight: '800', color: COLORS.danger },
  publishErrorText: { fontSize: 13, color: '#7F1D1D', lineHeight: 20 },
  sectionTitle: { fontSize: 15.5, fontWeight: '800', color: COLORS.text, marginTop: 24, marginBottom: 12 },
  grid2: { flexDirection: 'row' },
});

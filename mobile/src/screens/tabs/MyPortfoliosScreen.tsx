import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { MainTabParamList, Portfolio, RootStackParamList } from '../../types';
import { COLORS, RADIUS } from '../../theme';
import { useAuth } from '../../context/AuthContext';
import { portfolioService } from '../../services/portfolioService';
import { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { PortfolioCard } from '../../components/PortfolioCard';
import { Input } from '../../components/Input';
import { Chip } from '../../components/Chip';
import { EmptyState } from '../../components/EmptyState';
import { LoadingView } from '../../components/LoadingView';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Button } from '../../components/Button';

type StatusFilter = 'all' | 'published' | 'draft';

export const MyPortfoliosScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<MainTabParamList, 'MyPortfolios'>>();
  const insets = useSafeAreaInsets();
  const { apiBaseUrl } = useAuth();
  const { showToast } = useToast();

  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(route.params?.statusFilter || 'all');
  const [search, setSearch] = useState('');
  const [counts, setCounts] = useState({ all: 0, published: 0, draft: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<Portfolio | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [unpublishTarget, setUnpublishTarget] = useState<Portfolio | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const loadPortfolios = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      setError('');
      try {
        const [filteredRes, summaryRes] = await Promise.all([
          portfolioService.list({
            limit: 100,
            status: statusFilter === 'all' ? undefined : statusFilter,
            search: search.trim() || undefined,
          }),
          portfolioService.list({ limit: 1 }),
        ]);
        setPortfolios(filteredRes.portfolios);
        setCounts({
          all: summaryRes.stats.total ?? 0,
          published: summaryRes.stats.published ?? 0,
          draft: summaryRes.stats.drafts ?? 0,
        });
      } catch (err) {
        setError(getErrorMessage(err, 'Unable to load portfolios.'));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [statusFilter, search]
  );

  useFocusEffect(
    useCallback(() => {
      loadPortfolios();
    }, [loadPortfolios])
  );

  React.useEffect(() => {
    if (route.params?.statusFilter) {
      setStatusFilter(route.params.statusFilter);
    }
  }, [route.params?.statusFilter]);

  const publicUrlFor = (p: Portfolio) => p.publicUrl || `${apiBaseUrl.replace(/\/api$/, '')}/portfolio/${p.slug}`;

  const handlePublishToggle = async (p: Portfolio) => {
    if (p.status === 'published') {
      setUnpublishTarget(p);
      return;
    }
    setActionLoadingId(p._id);
    try {
      const res = await portfolioService.publish(p._id);
      showToast('Portfolio published! Your link is now live.', 'success');
      setPortfolios((prev) => prev.map((item) => (item._id === p._id ? res.portfolio : item)));
      loadPortfolios(true);
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not publish portfolio.'), 'error', 6500);
    } finally {
      setActionLoadingId(null);
    }
  };

  const confirmUnpublish = async () => {
    if (!unpublishTarget) return;
    setActionLoadingId(unpublishTarget._id);
    try {
      const updated = await portfolioService.unpublish(unpublishTarget._id);
      setPortfolios((prev) => prev.map((item) => (item._id === updated._id ? updated : item)));
      showToast('Portfolio unpublished. Public link is now private.', 'info');
      setUnpublishTarget(null);
      loadPortfolios(true);
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not unpublish portfolio.'), 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await portfolioService.remove(deleteTarget._id);
      showToast('Portfolio deleted permanently.', 'success');
      setDeleteTarget(null);
      loadPortfolios(true);
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not delete portfolio.'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const sharePortfolio = async (p: Portfolio) => {
    const url = publicUrlFor(p);
    try {
      await Share.share({
        title: p.title,
        message: `Check out my ${p.category} portfolio "${p.title}" built with PortfolioPilot:\n${url}`,
        url,
      });
    } catch {
      showToast('Unable to open share sheet.', 'error');
    }
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <View>
            <Text style={styles.title}>My Portfolios</Text>
            <Text style={styles.subtitle}>Manage, publish and share your portfolio websites.</Text>
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('PortfolioWizard', {})}>
            <Ionicons name="add" size={24} color={COLORS.white} />
          </TouchableOpacity>
        </View>

        <View style={{ marginTop: 14 }}>
          <Input
            value={search}
            onChangeText={setSearch}
            placeholder="Search by title, role or category…"
            leftIcon="search-outline"
            rightElement={
              search ? (
                <TouchableOpacity onPress={() => setSearch('')}>
                  <Ionicons name="close-circle" size={18} color={COLORS.muted} />
                </TouchableOpacity>
              ) : undefined
            }
            style={{ marginBottom: 0 }}
          />
        </View>

        <View style={styles.filterRow}>
          {(
            [
              { key: 'all', label: `All (${counts.all})` },
              { key: 'published', label: `Published (${counts.published})` },
              { key: 'draft', label: `Drafts (${counts.draft})` },
            ] as const
          ).map((f) => (
            <Chip
              key={f.key}
              label={f.label}
              selected={statusFilter === f.key}
              onPress={() => setStatusFilter(f.key)}
              style={{ marginRight: 8 }}
            />
          ))}
        </View>
      </View>

      {loading ? (
        <LoadingView message="Loading your portfolios…" />
      ) : error ? (
        <View style={{ padding: 24 }}>
          <EmptyState icon="cloud-offline-outline" title="Could not load portfolios" description={error} />
          <Button title="Retry" onPress={() => loadPortfolios()} variant="outline" fullWidth />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadPortfolios(true)} colors={[COLORS.primary]} />}
        >
          {portfolios.length === 0 ? (
            <EmptyState
              icon="folder-open-outline"
              title={search || statusFilter !== 'all' ? 'No matching portfolios' : 'No portfolios yet'}
              description={
                search || statusFilter !== 'all'
                  ? 'Try adjusting your search query or status filter.'
                  : 'Create your first portfolio with our guided 9-step builder and publish it to the web.'
              }
              actionLabel={search || statusFilter !== 'all' ? undefined : 'Create Portfolio'}
              onAction={search || statusFilter !== 'all' ? undefined : () => navigation.navigate('PortfolioWizard', {})}
              secondaryLabel={search || statusFilter !== 'all' ? 'Clear Filters' : undefined}
              onSecondary={
                search || statusFilter !== 'all'
                  ? () => {
                      setSearch('');
                      setStatusFilter('all');
                    }
                  : undefined
              }
            />
          ) : (
            portfolios.map((p) => (
              <PortfolioCard
                key={p._id}
                portfolio={p}
                onPress={() => navigation.navigate('PortfolioDetail', { portfolioId: p._id })}
                onEdit={() => navigation.navigate('PortfolioWizard', { portfolioId: p._id })}
                onCustomize={() => navigation.navigate('Customization', { portfolioId: p._id, portfolio: p })}
                onPreview={() =>
                  p.status === 'published'
                    ? navigation.navigate('PublicPortfolioViewer', { url: publicUrlFor(p), title: p.title })
                    : navigation.navigate('LivePreview', { portfolioId: p._id, portfolio: p })
                }
                onPublishToggle={() => handlePublishToggle(p)}
                onShare={p.status === 'published' ? () => sharePortfolio(p) : undefined}
                onAnalytics={() => navigation.navigate('Analytics', { portfolioId: p._id, portfolioTitle: p.title })}
                onDelete={() => setDeleteTarget(p)}
              />
            ))
          )}
        </ScrollView>
      )}

      <ConfirmDialog
        visible={Boolean(unpublishTarget)}
        title="Unpublish Portfolio?"
        message={`Your public link will stop working immediately:\n${unpublishTarget ? publicUrlFor(unpublishTarget) : ''}\n\nYou can republish anytime.`}
        confirmLabel="Unpublish"
        onConfirm={confirmUnpublish}
        onCancel={() => setUnpublishTarget(null)}
        loading={Boolean(unpublishTarget && actionLoadingId === unpublishTarget._id)}
      />

      <ConfirmDialog
        visible={Boolean(deleteTarget)}
        title="Delete Portfolio?"
        message={`"${deleteTarget?.title}" and its analytics will be permanently deleted. This action cannot be undone.`}
        confirmLabel="Delete Permanently"
        destructive
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 6 },
  headerTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 26, fontWeight: '800', color: COLORS.text, letterSpacing: -0.4 },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4 },
  addBtn: { width: 42, height: 42, borderRadius: 14, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  filterRow: { flexDirection: 'row', marginTop: 12, marginBottom: 6 },
  list: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 30, flexGrow: 1 },
});

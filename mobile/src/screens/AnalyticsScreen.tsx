import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { PortfolioAnalytics, RootStackParamList } from '../types';
import { COLORS, RADIUS } from '../theme';
import { Header } from '../components/Header';
import { LoadingView } from '../components/LoadingView';
import { EmptyState } from '../components/EmptyState';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { portfolioService } from '../services/portfolioService';
import { getErrorMessage } from '../services/api';
import { formatNumber, timeAgo } from '../utils/formatting';

type Props = NativeStackScreenProps<RootStackParamList, 'Analytics'>;

export const AnalyticsScreen: React.FC<Props> = ({ route, navigation }) => {
  const { portfolioId, portfolioTitle } = route.params;
  const [analytics, setAnalytics] = useState<PortfolioAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      setError('');
      try {
        const data = await portfolioService.analytics(portfolioId);
        setAnalytics(data);
      } catch (err) {
        setError(getErrorMessage(err, 'Unable to load analytics.'));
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

  const daily = analytics?.dailyViews || [];
  const maxViews = Math.max(1, ...daily.map((d) => d.views || 0));

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Header title="Portfolio Analytics" subtitle={portfolioTitle || 'Visitor insights'} onBack={() => navigation.goBack()} />
      {loading ? (
        <LoadingView message="Loading analytics…" />
      ) : error ? (
        <View style={{ padding: 24 }}>
          <EmptyState icon="bar-chart-outline" title="Analytics unavailable" description={error} />
          <Button title="Retry" onPress={() => load()} variant="outline" fullWidth />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} colors={[COLORS.primary]} />}
        >
          {analytics?.status ? (
            <View style={{ marginBottom: 14 }}>
              <Badge label={analytics.status || 'draft'} />
            </View>
          ) : null}

          <View style={styles.metricsRow}>
            <View style={[styles.metricCard, { backgroundColor: COLORS.primary }]}>
              <Ionicons name="eye-outline" size={22} color={COLORS.white} />
              <Text style={styles.metricNumWhite}>{formatNumber(analytics?.views)}</Text>
              <Text style={styles.metricLabelWhite}>Total Views</Text>
            </View>
            <View style={[styles.metricCard, { backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.borderLight }]}>
              <Ionicons name="people-outline" size={22} color={COLORS.success} />
              <Text style={styles.metricNum}>{formatNumber(analytics?.uniqueVisitors)}</Text>
              <Text style={styles.metricLabel}>Unique Visitors</Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Last Visitor Activity</Text>
            <View style={styles.rowInfo}>
              <Ionicons name="time-outline" size={18} color={COLORS.primary} />
              <Text style={styles.rowInfoText}>{analytics?.lastViewedAt ? timeAgo(analytics.lastViewedAt) : 'No visitors recorded yet'}</Text>
            </View>
            {analytics?.publicUrl ? (
              <Text style={styles.urlText} selectable>
                {analytics.publicUrl}
              </Text>
            ) : null}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Daily Views (Last 14 Days)</Text>
            {daily.length === 0 ? (
              <View style={styles.noChartBox}>
                <Ionicons name="trending-up-outline" size={30} color={COLORS.muted} />
                <Text style={styles.noChartText}>Share your published link to start collecting visitor views. Daily breakdown appears after visits.</Text>
              </View>
            ) : (
              <View style={styles.chartWrap}>
                {daily.map((d, idx) => {
                  const pct = Math.max(4, Math.round(((d.views || 0) / maxViews) * 100));
                  return (
                    <View key={`${d.date}-${idx}`} style={styles.barCol}>
                      <Text style={styles.barValue}>{d.views}</Text>
                      <View style={styles.barTrack}>
                        <View style={[styles.barFill, { height: `${pct}%` }]} />
                      </View>
                      <Text style={styles.barLabel}>{String(d.date || '').slice(5)}</Text>
                    </View>
                  );
                })}
              </View>
            )}
          </View>

          <Button
            title="Open Public Portfolio"
            onPress={() =>
              analytics?.publicUrl && navigation.navigate('PublicPortfolioViewer', { url: analytics.publicUrl, title: portfolioTitle })
            }
            disabled={!analytics?.publicUrl}
            icon="open-outline"
            variant="outline"
            fullWidth
          />
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  content: { padding: 20 },
  metricsRow: { flexDirection: 'row', gap: 12, marginBottom: 14 },
  metricCard: { flex: 1, borderRadius: RADIUS.lg, padding: 18 },
  metricNumWhite: { color: COLORS.white, fontSize: 30, fontWeight: '800', marginTop: 10 },
  metricLabelWhite: { color: 'rgba(255,255,255,0.88)', fontSize: 13, fontWeight: '600', marginTop: 3 },
  metricNum: { color: COLORS.text, fontSize: 30, fontWeight: '800', marginTop: 10 },
  metricLabel: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '600', marginTop: 3 },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: COLORS.borderLight },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  rowInfo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowInfoText: { fontSize: 14, color: COLORS.text, fontWeight: '600' },
  urlText: { fontSize: 12, color: COLORS.primary, marginTop: 10 },
  noChartBox: { alignItems: 'center', paddingVertical: 20 },
  noChartText: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20, marginTop: 10 },
  chartWrap: { flexDirection: 'row', alignItems: 'flex-end', height: 160, justifyContent: 'space-between', gap: 4 },
  barCol: { flex: 1, alignItems: 'center', height: '100%' },
  barValue: { fontSize: 9, color: COLORS.textSecondary, marginBottom: 4, fontWeight: '600' },
  barTrack: { flex: 1, width: '100%', justifyContent: 'flex-end', backgroundColor: COLORS.background, borderRadius: 4, overflow: 'hidden' },
  barFill: { width: '100%', backgroundColor: COLORS.primary, borderRadius: 4 },
  barLabel: { fontSize: 8, color: COLORS.muted, marginTop: 5 },
});

import React, { useCallback, useState } from 'react';
import { Image, RefreshControl, ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Portfolio, PortfolioStats, ProfileCompletion, RootStackParamList, TemplateItem } from '../../types';
import { COLORS, RADIUS } from '../../theme';
import { useAuth } from '../../context/AuthContext';
import { portfolioService } from '../../services/portfolioService';
import { userService } from '../../services/userService';
import { templateService } from '../../services/templateService';
import { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { ProgressBar } from '../../components/ProgressBar';
import { PortfolioCard } from '../../components/PortfolioCard';
import { LoadingView } from '../../components/LoadingView';
import { EmptyState } from '../../components/EmptyState';
import { getTemplateImage } from '../../utils/templateImages';
import { formatNumber, getInitials } from '../../utils/formatting';

export const DashboardScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const { user, apiBaseUrl } = useAuth();
  const { showToast } = useToast();

  const [stats, setStats] = useState<PortfolioStats>({ total: 0, published: 0, drafts: 0, views: 0 });
  const [recent, setRecent] = useState<Portfolio[]>([]);
  const [completion, setCompletion] = useState<ProfileCompletion | null>(null);
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError('');
      try {
        const [statsRes, profileRes, templatesRes] = await Promise.allSettled([
          portfolioService.stats(),
          userService.getProfile(),
          templateService.list(),
        ]);

        if (statsRes.status === 'fulfilled') {
          setStats(statsRes.value.stats);
          setRecent(statsRes.value.recentlyEdited);
        }
        if (profileRes.status === 'fulfilled') {
          setCompletion(profileRes.value.profileCompletion);
        }
        if (templatesRes.status === 'fulfilled') {
          setTemplates(templatesRes.value.slice(0, 6));
        }

        if (statsRes.status === 'rejected') {
          setError(getErrorMessage(statsRes.reason, 'Could not load dashboard data.'));
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const firstName = (user?.name || 'Creator').split(' ')[0];
  const avatarUri = user?.profileImage ? (user.profileImage.startsWith('/') ? `${apiBaseUrl.replace(/\/api$/, '')}${user.profileImage}` : user.profileImage) : '';

  const sharePortfolio = async (p: Portfolio) => {
    const url = p.publicUrl || `${apiBaseUrl.replace(/\/api$/, '')}/portfolio/${p.slug}`;
    try {
      await Share.share({ message: `Check out my portfolio "${p.title}": ${url}`, url });
    } catch {
      showToast('Could not open share sheet.', 'error');
    }
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadData(true)} colors={[COLORS.primary]} tintColor={COLORS.primary} />}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>Hello, {firstName}!</Text>
            <Text style={styles.subGreeting}>Let’s build something professional today.</Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('MainTabs', { screen: 'Profile' })}
            style={styles.avatarBtn}
          >
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={styles.avatarImg} />
            ) : (
              <Text style={styles.avatarInitials}>{getInitials(user?.name)}</Text>
            )}
          </TouchableOpacity>
        </View>

        {error ? (
          <View style={styles.errorCard}>
            <Ionicons name="cloud-offline-outline" size={20} color={COLORS.danger} />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity onPress={() => loadData()} style={{ marginTop: 6 }}>
                <Text style={styles.retryText}>Tap to retry</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}

        <View style={styles.heroCard}>
          <View style={styles.heroDecor1} />
          <View style={styles.heroDecor2} />
          <View style={styles.heroTag}>
            <Ionicons name="sparkles" size={13} color={COLORS.white} />
            <Text style={styles.heroTagText}>PORTFOLIO BUILDER</Text>
          </View>
          <Text style={styles.heroTitle}>Turn your skills into a stunning portfolio website</Text>
          <Text style={styles.heroSub}>No code. 8 premium templates. Publish in minutes.</Text>
          <TouchableOpacity style={styles.heroCta} onPress={() => navigation.navigate('PortfolioWizard', {})} activeOpacity={0.9}>
            <Ionicons name="add-circle" size={20} color={COLORS.primary} />
            <Text style={styles.heroCtaText}>Create New Portfolio</Text>
            <Ionicons name="arrow-forward" size={16} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.statsGrid}>
          <StatBox label="Total" value={stats.total} icon="folder-outline" bg="#EFEDFF" color={COLORS.primary} onPress={() => navigation.navigate('MainTabs', { screen: 'MyPortfolios', params: { statusFilter: 'all' } })} />
          <StatBox label="Published" value={stats.published} icon="rocket-outline" bg="#E5F6EE" color={COLORS.success} onPress={() => navigation.navigate('MainTabs', { screen: 'MyPortfolios', params: { statusFilter: 'published' } })} />
          <StatBox label="Drafts" value={stats.drafts} icon="document-text-outline" bg="#FEF3C7" color={COLORS.warning} onPress={() => navigation.navigate('MainTabs', { screen: 'MyPortfolios', params: { statusFilter: 'draft' } })} />
          <StatBox label="Views" value={formatNumber(stats.views)} icon="eye-outline" bg="#E0F2FE" color="#0284C7" />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
        </View>
        <View style={styles.quickActions}>
          <QuickAction icon="add" label="Create New" color={COLORS.primary} bg={COLORS.primaryLight} onPress={() => navigation.navigate('PortfolioWizard', {})} />
          <QuickAction icon="grid-outline" label="My Portfolios" color="#0284C7" bg="#E0F2FE" onPress={() => navigation.navigate('MainTabs', { screen: 'MyPortfolios' })} />
          <QuickAction icon="color-palette-outline" label="Templates" color="#DB2777" bg="#FCE7F3" onPress={() => navigation.navigate('MainTabs', { screen: 'Templates' })} />
          <QuickAction icon="person-outline" label="My Profile" color={COLORS.success} bg={COLORS.successLight} onPress={() => navigation.navigate('MainTabs', { screen: 'Profile' })} />
        </View>

        {completion ? (
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Ionicons name="person-circle-outline" size={22} color={COLORS.primary} />
                <Text style={styles.cardTitle}>Profile Completion</Text>
              </View>
              <Text style={styles.percentText}>{completion.percentage}%</Text>
            </View>
            <ProgressBar progress={completion.percentage} />
            <View style={styles.checksGrid}>
              {(completion.checks || []).map((check, i) => (
                <View key={`${check.label}-${i}`} style={styles.checkItem}>
                  <Ionicons
                    name={check.done ? 'checkmark-circle' : 'ellipse-outline'}
                    size={15}
                    color={check.done ? COLORS.success : COLORS.muted}
                  />
                  <Text style={[styles.checkText, !check.done && { color: COLORS.textSecondary }]} numberOfLines={1}>
                    {check.label}
                  </Text>
                </View>
              ))}
            </View>
            {completion.percentage < 100 ? (
              <TouchableOpacity
                onPress={() => navigation.navigate('EditProfile')}
                style={styles.completeProfileLink}
              >
                <Text style={styles.completeProfileText}>Complete your profile</Text>
                <Ionicons name="chevron-forward" size={14} color={COLORS.primary} />
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Popular Templates</Text>
          <TouchableOpacity onPress={() => navigation.navigate('MainTabs', { screen: 'Templates' })}>
            <Text style={styles.seeAll}>See all</Text>
          </TouchableOpacity>
        </View>
        {templates.length > 0 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizList}>
            {templates.map((t) => (
              <TouchableOpacity
                key={t._id}
                style={styles.templateMiniCard}
                activeOpacity={0.88}
                onPress={() => navigation.navigate('TemplatePreview', { templateKey: t.templateKey, templateName: t.name })}
              >
                <Image source={getTemplateImage(t.templateKey, t.thumbnail)} style={styles.templateMiniImg} resizeMode="cover" />
                <View style={styles.templateMiniBody}>
                  <Text style={styles.templateMiniName} numberOfLines={1}>{t.name}</Text>
                  <Text style={styles.templateMiniCat}>{t.category}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        ) : null}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recently Edited</Text>
          {recent.length > 0 ? (
            <TouchableOpacity onPress={() => navigation.navigate('MainTabs', { screen: 'MyPortfolios' })}>
              <Text style={styles.seeAll}>View all</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {loading ? (
          <LoadingView message="Loading your portfolios…" />
        ) : recent.length === 0 ? (
          <View style={styles.emptyCard}>
            <EmptyState
              icon="rocket-outline"
              title="No portfolios yet"
              description="Create your first professional portfolio and publish it to a shareable link in minutes."
              actionLabel="Create Portfolio"
              onAction={() => navigation.navigate('PortfolioWizard', {})}
              secondaryLabel="Browse Templates"
              onSecondary={() => navigation.navigate('MainTabs', { screen: 'Templates' })}
            />
          </View>
        ) : (
          recent.map((p) => (
            <PortfolioCard
              key={p._id}
              portfolio={p}
              compact
              onPress={() => navigation.navigate('PortfolioDetail', { portfolioId: p._id })}
              onEdit={() => navigation.navigate('PortfolioWizard', { portfolioId: p._id })}
              onPreview={() =>
                p.status === 'published'
                  ? navigation.navigate('PublicPortfolioViewer', {
                      url: p.publicUrl || `${apiBaseUrl.replace(/\/api$/, '')}/portfolio/${p.slug}`,
                      title: p.title,
                    })
                  : navigation.navigate('LivePreview', { portfolioId: p._id, portfolio: p })
              }
              onShare={p.status === 'published' ? () => sharePortfolio(p) : undefined}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
};

const StatBox: React.FC<{ label: string; value: string | number; icon: string; bg: string; color: string; onPress?: () => void }> = ({
  label,
  value,
  icon,
  bg,
  color,
  onPress,
}) => (
  <TouchableOpacity style={styles.statBox} onPress={onPress} disabled={!onPress} activeOpacity={0.85}>
    <View style={[styles.statIconWrap, { backgroundColor: bg }]}>
      <Ionicons name={icon} size={19} color={color} />
    </View>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </TouchableOpacity>
);

const QuickAction: React.FC<{ icon: string; label: string; color: string; bg: string; onPress: () => void }> = ({ icon, label, color, bg, onPress }) => (
  <TouchableOpacity style={styles.quickItem} onPress={onPress} activeOpacity={0.85}>
    <View style={[styles.quickIcon, { backgroundColor: bg }]}>
      <Ionicons name={icon} size={22} color={color} />
    </View>
    <Text style={styles.quickLabel}>{label}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20, paddingBottom: 32 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  greeting: { fontSize: 25, fontWeight: '800', color: COLORS.text, letterSpacing: -0.4 },
  subGreeting: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4 },
  avatarBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  avatarImg: { width: '100%', height: '100%' },
  avatarInitials: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  errorCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.dangerLight,
    borderRadius: RADIUS.md,
    padding: 12,
    marginBottom: 14,
    alignItems: 'flex-start',
  },
  errorText: { color: COLORS.danger, fontSize: 12.5, lineHeight: 18 },
  retryText: { color: COLORS.primary, fontWeight: '700', fontSize: 12 },
  heroCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 24,
    padding: 22,
    marginBottom: 20,
    overflow: 'hidden',
  },
  heroDecor1: { position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(255,255,255,0.08)', top: -60, right: -40 },
  heroDecor2: { position: 'absolute', width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.07)', bottom: -30, left: -30 },
  heroTag: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.18)', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 5, borderRadius: RADIUS.pill, gap: 5, marginBottom: 14 },
  heroTagText: { color: COLORS.white, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  heroTitle: { color: COLORS.white, fontSize: 21, fontWeight: '800', lineHeight: 27, letterSpacing: -0.3 },
  heroSub: { color: 'rgba(255,255,255,0.86)', fontSize: 13.5, marginTop: 8 },
  heroCta: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignSelf: 'flex-start',
    marginTop: 20,
    gap: 8,
  },
  heroCtaText: { color: COLORS.primary, fontWeight: '800', fontSize: 14 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 6 },
  statBox: { width: '48.5%', backgroundColor: COLORS.card, borderRadius: RADIUS.lg, padding: 14, borderWidth: 1, borderColor: COLORS.borderLight, flexGrow: 1 },
  statIconWrap: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  statValue: { fontSize: 23, fontWeight: '800', color: COLORS.text },
  statLabel: { fontSize: 12.5, color: COLORS.textSecondary, fontWeight: '500', marginTop: 2 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 20, marginBottom: 12 },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  seeAll: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  quickActions: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: COLORS.card, borderRadius: RADIUS.lg, padding: 14, borderWidth: 1, borderColor: COLORS.borderLight },
  quickItem: { alignItems: 'center', flex: 1 },
  quickIcon: { width: 48, height: 48, borderRadius: 15, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  quickLabel: { fontSize: 11.5, fontWeight: '600', color: COLORS.text, textAlign: 'center' },
  card: { backgroundColor: COLORS.card, borderRadius: RADIUS.lg, padding: 16, marginTop: 16, borderWidth: 1, borderColor: COLORS.borderLight },
  cardHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  cardTitle: { fontSize: 15.5, fontWeight: '700', color: COLORS.text },
  percentText: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  checksGrid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 12 },
  checkItem: { width: '50%', flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 4, paddingRight: 6 },
  checkText: { fontSize: 12, color: COLORS.text, flexShrink: 1 },
  completeProfileLink: { flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 4 },
  completeProfileText: { color: COLORS.primary, fontSize: 13, fontWeight: '700' },
  horizList: { paddingRight: 20, paddingVertical: 2 },
  templateMiniCard: { width: 190, backgroundColor: COLORS.card, borderRadius: RADIUS.md, overflow: 'hidden', marginRight: 12, borderWidth: 1, borderColor: COLORS.borderLight },
  templateMiniImg: { width: '100%', height: 110, backgroundColor: COLORS.primaryLight },
  templateMiniBody: { padding: 10 },
  templateMiniName: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  templateMiniCat: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  emptyCard: { backgroundColor: COLORS.card, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.borderLight },
});

import React, { useCallback, useState } from 'react';
import { Image, Modal, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { PortfolioStats, ProfileCompletion, RootStackParamList } from '../../types';
import { COLORS, RADIUS } from '../../theme';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { userService } from '../../services/userService';
import { getErrorMessage } from '../../services/api';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { ServerConfigModal } from '../../components/ServerConfigModal';
import { ProgressBar } from '../../components/ProgressBar';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { formatNumber, getInitials, resolveAssetUrl } from '../../utils/formatting';

export const ProfileScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const { user, logout, apiBaseUrl } = useAuth();
  const { showToast } = useToast();

  const [stats, setStats] = useState<PortfolioStats>({ total: 0, published: 0, drafts: 0, views: 0 });
  const [completion, setCompletion] = useState<ProfileCompletion | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const [logoutConfirm, setLogoutConfirm] = useState(false);
  const [serverModal, setServerModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const loadProfileData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const res = await userService.getProfile();
      setStats(res.stats);
      setCompletion(res.profileCompletion);
    } catch {
      // keep existing local user info on transient errors
    } finally {
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProfileData();
    }, [loadProfileData])
  );

  const handleDeleteAccount = async () => {
    if (!deletePassword) {
      setDeleteError('Enter your current password to confirm account deletion.');
      return;
    }
    if (deleteConfirmText.trim().toUpperCase() !== 'DELETE') {
      setDeleteError('Type DELETE in the confirmation field.');
      return;
    }
    setDeleteError('');
    setDeleting(true);
    try {
      await userService.deleteAccount({ password: deletePassword, confirmText: 'DELETE' });
      setDeleteModal(false);
      await logout('Your account has been permanently deleted.');
      navigation.reset({ index: 0, routes: [{ name: 'Auth' }] });
    } catch (err) {
      setDeleteError(getErrorMessage(err, 'Could not delete account.'));
    } finally {
      setDeleting(false);
    }
  };

  const avatarUri = resolveAssetUrl(user?.profileImage, apiBaseUrl);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadProfileData(true)} colors={[COLORS.primary]} />}
      >
        <Text style={styles.screenTitle}>Profile</Text>

        <View style={styles.profileCard}>
          <View style={styles.avatarCircle}>
            {avatarUri ? <Image source={{ uri: avatarUri }} style={styles.avatarImg} /> : <Text style={styles.avatarInitials}>{getInitials(user?.name)}</Text>}
          </View>
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          {user?.bio ? <Text style={styles.bio}>{user.bio}</Text> : <Text style={styles.bioMuted}>Add a short bio to complete your profile.</Text>}
          <View style={styles.editBtnWrap}>
            <Button title="Edit Profile" onPress={() => navigation.navigate('EditProfile')} variant="outline" size="sm" icon="create-outline" />
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCol}>
            <Text style={styles.statNum}>{stats.total}</Text>
            <Text style={styles.statLabel}>Portfolios</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCol}>
            <Text style={[styles.statNum, { color: COLORS.success }]}>{stats.published}</Text>
            <Text style={styles.statLabel}>Published</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCol}>
            <Text style={[styles.statNum, { color: COLORS.primary }]}>{formatNumber(stats.views)}</Text>
            <Text style={styles.statLabel}>Total Views</Text>
          </View>
        </View>

        {completion ? (
          <View style={styles.sectionCard}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardTitle}>Profile Completion</Text>
              <Text style={styles.percentText}>{completion.percentage}%</Text>
            </View>
            <ProgressBar progress={completion.percentage} />
            <View style={{ marginTop: 10 }}>
              {completion.checks.map((c, idx) => (
                <View key={`${c.label}-${idx}`} style={styles.checkRow}>
                  <Ionicons name={c.done ? 'checkmark-circle' : 'ellipse-outline'} size={17} color={c.done ? COLORS.success : COLORS.muted} />
                  <Text style={[styles.checkLabel, !c.done && { color: COLORS.textSecondary }]}>{c.label}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        <Text style={styles.groupLabel}>Account Settings</Text>
        <View style={styles.menuCard}>
          <MenuRow icon="person-outline" label="Edit Profile" subtitle="Name, email, bio and profile picture" onPress={() => navigation.navigate('EditProfile')} />
          <MenuRow icon="lock-closed-outline" label="Change Password" subtitle="Update your account password" onPress={() => navigation.navigate('ChangePassword')} />
          <MenuRow icon="color-palette-outline" label="Templates Gallery" subtitle="Explore all 8 portfolio templates" onPress={() => navigation.navigate('MainTabs', { screen: 'Templates' })} isLast={false} />
          <MenuRow icon="server-outline" label="Server Settings" subtitle={apiBaseUrl} onPress={() => setServerModal(true)} />
          <MenuRow icon="information-circle-outline" label="About PortfolioPilot" subtitle="Version 1.0.0 · Build 1" onPress={() => showToast('PortfolioPilot v1.0.0 — Your Skills. Your Story. Your Portfolio.', 'info', 4500)} isLast />
        </View>

        <View style={{ marginTop: 20 }}>
          <Button
            title="Log Out"
            onPress={() => setLogoutConfirm(true)}
            variant="light"
            fullWidth
            size="lg"
            icon="log-out-outline"
            style={{ borderColor: '#F8C9CB', backgroundColor: COLORS.dangerLight }}
            textStyle={{ color: COLORS.danger }}
          />
        </View>

        <TouchableOpacity
          onPress={() => {
            setDeletePassword('');
            setDeleteConfirmText('');
            setDeleteError('');
            setDeleteModal(true);
          }}
          style={styles.deleteAccountBtn}
        >
          <Ionicons name="trash-outline" size={16} color={COLORS.danger} />
          <Text style={styles.deleteAccountText}>Delete My Account</Text>
        </TouchableOpacity>
      </ScrollView>

      <ConfirmDialog
        visible={logoutConfirm}
        title="Log Out?"
        message="You will need to sign in again to manage and edit your portfolios."
        confirmLabel="Log Out"
        destructive
        onConfirm={async () => {
          setLogoutConfirm(false);
          await logout();
          navigation.reset({ index: 0, routes: [{ name: 'Auth' }] });
        }}
        onCancel={() => setLogoutConfirm(false)}
      />

      <ServerConfigModal visible={serverModal} onClose={() => setServerModal(false)} />

      <Modal visible={deleteModal} transparent animationType="fade" onRequestClose={() => setDeleteModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Ionicons name="warning" size={36} color={COLORS.danger} style={{ alignSelf: 'center' }} />
            <Text style={styles.modalTitle}>Delete Account Permanently?</Text>
            <Text style={styles.modalDesc}>
              This will permanently delete your account, all your portfolios, and all analytics data. This cannot be undone.
            </Text>
            <Input
              label="Your Password"
              value={deletePassword}
              onChangeText={setDeletePassword}
              secureTextEntry
              placeholder="Enter your password"
            />
            <Input
              label="Type DELETE to confirm"
              value={deleteConfirmText}
              onChangeText={setDeleteConfirmText}
              placeholder="DELETE"
              autoCapitalize="characters"
            />
            {deleteError ? <Text style={styles.modalError}>{deleteError}</Text> : null}
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
              <View style={{ flex: 1 }}>
                <Button title="Cancel" onPress={() => setDeleteModal(false)} variant="light" fullWidth disabled={deleting} />
              </View>
              <View style={{ flex: 1.2 }}>
                <Button title="Delete Forever" onPress={handleDeleteAccount} variant="danger" loading={deleting} fullWidth />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const MenuRow: React.FC<{ icon: string; label: string; subtitle?: string; onPress: () => void; isLast?: boolean }> = ({
  icon,
  label,
  subtitle,
  onPress,
  isLast,
}) => (
  <TouchableOpacity onPress={onPress} style={[styles.menuRow, isLast && { borderBottomWidth: 0 }]} activeOpacity={0.75}>
    <View style={styles.menuIcon}>
      <Ionicons name={icon} size={20} color={COLORS.primary} />
    </View>
    <View style={{ flex: 1 }}>
      <Text style={styles.menuLabel}>{label}</Text>
      {subtitle ? (
        <Text style={styles.menuSub} numberOfLines={1}>
          {subtitle}
        </Text>
      ) : null}
    </View>
    <Ionicons name="chevron-forward" size={18} color={COLORS.muted} />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20, paddingBottom: 34 },
  screenTitle: { fontSize: 26, fontWeight: '800', color: COLORS.text, marginBottom: 18, letterSpacing: -0.4 },
  profileCard: { backgroundColor: COLORS.card, borderRadius: RADIUS.xl, padding: 24, alignItems: 'center', borderWidth: 1, borderColor: COLORS.borderLight },
  avatarCircle: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: COLORS.primaryLight,
  },
  avatarImg: { width: '100%', height: '100%' },
  avatarInitials: { fontSize: 30, fontWeight: '800', color: COLORS.primary },
  name: { fontSize: 21, fontWeight: '800', color: COLORS.text },
  email: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4 },
  bio: { fontSize: 13.5, color: COLORS.text, textAlign: 'center', marginTop: 10, lineHeight: 20 },
  bioMuted: { fontSize: 13, color: COLORS.muted, textAlign: 'center', marginTop: 10, fontStyle: 'italic' },
  editBtnWrap: { marginTop: 16, minWidth: 150 },
  statsRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card, borderRadius: RADIUS.lg, paddingVertical: 18, marginTop: 14, borderWidth: 1, borderColor: COLORS.borderLight },
  statCol: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, height: 30, backgroundColor: COLORS.border },
  statNum: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  statLabel: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3 },
  sectionCard: { backgroundColor: COLORS.card, borderRadius: RADIUS.lg, padding: 16, marginTop: 14, borderWidth: 1, borderColor: COLORS.borderLight },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  cardTitle: { fontSize: 15.5, fontWeight: '700', color: COLORS.text },
  percentText: { fontSize: 15, fontWeight: '800', color: COLORS.primary },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
  checkLabel: { fontSize: 13, color: COLORS.text },
  groupLabel: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 24, marginBottom: 10, marginLeft: 4 },
  menuCard: { backgroundColor: COLORS.card, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.borderLight, overflow: 'hidden' },
  menuRow: { flexDirection: 'row', alignItems: 'center', padding: 14, borderBottomWidth: 1, borderBottomColor: COLORS.borderLight, gap: 12 },
  menuIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center' },
  menuLabel: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  menuSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  deleteAccountBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 18, paddingVertical: 10, gap: 6 },
  deleteAccountText: { fontSize: 13.5, color: COLORS.danger, fontWeight: '600', marginLeft: 4 },
  modalOverlay: { flex: 1, backgroundColor: COLORS.overlay, justifyContent: 'center', padding: 22 },
  modalBox: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 22 },
  modalTitle: { fontSize: 19, fontWeight: '800', color: COLORS.text, textAlign: 'center', marginTop: 10 },
  modalDesc: { fontSize: 13.5, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20, marginVertical: 12 },
  modalError: { color: COLORS.danger, fontSize: 13, fontWeight: '600', marginBottom: 6, textAlign: 'center' },
});

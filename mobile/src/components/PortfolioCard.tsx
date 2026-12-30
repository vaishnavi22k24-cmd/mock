import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Portfolio } from '../types';
import { COLORS, RADIUS } from '../theme';
import { getTemplateImage } from '../utils/templateImages';
import { formatNumber, timeAgo } from '../utils/formatting';
import { Badge } from './Badge';

interface PortfolioCardProps {
  portfolio: Portfolio;
  onPress?: () => void;
  onEdit?: () => void;
  onCustomize?: () => void;
  onPreview?: () => void;
  onPublishToggle?: () => void;
  onShare?: () => void;
  onDelete?: () => void;
  onAnalytics?: () => void;
  compact?: boolean;
}

export const PortfolioCard: React.FC<PortfolioCardProps> = ({
  portfolio,
  onPress,
  onEdit,
  onCustomize,
  onPreview,
  onPublishToggle,
  onShare,
  onDelete,
  onAnalytics,
  compact = false,
}) => {
  const isPublished = portfolio.status === 'published';
  const title = portfolio.title || portfolio.personalInformation?.fullName || 'Untitled Portfolio';

  return (
    <TouchableOpacity activeOpacity={onPress ? 0.88 : 1} onPress={onPress} style={[styles.card, compact && styles.compactCard]}>
      <View style={styles.topRow}>
        <Image source={getTemplateImage(portfolio.selectedTemplate)} style={styles.thumb} resizeMode="cover" />
        <View style={styles.info}>
          <View style={styles.badgeRow}>
            <Badge label={portfolio.status} />
            <Text style={styles.time}>{timeAgo(portfolio.updatedAt || portfolio.lastEditedAt)}</Text>
          </View>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.category} numberOfLines={1}>
            {portfolio.professionalTitle || portfolio.category}
          </Text>
        </View>
      </View>

      <View style={styles.metaBar}>
        <View style={styles.metaItem}>
          <Ionicons name="eye-outline" size={14} color={COLORS.textSecondary} />
          <Text style={styles.metaText}>{formatNumber(portfolio.views)} views</Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons name="layers-outline" size={14} color={COLORS.textSecondary} />
          <Text style={styles.metaText}>{portfolio.projects?.length || 0} projects</Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons name="color-palette-outline" size={14} color={COLORS.textSecondary} />
          <Text style={styles.metaText} numberOfLines={1}>
            {(portfolio.selectedTemplate || '').replace(/-/g, ' ')}
          </Text>
        </View>
      </View>

      {onEdit || onCustomize || onPreview || onPublishToggle || onShare || onDelete ? (
        <View style={styles.actionGrid}>
          {onEdit ? <ActionPill icon="create-outline" label="Edit" onPress={onEdit} /> : null}
          {onCustomize ? <ActionPill icon="color-palette-outline" label="Design" onPress={onCustomize} /> : null}
          {onPreview ? <ActionPill icon="eye-outline" label="Preview" onPress={onPreview} /> : null}
          {onPublishToggle ? (
            <ActionPill
              icon={isPublished ? 'cloud-offline-outline' : 'rocket-outline'}
              label={isPublished ? 'Unpublish' : 'Publish'}
              onPress={onPublishToggle}
              highlight={!isPublished}
            />
          ) : null}
          {onShare && isPublished ? <ActionPill icon="share-social-outline" label="Share" onPress={onShare} /> : null}
          {onAnalytics ? <ActionPill icon="bar-chart-outline" label="Stats" onPress={onAnalytics} /> : null}
          {onDelete ? <ActionPill icon="trash-outline" label="Delete" onPress={onDelete} danger /> : null}
        </View>
      ) : null}
    </TouchableOpacity>
  );
};

const ActionPill: React.FC<{ icon: string; label: string; onPress: () => void; highlight?: boolean; danger?: boolean }> = ({
  icon,
  label,
  onPress,
  highlight,
  danger,
}) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.78}
    style={[
      styles.pill,
      highlight && { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
      danger && { backgroundColor: COLORS.dangerLight, borderColor: '#F8C9CB' },
    ]}
  >
    <Ionicons name={icon} size={14} color={highlight ? COLORS.white : danger ? COLORS.danger : COLORS.primary} />
    <Text style={[styles.pillText, highlight && { color: COLORS.white }, danger && { color: COLORS.danger }]}>{label}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    shadowColor: '#202033',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  compactCard: { marginBottom: 12 },
  topRow: { flexDirection: 'row', alignItems: 'center' },
  thumb: { width: 64, height: 64, borderRadius: 12, backgroundColor: COLORS.primaryLight, marginRight: 12 },
  info: { flex: 1 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  time: { fontSize: 11, color: COLORS.muted },
  title: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  category: { fontSize: 12.5, color: COLORS.textSecondary, marginTop: 2 },
  metaBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.background,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginTop: 12,
    gap: 6,
  },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 1 },
  metaText: { fontSize: 11.5, color: COLORS.textSecondary, textTransform: 'capitalize', flexShrink: 1 },
  actionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: 'transparent',
    gap: 5,
  },
  pillText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
});

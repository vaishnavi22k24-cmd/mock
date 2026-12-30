import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { TemplateItem } from '../types';
import { getTemplateImage } from '../utils/templateImages';
import { COLORS, RADIUS } from '../theme';
import { Card } from './Card';
import { Button } from './Button';

interface TemplateCardProps {
  template: TemplateItem;
  onPreview: (template: TemplateItem) => void;
  onUse: (template: TemplateItem) => void;
  compact?: boolean;
}

export const TemplateCard: React.FC<TemplateCardProps> = ({ template, onPreview, onUse, compact = false }) => {
  return (
    <Card noPadding style={[styles.card, compact && { width: 270, marginRight: 14 }]}>
      <View style={styles.imgWrap}>
        <Image source={getTemplateImage(template.templateKey, template.thumbnail)} style={styles.image} resizeMode="cover" />
        <View style={styles.catPill}>
          <Text style={styles.catText}>{template.category}</Text>
        </View>
      </View>
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>{template.name}</Text>
        <Text style={styles.desc} numberOfLines={2}>
          {template.description || `${template.category} portfolio template with customizable sections.`}
        </Text>
        <View style={styles.actions}>
          <View style={styles.btnItem}>
            <Button title="Preview" variant="light" size="sm" icon="eye-outline" onPress={() => onPreview(template)} fullWidth />
          </View>
          <View style={[styles.btnItem, { marginLeft: 10 }]}>
            <Button title="Use Template" size="sm" icon="arrow-forward" iconPosition="right" onPress={() => onUse(template)} fullWidth />
          </View>
        </View>
        <View style={styles.metaRow}>
          <Ionicons name="color-palette-outline" size={13} color={COLORS.muted} />
          <Text style={styles.metaText}>Fully customizable colors & fonts</Text>
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: { marginBottom: 16, overflow: 'hidden' },
  imgWrap: { position: 'relative', backgroundColor: COLORS.primaryLight },
  image: { width: '100%', height: 178 },
  catPill: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(32,32,51,0.78)',
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  catText: { color: COLORS.white, fontSize: 11, fontWeight: '700' },
  body: { padding: 16 },
  name: { fontSize: 17, fontWeight: '700', color: COLORS.text, marginBottom: 5 },
  desc: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 19, marginBottom: 14 },
  actions: { flexDirection: 'row' },
  btnItem: { flex: 1 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 5 },
  metaText: { fontSize: 11.5, color: COLORS.muted, marginLeft: 4 },
});

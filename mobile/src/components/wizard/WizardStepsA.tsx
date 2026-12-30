import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { CATEGORIES, COLORS, PROFICIENCY_LEVELS, RADIUS } from '../../theme';
import { TemplateItem } from '../../types';
import { WizardFormState } from '../../utils/portfolioDraft';
import { getTemplateImage } from '../../utils/templateImages';
import { Input } from '../Input';
import { Button } from '../Button';
import { Chip } from '../Chip';
import { ImageUploader } from '../ImageUploader';
import { AIMode } from '../AIAssistModal';

export interface WizardStepCommonProps {
  form: WizardFormState;
  updateForm: (updater: (prev: WizardFormState) => WizardFormState) => void;
  onOpenAI: (req: {
    mode: AIMode;
    initialText?: string;
    context?: {
      category?: string;
      role?: string;
      projectName?: string;
      skills?: string[];
      experience?: string;
      technologies?: string;
      text?: string;
    };
    onApply: (text: string) => void;
  }) => void;
}

export const StepIntro: React.FC<{ title: string; subtitle: string; optional?: boolean }> = ({ title, subtitle, optional }) => (
  <View style={styles.stepIntro}>
    <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
      <Text style={styles.stepHeading}>{title}</Text>
      {optional ? <Text style={styles.optionalBadge}>OPTIONAL</Text> : null}
    </View>
    <Text style={styles.stepSub}>{subtitle}</Text>
  </View>
);

/* ---------------- STEP 1: CATEGORY & TEMPLATE ---------------- */
export const CategoryTemplateStep: React.FC<
  WizardStepCommonProps & {
    templates: TemplateItem[];
    onPreviewTemplate: (key: string, name: string) => void;
    onSelectTemplate: (key: string) => void;
  }
> = ({ form, updateForm, templates, onPreviewTemplate, onSelectTemplate }) => {
  const fallbackTemplates: TemplateItem[] = [
    { _id: '1', name: 'Modern Developer', category: 'Developer', templateKey: 'modern-developer', thumbnail: '' },
    { _id: '2', name: 'Minimal Developer', category: 'Developer', templateKey: 'minimal-developer', thumbnail: '' },
    { _id: '3', name: 'Dark Code Portfolio', category: 'Developer', templateKey: 'dark-code-portfolio', thumbnail: '' },
    { _id: '4', name: 'Professional Tech Portfolio', category: 'Developer', templateKey: 'professional-tech-portfolio', thumbnail: '' },
    { _id: '5', name: 'Creative Designer', category: 'Designer', templateKey: 'creative-designer', thumbnail: '' },
    { _id: '6', name: 'Minimal UI/UX Designer', category: 'Designer', templateKey: 'minimal-uiux-designer', thumbnail: '' },
    { _id: '7', name: 'Modern Creative Portfolio', category: 'Designer', templateKey: 'modern-creative-portfolio', thumbnail: '' },
    { _id: '8', name: 'Visual Showcase Portfolio', category: 'Designer', templateKey: 'visual-showcase-portfolio', thumbnail: '' },
  ];
  const list = templates.length ? templates : fallbackTemplates;

  return (
    <View>
      <StepIntro title="Choose Category & Template" subtitle="Pick your professional field and a starting template. You can switch templates or change any color later." />

      <Text style={styles.label}>Professional Category *</Text>
      <View style={styles.wrapChips}>
        {CATEGORIES.map((cat) => (
          <Chip key={cat} label={cat} selected={form.category === cat} onPress={() => updateForm((p) => ({ ...p, category: cat }))} style={{ marginRight: 8, marginBottom: 8 }} />
        ))}
      </View>

      <View style={{ height: 14 }} />
      <Input
        label="Portfolio Title"
        value={form.title}
        onChangeText={(t) => updateForm((p) => ({ ...p, title: t }))}
        placeholder="e.g. Alex's Developer Portfolio"
        helperText="The name of this portfolio in your dashboard and website header."
      />

      <Text style={styles.label}>Portfolio Template *</Text>
      <Text style={styles.helperInline}>Tap a template card to use it, or tap Preview to see it live first.</Text>
      {list.map((t) => {
        const selected = form.selectedTemplate === t.templateKey;
        return (
          <TouchableOpacity
            key={t.templateKey}
            activeOpacity={0.9}
            onPress={() => onSelectTemplate(t.templateKey)}
            style={[styles.tplSelectCard, selected && styles.tplSelectCardActive]}
          >
            <Image source={getTemplateImage(t.templateKey, t.thumbnail)} style={styles.tplThumb} resizeMode="cover" />
            <View style={styles.tplBody}>
              <View style={styles.rowBetween}>
                <Text style={styles.tplName}>{t.name}</Text>
                <View style={[styles.radioCircle, selected && styles.radioCircleSelected]}>
                  {selected ? <Ionicons name="checkmark" size={13} color={COLORS.white} /> : null}
                </View>
              </View>
              <Text style={styles.tplCategory}>{t.category} Template</Text>
              <TouchableOpacity
                onPress={() => onPreviewTemplate(t.templateKey, t.name)}
                style={styles.inlinePreviewBtn}
              >
                <Ionicons name="eye-outline" size={14} color={COLORS.primary} />
                <Text style={styles.inlinePreviewText}>Preview Live</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

/* ---------------- STEP 2: PERSONAL INFO ---------------- */
export const PersonalInfoStep: React.FC<WizardStepCommonProps> = ({ form, updateForm, onOpenAI }) => {
  const pi = form.personalInformation;
  const setPi = (field: keyof typeof pi, value: string) => {
    updateForm((p) => ({
      ...p,
      personalInformation: { ...p.personalInformation, [field]: value },
      ...(field === 'professionalTitle' ? { professionalTitle: value } : {}),
      ...(field === 'professionalSummary' ? { summary: value } : {}),
    }));
  };

  return (
    <View>
      <StepIntro title="Personal Information" subtitle="This appears at the top of your portfolio website. A strong headline and summary make a great first impression." />

      <ImageUploader
        label="Profile Photo"
        value={pi.profileImage || ''}
        onChangeUrl={(url) => setPi('profileImage', url)}
        uploadType="profile"
        shape="circle"
        helperText="Recommended: clear square portrait photo (JPG/PNG, up to 5MB)."
      />

      <Input label="Full Name *" value={pi.fullName} onChangeText={(t) => setPi('fullName', t)} placeholder="Alex Johnson" leftIcon="person-outline" />

      <Input
        label="Professional Title / Headline"
        value={form.professionalTitle || pi.professionalTitle || ''}
        onChangeText={(t) => setPi('professionalTitle', t)}
        placeholder="Full-Stack Developer & UI Enthusiast"
        leftIcon="briefcase-outline"
        rightElement={
          <TouchableOpacity
            onPress={() =>
              onOpenAI({
                mode: 'headline',
                context: {
                  category: form.category,
                  role: pi.professionalTitle || form.category,
                  skills: form.skills.map((s) => s.name),
                },
                onApply: (text) => {
                  const firstLine = text.split('\n')[0].trim();
                  setPi('professionalTitle', firstLine);
                },
              })
            }
            style={styles.inlineAiPill}
          >
            <Ionicons name="sparkles" size={13} color={COLORS.primary} />
            <Text style={styles.inlineAiText}>AI</Text>
          </TouchableOpacity>
        }
      />

      <Input
        label="Short Introduction (Hero Tagline)"
        optional
        value={pi.shortIntroduction || ''}
        onChangeText={(t) => setPi('shortIntroduction', t)}
        placeholder="Building clean, scalable digital products that users love."
        multiline
        numberOfLines={2}
      />

      <Input
        label="Professional Summary (About Me)"
        value={form.summary || pi.professionalSummary || ''}
        onChangeText={(t) => setPi('professionalSummary', t)}
        multiline
        numberOfLines={5}
        placeholder="Describe your background, passions and what makes your work stand out…"
      />
      <View style={styles.aiRow}>
        <TouchableOpacity
          style={styles.aiGenerateBtn}
          onPress={() =>
            onOpenAI({
              mode: 'summary',
              context: {
                category: form.category,
                role: pi.professionalTitle || form.category,
                skills: form.skills.map((s) => s.name),
                text: form.summary || pi.shortIntroduction || '',
              },
              onApply: (text) => {
                setPi('professionalSummary', text);
              },
            })
          }
        >
          <Ionicons name="sparkles" size={15} color={COLORS.primary} />
          <Text style={styles.aiGenerateText}>Generate with AI</Text>
        </TouchableOpacity>
        {form.summary || pi.professionalSummary ? (
          <TouchableOpacity
            style={styles.aiGenerateBtn}
            onPress={() =>
              onOpenAI({
                mode: 'improve',
                initialText: form.summary || pi.professionalSummary || '',
                context: { category: form.category, role: pi.professionalTitle },
                onApply: (text) => setPi('professionalSummary', text),
              })
            }
          >
            <Ionicons name="color-wand-outline" size={15} color={COLORS.primary} />
            <Text style={styles.aiGenerateText}>Improve Writing</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <Input label="Location" optional value={pi.location || ''} onChangeText={(t) => setPi('location', t)} placeholder="Bengaluru, India" leftIcon="location-outline" />
      <Input label="Public Contact Email" value={pi.email || ''} onChangeText={(t) => setPi('email', t)} keyboardType="email-address" autoCapitalize="none" placeholder="alex@example.com" leftIcon="mail-outline" />
      <Input label="Phone Number" optional value={pi.phone || ''} onChangeText={(t) => setPi('phone', t)} keyboardType="phone-pad" placeholder="+91 98765 43210" leftIcon="call-outline" />
      <Input label="LinkedIn URL" optional value={pi.linkedin || ''} onChangeText={(t) => setPi('linkedin', t)} autoCapitalize="none" keyboardType="url" placeholder="https://linkedin.com/in/username" leftIcon="logo-linkedin" />
      <Input label="GitHub URL" optional value={pi.github || ''} onChangeText={(t) => setPi('github', t)} autoCapitalize="none" keyboardType="url" placeholder="https://github.com/username" leftIcon="logo-github" />
      <Input label="Personal Website / Blog" optional value={pi.website || ''} onChangeText={(t) => setPi('website', t)} autoCapitalize="none" keyboardType="url" placeholder="https://myblog.dev" leftIcon="globe-outline" />
    </View>
  );
};

/* ---------------- STEP 3: SKILLS ---------------- */
export const SkillsStep: React.FC<
  Omit<WizardStepCommonProps, 'onOpenAI'> & {
    onAdd: () => void;
    onEdit: (index: number, item: { name: string; category?: string; proficiency?: string }) => void;
    onOpenSkillAI: () => void;
  }
> = ({ form, updateForm, onAdd, onEdit, onOpenSkillAI }) => {
  const removeSkill = (idx: number) => {
    updateForm((p) => ({ ...p, skills: p.skills.filter((_, i) => i !== idx) }));
  };

  const proficiencyColor = (p?: string) => {
    switch (p) {
      case 'Expert': return '#7C3AED';
      case 'Advanced': return COLORS.success;
      case 'Intermediate': return '#0284C7';
      default: return COLORS.warning;
    }
  };

  return (
    <View>
      <StepIntro title="Skills & Expertise" subtitle="Add technical and soft skills with proficiency levels. Use AI suggestions to discover relevant skills for your category." optional />

      <View style={styles.btnPair}>
        <View style={{ flex: 1, marginRight: 8 }}>
          <Button title="Add Skill" onPress={onAdd} icon="add" fullWidth />
        </View>
        <View style={{ flex: 1.3 }}>
          <Button title="AI Suggest Skills" onPress={onOpenSkillAI} icon="sparkles" variant="secondary" fullWidth />
        </View>
      </View>

      <View style={styles.quickAddRow}>
        <Text style={styles.quickAddLabel}>Quick add:</Text>
        <View style={styles.wrapChips}>
          {PROFICIENCY_LEVELS.map((level) => (
            <Text key={level} style={styles.profHint}>• {level}</Text>
          ))}
        </View>
      </View>

      {form.skills.length === 0 ? (
        <View style={styles.emptyInline}>
          <Ionicons name="code-slash-outline" size={30} color={COLORS.muted} />
          <Text style={styles.emptyInlineTitle}>No skills added yet</Text>
          <Text style={styles.emptyInlineSub}>Add at least 3–8 of your strongest skills to stand out.</Text>
        </View>
      ) : (
        form.skills.map((skill, idx) => (
          <View key={`${skill.name}-${idx}`} style={styles.listItemCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.listItemTitle}>{skill.name}</Text>
              <View style={styles.skillMetaRow}>
                <Text style={styles.listItemSub}>{skill.category || 'General'}</Text>
                <View style={[styles.profBadge, { backgroundColor: `${proficiencyColor(skill.proficiency)}18` }]}>
                  <Text style={[styles.profBadgeText, { color: proficiencyColor(skill.proficiency) }]}>{skill.proficiency || 'Intermediate'}</Text>
                </View>
              </View>
            </View>
            <TouchableOpacity onPress={() => onEdit(idx, skill)} style={styles.iconBtn}>
              <Ionicons name="create-outline" size={20} color={COLORS.primary} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => removeSkill(idx)} style={styles.iconBtn}>
              <Ionicons name="trash-outline" size={19} color={COLORS.danger} />
            </TouchableOpacity>
          </View>
        ))
      )}
    </View>
  );
};

/* ---------------- GENERIC ENTRY LIST ---------------- */
export const EntryListSection: React.FC<{
  items: { key: string; title: string; subtitle?: string; meta?: string; badge?: string; index: number }[];
  emptyTitle: string;
  emptySubtitle: string;
  emptyIcon: string;
  onEdit: (index: number) => void;
  onDelete: (index: number) => void;
}> = ({ items, emptyTitle, emptySubtitle, emptyIcon, onEdit, onDelete }) => {
  if (items.length === 0) {
    return (
      <View style={styles.emptyInline}>
        <Ionicons name={emptyIcon} size={30} color={COLORS.muted} />
        <Text style={styles.emptyInlineTitle}>{emptyTitle}</Text>
        <Text style={styles.emptyInlineSub}>{emptySubtitle}</Text>
      </View>
    );
  }
  return (
    <View>
      {items.map((item) => (
        <View key={item.key} style={styles.listItemCard}>
          <View style={{ flex: 1 }}>
            {item.badge ? (
              <View style={styles.typeBadge}>
                <Text style={styles.typeBadgeText}>{item.badge}</Text>
              </View>
            ) : null}
            <Text style={styles.listItemTitle}>{item.title}</Text>
            {item.subtitle ? <Text style={styles.listItemSub}>{item.subtitle}</Text> : null}
            {item.meta ? <Text style={styles.listItemMeta}>{item.meta}</Text> : null}
          </View>
          <TouchableOpacity onPress={() => onEdit(item.index)} style={styles.iconBtn}>
            <Ionicons name="create-outline" size={20} color={COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onDelete(item.index)} style={styles.iconBtn}>
            <Ionicons name="trash-outline" size={19} color={COLORS.danger} />
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  stepIntro: { marginBottom: 20 },
  stepHeading: { fontSize: 22, fontWeight: '800', color: COLORS.text, letterSpacing: -0.3 },
  optionalBadge: { fontSize: 10, fontWeight: '800', color: COLORS.warning, backgroundColor: COLORS.warningLight, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, overflow: 'hidden', marginLeft: 8 },
  stepSub: { fontSize: 13.5, color: COLORS.textSecondary, lineHeight: 20, marginTop: 8 },
  label: { fontSize: 13.5, fontWeight: '700', color: COLORS.text, marginBottom: 10 },
  helperInline: { fontSize: 12.5, color: COLORS.textSecondary, marginBottom: 12, marginTop: -4 },
  wrapChips: { flexDirection: 'row', flexWrap: 'wrap' },
  tplSelectCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1.6,
    borderColor: COLORS.border,
    padding: 10,
    marginBottom: 10,
    alignItems: 'center',
  },
  tplSelectCardActive: { borderColor: COLORS.primary, backgroundColor: '#FBFAFF' },
  tplThumb: { width: 86, height: 68, borderRadius: 10, backgroundColor: COLORS.primaryLight, marginRight: 12 },
  tplBody: { flex: 1 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tplName: { fontSize: 14.5, fontWeight: '700', color: COLORS.text, flex: 1, paddingRight: 8 },
  tplCategory: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  radioCircle: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  radioCircleSelected: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  inlinePreviewBtn: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 4, alignSelf: 'flex-start' },
  inlinePreviewText: { fontSize: 12, color: COLORS.primary, fontWeight: '700', marginLeft: 3 },
  inlineAiPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primaryLight, paddingHorizontal: 8, paddingVertical: 4, borderRadius: RADIUS.pill, marginTop: 12, gap: 3 },
  inlineAiText: { fontSize: 11, fontWeight: '800', color: COLORS.primary, marginLeft: 3 },
  aiRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: -4, marginBottom: 18, gap: 8 },
  aiGenerateBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primaryLight, paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADIUS.pill, gap: 6 },
  aiGenerateText: { fontSize: 12, fontWeight: '700', color: COLORS.primary, marginLeft: 4 },
  btnPair: { flexDirection: 'row', marginBottom: 12 },
  quickAddRow: { marginBottom: 14 },
  quickAddLabel: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 6, fontWeight: '600' },
  profHint: { fontSize: 11.5, color: COLORS.primary, fontWeight: '600', marginRight: 10, marginBottom: 4 },
  emptyInline: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, borderWidth: 1.5, borderColor: COLORS.border, borderStyle: 'dashed', padding: 28, alignItems: 'center', marginTop: 8 },
  emptyInlineTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginTop: 10 },
  emptyInlineSub: { fontSize: 12.5, color: COLORS.textSecondary, textAlign: 'center', marginTop: 5, lineHeight: 18 },
  listItemCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: COLORS.borderLight },
  listItemTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  listItemSub: { fontSize: 12.5, color: COLORS.textSecondary, marginTop: 3 },
  listItemMeta: { fontSize: 12, color: COLORS.muted, marginTop: 3 },
  skillMetaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 5, gap: 8 },
  profBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  profBadgeText: { fontSize: 11, fontWeight: '700' },
  typeBadge: { alignSelf: 'flex-start', backgroundColor: COLORS.primaryLight, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2, marginBottom: 5 },
  typeBadgeText: { fontSize: 10.5, fontWeight: '700', color: COLORS.primary },
  iconBtn: { padding: 8, marginLeft: 2 },
});


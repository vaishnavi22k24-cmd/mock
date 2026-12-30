import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { COLORS, RADIUS } from '../../theme';
import { WizardFormState, computeWizardCompletion } from '../../utils/portfolioDraft';
import { Input } from '../Input';
import { Button } from '../Button';
import { ProgressBar } from '../ProgressBar';
import { StepIntro, EntryListSection, WizardStepCommonProps } from './WizardStepsA';

/* ---------------- STEP 6: PROJECTS ---------------- */
export const ProjectsStep: React.FC<{
  form: WizardFormState;
  onAdd: () => void;
  onEdit: (index: number) => void;
  onDelete: (index: number) => void;
}> = ({ form, onAdd, onEdit, onDelete }) => {
  return (
    <View>
      <StepIntro title="Your Projects" subtitle="Projects prove what you can build. Add your best 2–4 projects with screenshots, technologies and live/GitHub links. You can add, edit or delete them anytime." />

      <Button title="Add New Project" onPress={onAdd} icon="add-circle-outline" fullWidth style={{ marginBottom: 18 }} />

      {form.projects.length === 0 ? (
        <View style={styles.emptyBox}>
          <Ionicons name="rocket-outline" size={34} color={COLORS.muted} />
          <Text style={styles.emptyTitle}>No projects added yet</Text>
          <Text style={styles.emptySub}>Add academic, freelance or personal projects. Each project supports cover images and AI-written descriptions.</Text>
          <View style={{ marginTop: 18, width: '100%' }}>
            <Button title="Add Your First Project" onPress={onAdd} variant="secondary" fullWidth />
          </View>
        </View>
      ) : (
        form.projects.map((pr, idx) => (
          <View key={pr._id || `${pr.projectName}-${idx}`} style={styles.projectCard}>
            {pr.projectImage ? <Image source={{ uri: pr.projectImage }} style={styles.projectImg} resizeMode="cover" /> : null}
            <View style={styles.projectBody}>
              <View style={styles.projectTopRow}>
                <Text style={styles.projectName}>{pr.projectName || 'Untitled Project'}</Text>
                {pr.projectCategory ? <Text style={styles.projectCatBadge}>{pr.projectCategory}</Text> : null}
              </View>
              {pr.projectDescription ? <Text style={styles.projectDesc} numberOfLines={3}>{pr.projectDescription}</Text> : null}
              {pr.technologiesUsed?.length ? (
                <View style={styles.techWrap}>
                  {pr.technologiesUsed.map((t, ti) => (
                    <View key={`${t}-${ti}`} style={styles.techChip}>
                      <Text style={styles.techChipText}>{t}</Text>
                    </View>
                  ))}
                </View>
              ) : null}
              <View style={styles.linkRow}>
                {pr.githubUrl ? (
                  <View style={styles.linkBadge}>
                    <Ionicons name="logo-github" size={13} color={COLORS.textSecondary} />
                    <Text style={styles.linkBadgeText}>GitHub</Text>
                  </View>
                ) : null}
                {pr.liveDemoUrl ? (
                  <View style={styles.linkBadge}>
                    <Ionicons name="globe-outline" size={13} color={COLORS.success} />
                    <Text style={[styles.linkBadgeText, { color: COLORS.success }]}>Live Demo</Text>
                  </View>
                ) : null}
              </View>
              <View style={styles.projectActions}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Button title="Edit" onPress={() => onEdit(idx)} variant="light" size="sm" icon="create-outline" fullWidth />
                </View>
                <View style={{ flex: 1 }}>
                  <Button title="Delete" onPress={() => onDelete(idx)} variant="dangerOutline" size="sm" icon="trash-outline" fullWidth />
                </View>
              </View>
            </View>
          </View>
        ))
      )}
    </View>
  );
};

/* ---------------- STEP 7: CERTIFICATIONS & ACHIEVEMENTS ---------------- */
export const CertificationsAchievementsStep: React.FC<{
  form: WizardFormState;
  onAddCert: () => void;
  onEditCert: (index: number) => void;
  onDeleteCert: (index: number) => void;
  onAddAch: () => void;
  onEditAch: (index: number) => void;
  onDeleteAch: (index: number) => void;
}> = ({ form, onAddCert, onEditCert, onDeleteCert, onAddAch, onEditAch, onDeleteAch }) => (
  <View>
    <StepIntro title="Certifications & Achievements" subtitle="Showcase verified certificates, awards, hackathons and milestones that set you apart." optional />

    <View style={styles.subHeaderRow}>
      <Text style={styles.subHeaderTitle}>Certifications ({form.certifications.length})</Text>
      <TouchableOpacity onPress={onAddCert} style={styles.smallAddBtn}>
        <Ionicons name="add" size={16} color={COLORS.primary} />
        <Text style={styles.smallAddText}>Add</Text>
      </TouchableOpacity>
    </View>
    <EntryListSection
      items={form.certifications.map((c, i) => ({
        key: c._id || `cert-${i}`,
        title: c.certificateName,
        subtitle: c.issuingOrganization,
        meta: c.issueDate,
        index: i,
      }))}
      emptyIcon="ribbon-outline"
      emptyTitle="No certifications yet"
      emptySubtitle="Optional — add professional courses and credentials."
      onEdit={onEditCert}
      onDelete={onDeleteCert}
    />

    <View style={[styles.subHeaderRow, { marginTop: 26 }]}>
      <Text style={styles.subHeaderTitle}>Achievements ({form.achievements.length})</Text>
      <TouchableOpacity onPress={onAddAch} style={styles.smallAddBtn}>
        <Ionicons name="add" size={16} color={COLORS.primary} />
        <Text style={styles.smallAddText}>Add</Text>
      </TouchableOpacity>
    </View>
    <EntryListSection
      items={form.achievements.map((a, i) => ({
        key: a._id || `ach-${i}`,
        title: a.title,
        subtitle: a.description,
        meta: a.date,
        index: i,
      }))}
      emptyIcon="trophy-outline"
      emptyTitle="No achievements yet"
      emptySubtitle="Optional — awards, hackathons, rankings and honors."
      onEdit={onEditAch}
      onDelete={onDeleteAch}
    />
  </View>
);

/* ---------------- STEP 8: CONTACT INFO ---------------- */
const SOCIAL_FIELDS = [
  { key: 'twitter', label: 'Twitter / X URL', icon: 'logo-twitter', placeholder: 'https://twitter.com/username' },
  { key: 'instagram', label: 'Instagram URL', icon: 'logo-instagram', placeholder: 'https://instagram.com/username' },
  { key: 'dribbble', label: 'Dribbble URL', icon: 'basketball-outline', placeholder: 'https://dribbble.com/username' },
  { key: 'behance', label: 'Behance URL', icon: 'color-palette-outline', placeholder: 'https://behance.net/username' },
  { key: 'medium', label: 'Medium URL', icon: 'book-outline', placeholder: 'https://medium.com/@username' },
  { key: 'youtube', label: 'YouTube URL', icon: 'logo-youtube', placeholder: 'https://youtube.com/@channel' },
];

export const ContactInfoStep: React.FC<WizardStepCommonProps> = ({ form, updateForm, onOpenAI }) => {
  const ci = form.contactInformation;
  const updateCI = (patch: Partial<typeof ci>) => {
    updateForm((p) => ({ ...p, contactInformation: { ...p.contactInformation, ...patch } }));
  };
  const updateSocial = (key: string, val: string) => {
    updateCI({ socialLinks: { ...(ci.socialLinks || {}), [key]: val } });
  };

  return (
    <View>
      <StepIntro title="Contact Information" subtitle="Tell visitors and recruiters how to reach you. Your professional email is required for publishing." />

      <Input label="Professional Email *" value={ci.professionalEmail || ''} onChangeText={(t) => updateCI({ professionalEmail: t })} keyboardType="email-address" autoCapitalize="none" placeholder="hello@yourdomain.com" leftIcon="mail-outline" />
      <Input
        label="Contact Section Message"
        value={ci.contactMessage || ''}
        onChangeText={(t) => updateCI({ contactMessage: t })}
        multiline
        numberOfLines={3}
        placeholder="I'm currently open to full-time roles and freelance projects. Let's talk!"
        rightElement={
          <TouchableOpacity
            onPress={() =>
              onOpenAI({
                mode: 'improve',
                initialText: ci.contactMessage || "I'm open to new opportunities and collaborations. Feel free to reach out.",
                context: { category: form.category },
                onApply: (text) => updateCI({ contactMessage: text }),
              })
            }
            style={styles.inlineAi}
          >
            <Ionicons name="sparkles" size={13} color={COLORS.primary} />
          </TouchableOpacity>
        }
      />
      <Input label="LinkedIn Profile URL" optional value={ci.linkedin || ''} onChangeText={(t) => updateCI({ linkedin: t })} autoCapitalize="none" keyboardType="url" placeholder="https://linkedin.com/in/username" leftIcon="logo-linkedin" />
      <Input label="GitHub Profile URL" optional value={ci.github || ''} onChangeText={(t) => updateCI({ github: t })} autoCapitalize="none" keyboardType="url" placeholder="https://github.com/username" leftIcon="logo-github" />

      <Text style={[styles.socialHeading]}>Additional Social Links (optional)</Text>
      {SOCIAL_FIELDS.map((s) => (
        <Input
          key={s.key}
          label={s.label}
          value={ci.socialLinks?.[s.key] || ''}
          onChangeText={(val) => updateSocial(s.key, val)}
          autoCapitalize="none"
          keyboardType="url"
          placeholder={s.placeholder}
          leftIcon={s.icon}
        />
      ))}
    </View>
  );
};

/* ---------------- STEP 9: REVIEW & PUBLISH ---------------- */
export interface PublishCheck {
  label: string;
  ok: boolean;
  targetStep?: number;
}

export const getPublishChecks = (form: WizardFormState): PublishCheck[] => {
  const pi = form.personalInformation;
  const hasSummary = Boolean((form.summary || pi.professionalSummary || '').trim());
  const hasAtLeastOne = hasSummary || form.skills.length > 0 || form.projects.length > 0 || form.experience.length > 0;
  const email = (form.contactInformation.professionalEmail || pi.email || '').trim();
  return [
    { label: 'Full name added', ok: Boolean(pi.fullName.trim()), targetStep: 1 },
    { label: 'Portfolio title added', ok: Boolean(form.title.trim() || pi.fullName.trim()), targetStep: 0 },
    { label: 'Professional category selected', ok: Boolean(form.category), targetStep: 0 },
    { label: 'At least one summary, skill, project or experience', ok: hasAtLeastOne, targetStep: 1 },
    { label: 'Valid contact email address', ok: /^\S+@\S+\.\S+$/.test(email), targetStep: 7 },
  ];
};

export const ReviewStep: React.FC<
  WizardStepCommonProps & {
    templateLabel?: string;
    onJumpToStep: (step: number) => void;
    onPreview: () => void;
    onCustomize: () => void;
    onSaveDraft: () => void;
    onPublish: () => void;
    onContinueEditing: () => void;
    savingDraft: boolean;
    publishing: boolean;
    publishedUrl?: string;
    status?: 'draft' | 'published';
    onSharePublished?: () => void;
    onCopyPublished?: () => void;
    onOpenPublished?: () => void;
  }
> = ({
  form,
  templateLabel,
  onJumpToStep,
  onPreview,
  onCustomize,
  onSaveDraft,
  onPublish,
  onContinueEditing,
  savingDraft,
  publishing,
  publishedUrl,
  status,
  onSharePublished,
  onCopyPublished,
  onOpenPublished,
}) => {
  const pct = computeWizardCompletion(form);
  const checks = getPublishChecks(form);
  const readyToPublish = checks.every((c) => c.ok);

  const sections = [
    { label: 'Category & Template', value: `${form.category} · ${templateLabel || form.selectedTemplate.replace(/-/g, ' ')}`, step: 0 },
    { label: 'Personal Information', value: `${form.personalInformation.fullName || '—'}${form.professionalTitle ? ` · ${form.professionalTitle}` : ''}`, step: 1 },
    { label: 'Skills', value: `${form.skills.length} skill${form.skills.length === 1 ? '' : 's'} added`, step: 2 },
    { label: 'Education', value: `${form.education.length} entr${form.education.length === 1 ? 'y' : 'ies'} added`, step: 3 },
    { label: 'Experience', value: `${form.experience.length} role${form.experience.length === 1 ? '' : 's'} added`, step: 4 },
    { label: 'Projects', value: `${form.projects.length} project${form.projects.length === 1 ? '' : 's'} added`, step: 5 },
    { label: 'Certifications & Achievements', value: `${form.certifications.length} certifications · ${form.achievements.length} achievements`, step: 6 },
    { label: 'Contact Information', value: form.contactInformation.professionalEmail || 'Not set', step: 7 },
  ];

  return (
    <View>
      <StepIntro title="Review & Publish" subtitle="Review your portfolio before publishing. You can save a draft privately, preview it live, or publish to get a shareable public URL." />

      <View style={styles.reviewHero}>
        <View style={styles.reviewHeroTop}>
          <Text style={styles.reviewHeroTitle}>{form.title || `${form.personalInformation.fullName || 'My'}'s Portfolio`}</Text>
          <View style={[styles.statusPill, { backgroundColor: status === 'published' ? COLORS.successLight : COLORS.warningLight }]}>
            <Text style={[styles.statusPillText, { color: status === 'published' ? COLORS.success : COLORS.warning }]}>
              {status === 'published' ? 'Published' : 'Draft'}
            </Text>
          </View>
        </View>
        <Text style={styles.reviewHeroSub}>{pct}% profile completeness</Text>
        <ProgressBar progress={pct} color={COLORS.white} height={8} />
        <View style={styles.reviewBtnRow}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Button title="Live Preview" onPress={onPreview} variant="secondary" icon="eye-outline" fullWidth />
          </View>
          <View style={{ flex: 1 }}>
            <Button title="Customize" onPress={onCustomize} variant="secondary" icon="color-palette-outline" fullWidth />
          </View>
        </View>
      </View>

      {publishedUrl && status === 'published' ? (
        <View style={styles.liveUrlCard}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
            <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
            <View style={{ flex: 1, marginLeft: 8 }}>
              <Text style={styles.liveUrlTitle}>Your portfolio is live!</Text>
              <Text style={styles.liveUrlText} selectable>{publishedUrl}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
            {onOpenPublished ? (
              <TouchableOpacity onPress={onOpenPublished} style={styles.liveActionPill}>
                <Ionicons name="globe-outline" size={14} color={COLORS.white} />
                <Text style={styles.liveActionText}>Open</Text>
              </TouchableOpacity>
            ) : null}
            {onCopyPublished ? (
              <TouchableOpacity onPress={onCopyPublished} style={styles.liveActionPill}>
                <Ionicons name="copy-outline" size={14} color={COLORS.white} />
                <Text style={styles.liveActionText}>Copy Link</Text>
              </TouchableOpacity>
            ) : null}
            {onSharePublished ? (
              <TouchableOpacity onPress={onSharePublished} style={styles.liveActionPill}>
                <Ionicons name="share-social-outline" size={14} color={COLORS.white} />
                <Text style={styles.liveActionText}>Share</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      ) : null}

      <Text style={styles.blockTitle}>Section Summary</Text>
      <View style={styles.summaryList}>
        {sections.map((s) => (
          <TouchableOpacity key={s.label} style={styles.summaryRow} onPress={() => onJumpToStep(s.step)}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={styles.summaryLabel}>{s.label}</Text>
              <Text style={styles.summaryValue} numberOfLines={2}>{s.value}</Text>
            </View>
            <View style={styles.editPill}>
              <Ionicons name="create-outline" size={13} color={COLORS.primary} />
              <Text style={styles.editPillText}>Edit</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={[styles.blockTitle, { marginTop: 22 }]}>Publish Readiness Checklist</Text>
      <View style={styles.checklistCard}>
        {checks.map((c, i) => (
          <TouchableOpacity
            key={c.label}
            style={[styles.checkRow, !c.ok && styles.checkRowClickable]}
            disabled={c.ok || c.targetStep === undefined}
            onPress={() => c.targetStep !== undefined && onJumpToStep(c.targetStep)}
            activeOpacity={0.75}
          >
            <Ionicons name={c.ok ? 'checkmark-circle' : 'alert-circle'} size={19} color={c.ok ? COLORS.success : COLORS.warning} />
            <Text style={[styles.checkLabel, !c.ok && { color: '#92400E', fontWeight: '600' }]}>{c.label}</Text>
            {!c.ok ? <Text style={styles.fixText}>Fix →</Text> : null}
          </TouchableOpacity>
        ))}
        {!readyToPublish ? (
          <Text style={styles.notReadyHint}>Tap any missing item above to fix it, or save as a draft and finish later.</Text>
        ) : (
          <Text style={styles.readyHint}>Everything looks great! Your portfolio is ready to go live.</Text>
        )}
      </View>

      <View style={{ marginTop: 24 }}>
        <Button
          title={status === 'published' ? 'Update Live Portfolio' : 'Publish Portfolio'}
          onPress={onPublish}
          loading={publishing}
          variant="success"
          size="lg"
          fullWidth
          icon="rocket"
        />
        <View style={{ marginTop: 10 }}>
          <Button title={status === 'published' ? 'Save Changes (Keep Live)' : 'Save as Draft (Keep Private)'} onPress={onSaveDraft} loading={savingDraft} variant="outline" size="lg" fullWidth icon="save-outline" />
        </View>
        <View style={{ marginTop: 10 }}>
          <Button title="Continue Editing" onPress={onContinueEditing} variant="light" fullWidth icon="create-outline" />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  emptyBox: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, borderWidth: 1.5, borderColor: COLORS.border, borderStyle: 'dashed', padding: 24, alignItems: 'center' },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginTop: 12 },
  emptySub: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginTop: 6, lineHeight: 20 },
  projectCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, overflow: 'hidden', marginBottom: 14, borderWidth: 1, borderColor: COLORS.borderLight },
  projectImg: { width: '100%', height: 150, backgroundColor: COLORS.primaryLight },
  projectBody: { padding: 14 },
  projectTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 },
  projectName: { fontSize: 16, fontWeight: '800', color: COLORS.text, flexShrink: 1 },
  projectCatBadge: { fontSize: 10.5, color: COLORS.primary, backgroundColor: COLORS.primaryLight, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, fontWeight: '700' },
  projectDesc: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 19, marginTop: 8 },
  techWrap: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 },
  techChip: { backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, marginRight: 6, marginBottom: 6 },
  techChipText: { fontSize: 11, fontWeight: '600', color: COLORS.text },
  linkRow: { flexDirection: 'row', gap: 12, marginTop: 4 },
  linkBadge: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  linkBadgeText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary, marginLeft: 3 },
  projectActions: { flexDirection: 'row', marginTop: 12 },
  subHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  subHeaderTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  smallAddBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primaryLight, paddingHorizontal: 11, paddingVertical: 6, borderRadius: RADIUS.pill, gap: 3 },
  smallAddText: { fontSize: 12.5, fontWeight: '700', color: COLORS.primary, marginLeft: 2 },
  inlineAi: { marginTop: 12, marginRight: 4, padding: 4, backgroundColor: COLORS.primaryLight, borderRadius: 8 },
  socialHeading: { fontSize: 15, fontWeight: '800', color: COLORS.text, marginTop: 14, marginBottom: 14 },
  reviewHero: { backgroundColor: COLORS.primary, borderRadius: RADIUS.xl, padding: 18, marginBottom: 18 },
  reviewHeroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 },
  reviewHeroTitle: { fontSize: 18, fontWeight: '800', color: COLORS.white, flex: 1 },
  statusPill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8 },
  statusPillText: { fontSize: 11, fontWeight: '800' },
  reviewHeroSub: { color: 'rgba(255,255,255,0.88)', fontSize: 12.5, marginBottom: 10 },
  reviewBtnRow: { flexDirection: 'row', marginTop: 16 },
  liveUrlCard: { backgroundColor: COLORS.successLight, borderRadius: RADIUS.md, padding: 14, marginBottom: 18 },
  liveActionPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.success, paddingHorizontal: 12, paddingVertical: 7, borderRadius: RADIUS.pill, gap: 5 },
  liveActionText: { color: COLORS.white, fontSize: 12, fontWeight: '700', marginLeft: 4 },
  liveUrlTitle: { fontSize: 13.5, fontWeight: '700', color: '#166534' },
  liveUrlText: { fontSize: 12, color: '#166534', marginTop: 3 },
  blockTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text, marginBottom: 10 },
  summaryList: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.borderLight, overflow: 'hidden' },
  summaryRow: { flexDirection: 'row', alignItems: 'center', padding: 13, borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
  summaryLabel: { fontSize: 13.5, fontWeight: '700', color: COLORS.text },
  summaryValue: { fontSize: 12.5, color: COLORS.textSecondary, marginTop: 2 },
  editPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primaryLight, paddingHorizontal: 9, paddingVertical: 5, borderRadius: RADIUS.pill, gap: 3 },
  editPillText: { fontSize: 11.5, fontWeight: '700', color: COLORS.primary, marginLeft: 2 },
  checklistCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 14, borderWidth: 1, borderColor: COLORS.borderLight },
  checkRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 7, gap: 9 },
  checkRowClickable: { backgroundColor: '#FFFBEB', borderRadius: 8, paddingHorizontal: 8, marginHorizontal: -8 },
  checkLabel: { flex: 1, fontSize: 13, color: COLORS.text, fontWeight: '500' },
  fixText: { fontSize: 12, fontWeight: '800', color: COLORS.warning },
  notReadyHint: { fontSize: 12, color: COLORS.textSecondary, marginTop: 10, lineHeight: 17 },
  readyHint: { fontSize: 12.5, color: COLORS.success, marginTop: 10, fontWeight: '600' },
});

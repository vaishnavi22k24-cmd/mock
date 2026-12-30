import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Customization, Portfolio, RootStackParamList, SectionKey } from '../types';
import { COLORS, COLOR_PRESETS, FONT_FAMILIES, RADIUS, SECTION_LABELS } from '../theme';
import { Header } from '../components/Header';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { Input } from '../components/Input';
import { LoadingView } from '../components/LoadingView';
import { EmptyState } from '../components/EmptyState';
import { LivePreviewWebView } from '../components/LivePreviewWebView';
import { portfolioService } from '../services/portfolioService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { defaultCustomization } from '../utils/portfolioDraft';
import { isValidHexColor } from '../utils/validation';

type Props = NativeStackScreenProps<RootStackParamList, 'Customization'>;

type ViewMode = 'edit' | 'preview' | 'split';
type ColorField = 'themeColor' | 'secondaryColor' | 'backgroundColor' | 'cardColor' | 'textColor' | 'mutedTextColor';

const SECTION_KEYS: SectionKey[] = [
  'hero',
  'about',
  'skills',
  'projects',
  'experience',
  'education',
  'certifications',
  'contact',
];

const COLOR_FIELDS: { key: ColorField; label: string; hint: string; swatches: string[] }[] = [
  {
    key: 'themeColor',
    label: 'Primary Accent',
    hint: 'Buttons, links, badges & highlights',
    swatches: ['#6558E8', '#0284C7', '#059669', '#EA580C', '#E11D48', '#9333EA', '#0F4C81', '#18181B'],
  },
  {
    key: 'secondaryColor',
    label: 'Secondary Accent',
    hint: 'Gradients & supporting accents',
    swatches: ['#8B7CF6', '#38BDF8', '#34D399', '#FB923C', '#FB7185', '#DB2777', '#22D3EE', '#52525B'],
  },
  {
    key: 'backgroundColor',
    label: 'Page Background',
    hint: 'Overall website canvas color',
    swatches: ['#F7F7FC', '#FFFFFF', '#FAF9F6', '#F1F5F9', '#FFF7ED', '#FAF5FF', '#F0FDF4', '#0B1120'],
  },
  {
    key: 'cardColor',
    label: 'Card Surface',
    hint: 'Project, skill & timeline cards',
    swatches: ['#FFFFFF', '#F8FAFC', '#F4F4F5', '#111A2E', '#1E293B', '#FFFBEB', '#F0F9FF', '#FAF5FF'],
  },
  {
    key: 'textColor',
    label: 'Main Text',
    hint: 'Headings & body copy',
    swatches: ['#202033', '#0F172A', '#18181B', '#1C1917', '#1E1B4B', '#0F4C81', '#064E3B', '#E2E8F0'],
  },
  {
    key: 'mutedTextColor',
    label: 'Muted Text',
    hint: 'Subtitles, dates & captions',
    swatches: ['#77778A', '#64748B', '#71717A', '#57534E', '#4B5563', '#475569', '#6B7280', '#94A3B8'],
  },
];

const LAYOUT_OPTIONS: { value: Customization['layoutStyle']; label: string; desc: string; icon: string }[] = [
  { value: 'classic', label: 'Classic', desc: 'Timeless single-column sections', icon: 'list-outline' },
  { value: 'cards', label: 'Cards', desc: 'Modern elevated bento cards', icon: 'grid-outline' },
  { value: 'minimal', label: 'Minimal', desc: 'Clean typography-first layout', icon: 'remove-outline' },
  { value: 'split', label: 'Split', desc: 'Two-column structured grids', icon: 'albums-outline' },
];

const HERO_OPTIONS: { value: Customization['heroStyle']; label: string; desc: string }[] = [
  { value: 'left', label: 'Left Aligned', desc: 'Editorial left-aligned intro' },
  { value: 'centered', label: 'Centered', desc: 'Balanced centered hero' },
  { value: 'banner', label: 'Bold Banner', desc: 'Full-width accent banner' },
];

const mergeCustomization = (raw: Partial<Customization> | undefined, templateKey: string): Customization => {
  const base = defaultCustomization(templateKey);
  const c = raw || {};
  const visibility = { ...base.sectionVisibility };
  if (c.sectionVisibility) {
    SECTION_KEYS.forEach((k) => {
      if (typeof c.sectionVisibility?.[k] === 'boolean') visibility[k] = c.sectionVisibility[k];
    });
  }
  const rawOrder = Array.isArray(c.sectionOrder) ? c.sectionOrder.filter((k): k is SectionKey => SECTION_KEYS.includes(k as SectionKey)) : [];
  const order: SectionKey[] = [...rawOrder, ...SECTION_KEYS.filter((k) => !rawOrder.includes(k))];

  return {
    ...base,
    ...c,
    typography: { ...base.typography, ...(c.typography || {}) },
    sectionVisibility: visibility,
    sectionOrder: order,
    socialLinks: { ...base.socialLinks, ...(c.socialLinks || {}) },
  };
};

const ColorEditor: React.FC<{
  config: (typeof COLOR_FIELDS)[number];
  value: string;
  onChange: (hex: string) => void;
}> = ({ config, value, onChange }) => {
  const [text, setText] = useState(value);
  const [invalid, setInvalid] = useState(false);

  useEffect(() => {
    setText(value);
    setInvalid(false);
  }, [value]);

  const handleText = (t: string) => {
    const clean = t.startsWith('#') || t === '' ? t : `#${t}`;
    setText(clean.toUpperCase());
    if (isValidHexColor(clean)) {
      setInvalid(false);
      onChange(clean.toUpperCase());
    } else {
      setInvalid(true);
    }
  };

  return (
    <View style={styles.colorFieldBox}>
      <View style={styles.colorFieldHeader}>
        <View style={[styles.bigSwatch, { backgroundColor: isValidHexColor(value) ? value : '#CCCCCC' }]} />
        <View style={{ flex: 1, marginRight: 10 }}>
          <Text style={styles.colorLabel}>{config.label}</Text>
          <Text style={styles.colorHint}>{config.hint}</Text>
        </View>
        <View style={{ width: 118 }}>
          <Input
            value={text}
            onChangeText={handleText}
            onBlur={() => {
              if (!isValidHexColor(text)) {
                setText(value);
                setInvalid(false);
              }
            }}
            autoCapitalize="characters"
            maxLength={7}
            placeholder="#6558E8"
            error={invalid ? 'Use #RRGGBB' : undefined}
            style={styles.hexInput}
          />
        </View>
      </View>
      <View style={styles.swatchRow}>
        {config.swatches.map((hex) => {
          const active = value.toUpperCase() === hex.toUpperCase();
          return (
            <TouchableOpacity
              key={hex}
              onPress={() => onChange(hex)}
              style={[styles.miniSwatch, { backgroundColor: hex }, active && styles.miniSwatchActive]}
              hitSlop={{ top: 4, bottom: 4, left: 2, right: 2 }}
            >
              {active ? <Ionicons name="checkmark" size={13} color={hex === '#FFFFFF' || hex === '#F8FAFC' ? COLORS.text : '#FFFFFF'} /> : null}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export const PortfolioCustomizationScreen: React.FC<Props> = ({ route, navigation }) => {
  const { portfolioId, portfolio: passedPortfolio } = route.params;
  const { apiBaseUrl } = useAuth();
  const { showToast } = useToast();

  const [portfolio, setPortfolio] = useState<Portfolio | null>(passedPortfolio || null);
  const [customization, setCustomization] = useState<Customization>(() =>
    mergeCustomization(passedPortfolio?.customization, passedPortfolio?.selectedTemplate || 'modern-developer')
  );
  const [savedCust, setSavedCust] = useState<Customization>(() =>
    mergeCustomization(passedPortfolio?.customization, passedPortfolio?.selectedTemplate || 'modern-developer')
  );
  const [loading, setLoading] = useState(!passedPortfolio);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('edit');
  const [deviceMode, setDeviceMode] = useState<'mobile' | 'desktop'>('mobile');
  const [reloadKey, setReloadKey] = useState(0);
  const [previewPortfolio, setPreviewPortfolio] = useState<Portfolio | null>(
    passedPortfolio ? { ...passedPortfolio, customization: mergeCustomization(passedPortfolio.customization, passedPortfolio.selectedTemplate) } : null
  );

  const isDirty = useMemo(() => JSON.stringify(customization) !== JSON.stringify(savedCust), [customization, savedCust]);

  const fetchPortfolio = useCallback(async () => {
    setError('');
    try {
      const res = await portfolioService.getById(portfolioId);
      const p = res.portfolio;
      const c = mergeCustomization(p.customization, p.selectedTemplate);
      setPortfolio(p);
      setCustomization(c);
      setSavedCust(c);
    } catch (err) {
      if (!portfolio) setError(getErrorMessage(err, 'Could not load portfolio customization.'));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [portfolioId]);

  useEffect(() => {
    fetchPortfolio();
  }, [fetchPortfolio]);

  // Debounce live preview updates by 300ms
  useEffect(() => {
    if (!portfolio) return;
    const timer = setTimeout(() => {
      setPreviewPortfolio({ ...portfolio, customization });
    }, 300);
    return () => clearTimeout(timer);
  }, [customization, portfolio]);

  const handleSave = async (silent = false): Promise<boolean> => {
    setSaving(true);
    try {
      const updated = await portfolioService.update(portfolioId, { customization });
      const nextCust = mergeCustomization(updated.customization, updated.selectedTemplate || portfolio?.selectedTemplate || 'modern-developer');
      setCustomization(nextCust);
      setSavedCust(nextCust);
      setPortfolio(updated);
      if (!silent) showToast('Design customization saved!', 'success');
      return true;
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not save customization. Please try again.'), 'error');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleBack = useCallback(() => {
    if (!isDirty) {
      navigation.goBack();
      return;
    }
    Alert.alert('Unsaved Design Changes', 'Your color or layout changes have not been saved yet.', [
      { text: 'Discard', style: 'destructive', onPress: () => navigation.goBack() },
      { text: 'Keep Editing', style: 'cancel' },
      {
        text: 'Save & Exit',
        onPress: async () => {
          const ok = await handleSave(true);
          if (ok) navigation.goBack();
        },
      },
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDirty, customization, navigation]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      handleBack();
      return true;
    });
    return () => sub.remove();
  }, [handleBack]);

  const patchCust = (patch: Partial<Customization>) => {
    setCustomization((prev) => ({ ...prev, ...patch }));
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= customization.sectionOrder.length) return;
    const next = [...customization.sectionOrder];
    const tmp = next[index];
    next[index] = next[target];
    next[target] = tmp;
    patchCust({ sectionOrder: next });
  };

  const renderPreviewPane = (flexStyle: object) => (
    <View style={[styles.previewPane, flexStyle]}>
      <View style={styles.previewTopBar}>
        <View style={styles.liveIndicator}>
          <View style={styles.liveDot} />
          <Text style={styles.liveLabel}>LIVE PREVIEW{isDirty ? ' · Unsaved' : ''}</Text>
        </View>
        <View style={styles.deviceToggle}>
          <TouchableOpacity onPress={() => setDeviceMode('mobile')} style={[styles.devBtn, deviceMode === 'mobile' && styles.devBtnActive]}>
            <Ionicons name="phone-portrait-outline" size={14} color={deviceMode === 'mobile' ? COLORS.white : COLORS.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setDeviceMode('desktop')} style={[styles.devBtn, deviceMode === 'desktop' && styles.devBtnActive]}>
            <Ionicons name="desktop-outline" size={14} color={deviceMode === 'desktop' ? COLORS.white : COLORS.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.previewBody}>
        {previewPortfolio ? (
          <LivePreviewWebView
            key={`${deviceMode}-${reloadKey}`}
            portfolio={previewPortfolio}
            apiBaseUrl={apiBaseUrl}
            deviceMode={deviceMode}
          />
        ) : null}
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.root}>
        <Header title="Customize Design" onBack={() => navigation.goBack()} />
        <LoadingView message="Loading design studio…" />
      </View>
    );
  }

  if (error || !portfolio) {
    return (
      <View style={styles.root}>
        <Header title="Customize Design" onBack={() => navigation.goBack()} />
        <View style={{ padding: 24 }}>
          <EmptyState icon="color-palette-outline" title="Unable to load design" description={error} />
          <Button title="Retry" onPress={() => { setLoading(true); fetchPortfolio(); }} variant="outline" fullWidth />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Header
        title="Customize Design"
        subtitle={portfolio.title}
        onBack={handleBack}
        rightIcon="refresh-outline"
        onRightPress={() => {
          setReloadKey((k) => k + 1);
          setPreviewPortfolio({ ...portfolio, customization });
          showToast('Preview refreshed.', 'info', 2000);
        }}
      />

      <View style={styles.modeBar}>
        {(
          [
            { key: 'edit', label: 'Edit Design', icon: 'options-outline' },
            { key: 'split', label: 'Split View', icon: 'browsers-outline' },
            { key: 'preview', label: 'Full Preview', icon: 'eye-outline' },
          ] as { key: ViewMode; label: string; icon: string }[]
        ).map((m) => (
          <TouchableOpacity
            key={m.key}
            onPress={() => setViewMode(m.key)}
            style={[styles.modeTab, viewMode === m.key && styles.modeTabActive]}
          >
            <Ionicons name={m.icon} size={15} color={viewMode === m.key ? COLORS.white : COLORS.textSecondary} />
            <Text style={[styles.modeTabText, viewMode === m.key && { color: COLORS.white }]}>{m.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {viewMode !== 'edit' ? renderPreviewPane(viewMode === 'preview' ? { flex: 1 } : { height: '44%' }) : null}

      {viewMode !== 'preview' ? (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {portfolio.status === 'published' ? (
              <View style={styles.liveNotice}>
                <Ionicons name="globe-outline" size={15} color={COLORS.success} />
                <Text style={styles.liveNoticeText}>This portfolio is live — tap Save Design to push design updates to your public URL.</Text>
              </View>
            ) : null}

            <Text style={styles.sectionHeading}>Color Themes</Text>
            <Text style={styles.sectionDesc}>Apply a coordinated palette instantly, then fine-tune individual colors below.</Text>
            <View style={styles.presetGrid}>
              {Object.entries(COLOR_PRESETS).map(([key, preset]) => (
                <TouchableOpacity
                  key={key}
                  style={styles.presetCard}
                  onPress={() => {
                    patchCust(preset.colors);
                    showToast(`${preset.label} palette applied`, 'info', 2000);
                  }}
                  activeOpacity={0.85}
                >
                  <View style={styles.presetDots}>
                    {[preset.colors.themeColor, preset.colors.secondaryColor, preset.colors.backgroundColor].map((c, i) => (
                      <View key={i} style={[styles.presetDot, { backgroundColor: c, marginLeft: i ? -6 : 0, zIndex: 3 - i, borderColor: COLORS.white }]} />
                    ))}
                  </View>
                  <Text style={styles.presetLabel} numberOfLines={1}>{preset.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionHeading}>Custom Colors</Text>
            {COLOR_FIELDS.map((field) => (
              <ColorEditor
                key={field.key}
                config={field}
                value={customization[field.key]}
                onChange={(hex) => patchCust({ [field.key]: hex })}
              />
            ))}

            <Text style={styles.sectionHeading}>Typography</Text>
            <Text style={styles.fieldLabel}>Font Family</Text>
            <View style={styles.chipsWrap}>
              {FONT_FAMILIES.map((font) => (
                <Chip
                  key={font}
                  label={font}
                  selected={customization.fontFamily === font}
                  onPress={() => patchCust({ fontFamily: font })}
                  style={{ marginRight: 8, marginBottom: 8 }}
                />
              ))}
            </View>

            <Text style={styles.fieldLabel}>Body Font Size</Text>
            <View style={styles.chipsWrap}>
              {(
                [
                  { v: 'small', l: 'Small' },
                  { v: 'medium', l: 'Medium' },
                  { v: 'large', l: 'Large' },
                ] as const
              ).map((s) => (
                <Chip
                  key={s.v}
                  label={s.l}
                  selected={customization.fontSize === s.v}
                  onPress={() => patchCust({ fontSize: s.v })}
                  style={{ marginRight: 8 }}
                />
              ))}
            </View>

            <Text style={styles.fieldLabel}>Heading Weight</Text>
            <View style={styles.chipsWrap}>
              {[400, 500, 600, 700, 800].map((w) => (
                <Chip
                  key={w}
                  label={`${w}${w === 400 ? ' Regular' : w === 700 ? ' Bold' : w === 800 ? ' ExtraBold' : ''}`}
                  selected={Number(customization.typography.headingWeight) === w}
                  onPress={() => patchCust({ typography: { ...customization.typography, headingWeight: w } })}
                  style={{ marginRight: 8, marginBottom: 8 }}
                />
              ))}
            </View>

            <Text style={styles.fieldLabel}>Line Height</Text>
            <View style={styles.chipsWrap}>
              {[1.3, 1.4, 1.5, 1.6, 1.8, 2.0].map((lh) => (
                <Chip
                  key={lh}
                  label={`${lh}x`}
                  selected={Number(customization.typography.lineHeight) === lh}
                  onPress={() => patchCust({ typography: { ...customization.typography, lineHeight: lh } })}
                  style={{ marginRight: 8, marginBottom: 8 }}
                />
              ))}
            </View>

            <Text style={styles.fieldLabel}>Letter Spacing</Text>
            <View style={styles.chipsWrap}>
              {[
                { v: -0.5, l: 'Tight (-0.5)' },
                { v: 0, l: 'Normal (0)' },
                { v: 0.5, l: 'Wide (+0.5)' },
                { v: 1, l: 'Spacious (+1)' },
              ].map((ls) => (
                <Chip
                  key={ls.v}
                  label={ls.l}
                  selected={Number(customization.typography.letterSpacing) === ls.v}
                  onPress={() => patchCust({ typography: { ...customization.typography, letterSpacing: ls.v } })}
                  style={{ marginRight: 8, marginBottom: 8 }}
                />
              ))}
            </View>

            <Text style={styles.sectionHeading}>Layout Style</Text>
            {LAYOUT_OPTIONS.map((opt) => {
              const active = customization.layoutStyle === opt.value;
              return (
                <TouchableOpacity
                  key={opt.value}
                  style={[styles.optionCard, active && styles.optionCardActive]}
                  onPress={() => patchCust({ layoutStyle: opt.value })}
                  activeOpacity={0.85}
                >
                  <View style={[styles.optionIcon, active && { backgroundColor: COLORS.primary }]}>
                    <Ionicons name={opt.icon} size={20} color={active ? COLORS.white : COLORS.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.optionTitle}>{opt.label}</Text>
                    <Text style={styles.optionDesc}>{opt.desc}</Text>
                  </View>
                  <Ionicons name={active ? 'radio-button-on' : 'radio-button-off'} size={21} color={active ? COLORS.primary : COLORS.muted} />
                </TouchableOpacity>
              );
            })}

            <Text style={styles.sectionHeading}>Hero Header Style</Text>
            {HERO_OPTIONS.map((opt) => {
              const active = customization.heroStyle === opt.value;
              return (
                <TouchableOpacity
                  key={opt.value}
                  style={[styles.optionCard, active && styles.optionCardActive]}
                  onPress={() => patchCust({ heroStyle: opt.value })}
                  activeOpacity={0.85}
                >
                  <View style={[styles.optionIcon, active && { backgroundColor: COLORS.primary }]}>
                    <Ionicons name="easel-outline" size={19} color={active ? COLORS.white : COLORS.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.optionTitle}>{opt.label}</Text>
                    <Text style={styles.optionDesc}>{opt.desc}</Text>
                  </View>
                  <Ionicons name={active ? 'radio-button-on' : 'radio-button-off'} size={21} color={active ? COLORS.primary : COLORS.muted} />
                </TouchableOpacity>
              );
            })}

            <Text style={styles.sectionHeading}>Section Order & Visibility</Text>
            <Text style={styles.sectionDesc}>Use the arrows to reorder sections on your website. Toggle off sections you want hidden.</Text>
            <View style={styles.sectionsBox}>
              {customization.sectionOrder.map((key, index) => {
                const visible = customization.sectionVisibility[key] !== false;
                return (
                  <View key={key} style={[styles.sectionRow, index < customization.sectionOrder.length - 1 && styles.sectionRowBorder]}>
                    <View style={styles.orderArrows}>
                      <TouchableOpacity onPress={() => moveSection(index, -1)} disabled={index === 0} style={styles.arrowBtn}>
                        <Ionicons name="chevron-up" size={18} color={index === 0 ? COLORS.border : COLORS.text} />
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => moveSection(index, 1)} disabled={index === customization.sectionOrder.length - 1} style={styles.arrowBtn}>
                        <Ionicons name="chevron-down" size={18} color={index === customization.sectionOrder.length - 1 ? COLORS.border : COLORS.text} />
                      </TouchableOpacity>
                    </View>
                    <View style={{ flex: 1, marginLeft: 8 }}>
                      <Text style={[styles.sectionRowLabel, !visible && { color: COLORS.muted }]}>{SECTION_LABELS[key] || key}</Text>
                    </View>
                    <Switch
                      value={visible}
                      onValueChange={(val) => patchCust({ sectionVisibility: { ...customization.sectionVisibility, [key]: val } })}
                      trackColor={{ false: COLORS.border, true: COLORS.primary }}
                      thumbColor={COLORS.white}
                    />
                  </View>
                );
              })}
            </View>

            <View style={{ marginTop: 22 }}>
              <Button
                title="Reset to Template Defaults"
                onPress={() => {
                  const defaults = defaultCustomization(portfolio.selectedTemplate);
                  // Keep user's chosen section order & visibility on reset so content isn't unexpectedly hidden
                  patchCust({
                    ...defaults,
                    sectionOrder: customization.sectionOrder,
                    sectionVisibility: customization.sectionVisibility,
                  });
                  showToast('Template color & style defaults applied — tap Save Design to keep.', 'info', 3500);
                }}
                variant="outline"
                icon="refresh-outline"
                fullWidth
              />
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <Button
              title={saving ? 'Saving…' : isDirty ? 'Save Design *' : 'Save Design'}
              onPress={() => handleSave()}
              loading={saving}
              icon="save-outline"
              fullWidth
              size="lg"
              disabled={!isDirty}
            />
          </View>
        </KeyboardAvoidingView>
      ) : (
        <View style={styles.footer}>
          <Button
            title={saving ? 'Saving…' : isDirty ? 'Save Design *' : 'Back to Editor'}
            onPress={() => {
              if (isDirty) handleSave();
              else setViewMode('edit');
            }}
            loading={saving}
            icon={isDirty ? 'save-outline' : 'options-outline'}
            fullWidth
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  modeBar: { flexDirection: 'row', backgroundColor: COLORS.white, padding: 8, gap: 6, borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
  modeTab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 8, borderRadius: RADIUS.sm, backgroundColor: COLORS.background, gap: 5 },
  modeTabActive: { backgroundColor: COLORS.primary },
  modeTabText: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary, marginLeft: 4 },
  previewPane: { backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  previewTopBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 6, backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
  liveIndicator: { flexDirection: 'row', alignItems: 'center' },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.success, marginRight: 6 },
  liveLabel: { fontSize: 11, fontWeight: '800', color: COLORS.textSecondary },
  deviceToggle: { flexDirection: 'row', gap: 4 },
  devBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6, backgroundColor: COLORS.background },
  devBtnActive: { backgroundColor: COLORS.primary },
  previewBody: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 30 },
  liveNotice: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.successLight, borderRadius: RADIUS.md, padding: 10, marginBottom: 16, gap: 7 },
  liveNoticeText: { flex: 1, fontSize: 12, color: '#166534', fontWeight: '600' },
  sectionHeading: { fontSize: 17, fontWeight: '800', color: COLORS.text, marginTop: 20, marginBottom: 4 },
  sectionDesc: { fontSize: 12.5, color: COLORS.textSecondary, lineHeight: 18, marginBottom: 12 },
  presetGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  presetCard: { width: '31.8%', flexGrow: 1, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, padding: 10, alignItems: 'center' },
  presetDots: { flexDirection: 'row', marginBottom: 8, marginTop: 2 },
  presetDot: { width: 22, height: 22, borderRadius: 11, borderWidth: 2 },
  presetLabel: { fontSize: 11, fontWeight: '700', color: COLORS.text },
  colorFieldBox: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: COLORS.borderLight },
  colorFieldHeader: { flexDirection: 'row', alignItems: 'center' },
  bigSwatch: { width: 40, height: 40, borderRadius: 10, borderWidth: 1.5, borderColor: COLORS.border, marginRight: 12 },
  colorLabel: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  colorHint: { fontSize: 11.5, color: COLORS.textSecondary, marginTop: 2 },
  hexInput: { textAlign: 'center', fontSize: 13, paddingVertical: 0, height: 20, fontWeight: '700' },
  swatchRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  miniSwatch: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  miniSwatchActive: { borderWidth: 2.5, borderColor: COLORS.primary },
  fieldLabel: { fontSize: 13.5, fontWeight: '700', color: COLORS.text, marginTop: 12, marginBottom: 9 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap' },
  optionCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderWidth: 1.4, borderColor: COLORS.border, borderRadius: RADIUS.md, padding: 13, marginBottom: 9 },
  optionCardActive: { borderColor: COLORS.primary, backgroundColor: '#FBFAFF' },
  optionIcon: { width: 38, height: 38, borderRadius: 10, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  optionTitle: { fontSize: 14.5, fontWeight: '700', color: COLORS.text },
  optionDesc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  sectionsBox: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.borderLight, overflow: 'hidden' },
  sectionRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8 },
  sectionRowBorder: { borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
  orderArrows: { flexDirection: 'row', alignItems: 'center' },
  arrowBtn: { padding: 6 },
  sectionRowLabel: { fontSize: 13.5, fontWeight: '600', color: COLORS.text },
  footer: { padding: 14, backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.borderLight },
});

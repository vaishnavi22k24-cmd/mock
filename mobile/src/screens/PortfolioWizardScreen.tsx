import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BackHandler,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Clipboard from '@react-native-clipboard/clipboard';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  AchievementItem,
  CertificationItem,
  EducationItem,
  ExperienceItem,
  Portfolio,
  ProjectItem,
  RootStackParamList,
  Skill,
  TemplateItem,
} from '../types';
import { COLORS, RADIUS } from '../theme';
import { Header } from '../components/Header';
import { Button } from '../components/Button';
import { ProgressBar } from '../components/ProgressBar';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { LoadingView } from '../components/LoadingView';
import { AIAssistModal, AIMode } from '../components/AIAssistModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { portfolioService, CreatePortfolioPayload } from '../services/portfolioService';
import { templateService } from '../services/templateService';
import { getErrorMessage } from '../services/api';
import {
  WizardFormState,
  createEmptyWizardForm,
  defaultCustomization,
  formToPayload,
  formToPortfolioPreview,
  portfolioToForm,
} from '../utils/portfolioDraft';
import { storage, WIZARD_DRAFT_PREFIX } from '../utils/storage';
import { buildPublicUrl } from '../utils/formatting';
import { isValidEmail } from '../utils/validation';
import {
  AchievementFormModal,
  AIRequest,
  CertificationFormModal,
  EducationFormModal,
  ExperienceFormModal,
  ProjectFormModal,
  SkillFormModal,
} from '../components/wizard/ItemModals';
import {
  CategoryTemplateStep,
  EntryListSection,
  PersonalInfoStep,
  SkillsStep,
  StepIntro,
} from '../components/wizard/WizardStepsA';
import {
  CertificationsAchievementsStep,
  ContactInfoStep,
  ProjectsStep,
  ReviewStep,
  getPublishChecks,
} from '../components/wizard/WizardStepsB';

type Props = NativeStackScreenProps<RootStackParamList, 'PortfolioWizard'>;

const STEPS = [
  { short: 'Basics', title: 'Category & Template', icon: 'grid-outline' },
  { short: 'Personal', title: 'Personal Information', icon: 'person-outline' },
  { short: 'Skills', title: 'Skills & Expertise', icon: 'code-slash-outline' },
  { short: 'Education', title: 'Education', icon: 'school-outline' },
  { short: 'Experience', title: 'Experience & Internships', icon: 'briefcase-outline' },
  { short: 'Projects', title: 'Projects', icon: 'rocket-outline' },
  { short: 'Awards', title: 'Certifications & Achievements', icon: 'ribbon-outline' },
  { short: 'Contact', title: 'Contact & Socials', icon: 'mail-outline' },
  { short: 'Review', title: 'Review & Publish', icon: 'checkmark-done-outline' },
];

interface CachedDraft {
  form: WizardFormState;
  savedAt: string;
}

const mapServerProjects = (list: ProjectItem[]): ProjectItem[] =>
  list.map((pr) => ({
    ...pr,
    projectName: pr.projectName || pr.name || '',
    projectDescription: pr.projectDescription || pr.description || '',
    technologiesUsed: Array.isArray(pr.technologiesUsed) ? pr.technologiesUsed : [],
  }));

export const PortfolioWizardScreen: React.FC<Props> = ({ route, navigation }) => {
  const { user, apiBaseUrl } = useAuth();
  const { showToast } = useToast();
  const routePortfolioId = route.params?.portfolioId;
  const routeTemplateKey = route.params?.templateKey;
  const routeTemplateName = route.params?.templateName;

  const initialForm = useRef<WizardFormState>(
    createEmptyWizardForm(user, routeTemplateKey, routeTemplateName)
  ).current;

  const [form, setForm] = useState<WizardFormState>(() => {
    const f = { ...initialForm };
    if (!routePortfolioId && user) {
      f.title = `${user.name.split(' ')[0]}'s Portfolio`;
    }
    return f;
  });
  const formRef = useRef(form);
  const dirtyRef = useRef(false);
  const localSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [portfolioId, setPortfolioId] = useState<string | undefined>(routePortfolioId);
  const portfolioIdRef = useRef<string | undefined>(routePortfolioId);
  const [slug, setSlug] = useState('');
  const customizingRef = useRef(false);
  const [status, setStatus] = useState<'draft' | 'published'>('draft');
  const [publicUrl, setPublicUrl] = useState('');
  const [step, setStep] = useState(0);

  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [loading, setLoading] = useState(Boolean(routePortfolioId));
  const [initialError, setInitialError] = useState('');
  const [restoredLocal, setRestoredLocal] = useState(false);

  const [saving, setSaving] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [saveError, setSaveError] = useState('');

  const [exitModal, setExitModal] = useState(false);
  const [exitSaving, setExitSaving] = useState(false);

  // Item modals state
  const [skillModal, setSkillModal] = useState<{ visible: boolean; index: number | null }>({ visible: false, index: null });
  const [eduModal, setEduModal] = useState<{ visible: boolean; index: number | null }>({ visible: false, index: null });
  const [expModal, setExpModal] = useState<{ visible: boolean; index: number | null }>({ visible: false, index: null });
  const [projModal, setProjModal] = useState<{ visible: boolean; index: number | null }>({ visible: false, index: null });
  const [certModal, setCertModal] = useState<{ visible: boolean; index: number | null }>({ visible: false, index: null });
  const [achModal, setAchModal] = useState<{ visible: boolean; index: number | null }>({ visible: false, index: null });

  const [deleteConfirm, setDeleteConfirm] = useState<{
    field: 'education' | 'experience' | 'projects' | 'certifications' | 'achievements';
    index: number;
    label: string;
  } | null>(null);
  const [deletingProject, setDeletingProject] = useState(false);

  const [aiModal, setAiModal] = useState<{
    visible: boolean;
    mode: AIMode;
    initialText?: string;
    context: NonNullable<AIRequest['context']>;
    onApply: (text: string) => void;
    onAcceptSkills?: (skills: { name: string; proficiency?: string; category?: string }[]) => void;
  }>({ visible: false, mode: 'summary', context: {}, onApply: () => {} });

  const scrollRef = useRef<ScrollView>(null);

  const updateForm = useCallback((updater: (prev: WizardFormState) => WizardFormState) => {
    setForm((prev) => {
      const next = updater(prev);
      formRef.current = next;
      dirtyRef.current = true;
      if (localSaveTimer.current) clearTimeout(localSaveTimer.current);
      const key = WIZARD_DRAFT_PREFIX + (portfolioIdRef.current || 'new');
      const snapshot = next;
      localSaveTimer.current = setTimeout(() => {
        const payload: CachedDraft = { form: snapshot, savedAt: new Date().toISOString() };
        storage.set(key, payload);
      }, 500);
      return next;
    });
  }, []);

  const loadExisting = useCallback(async () => {
    if (!routePortfolioId) return;
    setLoading(true);
    setInitialError('');
    try {
      const res = await portfolioService.getById(routePortfolioId);
      const p = res.portfolio;
      const f = portfolioToForm(p);
      formRef.current = f;
      setForm(f);
      portfolioIdRef.current = p._id;
      setPortfolioId(p._id);
      setSlug(p.slug || '');
      setStatus(p.status);
      setPublicUrl(p.publicUrl || buildPublicUrl(p.slug, apiBaseUrl));
      setStep(Math.min(8, Math.max(0, f.lastStep || 0)));
      dirtyRef.current = false;
    } catch (err) {
      setInitialError(getErrorMessage(err, 'Could not load this portfolio.'));
    } finally {
      setLoading(false);
    }
  }, [routePortfolioId, apiBaseUrl]);

  useEffect(() => {
    if (routePortfolioId) {
      loadExisting();
    } else {
      // Try restoring unsaved local draft for brand-new portfolio
      (async () => {
        const cached = await storage.get<CachedDraft>(WIZARD_DRAFT_PREFIX + 'new');
        if (
          cached?.form &&
          (cached.form.summary ||
            cached.form.skills?.length ||
            cached.form.projects?.length ||
            cached.form.experience?.length)
        ) {
          const restored: WizardFormState = {
            ...cached.form,
            selectedTemplate: routeTemplateKey || cached.form.selectedTemplate,
            templateName: routeTemplateName || cached.form.templateName,
            customization: routeTemplateKey
              ? { ...cached.form.customization, ...defaultCustomization(routeTemplateKey) }
              : cached.form.customization,
          };
          formRef.current = restored;
          setForm(restored);
          setStep(Math.min(8, Math.max(0, restored.lastStep || 0)));
          setRestoredLocal(true);
          dirtyRef.current = true;
        }
      })();
    }
    templateService
      .list()
      .then(setTemplates)
      .catch(() => {
        // Wizard has built-in fallback template list
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routePortfolioId]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      if (!customizingRef.current || !portfolioIdRef.current) return;
      customizingRef.current = false;
      const pid = portfolioIdRef.current;
      portfolioService
        .getById(pid)
        .then((res) => {
          const fresh = res.portfolio;
          setForm((prev) => {
            const next: WizardFormState = {
              ...prev,
              customization: {
                ...prev.customization,
                ...(fresh.customization || {}),
                typography: { ...prev.customization.typography, ...(fresh.customization?.typography || {}) },
                sectionVisibility: { ...prev.customization.sectionVisibility, ...(fresh.customization?.sectionVisibility || {}) },
                socialLinks: { ...prev.customization.socialLinks, ...(fresh.customization?.socialLinks || {}) },
              },
              projects: mapServerProjects(fresh.projects || prev.projects),
            };
            formRef.current = next;
            return next;
          });
          setStatus(fresh.status);
          setSlug(fresh.slug || '');
          if (fresh.publicUrl) setPublicUrl(fresh.publicUrl);
          dirtyRef.current = false;
        })
        .catch(() => {
          // Keep current form state if refresh fails
        });
    });
    return unsubscribe;
  }, [navigation]);

  const handleHeaderBack = useCallback(() => {
    if (step > 0) {
      setStep((s) => Math.max(0, s - 1));
      scrollRef.current?.scrollTo({ y: 0, animated: false });
      return;
    }
    if (dirtyRef.current) setExitModal(true);
    else navigation.goBack();
  }, [step, navigation]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      handleHeaderBack();
      return true;
    });
    return () => sub.remove();
  }, [handleHeaderBack]);

  const goToStep = (target: number) => {
    const clamped = Math.min(8, Math.max(0, target));
    setStep(clamped);
    updateForm((p) => ({ ...p, lastStep: clamped }));
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const persistToServer = async (targetLastStep: number): Promise<Portfolio> => {
    const current = formRef.current;
    const payload = formToPayload(current, targetLastStep);
    let saved: Portfolio;
    let resolvedPublicUrl = '';

    if (portfolioIdRef.current) {
      saved = await portfolioService.update(portfolioIdRef.current, payload);
    } else {
      const created = await portfolioService.create(payload as CreatePortfolioPayload);
      saved = created.portfolio;
      resolvedPublicUrl = created.publicUrl;
      portfolioIdRef.current = saved._id;
      setPortfolioId(saved._id);
      // migrate 'new' local draft cache to the real portfolio id
      await storage.remove(WIZARD_DRAFT_PREFIX + 'new');
    }

    resolvedPublicUrl = resolvedPublicUrl || saved.publicUrl || buildPublicUrl(saved.slug, apiBaseUrl);
    setStatus(saved.status);
    setSlug(saved.slug || '');
    setPublicUrl(resolvedPublicUrl);
    dirtyRef.current = false;
    setRestoredLocal(false);

    const nextForm: WizardFormState = {
      ...current,
      lastStep: targetLastStep,
      projects: Array.isArray(saved.projects) ? mapServerProjects(saved.projects) : current.projects,
      customization: saved.customization
        ? { ...current.customization, ...saved.customization, typography: { ...current.customization.typography, ...(saved.customization.typography || {}) } }
        : current.customization,
    };
    formRef.current = nextForm;
    setForm(nextForm);
    storage.set(WIZARD_DRAFT_PREFIX + saved._id, { form: nextForm, savedAt: new Date().toISOString() } as CachedDraft);
    return saved;
  };

  const ensurePortfolioId = async (): Promise<string> => {
    if (portfolioIdRef.current) return portfolioIdRef.current;
    const saved = await persistToServer(step);
    return saved._id;
  };

  const handleNext = async () => {
    setSaveError('');
    // Light inline validation before advancing
    if (step === 1 && form.personalInformation.email && !isValidEmail(form.personalInformation.email)) {
      showToast('Please enter a valid contact email (or clear it).', 'error');
      return;
    }
    if (step === 7 && form.contactInformation.professionalEmail && !isValidEmail(form.contactInformation.professionalEmail)) {
      showToast('Please enter a valid professional email address.', 'error');
      return;
    }
    if (step >= 8) {
      handleSaveDraft();
      return;
    }
    setSaving(true);
    try {
      await persistToServer(step + 1);
      setStep((s) => Math.min(8, s + 1));
      scrollRef.current?.scrollTo({ y: 0, animated: false });
    } catch (err) {
      setSaveError(getErrorMessage(err, 'Could not save progress to the server. Your work is backed up locally — check your connection and tap Continue to retry.'));
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDraft = async () => {
    setSaveError('');
    setSavingDraft(true);
    try {
      await persistToServer(step);
      showToast(status === 'published' ? 'Changes saved to your live portfolio!' : 'Draft saved to your account.', 'success');
    } catch (err) {
      setSaveError(getErrorMessage(err, 'Could not save draft right now. A local backup has been kept on this device.'));
      showToast(getErrorMessage(err, 'Could not save draft.'), 'error');
    } finally {
      setSavingDraft(false);
    }
  };

  const handleSaveAndExit = async () => {
    setExitSaving(true);
    setSaveError('');
    try {
      await persistToServer(step);
      setExitModal(false);
      dirtyRef.current = false;
      showToast('Draft saved!', 'success');
      navigation.goBack();
    } catch (err) {
      setExitModal(false);
      setSaveError(getErrorMessage(err, 'Could not save to server. Tap exit again or keep editing.'));
    } finally {
      setExitSaving(false);
    }
  };

  const handlePublish = async () => {
    setSaveError('');
    const checks = getPublishChecks(formRef.current);
    const missing = checks.filter((c) => !c.ok);
    if (missing.length > 0) {
      showToast(`Before publishing, please fix: ${missing.map((m) => m.label).join(' · ')}`, 'error', 6000);
      return;
    }
    setPublishing(true);
    try {
      // Create first if brand new (ensures portfolio doc exists), otherwise update+publish via publish body merge
      const payload = formToPayload(formRef.current, 8);
      let id = portfolioIdRef.current;
      if (!id) {
        const created = await portfolioService.create(payload as CreatePortfolioPayload);
        id = created.portfolio._id;
        portfolioIdRef.current = id;
        setPortfolioId(id);
        await storage.remove(WIZARD_DRAFT_PREFIX + 'new');
      }
      const res = await portfolioService.publish(id, payload);
      const p = res.portfolio;
      portfolioIdRef.current = p._id;
      setPortfolioId(p._id);
      setSlug(res.slug || p.slug || '');
      setStatus(p.status);
      setPublicUrl(res.publicUrl || buildPublicUrl(res.slug, apiBaseUrl));
      dirtyRef.current = false;
      setForm((prev) => {
        const next: WizardFormState = {
          ...prev,
          lastStep: 8,
          projects: Array.isArray(p.projects) ? mapServerProjects(p.projects) : prev.projects,
          customization: p.customization || prev.customization,
        };
        formRef.current = next;
        return next;
      });
      showToast('Congratulations! Your portfolio is now live.', 'success', 4500);
    } catch (err) {
      const msg = getErrorMessage(err, 'Could not publish your portfolio. Please check the required fields.');
      setSaveError(msg);
      showToast(msg, 'error', 7000);
    } finally {
      setPublishing(false);
    }
  };

  const handleSelectTemplate = (key: string) => {
    updateForm((p) => {
      const oldDefault = defaultCustomization(p.selectedTemplate);
      const keepUserColors = p.customization.themeColor !== oldDefault.themeColor;
      return {
        ...p,
        selectedTemplate: key,
        customization: keepUserColors
          ? { ...defaultCustomization(key), themeColor: p.customization.themeColor, secondaryColor: p.customization.secondaryColor }
          : defaultCustomization(key),
      };
    });
  };

  const onOpenAI = (req: AIRequest) => {
    setAiModal({
      visible: true,
      mode: req.mode,
      initialText: req.initialText,
      context: req.context || {},
      onApply: req.onApply,
    });
  };

  const handleDeleteItem = async () => {
    if (!deleteConfirm) return;
    const { field, index } = deleteConfirm;

    if (field === 'projects') {
      const target = formRef.current.projects[index];
      if (target?._id && portfolioIdRef.current) {
        setDeletingProject(true);
        try {
          const updated = await portfolioService.deleteProject(portfolioIdRef.current, target._id);
          updateForm((p) => ({ ...p, projects: mapServerProjects(updated) }));
          showToast('Project deleted.', 'success');
        } catch (err) {
          if ((err as { response?: { status?: number } })?.response?.status === 404) {
            updateForm((p) => ({ ...p, projects: p.projects.filter((_, i) => i !== index) }));
            setDeleteConfirm(null);
            showToast('Project was already removed from the server.', 'info');
            return;
          }
          showToast(getErrorMessage(err, 'Could not delete project.'), 'error');
          setDeletingProject(false);
          return;
        } finally {
          setDeletingProject(false);
        }
        setDeleteConfirm(null);
        return;
      }
    }

    updateForm((p) => ({
      ...p,
      [field]: (p[field] as { _id?: string }[]).filter((_, i) => i !== index),
    }));
    setDeleteConfirm(null);
    showToast('Item removed.', 'info');
  };

  const handleProjectSave = async (item: ProjectItem) => {
    const pid = await ensurePortfolioId();
    if (item._id) {
      try {
        const updated = await portfolioService.updateProject(pid, item._id, item);
        updateForm((p) => ({ ...p, projects: mapServerProjects(updated) }));
        showToast('Project updated.', 'success');
        return;
      } catch (err) {
        if ((err as { response?: { status?: number } })?.response?.status !== 404) throw err;
        // Stale local _id (e.g. restored cache): fall back to adding the project cleanly
      }
    }
    const updated = await portfolioService.addProject(pid, item);
    updateForm((p) => ({ ...p, projects: mapServerProjects(updated) }));
    showToast('Project added to your portfolio.', 'success');
  };

  const sharePublished = async () => {
    const url = publicUrl || (slug ? buildPublicUrl(slug, apiBaseUrl) : '');
    if (!url) return;
    try {
      await Share.share({ message: `Check out my portfolio "${formRef.current.title}"! ${url}`, url });
    } catch {
      showToast('Could not open share sheet.', 'error');
    }
  };

  const renderStep = () => {
    const common = { form, updateForm, onOpenAI };
    switch (step) {
      case 0:
        return (
          <CategoryTemplateStep
            form={form}
            updateForm={updateForm}
            onOpenAI={onOpenAI}
            templates={templates}
            onSelectTemplate={handleSelectTemplate}
            onPreviewTemplate={(key, name) => navigation.navigate('TemplatePreview', { templateKey: key, templateName: name })}
          />
        );
      case 1:
        return <PersonalInfoStep {...common} />;
      case 2:
        return (
          <SkillsStep
            form={form}
            updateForm={updateForm}
            onAdd={() => setSkillModal({ visible: true, index: null })}
            onEdit={(index) => setSkillModal({ visible: true, index })}
            onOpenSkillAI={() =>
              setAiModal({
                visible: true,
                mode: 'skills',
                context: {
                  category: form.category,
                  role: form.personalInformation.professionalTitle,
                  skills: form.skills.map((s) => s.name),
                },
                onApply: () => {},
                onAcceptSkills: (newSkills) => {
                  updateForm((p) => {
                    const existing = new Set(p.skills.map((s) => s.name.toLowerCase()));
                    const additions: Skill[] = newSkills
                      .filter((s) => s.name && !existing.has(s.name.toLowerCase()))
                      .map((s) => ({
                        name: s.name,
                        proficiency: s.proficiency || 'Intermediate',
                        category: SKILL_CAT_MAP[p.category] || s.category || 'General',
                      }));
                    return { ...p, skills: [...p.skills, ...additions] };
                  });
                  showToast('Selected AI skills added to your list.', 'success');
                },
              })
            }
          />
        );
      case 3:
        return (
          <View>
            <StepIntro title="Education" subtitle="Add your degrees, diplomas, certifications courses or academic background. You can add multiple entries." optional />
            <Button title="Add Education" onPress={() => setEduModal({ visible: true, index: null })} icon="add" fullWidth style={{ marginBottom: 16 }} />
            <EntryListSection
              items={form.education.map((e, i) => ({
                key: e._id || `edu-${i}`,
                title: e.degree,
                subtitle: `${e.institution}${e.department ? ` · ${e.department}` : ''}`,
                meta: [e.startYear, e.graduationYear].filter(Boolean).join(' – '),
                index: i,
              }))}
              emptyIcon="school-outline"
              emptyTitle="No education entries yet"
              emptySubtitle="Optional — add degrees, diplomas or bootcamps."
              onEdit={(index) => setEduModal({ visible: true, index })}
              onDelete={(index) => setDeleteConfirm({ field: 'education', index, label: form.education[index]?.degree || 'this education entry' })}
            />
          </View>
        );
      case 4:
        return (
          <View>
            <StepIntro title="Experience & Internships" subtitle="Showcase full-time jobs, part-time roles, internships, freelance work and contracts. Add as many entries as you need." optional />
            <Button title="Add Experience / Internship" onPress={() => setExpModal({ visible: true, index: null })} icon="add" fullWidth style={{ marginBottom: 16 }} />
            <EntryListSection
              items={form.experience.map((e, i) => ({
                key: e._id || `exp-${i}`,
                title: e.role || e.jobRole || '',
                subtitle: e.company || e.companyName || '',
                meta: [e.startDate, e.endDate].filter(Boolean).join(' – '),
                badge: e.employmentType || 'Full-time',
                index: i,
              }))}
              emptyIcon="briefcase-outline"
              emptyTitle="No experience added yet"
              emptySubtitle="Optional — internships, freelance and full-time roles all count."
              onEdit={(index) => setExpModal({ visible: true, index })}
              onDelete={(index) =>
                setDeleteConfirm({
                  field: 'experience',
                  index,
                  label: form.experience[index]?.role || 'this experience entry',
                })
              }
            />
          </View>
        );
      case 5:
        return (
          <ProjectsStep
            form={form}
            onAdd={() => setProjModal({ visible: true, index: null })}
            onEdit={(index) => setProjModal({ visible: true, index })}
            onDelete={(index) =>
              setDeleteConfirm({
                field: 'projects',
                index,
                label: form.projects[index]?.projectName || 'this project',
              })
            }
          />
        );
      case 6:
        return (
          <CertificationsAchievementsStep
            form={form}
            onAddCert={() => setCertModal({ visible: true, index: null })}
            onEditCert={(index) => setCertModal({ visible: true, index })}
            onDeleteCert={(index) =>
              setDeleteConfirm({ field: 'certifications', index, label: form.certifications[index]?.certificateName || 'this certification' })
            }
            onAddAch={() => setAchModal({ visible: true, index: null })}
            onEditAch={(index) => setAchModal({ visible: true, index })}
            onDeleteAch={(index) =>
              setDeleteConfirm({ field: 'achievements', index, label: form.achievements[index]?.title || 'this achievement' })
            }
          />
        );
      case 7:
        return <ContactInfoStep {...common} />;
      case 8:
        return (
          <ReviewStep
            {...common}
            templateLabel={templates.find((t) => t.templateKey === form.selectedTemplate)?.name || form.templateName}
            onJumpToStep={goToStep}
            onPreview={() => {
              const preview = formToPortfolioPreview(formRef.current);
              if (portfolioIdRef.current) {
                preview._id = portfolioIdRef.current;
                preview.status = status;
                preview.publicUrl = publicUrl;
              }
              navigation.navigate('LivePreview', {
                portfolio: preview,
                portfolioId: portfolioIdRef.current,
                isDraftPreview: true,
              });
            }}
            onCustomize={async () => {
              try {
                const saved = await persistToServer(step);
                customizingRef.current = true;
                navigation.navigate('Customization', { portfolioId: saved._id, portfolio: saved });
              } catch (err) {
                showToast(getErrorMessage(err, 'Save your portfolio once before customizing design.'), 'error');
              }
            }}
            onSaveDraft={handleSaveDraft}
            onPublish={handlePublish}
            onContinueEditing={() => goToStep(1)}
            savingDraft={savingDraft}
            publishing={publishing}
            publishedUrl={publicUrl}
            status={status}
            onOpenPublished={() => publicUrl && navigation.navigate('PublicPortfolioViewer', { url: publicUrl, title: form.title })}
            onCopyPublished={() => {
              Clipboard.setString(publicUrl);
              showToast('Public link copied to clipboard!', 'success');
            }}
            onSharePublished={sharePublished}
          />
        );
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <View style={styles.root}>
        <Header title="Portfolio Wizard" onBack={() => navigation.goBack()} />
        <LoadingView message="Loading your portfolio draft…" />
      </View>
    );
  }

  if (initialError) {
    return (
      <View style={styles.root}>
        <Header title="Portfolio Wizard" onBack={() => navigation.goBack()} />
        <View style={{ padding: 24, alignItems: 'center' }}>
          <Text style={styles.errorInline}>{initialError}</Text>
          <Button title="Retry Loading" onPress={loadExisting} variant="outline" style={{ marginTop: 14 }} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Header
        title={`Step ${step + 1} of 9 · ${STEPS[step].short}`}
        subtitle={STEPS[step].title}
        onBack={handleHeaderBack}
        rightIcon="save-outline"
        onRightPress={handleSaveDraft}
      />

      <View style={styles.progressArea}>
        <ProgressBar progress={((step + 1) / 9) * 100} height={6} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.stepChipsRow}>
          {STEPS.map((s, idx) => {
            const active = idx === step;
            return (
              <TouchableOpacity
                key={s.short}
                onPress={() => goToStep(idx)}
                style={[styles.stepChip, active && styles.stepChipActive]}
              >
                <Ionicons name={s.icon} size={13} color={active ? COLORS.white : COLORS.textSecondary} />
                <Text style={[styles.stepChipText, active && { color: COLORS.white }]}>{s.short}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {restoredLocal ? (
            <View style={styles.infoBanner}>
              <Ionicons name="cloud-done-outline" size={17} color={COLORS.primary} />
              <Text style={styles.infoBannerText}>Restored an unsaved local draft from this device.</Text>
              <TouchableOpacity onPress={() => setRestoredLocal(false)}>
                <Ionicons name="close" size={16} color={COLORS.primary} />
              </TouchableOpacity>
            </View>
          ) : null}

          {saveError ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
              <Text style={styles.errorBannerText}>{saveError}</Text>
              <TouchableOpacity onPress={() => setSaveError('')}>
                <Ionicons name="close" size={16} color={COLORS.danger} />
              </TouchableOpacity>
            </View>
          ) : null}

          {renderStep()}
        </ScrollView>

        {step < 8 ? (
          <View style={styles.bottomBar}>
            <Button
              title="Previous"
              onPress={() => goToStep(step - 1)}
              variant="light"
              disabled={step === 0 || saving}
              style={{ width: 118, marginRight: 10 }}
            />
            <View style={{ flex: 1 }}>
              <Button
                title={saving ? 'Saving…' : step === 7 ? 'Save & Review' : 'Save & Continue'}
                onPress={handleNext}
                loading={saving}
                icon="arrow-forward"
                iconPosition="right"
                fullWidth
              />
            </View>
          </View>
        ) : null}
      </KeyboardAvoidingView>

      {/* Item CRUD modals */}
      <SkillFormModal
        visible={skillModal.visible}
        initial={skillModal.index !== null ? form.skills[skillModal.index] : null}
        onClose={() => setSkillModal({ visible: false, index: null })}
        onSave={(skill) => {
          updateForm((p) => {
            const idx = skillModal.index;
            const next = [...p.skills];
            if (idx !== null && idx >= 0) next[idx] = skill;
            else next.push(skill);
            return { ...p, skills: next };
          });
          setSkillModal({ visible: false, index: null });
        }}
      />

      <EducationFormModal
        visible={eduModal.visible}
        initial={eduModal.index !== null ? form.education[eduModal.index] : null}
        onClose={() => setEduModal({ visible: false, index: null })}
        onSave={(item: EducationItem) => {
          updateForm((p) => {
            const next = [...p.education];
            if (eduModal.index !== null && eduModal.index >= 0) next[eduModal.index] = item;
            else next.push(item);
            return { ...p, education: next };
          });
          setEduModal({ visible: false, index: null });
        }}
      />

      <ExperienceFormModal
        visible={expModal.visible}
        initial={expModal.index !== null ? form.experience[expModal.index] : null}
        onClose={() => setExpModal({ visible: false, index: null })}
        onOpenAI={onOpenAI}
        onSave={(item: ExperienceItem) => {
          updateForm((p) => {
            const next = [...p.experience];
            if (expModal.index !== null && expModal.index >= 0) next[expModal.index] = item;
            else next.push(item);
            return { ...p, experience: next };
          });
          setExpModal({ visible: false, index: null });
        }}
      />

      <ProjectFormModal
        visible={projModal.visible}
        initial={projModal.index !== null ? form.projects[projModal.index] : null}
        category={form.category}
        skills={form.skills.map((s) => s.name)}
        onClose={() => setProjModal({ visible: false, index: null })}
        onOpenAI={onOpenAI}
        onSave={handleProjectSave}
      />

      <CertificationFormModal
        visible={certModal.visible}
        initial={certModal.index !== null ? form.certifications[certModal.index] : null}
        onClose={() => setCertModal({ visible: false, index: null })}
        onSave={(item: CertificationItem) => {
          updateForm((p) => {
            const next = [...p.certifications];
            if (certModal.index !== null && certModal.index >= 0) next[certModal.index] = item;
            else next.push(item);
            return { ...p, certifications: next };
          });
          setCertModal({ visible: false, index: null });
        }}
      />

      <AchievementFormModal
        visible={achModal.visible}
        initial={achModal.index !== null ? form.achievements[achModal.index] : null}
        onClose={() => setAchModal({ visible: false, index: null })}
        onSave={(item: AchievementItem) => {
          updateForm((p) => {
            const next = [...p.achievements];
            if (achModal.index !== null && achModal.index >= 0) next[achModal.index] = item;
            else next.push(item);
            return { ...p, achievements: next };
          });
          setAchModal({ visible: false, index: null });
        }}
      />

      {/* Single root AI modal (rendered last so it sits above item modals) */}
      <AIAssistModal
        visible={aiModal.visible}
        mode={aiModal.mode}
        initialText={aiModal.initialText}
        context={aiModal.context}
        onClose={() => setAiModal((prev) => ({ ...prev, visible: false }))}
        onAccept={(text) => aiModal.onApply(text)}
        onAcceptSkills={aiModal.onAcceptSkills}
      />

      <ConfirmDialog
        visible={Boolean(deleteConfirm)}
        title="Delete Item?"
        message={`Remove "${deleteConfirm?.label}" from your portfolio? Remember to save to sync changes to the server.`}
        confirmLabel="Delete"
        destructive
        loading={deletingProject}
        onConfirm={handleDeleteItem}
        onCancel={() => setDeleteConfirm(null)}
      />

      {/* Unsaved changes exit modal */}
      <Modal visible={exitModal} transparent animationType="fade" onRequestClose={() => setExitModal(false)}>
        <View style={styles.exitOverlay}>
          <View style={styles.exitBox}>
            <Ionicons name="save-outline" size={34} color={COLORS.primary} style={{ alignSelf: 'center' }} />
            <Text style={styles.exitTitle}>Leave Portfolio Wizard?</Text>
            <Text style={styles.exitDesc}>You have edits that haven't been synced to your account yet. Save a draft first so you don't lose them?</Text>
            <Button title="Save Draft & Exit" onPress={handleSaveAndExit} loading={exitSaving} fullWidth icon="cloud-upload-outline" />
            <View style={{ marginTop: 10 }}>
              <Button
                title="Discard Unsaved Changes & Exit"
                onPress={() => {
                  setExitModal(false);
                  dirtyRef.current = false;
                  navigation.goBack();
                }}
                variant="dangerOutline"
                fullWidth
                disabled={exitSaving}
              />
            </View>
            <View style={{ marginTop: 8 }}>
              <Button title="Keep Editing" onPress={() => setExitModal(false)} variant="ghost" fullWidth disabled={exitSaving} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const SKILL_CAT_MAP: Record<string, string> = {
  'Software Developer': 'Languages',
  'Web Developer': 'Frontend',
  'Mobile App Developer': 'Mobile',
  'UI/UX Designer': 'Design',
  'Graphic Designer': 'Design',
  'Product Designer': 'Design',
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  progressArea: { backgroundColor: COLORS.white, paddingTop: 4, borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
  stepChipsRow: { paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  stepChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 7,
    gap: 5,
  },
  stepChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  stepChipText: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary, marginLeft: 4 },
  scrollContent: { padding: 20, paddingBottom: 34 },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  infoBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.md, padding: 11, marginBottom: 16, gap: 8 },
  infoBannerText: { flex: 1, fontSize: 12.5, color: COLORS.primaryDark, fontWeight: '600' },
  errorBanner: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: COLORS.dangerLight, borderRadius: RADIUS.md, padding: 12, marginBottom: 16, gap: 8 },
  errorBannerText: { flex: 1, fontSize: 12.5, color: COLORS.danger, lineHeight: 18 },
  errorInline: { fontSize: 14, color: COLORS.danger, textAlign: 'center', lineHeight: 20 },
  exitOverlay: { flex: 1, backgroundColor: COLORS.overlay, justifyContent: 'center', padding: 24 },
  exitBox: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 24 },
  exitTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text, textAlign: 'center', marginTop: 12 },
  exitDesc: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 21, marginVertical: 16 },
});

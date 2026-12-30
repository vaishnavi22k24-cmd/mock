import React, { useEffect, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  AchievementItem,
  CertificationItem,
  EducationItem,
  ExperienceItem,
  ProjectItem,
  Skill,
} from '../../types';
import { COLORS, EMPLOYMENT_TYPES, PROJECT_CATEGORIES, PROFICIENCY_LEVELS, RADIUS, SKILL_CATEGORIES } from '../../theme';
import { Button } from '../Button';
import { Input } from '../Input';
import { Chip } from '../Chip';
import { ImageUploader } from '../ImageUploader';
import { AIMode } from '../AIAssistModal';
import { getErrorMessage } from '../../services/api';

export interface AIRequest {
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
}

interface BaseModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  onSave: () => void;
  saving?: boolean;
  saveLabel?: string;
  error?: string;
}

const FormModalShell: React.FC<BaseModalProps> = ({
  visible,
  onClose,
  title,
  children,
  onSave,
  saving = false,
  saveLabel = 'Save',
  error,
}) => (
  <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
    <View style={styles.overlay}>
      <View style={styles.sheet}>
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name="close" size={24} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>
        <ScrollView style={styles.scroll} contentContainerStyle={{ paddingBottom: 16 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {children}
          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={16} color={COLORS.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}
          <View style={styles.btnRow}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Button title="Cancel" onPress={onClose} variant="light" fullWidth disabled={saving} />
            </View>
            <View style={{ flex: 1.4 }}>
              <Button title={saveLabel} onPress={onSave} loading={saving} fullWidth icon="checkmark" />
            </View>
          </View>
        </ScrollView>
      </View>
    </View>
  </Modal>
);

/* -------------------- SKILL MODAL -------------------- */
export const SkillFormModal: React.FC<{
  visible: boolean;
  initial?: Skill | null;
  onClose: () => void;
  onSave: (skill: Skill) => void;
}> = ({ visible, initial, onClose, onSave }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('General');
  const [proficiency, setProficiency] = useState<string>('Intermediate');
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) {
      setName(initial?.name || '');
      setCategory(initial?.category || 'General');
      setProficiency(initial?.proficiency || 'Intermediate');
      setError('');
    }
  }, [visible, initial]);

  return (
    <FormModalShell
      visible={visible}
      onClose={onClose}
      title={initial ? 'Edit Skill' : 'Add Skill'}
      error={error}
      onSave={() => {
        if (!name.trim()) {
          setError('Skill name is required.');
          return;
        }
        onSave({ name: name.trim(), category, proficiency });
      }}
    >
      <Input label="Skill Name" value={name} onChangeText={setName} placeholder="e.g. React Native, Figma, Python" leftIcon="code-slash-outline" />
      <Text style={styles.fieldLabel}>Category</Text>
      <View style={styles.chipsWrap}>
        {SKILL_CATEGORIES.map((c) => (
          <Chip key={c} label={c} selected={category === c} onPress={() => setCategory(c)} style={styles.chipMargin} />
        ))}
      </View>
      <Text style={[styles.fieldLabel, { marginTop: 10 }]}>Proficiency Level</Text>
      <View style={styles.chipsWrap}>
        {PROFICIENCY_LEVELS.map((p) => (
          <Chip key={p} label={p} selected={proficiency === p} onPress={() => setProficiency(p)} style={styles.chipMargin} />
        ))}
      </View>
    </FormModalShell>
  );
};

/* -------------------- EDUCATION MODAL -------------------- */
export const EducationFormModal: React.FC<{
  visible: boolean;
  initial?: EducationItem | null;
  onClose: () => void;
  onSave: (item: EducationItem) => void;
}> = ({ visible, initial, onClose, onSave }) => {
  const [institution, setInstitution] = useState('');
  const [degree, setDegree] = useState('');
  const [department, setDepartment] = useState('');
  const [startYear, setStartYear] = useState('');
  const [graduationYear, setGraduationYear] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) {
      setInstitution(initial?.institution || '');
      setDegree(initial?.degree || '');
      setDepartment(initial?.department || '');
      setStartYear(initial?.startYear || '');
      setGraduationYear(initial?.graduationYear || '');
      setDescription(initial?.description || '');
      setError('');
    }
  }, [visible, initial]);

  return (
    <FormModalShell
      visible={visible}
      onClose={onClose}
      title={initial ? 'Edit Education' : 'Add Education'}
      error={error}
      onSave={() => {
        if (!institution.trim() || !degree.trim()) {
          setError('Institution and degree/qualification are required.');
          return;
        }
        onSave({ _id: initial?._id, institution: institution.trim(), degree: degree.trim(), department: department.trim(), startYear: startYear.trim(), graduationYear: graduationYear.trim(), description: description.trim() });
      }}
    >
      <Input label="School / College / University" value={institution} onChangeText={setInstitution} placeholder="Stanford University" leftIcon="school-outline" />
      <Input label="Degree / Qualification" value={degree} onChangeText={setDegree} placeholder="B.Sc. in Computer Science" />
      <Input label="Department / Field of Study" optional value={department} onChangeText={setDepartment} placeholder="Computer Science & Engineering" />
      <View style={styles.twoCol}>
        <View style={{ flex: 1, marginRight: 10 }}>
          <Input label="Start Year" optional value={startYear} onChangeText={setStartYear} placeholder="2019" keyboardType="number-pad" maxLength={10} />
        </View>
        <View style={{ flex: 1 }}>
          <Input label="End / Graduation Year" optional value={graduationYear} onChangeText={setGraduationYear} placeholder="2023" keyboardType="number-pad" maxLength={10} />
        </View>
      </View>
      <Input label="Description / Highlights" optional value={description} onChangeText={setDescription} multiline numberOfLines={3} placeholder="GPA, honors, relevant coursework, clubs…" />
    </FormModalShell>
  );
};

/* -------------------- EXPERIENCE MODAL -------------------- */
export const ExperienceFormModal: React.FC<{
  visible: boolean;
  initial?: ExperienceItem | null;
  onClose: () => void;
  onSave: (item: ExperienceItem) => void;
  onOpenAI: (req: AIRequest) => void;
}> = ({ visible, initial, onClose, onSave, onOpenAI }) => {
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [employmentType, setEmploymentType] = useState('Full-time');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [responsibilities, setResponsibilities] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) {
      setCompany(initial?.company || initial?.companyName || '');
      setRole(initial?.role || initial?.jobRole || '');
      setEmploymentType(initial?.employmentType || 'Full-time');
      setStartDate(initial?.startDate || '');
      setEndDate(initial?.endDate || '');
      setResponsibilities(initial?.responsibilities || '');
      setDescription(initial?.description || '');
      setError('');
    }
  }, [visible, initial]);

  return (
    <FormModalShell
      visible={visible}
      onClose={onClose}
      title={initial ? 'Edit Experience' : 'Add Experience'}
      error={error}
      onSave={() => {
        if (!company.trim() || !role.trim()) {
          setError('Company/organization and job role are required.');
          return;
        }
        onSave({
          _id: initial?._id,
          company: company.trim(),
          companyName: company.trim(),
          role: role.trim(),
          jobRole: role.trim(),
          employmentType,
          startDate: startDate.trim(),
          endDate: endDate.trim(),
          responsibilities: responsibilities.trim(),
          description: description.trim(),
        });
      }}
    >
      <Input label="Company / Organization" value={company} onChangeText={setCompany} placeholder="Google, Freelance Client, Startup XYZ" leftIcon="business-outline" />
      <Input label="Job Role / Position" value={role} onChangeText={setRole} placeholder="Frontend Developer Intern" leftIcon="briefcase-outline" />

      <Text style={styles.fieldLabel}>Employment Type (includes Internship & Freelance)</Text>
      <View style={styles.chipsWrap}>
        {EMPLOYMENT_TYPES.map((t) => (
          <Chip key={t} label={t} selected={employmentType === t} onPress={() => setEmploymentType(t)} style={styles.chipMargin} />
        ))}
      </View>

      <View style={[styles.twoCol, { marginTop: 12 }]}>
        <View style={{ flex: 1, marginRight: 10 }}>
          <Input label="Start Date" optional value={startDate} onChangeText={setStartDate} placeholder="Jan 2024" />
        </View>
        <View style={{ flex: 1 }}>
          <Input
            label="End Date"
            optional
            value={endDate}
            onChangeText={setEndDate}
            placeholder="Present"
            rightElement={
              <TouchableOpacity onPress={() => setEndDate(endDate === 'Present' ? '' : 'Present')}>
                <Text style={{ fontSize: 11, color: COLORS.primary, fontWeight: '700' }}>Now</Text>
              </TouchableOpacity>
            }
          />
        </View>
      </View>

      <Input
        label="Key Responsibilities / Achievements"
        optional
        value={responsibilities}
        onChangeText={setResponsibilities}
        multiline
        numberOfLines={4}
        placeholder="• Built responsive web features…&#10;• Improved load times by 35%…"
        rightElement={
          <TouchableOpacity onPress={() => onOpenAI({ mode: 'improve', initialText: responsibilities, context: { role, category: role }, onApply: setResponsibilities })}>
            <View style={styles.aiPill}>
              <Ionicons name="sparkles" size={12} color={COLORS.primary} />
              <Text style={styles.aiPillText}>AI</Text>
            </View>
          </TouchableOpacity>
        }
      />
      <Input label="Summary Description" optional value={description} onChangeText={setDescription} multiline numberOfLines={3} placeholder="Short overview of your role and impact" />
    </FormModalShell>
  );
};

/* -------------------- PROJECT MODAL -------------------- */
export const ProjectFormModal: React.FC<{
  visible: boolean;
  initial?: ProjectItem | null;
  category?: string;
  skills?: string[];
  onClose: () => void;
  onSave: (item: ProjectItem) => Promise<void> | void;
  onOpenAI: (req: AIRequest) => void;
}> = ({ visible, initial, category, skills, onClose, onSave, onOpenAI }) => {
  const [projectName, setProjectName] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [techInput, setTechInput] = useState('');
  const [projectImage, setProjectImage] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [liveDemoUrl, setLiveDemoUrl] = useState('');
  const [projectCategory, setProjectCategory] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (visible) {
      setProjectName(initial?.projectName || initial?.name || '');
      setProjectDescription(initial?.projectDescription || initial?.description || '');
      setTechInput(Array.isArray(initial?.technologiesUsed) ? initial!.technologiesUsed.join(', ') : '');
      setProjectImage(initial?.projectImage || '');
      setGithubUrl(initial?.githubUrl || '');
      setLiveDemoUrl(initial?.liveDemoUrl || '');
      setProjectCategory(initial?.projectCategory || '');
      setError('');
      setSaving(false);
    }
  }, [visible, initial]);

  const techList = techInput
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  return (
    <FormModalShell
      visible={visible}
      onClose={onClose}
      title={initial ? 'Edit Project' : 'Add Project'}
      error={error}
      saving={saving}
      saveLabel={initial ? 'Save Changes' : 'Add Project'}
      onSave={async () => {
        if (!projectName.trim()) {
          setError('Project name is required.');
          return;
        }
        setSaving(true);
        setError('');
        try {
          await onSave({
            _id: initial?._id,
            projectName: projectName.trim(),
            name: projectName.trim(),
            projectDescription: projectDescription.trim(),
            description: projectDescription.trim(),
            technologiesUsed: techList,
            projectImage: projectImage.trim(),
            githubUrl: githubUrl.trim(),
            liveDemoUrl: liveDemoUrl.trim(),
            projectCategory,
          });
          onClose();
        } catch (e) {
          setError(getErrorMessage(e, 'Could not save project. Please try again.'));
        } finally {
          setSaving(false);
        }
      }}
    >
      <Input label="Project Name" value={projectName} onChangeText={setProjectName} placeholder="PortfolioPilot Mobile App" leftIcon="rocket-outline" />
      <Input label="Project Category" optional value={projectCategory} onChangeText={setProjectCategory} placeholder="Select or type below" />
      <View style={styles.chipsWrap}>
        {PROJECT_CATEGORIES.slice(0, 8).map((pc) => (
          <Chip key={pc} label={pc} selected={projectCategory === pc} onPress={() => setProjectCategory(pc)} style={styles.chipMargin} />
        ))}
      </View>

      <Input
        label="Technologies Used (comma-separated)"
        value={techInput}
        onChangeText={setTechInput}
        placeholder="React Native, TypeScript, Node.js, MongoDB"
        helperText="Separate technologies with a comma"
      />
      {techList.length > 0 ? (
        <View style={[styles.chipsWrap, { marginBottom: 10 }]}>
          {techList.slice(0, 16).map((t, i) => (
            <View key={`${t}-${i}`} style={styles.techBadge}>
              <Text style={styles.techBadgeText}>{t}</Text>
            </View>
          ))}
        </View>
      ) : null}

      <Input
        label="Project Description"
        optional
        value={projectDescription}
        onChangeText={setProjectDescription}
        multiline
        numberOfLines={4}
        placeholder="What problem does it solve? What did you build and how?"
      />
      <View style={styles.aiActionRow}>
        <TouchableOpacity
          style={styles.aiBtn}
          onPress={() =>
            onOpenAI({
              mode: 'description',
              initialText: projectDescription,
              context: { projectName, technologies: techInput || (skills || []).slice(0, 5).join(', '), category },
              onApply: setProjectDescription,
            })
          }
        >
          <Ionicons name="sparkles" size={15} color={COLORS.primary} />
          <Text style={styles.aiBtnText}>AI Generate Description</Text>
        </TouchableOpacity>
        {projectDescription ? (
          <TouchableOpacity
            style={[styles.aiBtn, { marginLeft: 8 }]}
            onPress={() =>
              onOpenAI({
                mode: 'improve',
                initialText: projectDescription,
                context: { projectName, technologies: techInput },
                onApply: setProjectDescription,
              })
            }
          >
            <Ionicons name="color-wand-outline" size={15} color={COLORS.primary} />
            <Text style={styles.aiBtnText}>Improve</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <ImageUploader label="Project Screenshot / Cover" value={projectImage} onChangeUrl={setProjectImage} uploadType="project" />
      <Input label="GitHub Repository URL" optional value={githubUrl} onChangeText={setGithubUrl} placeholder="https://github.com/username/repo" autoCapitalize="none" keyboardType="url" leftIcon="logo-github" />
      <Input label="Live Demo URL" optional value={liveDemoUrl} onChangeText={setLiveDemoUrl} placeholder="https://myproject.vercel.app" autoCapitalize="none" keyboardType="url" leftIcon="globe-outline" />
    </FormModalShell>
  );
};

/* -------------------- CERTIFICATION MODAL -------------------- */
export const CertificationFormModal: React.FC<{
  visible: boolean;
  initial?: CertificationItem | null;
  onClose: () => void;
  onSave: (item: CertificationItem) => void;
}> = ({ visible, initial, onClose, onSave }) => {
  const [certificateName, setCertificateName] = useState('');
  const [issuingOrganization, setIssuingOrganization] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [credentialUrl, setCredentialUrl] = useState('');
  const [achievementDescription, setAchievementDescription] = useState('');
  const [image, setImage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) {
      setCertificateName(initial?.certificateName || '');
      setIssuingOrganization(initial?.issuingOrganization || '');
      setIssueDate(initial?.issueDate || '');
      setCredentialUrl(initial?.credentialUrl || '');
      setAchievementDescription(initial?.achievementDescription || '');
      setImage(initial?.image || '');
      setError('');
    }
  }, [visible, initial]);

  return (
    <FormModalShell
      visible={visible}
      onClose={onClose}
      title={initial ? 'Edit Certification' : 'Add Certification'}
      error={error}
      onSave={() => {
        if (!certificateName.trim()) {
          setError('Certificate name is required.');
          return;
        }
        onSave({
          _id: initial?._id,
          certificateName: certificateName.trim(),
          issuingOrganization: issuingOrganization.trim(),
          issueDate: issueDate.trim(),
          credentialUrl: credentialUrl.trim(),
          achievementDescription: achievementDescription.trim(),
          image: image.trim(),
        });
      }}
    >
      <Input label="Certificate Name" value={certificateName} onChangeText={setCertificateName} placeholder="AWS Certified Cloud Practitioner" leftIcon="ribbon-outline" />
      <Input label="Issuing Organization" optional value={issuingOrganization} onChangeText={setIssuingOrganization} placeholder="Amazon Web Services" />
      <Input label="Issue Date" optional value={issueDate} onChangeText={setIssueDate} placeholder="Mar 2024" />
      <Input label="Credential URL" optional value={credentialUrl} onChangeText={setCredentialUrl} placeholder="https://www.credly.com/badges/…" autoCapitalize="none" keyboardType="url" />
      <Input label="Description" optional value={achievementDescription} onChangeText={setAchievementDescription} multiline numberOfLines={3} placeholder="What skills did this certification validate?" />
      <ImageUploader label="Certificate Badge / Image (optional)" value={image} onChangeUrl={setImage} uploadType="general" />
    </FormModalShell>
  );
};

/* -------------------- ACHIEVEMENT MODAL -------------------- */
export const AchievementFormModal: React.FC<{
  visible: boolean;
  initial?: AchievementItem | null;
  onClose: () => void;
  onSave: (item: AchievementItem) => void;
}> = ({ visible, initial, onClose, onSave }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) {
      setTitle(initial?.title || '');
      setDescription(initial?.description || '');
      setDate(initial?.date || '');
      setError('');
    }
  }, [visible, initial]);

  return (
    <FormModalShell
      visible={visible}
      onClose={onClose}
      title={initial ? 'Edit Achievement' : 'Add Achievement'}
      error={error}
      onSave={() => {
        if (!title.trim()) {
          setError('Achievement title is required.');
          return;
        }
        onSave({ _id: initial?._id, title: title.trim(), description: description.trim(), date: date.trim() });
      }}
    >
      <Input label="Achievement Title" value={title} onChangeText={setTitle} placeholder="Winner — Smart India Hackathon 2024" leftIcon="trophy-outline" />
      <Input label="Date / Year" optional value={date} onChangeText={setDate} placeholder="Dec 2024" />
      <Input label="Description" optional value={description} onChangeText={setDescription} multiline numberOfLines={4} placeholder="Briefly describe the achievement, award or competition…" />
    </FormModalShell>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: COLORS.overlay, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '92%',
    paddingTop: 18,
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  title: { fontSize: 19, fontWeight: '800', color: COLORS.text },
  scroll: { flexGrow: 0 },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: COLORS.text, marginBottom: 8 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap' },
  chipMargin: { marginRight: 8, marginBottom: 8 },
  twoCol: { flexDirection: 'row' },
  errorBox: { flexDirection: 'row', backgroundColor: COLORS.dangerLight, padding: 10, borderRadius: RADIUS.md, marginBottom: 12, gap: 6, alignItems: 'center' },
  errorText: { color: COLORS.danger, fontSize: 12.5, fontWeight: '600', flex: 1 },
  btnRow: { flexDirection: 'row', marginTop: 10 },
  aiPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primaryLight, paddingHorizontal: 8, paddingVertical: 4, borderRadius: RADIUS.pill, marginTop: 12, marginRight: 2, gap: 3 },
  aiPillText: { fontSize: 11, fontWeight: '800', color: COLORS.primary },
  techBadge: { backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.pill, paddingHorizontal: 10, paddingVertical: 4, marginRight: 6, marginBottom: 4 },
  techBadgeText: { fontSize: 11.5, color: COLORS.primary, fontWeight: '600' },
  aiActionRow: { flexDirection: 'row', marginTop: -4, marginBottom: 16 },
  aiBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: RADIUS.pill,
    gap: 6,
  },
  aiBtnText: { fontSize: 12.5, fontWeight: '700', color: COLORS.primary, marginLeft: 5 },
});

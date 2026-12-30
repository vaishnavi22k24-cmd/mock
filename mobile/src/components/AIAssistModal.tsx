import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { aiService } from '../services/aiService';
import { getErrorMessage } from '../services/api';
import { AIResult } from '../types';
import { COLORS, RADIUS } from '../theme';
import { Button } from './Button';
import { Chip } from './Chip';
import { Input } from './Input';
import { useToast } from '../context/ToastContext';

export type AIMode = 'summary' | 'description' | 'improve' | 'headline' | 'skills';

interface AIAssistModalProps {
  visible: boolean;
  onClose: () => void;
  mode: AIMode;
  title?: string;
  context: {
    category?: string;
    role?: string;
    projectName?: string;
    skills?: string[];
    experience?: string;
    technologies?: string;
    text?: string;
  };
  initialText?: string;
  onAccept: (value: string) => void;
  onAcceptSkills?: (skills: { name: string; proficiency?: string; category?: string }[]) => void;
}

const MODE_LABELS: Record<AIMode, string> = {
  summary: 'AI Professional Summary',
  description: 'AI Project Description',
  improve: 'AI Content Improver',
  headline: 'AI Professional Headline',
  skills: 'AI Skill Suggestions',
};

export const AIAssistModal: React.FC<AIAssistModalProps> = ({
  visible,
  onClose,
  mode,
  title,
  context,
  initialText = '',
  onAccept,
  onAcceptSkills,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<AIResult | null>(null);
  const [editedText, setEditedText] = useState('');
  const [inputText, setInputText] = useState(initialText);
  const [suggestedSkills, setSuggestedSkills] = useState<{ name: string; proficiency?: string; category?: string }[]>([]);
  const [selectedSkills, setSelectedSkills] = useState<{ name: string; proficiency?: string; category?: string }[]>([]);
  const { showToast } = useToast();

  const generate = useCallback(
    async (textOverride?: string) => {
      setLoading(true);
      setError('');
      try {
        if (mode === 'skills') {
          const res = await aiService.suggestSkills({ category: context.category || context.role });
          let list = res.skills || [];
          // If every suggested skill is already present, vary category label for regeneration diversity
          const existingNames = (context.skills || []).map((s) => s.toLowerCase());
          let fresh = list.filter((s) => !existingNames.includes(s.name.toLowerCase()));
          if (fresh.length === 0) fresh = list;
          setSuggestedSkills(list);
          setSelectedSkills(fresh.slice(0, Math.min(8, fresh.length)));
          setResult({ content: '', fallback: res.fallback, source: res.source });
        } else if (mode === 'summary') {
          const res = await aiService.generateSummary(context);
          setResult(res);
          setEditedText(res.content);
        } else if (mode === 'headline') {
          const res = await aiService.generateHeadline(context);
          setResult(res);
          setEditedText(res.content);
        } else if (mode === 'description') {
          const baseText = textOverride !== undefined ? textOverride : inputText || context.text || '';
          const res = await aiService.generateDescription({
            text: baseText || `Built ${context.projectName || 'a software project'} using ${context.technologies || (context.skills || []).join(', ')}`,
            projectName: context.projectName,
            technologies: context.technologies || (context.skills || []).join(', '),
          });
          setResult(res);
          setEditedText(res.content);
        } else {
          const textToImprove = textOverride !== undefined ? textOverride : inputText;
          if (!textToImprove.trim()) {
            setError('Please enter the text you want AI to improve below.');
            setLoading(false);
            return;
          }
          const res = await aiService.improveContent({ text: textToImprove });
          setResult(res);
          setEditedText(res.content);
        }
      } catch (err) {
        setError(getErrorMessage(err, 'AI generation failed. Please try again.'));
      } finally {
        setLoading(false);
      }
    },
    [mode, context, inputText]
  );

  useEffect(() => {
    if (visible) {
      setResult(null);
      setEditedText('');
      setError('');
      setInputText(initialText);
      setSuggestedSkills([]);
      setSelectedSkills([]);
      if (mode !== 'improve') {
        generate(mode === 'description' ? initialText : undefined);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, mode]);

  const toggleSkill = (skill: { name: string; proficiency?: string; category?: string }) => {
    setSelectedSkills((prev) =>
      prev.some((s) => s.name === skill.name) ? prev.filter((s) => s.name !== skill.name) : [...prev, skill]
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.aiBadge}>
              <Ionicons name="sparkles" size={18} color={COLORS.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{title || MODE_LABELS[mode]}</Text>
              <Text style={styles.subtitle}>Powered by PortfolioPilot AI · Review before applying</Text>
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Ionicons name="close" size={24} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {context.category || context.role || context.projectName ? (
              <View style={styles.contextBox}>
                {context.role || context.projectName ? (
                  <Text style={styles.contextLine}><Text style={styles.bold}>Role / Project:</Text> {context.role || context.projectName}</Text>
                ) : null}
                {context.category ? (
                  <Text style={styles.contextLine}><Text style={styles.bold}>Category:</Text> {context.category}</Text>
                ) : null}
                {context.technologies || context.skills?.length ? (
                  <Text style={styles.contextLine}><Text style={styles.bold}>Skills / Stack:</Text> {context.technologies || context.skills?.join(', ')}</Text>
                ) : null}
              </View>
            ) : null}

            {mode === 'improve' || mode === 'description' ? (
              <Input
                label={mode === 'improve' ? 'Text to improve' : 'Raw project notes / keywords'}
                value={inputText}
                onChangeText={setInputText}
                multiline
                numberOfLines={4}
                placeholder={mode === 'improve' ? 'Paste your summary or description here…' : 'e.g. I created a student management system using Java and MySQL'}
              />
            ) : null}

            {loading ? (
              <View style={styles.loadingBox}>
                <ActivityIndicator size="large" color={COLORS.primary} />
                <Text style={styles.loadingText}>Generating thoughtful suggestion…</Text>
              </View>
            ) : null}

            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={20} color={COLORS.danger} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {result && !loading && result.fallback ? (
              <View style={styles.fallbackBox}>
                <Ionicons name="information-circle-outline" size={18} color={COLORS.warning} />
                <Text style={styles.fallbackText}>
                  {result.notice || 'AI_API_KEY is not configured on the server — using the built-in local AI writing assistant. Your content is still real and editable.'}
                </Text>
              </View>
            ) : null}

            {result && !loading && mode !== 'skills' ? (
              <View>
                <Input
                  label="Generated Suggestion (editable — edit before accepting)"
                  value={editedText}
                  onChangeText={setEditedText}
                  multiline
                  numberOfLines={6}
                  placeholder="AI suggestion will appear here…"
                />
              </View>
            ) : null}

            {result && !loading && mode === 'skills' ? (
              <View style={styles.skillsBox}>
                <Text style={styles.skillsTitle}>Tap skills to select ({selectedSkills.length} selected)</Text>
                <View style={styles.chipsWrap}>
                  {suggestedSkills.map((s) => (
                    <Chip
                      key={s.name}
                      label={`${s.name} · ${s.proficiency || 'Intermediate'}`}
                      selected={selectedSkills.some((sel) => sel.name === s.name)}
                      onPress={() => toggleSkill(s)}
                      style={{ marginRight: 8, marginBottom: 8 }}
                    />
                  ))}
                </View>
                {suggestedSkills.length === 0 ? (
                  <Button title="Load Skill Suggestions" onPress={() => generate()} icon="sparkles" style={{ marginTop: 8 }} />
                ) : null}
              </View>
            ) : null}

            <View style={styles.rowBtns}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Button
                  title={result ? 'Regenerate' : mode === 'improve' ? 'Improve Text' : 'Generate'}
                  onPress={() => generate()}
                  variant="outline"
                  icon="refresh-outline"
                  loading={loading}
                  fullWidth
                />
              </View>
              {result && !loading && mode !== 'skills' ? (
                <View style={{ flex: 1, marginLeft: 4 }}>
                  <Button
                    title="Accept & Apply"
                    onPress={() => {
                      if (!editedText.trim()) {
                        showToast('Suggestion is empty. Edit it or regenerate first.', 'error');
                        return;
                      }
                      onAccept(editedText.trim());
                      onClose();
                    }}
                    icon="checkmark-circle-outline"
                    fullWidth
                  />
                </View>
              ) : null}
              {result && !loading && mode === 'skills' ? (
                <View style={{ flex: 1, marginLeft: 4 }}>
                  <Button
                    title="Add Selected"
                    onPress={() => {
                      if (onAcceptSkills) onAcceptSkills(selectedSkills);
                      onClose();
                    }}
                    icon="add-circle-outline"
                    fullWidth
                  />
                </View>
              ) : null}
            </View>

            <View style={{ marginTop: 10 }}>
              <Button title={result ? 'Reject / Close' : 'Cancel'} onPress={onClose} variant="ghost" size="sm" fullWidth />
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: COLORS.overlay, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    maxHeight: '90%',
    paddingTop: 18,
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  aiBadge: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  title: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  subtitle: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  body: { flexGrow: 0 },
  contextBox: { backgroundColor: COLORS.primaryLight, padding: 12, borderRadius: RADIUS.md, marginBottom: 14 },
  contextLine: { fontSize: 13, color: COLORS.text, marginBottom: 2, lineHeight: 19 },
  bold: { fontWeight: '700', color: COLORS.primary },
  loadingBox: { alignItems: 'center', paddingVertical: 34 },
  loadingText: { marginTop: 12, color: COLORS.textSecondary, fontSize: 14 },
  errorBox: { flexDirection: 'row', backgroundColor: COLORS.dangerLight, padding: 12, borderRadius: RADIUS.md, marginBottom: 14, alignItems: 'flex-start' },
  errorText: { flex: 1, marginLeft: 8, color: COLORS.danger, fontSize: 13, lineHeight: 19 },
  fallbackBox: { flexDirection: 'row', backgroundColor: COLORS.warningLight, padding: 12, borderRadius: RADIUS.md, marginBottom: 14, alignItems: 'flex-start' },
  fallbackText: { flex: 1, marginLeft: 8, color: '#92400E', fontSize: 12.5, lineHeight: 18 },
  skillsBox: { marginBottom: 14 },
  skillsTitle: { fontSize: 13.5, fontWeight: '600', color: COLORS.text, marginBottom: 12 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap' },
  rowBtns: { flexDirection: 'row', marginTop: 6 },
});

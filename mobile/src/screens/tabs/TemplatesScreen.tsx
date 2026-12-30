import React, { useCallback, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MainTabParamList, RootStackParamList, TemplateItem } from '../../types';
import { COLORS } from '../../theme';
import { templateService } from '../../services/templateService';
import { getErrorMessage } from '../../services/api';
import { TemplateCard } from '../../components/TemplateCard';
import { Chip } from '../../components/Chip';
import { Input } from '../../components/Input';
import { EmptyState } from '../../components/EmptyState';
import { LoadingView } from '../../components/LoadingView';
import { Button } from '../../components/Button';

const FILTER_CATEGORIES = ['All', 'Developer', 'Designer'];

export const TemplatesScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<MainTabParamList, 'Templates'>>();
  const insets = useSafeAreaInsets();

  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchTemplates = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    setError('');
    try {
      const list = await templateService.list();
      setTemplates(list);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load templates.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (route.params?.categoryFilter) {
        setSelectedCategory(route.params.categoryFilter);
      }
      fetchTemplates();
    }, [fetchTemplates, route.params?.categoryFilter])
  );

  const filtered = useMemo(() => {
    return templates.filter((t) => {
      const catMatch = selectedCategory === 'All' || t.category === selectedCategory;
      const q = search.trim().toLowerCase();
      const searchMatch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        (t.description || '').toLowerCase().includes(q) ||
        (t.supportedCategories || []).some((c) => c.toLowerCase().includes(q));
      return catMatch && searchMatch;
    });
  }, [templates, selectedCategory, search]);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.headerWrap}>
        <Text style={styles.title}>Templates</Text>
        <Text style={styles.subtitle}>8 professionally designed portfolio templates — customize every color, font and section.</Text>

        <View style={styles.searchWrap}>
          <Input
            value={search}
            onChangeText={setSearch}
            placeholder="Search templates or roles…"
            leftIcon="search-outline"
            style={{ marginBottom: 0 }}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersRow}>
          {FILTER_CATEGORIES.map((cat) => (
            <Chip
              key={cat}
              label={cat === 'All' ? `All (${templates.length})` : cat}
              selected={selectedCategory === cat}
              onPress={() => setSelectedCategory(cat)}
              style={{ marginRight: 8 }}
            />
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <LoadingView message="Loading templates…" />
      ) : error ? (
        <View style={{ padding: 24 }}>
          <EmptyState icon="wifi-outline" title="Couldn't load templates" description={error} />
          <Button title="Retry" onPress={() => fetchTemplates()} variant="outline" fullWidth />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchTemplates(true)} colors={[COLORS.primary]} />}
        >
          {filtered.length === 0 ? (
            <EmptyState
              icon="color-palette-outline"
              title="No templates match"
              description="Try a different category or clear your search filter."
              secondaryLabel="Reset Filters"
              onSecondary={() => {
                setSelectedCategory('All');
                setSearch('');
              }}
            />
          ) : (
            filtered.map((t) => (
              <TemplateCard
                key={t._id}
                template={t}
                onPreview={(tpl) => navigation.navigate('TemplatePreview', { templateKey: tpl.templateKey, templateName: tpl.name })}
                onUse={(tpl) => navigation.navigate('PortfolioWizard', { templateKey: tpl.templateKey, templateName: tpl.name })}
              />
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  headerWrap: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 6 },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.text, letterSpacing: -0.4 },
  subtitle: { fontSize: 13.5, color: COLORS.textSecondary, marginTop: 6, lineHeight: 20, marginBottom: 14 },
  searchWrap: { marginBottom: 12 },
  filtersRow: { paddingBottom: 10 },
  listContent: { paddingHorizontal: 20, paddingBottom: 30, paddingTop: 6 },
});

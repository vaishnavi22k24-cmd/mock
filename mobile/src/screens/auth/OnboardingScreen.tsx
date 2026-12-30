import React, { useRef, useState } from 'react';
import { Dimensions, FlatList, NativeScrollEvent, NativeSyntheticEvent, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { RootStackParamList } from '../../types';
import { COLORS, RADIUS } from '../../theme';
import { Button } from '../../components/Button';
import { storage, ONBOARDING_STORAGE_KEY } from '../../utils/storage';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

const SLIDES = [
  {
    id: '1',
    icon: 'construct-outline',
    accentBg: '#EFEDFF',
    iconColor: COLORS.primary,
    step: 'STEP 01',
    title: 'Showcase Your Story',
    subtitle: 'Answer a guided 9-step wizard — skills, experience, education, projects, certifications and more. No design skills required.',
    tags: ['Projects', 'Skills', 'Experience'],
  },
  {
    id: '2',
    icon: 'color-palette-outline',
    accentBg: '#E0F2FE',
    iconColor: '#0284C7',
    step: 'STEP 02',
    title: 'Pick a Stunning Template',
    subtitle: 'Choose from 8 professionally crafted templates for developers, designers and creatives. Customize colors, fonts, layout and section order with live preview.',
    tags: ['8 Templates', 'Live Preview', 'Custom Themes'],
  },
  {
    id: '3',
    icon: 'rocket-outline',
    accentBg: '#DCFCE7',
    iconColor: '#16A34A',
    step: 'STEP 03',
    title: 'Publish & Share Worldwide',
    subtitle: 'Publish with one tap to get your own public portfolio URL. Share it with recruiters, track visitor analytics, or unpublish anytime.',
    tags: ['Public URL', 'Analytics', 'One-Tap Publish'],
  },
];

const { width } = Dimensions.get('window');

export const OnboardingScreen: React.FC<Props> = ({ navigation }) => {
  const [index, setIndex] = useState(0);
  const listRef = useRef<FlatList<(typeof SLIDES)[number]>>(null);

  const finish = async (target: 'Login' | 'SignUp') => {
    await storage.set(ONBOARDING_STORAGE_KEY, true);
    navigation.reset({
      index: 0,
      routes: [{ name: 'Auth', params: { screen: target } }],
    });
  };

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / width);
    if (i !== index) setIndex(i);
  };

  const next = () => {
    if (index < SLIDES.length - 1) {
      listRef.current?.scrollToIndex({ index: index + 1, animated: true });
      setIndex(index + 1);
    } else {
      finish('SignUp');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <View style={styles.miniBrand}>
          <Ionicons name="color-wand" size={18} color={COLORS.primary} />
          <Text style={styles.miniBrandText}>PortfolioPilot</Text>
        </View>
        {index < SLIDES.length - 1 ? (
          <Button title="Skip" onPress={() => finish('Login')} variant="ghost" size="sm" />
        ) : (
          <View style={{ width: 56 }} />
        )}
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScroll}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            <View style={[styles.heroArt, { backgroundColor: item.accentBg }]}>
              <View style={styles.artRing} />
              <View style={styles.iconCard}>
                <Ionicons name={item.icon} size={64} color={item.iconColor} />
              </View>
              <View style={[styles.floatCard, styles.floatLeft]}>
                <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
                <Text style={styles.floatText}>{item.tags[0]}</Text>
              </View>
              <View style={[styles.floatCard, styles.floatRight]}>
                <Ionicons name="star" size={16} color="#F59E0B" />
                <Text style={styles.floatText}>{item.tags[1]}</Text>
              </View>
            </View>

            <Text style={styles.stepLabel}>{item.step}</Text>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.subtitle}>{item.subtitle}</Text>

            <View style={styles.tagRow}>
              {item.tags.map((tag) => (
                <View key={tag} style={styles.tagPill}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((s, i) => (
            <View key={s.id} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
        <View style={styles.footerBtns}>
          <Button title="Sign In" onPress={() => finish('Login')} variant="outline" style={{ flex: 1, marginRight: 10 }} />
          <View style={{ flex: 1.5 }}>
            <Button
              title={index === SLIDES.length - 1 ? 'Get Started' : 'Next'}
              onPress={next}
              icon={index === SLIDES.length - 1 ? 'rocket-outline' : 'arrow-forward'}
              iconPosition="right"
            />
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 52,
    paddingBottom: 8,
  },
  miniBrand: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  miniBrandText: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  slide: { width, paddingHorizontal: 28, alignItems: 'center', paddingTop: 14 },
  heroArt: {
    width: width - 56,
    height: 260,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
    overflow: 'hidden',
    position: 'relative',
  },
  artRing: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 24,
    borderColor: 'rgba(255,255,255,0.55)',
  },
  iconCard: {
    width: 120,
    height: 120,
    borderRadius: 30,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: COLORS.text,
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  floatCard: {
    position: 'absolute',
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    elevation: 5,
    gap: 5,
  },
  floatLeft: { bottom: 26, left: 18 },
  floatRight: { top: 26, right: 18 },
  floatText: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  stepLabel: { fontSize: 12, fontWeight: '800', color: COLORS.primary, letterSpacing: 1.5, marginBottom: 10 },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.text, textAlign: 'center', letterSpacing: -0.5, marginBottom: 14 },
  subtitle: { fontSize: 15, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 23, marginBottom: 20 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  tagPill: { backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.pill },
  tagText: { fontSize: 12, fontWeight: '600', color: COLORS.text },
  footer: { paddingHorizontal: 24, paddingBottom: 34, paddingTop: 12 },
  dots: { flexDirection: 'row', justifyContent: 'center', marginBottom: 24, gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#D6D4EE' },
  dotActive: { width: 26, backgroundColor: COLORS.primary },
  footerBtns: { flexDirection: 'row', alignItems: 'center' },
});

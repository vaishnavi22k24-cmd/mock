import React, { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { RootStackParamList } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { storage, ONBOARDING_STORAGE_KEY } from '../../utils/storage';
import { COLORS } from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

export const SplashScreen: React.FC<Props> = ({ navigation }) => {
  const { isAuthenticated, initializing } = useAuth();
  const scale = useRef(new Animated.Value(0.75)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const slideUp = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, friction: 6, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 1, duration: 650, useNativeDriver: true }),
      Animated.timing(slideUp, { toValue: 0, duration: 650, useNativeDriver: true }),
    ]).start();
  }, [scale, opacity, slideUp]);

  useEffect(() => {
    if (initializing) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      const onboardingDone = await storage.get<boolean>(ONBOARDING_STORAGE_KEY);
      if (cancelled) return;
      if (!onboardingDone) {
        navigation.reset({ index: 0, routes: [{ name: 'Onboarding' }] });
      } else if (isAuthenticated) {
        navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
      } else {
        navigation.reset({ index: 0, routes: [{ name: 'Auth' }] });
      }
    }, 1450);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [initializing, isAuthenticated, navigation]);

  return (
    <View style={styles.container}>
      <View style={styles.circle1} />
      <View style={styles.circle2} />

      <Animated.View style={[styles.logoWrap, { opacity, transform: [{ scale }] }]}>
        <Image source={require('../../assets/logo.png')} style={styles.logo} resizeMode="contain" />
      </Animated.View>

      <Animated.View style={[styles.textWrap, { opacity, transform: [{ translateY: slideUp }] }]}>
        <Text style={styles.brand}>
          Portfolio<Text style={styles.brandAccent}>Pilot</Text>
        </Text>
        <Text style={styles.tagline}>Your Skills. Your Story. Your Portfolio.</Text>
      </Animated.View>

      <View style={styles.bottomBadge}>
        <Ionicons name="sparkles-outline" size={14} color="rgba(255,255,255,0.85)" />
        <Text style={styles.bottomText}>Build · Customize · Publish</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  circle1: {
    position: 'absolute',
    width: 380,
    height: 380,
    borderRadius: 190,
    backgroundColor: 'rgba(255,255,255,0.07)',
    top: -120,
    right: -110,
  },
  circle2: {
    position: 'absolute',
    width: 420,
    height: 420,
    borderRadius: 210,
    backgroundColor: 'rgba(255,255,255,0.06)',
    bottom: -160,
    left: -140,
  },
  logoWrap: {
    width: 128,
    height: 128,
    borderRadius: 34,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1E1B4B',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 12,
    marginBottom: 30,
    overflow: 'hidden',
  },
  logo: { width: 104, height: 104 },
  textWrap: { alignItems: 'center' },
  brand: { fontSize: 36, fontWeight: '800', color: COLORS.white, letterSpacing: -0.8 },
  brandAccent: { color: '#DDD6FE' },
  tagline: { fontSize: 15, color: 'rgba(255,255,255,0.92)', marginTop: 10, fontWeight: '500', letterSpacing: 0.3 },
  bottomBadge: {
    position: 'absolute',
    bottom: 54,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    gap: 6,
  },
  bottomText: { color: 'rgba(255,255,255,0.92)', fontSize: 12.5, fontWeight: '600', marginLeft: 4 },
});

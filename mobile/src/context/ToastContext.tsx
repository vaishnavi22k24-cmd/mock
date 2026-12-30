import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, RADIUS, SHADOWS } from '../theme';

type ToastType = 'success' | 'error' | 'info';

interface ToastContextValue {
  showToast: (message: string, type?: ToastType, durationMs?: number) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

interface ToastState {
  message: string;
  type: ToastType;
  id: number;
}

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toast, setToast] = useState<ToastState | null>(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-20)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();

  const dismiss = useCallback(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: 180, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: -20, duration: 180, useNativeDriver: true }),
    ]).start(() => setToast(null));
  }, [opacity, translateY]);

  const showToast = useCallback(
    (message: string, type: ToastType = 'success', durationMs = 3600) => {
      if (!message) return;
      if (timerRef.current) clearTimeout(timerRef.current);
      setToast({ message, type, id: Date.now() });
      timerRef.current = setTimeout(dismiss, durationMs);
    },
    [dismiss]
  );

  useEffect(() => {
    if (toast) {
      opacity.setValue(0);
      translateY.setValue(-20);
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.spring(translateY, { toValue: 0, friction: 7, useNativeDriver: true }),
      ]).start();
    }
  }, [toast?.id]);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const palette = toast
    ? toast.type === 'success'
      ? { bg: '#172A24', icon: 'checkmark-circle', iconColor: '#34D399' }
      : toast.type === 'error'
      ? { bg: '#3A1720', icon: 'alert-circle', iconColor: '#FB7185' }
      : { bg: '#24243B', icon: 'information-circle', iconColor: '#A78BFA' }
    : null;

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && palette ? (
        <Animated.View
          pointerEvents="box-none"
          style={[
            styles.wrapper,
            { top: insets.top + 10, opacity, transform: [{ translateY }] },
          ]}
        >
          <TouchableOpacity activeOpacity={0.9} onPress={dismiss} style={[styles.toast, { backgroundColor: palette.bg }]}>
            <Ionicons name={palette.icon} size={21} color={palette.iconColor} style={styles.icon} />
            <Text style={styles.message} numberOfLines={4}>
              {toast.message}
            </Text>
            <Ionicons name="close" size={18} color="#B9B9CC" style={styles.close} />
          </TouchableOpacity>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
};

export const useToast = (): ToastContextValue => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within a ToastProvider');
  return ctx;
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 9999,
    alignItems: 'center',
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    paddingVertical: 13,
    width: '100%',
    maxWidth: 520,
    ...SHADOWS.card,
    elevation: 12,
  },
  icon: { marginRight: 10 },
  message: { flex: 1, color: COLORS.white, fontSize: 14, fontWeight: '500', lineHeight: 20 },
  close: { marginLeft: 8 },
});

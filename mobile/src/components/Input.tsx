import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, TouchableOpacity, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { COLORS, RADIUS } from '../theme';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: string;
  rightElement?: React.ReactNode;
  optional?: boolean;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  leftIcon,
  rightElement,
  optional = false,
  secureTextEntry,
  multiline,
  style,
  onFocus,
  onBlur,
  ...rest
}) => {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(Boolean(secureTextEntry));

  return (
    <View style={styles.container}>
      {label ? (
        <View style={styles.labelRow}>
          <Text style={styles.label}>{label}</Text>
          {optional ? <Text style={styles.optional}>(optional)</Text> : null}
        </View>
      ) : null}
      <View
        style={[
          styles.inputWrap,
          multiline && styles.multilineWrap,
          focused && styles.focusedWrap,
          Boolean(error) && styles.errorWrap,
        ]}
      >
        {leftIcon ? <Ionicons name={leftIcon} size={19} color={focused ? COLORS.primary : COLORS.muted} style={styles.leftIcon} /> : null}
        <TextInput
          placeholderTextColor={COLORS.muted}
          {...rest}
          secureTextEntry={hidden}
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : 'center'}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[styles.input, multiline && styles.multilineInput, style]}
        />
        {secureTextEntry ? (
          <TouchableOpacity onPress={() => setHidden((h) => !h)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
        ) : null}
        {rightElement}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : helperText ? <Text style={styles.helper}>{helperText}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: 14 },
  labelRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 7 },
  label: { fontSize: 13.5, fontWeight: '600', color: COLORS.text },
  optional: { fontSize: 12, color: COLORS.muted, marginLeft: 6 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1.4,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 13,
    minHeight: 50,
  },
  multilineWrap: { alignItems: 'flex-start' },
  focusedWrap: { borderColor: COLORS.primary, backgroundColor: '#FFF' },
  errorWrap: { borderColor: COLORS.danger },
  leftIcon: { marginRight: 9 },
  input: { flex: 1, fontSize: 15, color: COLORS.text, paddingVertical: 12 },
  multilineInput: { minHeight: 100, paddingTop: 12, lineHeight: 21 },
  error: { color: COLORS.danger, fontSize: 12, marginTop: 5, fontWeight: '500' },
  helper: { color: COLORS.textSecondary, fontSize: 12, marginTop: 5 },
});

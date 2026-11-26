import React, { useState } from 'react';
import { View, TextInput, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, typography } from '../theme';

export default function Input({ label, value, onChangeText, placeholder, error, icon, multiline = false,
  numberOfLines = 1, secureTextEntry = false, keyboardType = 'default', autoCapitalize = 'sentences',
  style, accessibilityLabel, onFocus, onBlur, ...inputProps }) {
  const [focused, setFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  return <View style={[styles.container, style]}>
    <View style={[styles.shell, focused && styles.focused, error && styles.invalid, inputProps.editable === false && styles.disabled]}>
      {!!label && <Text style={styles.label}>{label}</Text>}
      <View style={styles.row}>
        {icon}
        <TextInput {...inputProps} accessibilityLabel={accessibilityLabel || label || placeholder}
          value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={colors.textSecondary}
          style={[styles.input, multiline && { minHeight: 24 * numberOfLines, textAlignVertical: 'top' }]}
          multiline={multiline} numberOfLines={numberOfLines} secureTextEntry={secureTextEntry && !showPassword}
          keyboardType={keyboardType} autoCapitalize={secureTextEntry ? 'none' : autoCapitalize}
          onFocus={event => { setFocused(true); onFocus?.(event); }} onBlur={event => { setFocused(false); onBlur?.(event); }} />
        {secureTextEntry && <TouchableOpacity accessibilityRole="button" accessibilityLabel={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
          disabled={inputProps.editable === false} onPress={() => setShowPassword(v => !v)} style={styles.eye}>
          <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={22} color={colors.primary} />
        </TouchableOpacity>}
      </View>
    </View>
    {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
  </View>;
}
const styles = StyleSheet.create({
  container: { marginBottom: spacing.md },
  shell: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingTop: 12, paddingBottom: 4, backgroundColor: colors.surface, minHeight: 76 },
  focused: { borderColor: colors.primary, backgroundColor: '#F8FCF9' }, invalid: { borderColor: colors.error }, disabled: { opacity: 0.65 },
  label: { ...typography.caption, fontWeight: '700', color: colors.text },
  row: { flexDirection: 'row', alignItems: 'center' },
  input: { flex: 1, minWidth: 0, minHeight: 44, ...typography.body, color: colors.text, paddingVertical: 8 },
  eye: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center', marginRight: -8 },
  error: { ...typography.small, color: colors.error, marginTop: spacing.xs },
});

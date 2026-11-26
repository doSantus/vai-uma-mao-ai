import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../theme';
export default function ScreenHeader({ eyebrow, title, subtitle, compact = false }) {
  return <View style={[styles.header, compact && styles.compact]}>
    {!!eyebrow && <Text style={styles.eyebrow}>{eyebrow.toUpperCase()}</Text>}
    <Text accessibilityRole="header" style={[styles.title, compact && typography.h2]}>{title}</Text>
    {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
  </View>;
}
const styles = StyleSheet.create({
  header: { paddingTop: spacing.xl, paddingBottom: spacing.lg, gap: spacing.sm },
  compact: { paddingTop: spacing.md },
  eyebrow: { ...typography.caption, fontWeight: '700', letterSpacing: 1.3, color: colors.primary },
  title: { ...typography.h1, color: colors.text },
  subtitle: { ...typography.body, color: colors.textSecondary },
});

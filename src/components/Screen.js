import React, { useContext } from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabBarHeightContext } from '@react-navigation/bottom-tabs';
import { colors, spacing } from '../theme';

export default function Screen({ children, scroll = false, style, contentContainerStyle, footer }) {
  const tabHeight = useContext(BottomTabBarHeightContext);
  const { width } = useWindowDimensions();
  const gutters = { paddingHorizontal: width < 360 ? spacing.md : spacing.lg };
  return <SafeAreaView style={styles.safe} edges={tabHeight ? ['top', 'left', 'right'] : ['top', 'bottom', 'left', 'right']}>
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      {scroll ? <ScrollView style={styles.flex} contentContainerStyle={[styles.scrollContent, gutters, contentContainerStyle]}
        keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView> : <View style={[styles.content, gutters, style]}>{children}</View>}
      {!!footer && <View style={styles.footer}><View style={[styles.footerContent, gutters]}>{footer}</View></View>}
    </KeyboardAvoidingView>
  </SafeAreaView>;
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background }, flex: { flex: 1 },
  content: { flex: 1, width: '100%', maxWidth: 640, alignSelf: 'center' },
  scrollContent: { flexGrow: 1, width: '100%', maxWidth: 640, alignSelf: 'center', paddingBottom: spacing.xl },
  footer: { backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border },
  footerContent: { width: '100%', maxWidth: 640, alignSelf: 'center', paddingVertical: spacing.md },
});

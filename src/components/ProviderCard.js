import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Avatar from './Avatar';
import FavoriteButton from './FavoriteButton';
import { colors, spacing, radius, typography } from '../theme';
export default function ProviderCard({ provider, onPress }) {
  return <View style={styles.card}>
    <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Ver ${provider.name}, ${provider.category}, ${provider.city}, ${provider.state}`}
      activeOpacity={0.8} onPress={onPress} style={styles.details}>
      <View style={styles.row}><Avatar name={provider.name} size={48}/><View style={styles.identity}>
        <Text style={styles.name} numberOfLines={2}>{provider.name}</Text>
        <Text style={styles.category}>{provider.category}</Text>
      </View></View>
      <View style={styles.locationRow}><Ionicons name="location-outline" size={16} color={colors.textSecondary}/>
        <Text style={styles.location}>{provider.city} · {provider.state}</Text></View>
      {!!provider.description && <Text style={styles.description} numberOfLines={2}>{provider.description}</Text>}
    </TouchableOpacity>
    <View style={styles.actions}>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Ver perfil de ${provider.name}`} onPress={onPress} style={styles.open}>
        <Text style={styles.link}>Ver perfil</Text><Ionicons name="arrow-forward" size={18} color={colors.primary}/>
      </TouchableOpacity>
      <FavoriteButton provider={provider} showLabel/>
    </View>
  </View>;
}
const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border },
  details: { gap: 12 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12 }, identity: { flex: 1 },
  name: { ...typography.h3, color: colors.text }, category: { ...typography.small, color: colors.primary, fontWeight: '600', marginTop: 2 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4 }, location: { ...typography.small, color: colors.textSecondary, flex: 1 },
  description: { ...typography.small, color: colors.textSecondary },
  actions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: colors.border, marginTop: 12, paddingTop: 4 },
  open: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, paddingRight: 12 }, link: { ...typography.small, color: colors.primary, fontWeight: '700' },
});

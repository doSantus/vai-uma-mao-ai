import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Input from './Input';
import CategoryAutocomplete from './CategoryAutocomplete';
import LocationFields from './LocationFields';
import { colors, spacing, radius, typography } from '../theme';
export default function FilterBar({ search, onSearchChange, categories, selectedCategory, onSelectCategory,
  city, onCityChange, state, onStateChange, onUseLocation, locating, locationMessage }) {
  const [expanded, setExpanded] = useState(false);
  return <View style={styles.container}>
    <Input label="Nome do profissional" placeholder="Buscar pelo nome" value={search} onChangeText={onSearchChange}
      returnKeyType="search" icon={<Ionicons name="search-outline" size={20} color={colors.primary} style={{marginRight: 8}}/>}/>
    <CategoryAutocomplete categories={categories} selectedCategory={selectedCategory} onSelectCategory={onSelectCategory}/>
    <TouchableOpacity accessibilityRole="button" accessibilityState={{expanded}} accessibilityLabel="Filtros de cidade e estado"
      onPress={() => setExpanded(v => !v)} style={styles.toggle}>
      <Ionicons name="options-outline" size={22} color={colors.primary}/>
      <Text style={styles.label}>{[city, state].filter(Boolean).join(' · ') || 'Filtrar por cidade e UF'}</Text>
      <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={colors.primary}/>
    </TouchableOpacity>
    {expanded && <View style={styles.panel}><Text style={styles.hint}>Encontre ajuda onde você precisa. Digite ou use a localização do aparelho.</Text>
      <LocationFields city={city} onCityChange={onCityChange} state={state} onStateChange={onStateChange}
        onUseLocation={onUseLocation} locating={locating} locationMessage={locationMessage}/></View>}
  </View>;
}
const styles = StyleSheet.create({
  container: { marginBottom: spacing.sm },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52, paddingVertical: spacing.sm },
  label: { ...typography.small, fontWeight: '600', color: colors.primary, flex: 1 },
  panel: { padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.primaryLight },
  hint: { ...typography.small, color: colors.primaryDark },
});

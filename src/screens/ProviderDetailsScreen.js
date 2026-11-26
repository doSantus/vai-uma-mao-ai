
import React, { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { View, Text, StyleSheet, Linking, Alert, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/Screen';
import ScreenHeader from '../components/ScreenHeader';
import Avatar from '../components/Avatar';
import Badge from '../components/Badge';
import Button from '../components/Button';
import FavoriteButton from '../components/FavoriteButton';
import { useData } from '../context/DataContext';
import { errorMessage } from '../services/errors';
import { colors, spacing, radius, typography } from '../theme';

export default function ProviderDetailsScreen({ route, navigation }) {
  const data=useData();
  const api=useRef(data);
  api.current=data;
  const [provider,setProvider]=useState(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [retry,setRetry]=useState(0);
  useFocusEffect(useCallback(()=>{
    let active=true;setLoading(true);setError('');
    api.current.getProvider(route.params?.providerId).then(value=>{if(active)setProvider(value);})
      .catch(e=>{if(active)setError(errorMessage(e));}).finally(()=>{if(active)setLoading(false);});
    return()=>{active=false;};
  },[route.params?.providerId,retry]));
  if(loading||error)return <Screen scroll><Text style={styles.description}>{loading?'Carregando profissional...':error}</Text>
    {!!error&&<Button title="Tentar novamente" onPress={()=>setRetry(value=>value+1)}/>}
    <Button title="Voltar" variant="ghost" onPress={()=>navigation.goBack()}/></Screen>;

  if (!provider) return <Screen scroll>
    <Text style={styles.description}>Este cadastro não está mais disponível.</Text>
    <Button title="Voltar" onPress={() => navigation.goBack()} />
  </Screen>;

  function handleWhatsApp() {
    const message = encodeURIComponent(
      `Ola, ${provider.name}! Encontrei seu perfil no Vai uma mao ai e gostaria de saber mais sobre o servico de ${provider.category.toLowerCase()}.`
    );
    const url = `https://wa.me/${provider.phone}?text=${message}`;
    Linking.openURL(url).catch(() =>
      Alert.alert('Nao foi possivel abrir o WhatsApp', 'Verifique se o aplicativo esta instalado.')
    );
  }

  return (
    <Screen scroll footer={<Button title="Chamar no WhatsApp" onPress={handleWhatsApp} variant="whatsapp" icon={<Ionicons name="logo-whatsapp" size={22} color={colors.textInverse}/>}/>}>
      <View style={styles.topBar}>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel="Voltar" onPress={() => navigation.goBack()} style={styles.backButton}>
        <Ionicons name="arrow-back" size={22} color={colors.text} />
        <Text style={styles.backText}>Voltar</Text>
      </TouchableOpacity>
      <FavoriteButton provider={provider} showLabel/>
      </View>

      <View style={styles.profileHeader}>
        <Avatar name={provider.name} size={72} />
        <ScreenHeader compact eyebrow={provider.category} title={provider.name} subtitle={`${provider.city} · ${provider.state}`}/>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Sobre o serviço</Text>
        <Text style={styles.description}>{provider.description}</Text>
      </View>
      {!!provider.serviceModes?.length && <View style={styles.card}><Text style={styles.sectionTitle}>Como atende</Text>{provider.serviceModes.map(mode=><View key={mode} style={styles.mode}><Ionicons name="checkmark-circle-outline" size={20} color={colors.primary}/><Text style={[styles.description,{flex:1}]}>{mode}</Text></View>)}</View>}
      {!!provider.regions && <View style={styles.card}><Text style={styles.sectionTitle}>Regiões atendidas</Text><Text style={styles.description}>{provider.regions}</Text></View>}
      <Text style={styles.description}>Converse diretamente com o profissional para combinar valores e disponibilidade.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: spacing.sm },
  backButton: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingRight: 16, minHeight: 48 },
  backText: { ...typography.small, color: colors.primary, fontWeight: '600' },
  mode: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8 },
  profileHeader: { alignItems: 'flex-start', marginTop: spacing.md },
  name: { ...typography.h2, color: colors.text, marginTop: spacing.sm, marginBottom: 6 },
  locationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  location: { ...typography.small, color: colors.textSecondary, marginLeft: 4 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  sectionTitle: { ...typography.bodyBold, color: colors.text, marginBottom: spacing.xs },
  description: { ...typography.body, color: colors.textSecondary, lineHeight: 22 },
  whatsappButton: { marginTop: spacing.md },
});

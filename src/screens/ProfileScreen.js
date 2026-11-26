import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/Screen';
import ScreenHeader from '../components/ScreenHeader';
import Avatar from '../components/Avatar';
import Badge from '../components/Badge';
import Button from '../components/Button';
import { useData } from '../context/DataContext';
import { errorMessage } from '../services/errors';
import { colors, spacing, radius, typography } from '../theme';
export default function ProfileScreen({ navigation }) {
  const { profile, providerDraft, session, signOut, beginProvider, favorites } = useData();
  const [leaving, setLeaving] = useState(false);
  const pending = useRef(false);
  const displayName = session?.name || profile?.name || session?.email || 'Sua conta';
  async function handleSignOut() {
    if (pending.current) return;
    pending.current = true; setLeaving(true);
    try { await signOut(); } catch (error) { Alert.alert('Não foi possível sair', errorMessage(error)); }
    finally { pending.current = false; setLeaving(false); }
  }
  async function openProvider() {
    if (pending.current) return;
    if (profile || providerDraft) { navigation.navigate('ProviderForm'); return; }
    pending.current = true; setLeaving(true);
    try { await beginProvider(); navigation.navigate('ProviderForm'); }
    catch (error) { Alert.alert('Não foi possível abrir o cadastro', errorMessage(error)); }
    finally { pending.current = false; setLeaving(false); }
  }
  return <Screen scroll>
    <ScreenHeader eyebrow="Sua conta" title="Seu espaço por aqui." subtitle="Gerencie seu perfil e os serviços que você oferece."/>
    <View style={styles.account}><Avatar name={displayName} size={56}/><View style={styles.identity}>
      <Text style={styles.name}>{displayName}</Text><Text style={styles.email}>{session?.email}</Text>
    </View></View>
    <View style={styles.professional}>
      <Badge label={profile ? 'Perfil publicado' : providerDraft ? 'Rascunho salvo' : 'Para quem faz acontecer'}/>
      <Text style={styles.title}>{profile ? 'Seu trabalho está em destaque.' : providerDraft ? 'Vamos terminar seu perfil?' : 'Seu trabalho merece ser visto.'}</Text>
      <Text style={styles.description}>{profile ? 'Atualize seus serviços e mantenha suas informações de contato em dia.' : providerDraft ? 'Continue de onde parou. Seu rascunho ainda não aparece na busca.' : 'Conte o que você faz e receba contatos de pessoas da sua cidade.'}</Text>
      <Button title={profile ? 'Editar meu perfil profissional' : providerDraft ? 'Concluir meu cadastro' : 'Divulgar meus serviços'} disabled={leaving} onPress={openProvider}/>
    </View>
    <TouchableOpacity accessibilityRole="button" disabled={leaving} onPress={() => navigation.navigate('Favoritos')} style={styles.menu}>
      <Ionicons name="heart-outline" size={24} color={colors.primary}/><View style={styles.identity}>
        <Text style={styles.name}>Meus favoritos</Text><Text style={styles.description}>{favorites.length} profissional(is) salvo(s)</Text>
      </View><Ionicons name="chevron-forward" size={20} color={colors.primary}/>
    </TouchableOpacity>
    <Button title="Sair da conta" variant="ghost" loading={leaving} onPress={handleSignOut} style={{marginTop: spacing.lg}}/>
  </Screen>;
}
const styles = StyleSheet.create({
  account: { flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.lg },
  identity: { flex: 1, minWidth: 0 }, name: { ...typography.h3, color: colors.text }, email: { ...typography.small, color: colors.textSecondary, marginTop: 4 },
  professional: { padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.primaryLight, gap: spacing.md, marginBottom: spacing.lg },
  title: { ...typography.h2, color: colors.primaryDark }, description: { ...typography.small, color: colors.textSecondary },
  menu: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 80, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
});

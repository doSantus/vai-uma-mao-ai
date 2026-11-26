import React, { useRef, useState } from 'react';
import { Text, View, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/Screen';
import ScreenHeader from '../components/ScreenHeader';
import Button from '../components/Button';
import { useData } from '../context/DataContext';
import { errorMessage } from '../services/errors';
import { colors, spacing, typography } from '../theme';

export default function OnboardingScreen({ navigation }) {
  const { completeOnboarding, signOut, beginProvider } = useData();
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  async function finish(action) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    try { await action(); }
    catch (error) { Alert.alert('Não foi possível continuar', errorMessage(error)); }
    finally { pending.current = false; setBusy(false); }
  }
  return <Screen scroll>
    <ScreenHeader eyebrow="Do seu jeito" title="Como podemos ajudar você?" subtitle="Você pode encontrar profissionais e também oferecer seus serviços."/>
    <View style={styles.choice}><Ionicons name="search-outline" size={30} color={colors.primary}/><Text style={styles.choiceTitle}>Encontre quem faz</Text><Text style={styles.text}>Busque por profissão e cidade. Salve os contatos que você quer ter por perto.</Text>
      <Button title="Quero buscar profissionais" loading={busy} onPress={() => finish(completeOnboarding)}/></View>
    <View style={styles.choice}><Ionicons name="briefcase-outline" size={30} color={colors.primary}/><Text style={styles.choiceTitle}>Mostre o que você faz</Text><Text style={styles.text}>Crie seu perfil, conte sobre seus serviços e receba contatos pelo WhatsApp.</Text>
      <Button title="Quero divulgar meus serviços" variant="outline" disabled={busy} onPress={() => finish(async () => { await beginProvider(); navigation.navigate('ProviderForm'); })}/></View>
    <Text style={styles.text}>Você pode mudar de ideia depois em Perfil → Divulgar meus serviços.</Text>
    <Button title="Sair" variant="ghost" disabled={busy} onPress={() => finish(signOut)} />
  </Screen>;
}
const styles = StyleSheet.create({
  header: { alignItems: 'center', marginTop: spacing.xl, marginBottom: spacing.lg },
  title: { ...typography.h2, textAlign: 'center', color: colors.text, marginTop: spacing.md },
  text: { ...typography.body, color: colors.textSecondary, marginVertical: spacing.md },
  choice: { padding: spacing.lg, borderRadius: 24, backgroundColor: colors.surface, marginBottom: spacing.md },
  choiceTitle: { ...typography.h3, color: colors.text, marginTop: spacing.sm },
  button: { marginTop: spacing.md },
});

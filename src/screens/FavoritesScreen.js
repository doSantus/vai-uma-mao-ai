import React, { useCallback, useRef } from 'react';
import { FlatList, Text, StyleSheet, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Screen from '../components/Screen';
import ScreenHeader from '../components/ScreenHeader';
import ProviderCard from '../components/ProviderCard';
import EmptyState from '../components/EmptyState';
import Button from '../components/Button';
import { useData } from '../context/DataContext';
import { errorMessage } from '../services/errors';
import { colors, spacing, typography } from '../theme';
export default function FavoritesScreen({ navigation }) {
  const data=useData();
  const api=useRef(data);api.current=data;
  const refresh=()=>api.current.refreshData().catch(e=>Alert.alert('Não foi possível atualizar',errorMessage(e)));
  useFocusEffect(useCallback(()=>{refresh();},[]));
  return <Screen><FlatList refreshing={data.refreshing} onRefresh={refresh}
    ListHeaderComponent={<><ScreenHeader eyebrow="Seus contatos" title="Boas indicações, sempre por perto." subtitle="Os profissionais que você salvou em um só lugar."/><Text style={styles.count}>{data.favorites.length} profissional(is) salvo(s)</Text>
      {!!data.loadError&&<><Text accessibilityRole="alert">{data.loadError}</Text><Button title="Tentar novamente" onPress={refresh}/></>}</>}
    data={data.favorites} keyExtractor={item=>item.id}
    renderItem={({item})=><ProviderCard provider={item} onPress={()=>navigation.navigate('ProviderDetails',{providerId:item.id})}/>}
    ListEmptyComponent={<><EmptyState icon="heart-outline" title="Sua próxima boa indicação" subtitle="Salve os profissionais que chamarem sua atenção. Eles ficam aqui para quando você precisar."/><Button title="Encontrar profissionais" onPress={()=>navigation.navigate('Busca')}/></>}/>
  </Screen>;
}
const styles=StyleSheet.create({count:{...typography.small,color:colors.primary,fontWeight:'600',marginBottom:spacing.md}});

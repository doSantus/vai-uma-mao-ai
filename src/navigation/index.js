import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import LoginScreen from '../screens/LoginScreen';
import SearchScreen from '../screens/SearchScreen';
import ProviderDetailsScreen from '../screens/ProviderDetailsScreen';
import ProviderFormScreen from '../screens/ProviderFormScreen';
import ProfileScreen from '../screens/ProfileScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import ResetPasswordScreen from '../screens/ResetPasswordScreen';
import { colors } from '../theme';
import { useData } from '../context/DataContext';

const RootStack = createNativeStackNavigator();
const MainTabs = createBottomTabNavigator();
const SearchStackNav = createNativeStackNavigator();
const ProfileStackNav = createNativeStackNavigator();
const FavoritesStackNav = createNativeStackNavigator();

function FavoritesStack() {
  return (
    <FavoritesStackNav.Navigator screenOptions={{ headerShown: false }}>
      <FavoritesStackNav.Screen name="FavoritesHome" component={FavoritesScreen} />
      <FavoritesStackNav.Screen name="ProviderDetails" component={ProviderDetailsScreen} />
    </FavoritesStackNav.Navigator>
  );
}

function SearchStack() {
  return (
    <SearchStackNav.Navigator screenOptions={{ headerShown: false }}>
      <SearchStackNav.Screen name="SearchHome" component={SearchScreen} />
      <SearchStackNav.Screen name="ProviderDetails" component={ProviderDetailsScreen} />
    </SearchStackNav.Navigator>
  );
}

function ProfileStack() {
  return (
    <ProfileStackNav.Navigator screenOptions={{ headerShown: false }}>
      <ProfileStackNav.Screen name="ProfileHome" component={ProfileScreen} />
      <ProfileStackNav.Screen name="ProviderForm" component={ProviderFormScreen} />
    </ProfileStackNav.Navigator>
  );
}

function MainTabsNavigator() {
  const insets = useSafeAreaInsets();
  return (
    <MainTabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarHideOnKeyboard: true,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600', marginTop: 3 },
        tabBarActiveBackgroundColor: colors.primaryLight,
        tabBarItemStyle: { borderRadius: 16, marginHorizontal: 6, marginVertical: 4 },
        tabBarStyle: { height: 72 + insets.bottom, paddingBottom: Math.max(insets.bottom, 8), paddingTop: 4, backgroundColor: colors.surface, borderTopColor: colors.border, elevation: 0 },
        tabBarIcon: ({ color, size, focused }) => {
          const icons = {
            Busca: focused ? 'search' : 'search-outline',
            Perfil: focused ? 'person' : 'person-outline',
            Favoritos: focused ? 'heart' : 'heart-outline',
          };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
      })}
    >
      <MainTabs.Screen name="Busca" component={SearchStack} />
      <MainTabs.Screen name="Favoritos" component={FavoritesStack} />
      <MainTabs.Screen name="Perfil" component={ProfileStack} />
    </MainTabs.Navigator>
  );
}

export default function AppNavigator() {
  const { session, onboarding, onboardingStep, recovery } = useData();
  const flow = !session ? 'login' : recovery ? 'recovery' : onboarding === 'choice' ? 'onboarding' : 'main';
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <RootStack.Navigator key={`${session?.id || 'signed-out'}-${flow}`}
          initialRouteName={flow === 'onboarding' && onboardingStep === 'provider_form' ? 'ProviderForm' : undefined}
          screenOptions={{ headerShown: false }}>
          {session
            ? recovery ? <RootStack.Screen name="ResetPassword" component={ResetPasswordScreen} /> : onboarding === 'choice'
              ? <><RootStack.Screen name="Onboarding" component={OnboardingScreen} /><RootStack.Screen name="ProviderForm" component={ProviderFormScreen} /></>
              : <RootStack.Screen name="Main" component={MainTabsNavigator} />
            : <RootStack.Screen name="Login" component={LoginScreen} />}
        </RootStack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

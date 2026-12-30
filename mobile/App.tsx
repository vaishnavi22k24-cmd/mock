import React, { useEffect, useRef } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { createNavigationContainerRef, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator, NativeStackScreenProps } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { AuthStackParamList, MainTabParamList, RootStackParamList } from './src/types';
import { COLORS } from './src/theme';
import { ToastProvider } from './src/context/ToastContext';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { NetworkBanner } from './src/components/NetworkBanner';

import { SplashScreen } from './src/screens/auth/SplashScreen';
import { OnboardingScreen } from './src/screens/auth/OnboardingScreen';
import { LoginScreen } from './src/screens/auth/LoginScreen';
import { SignUpScreen } from './src/screens/auth/SignUpScreen';
import { ForgotPasswordScreen } from './src/screens/auth/ForgotPasswordScreen';
import { ResetPasswordScreen } from './src/screens/auth/ResetPasswordScreen';
import { DashboardScreen } from './src/screens/tabs/DashboardScreen';
import { TemplatesScreen } from './src/screens/tabs/TemplatesScreen';
import { MyPortfoliosScreen } from './src/screens/tabs/MyPortfoliosScreen';
import { ProfileScreen } from './src/screens/tabs/ProfileScreen';
import { TemplatePreviewScreen } from './src/screens/TemplatePreviewScreen';
import { PortfolioWizardScreen } from './src/screens/PortfolioWizardScreen';
import { PortfolioCustomizationScreen } from './src/screens/PortfolioCustomizationScreen';
import { PortfolioDetailScreen } from './src/screens/PortfolioDetailScreen';
import { LivePreviewScreen } from './src/screens/LivePreviewScreen';
import { PublicPortfolioViewerScreen } from './src/screens/PublicPortfolioViewerScreen';
import { EditProfileScreen } from './src/screens/EditProfileScreen';
import { ChangePasswordScreen } from './src/screens/ChangePasswordScreen';
import { AnalyticsScreen } from './src/screens/AnalyticsScreen';
import { ServerSettingsScreen } from './src/screens/ServerSettingsScreen';

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

const RootStack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: COLORS.primary,
    background: COLORS.background,
    card: COLORS.white,
    text: COLORS.text,
    border: COLORS.border,
  },
};

const AuthFlow: React.FC<NativeStackScreenProps<RootStackParamList, 'Auth'>> = ({ route }) => {
  const initial = route.params?.screen ?? 'Login';
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }} initialRouteName={initial} key={initial}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="SignUp" component={SignUpScreen} />
      <AuthStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <AuthStack.Screen name="ResetPassword" component={ResetPasswordScreen} />
    </AuthStack.Navigator>
  );
};

const MainTabs: React.FC = () => {
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarLabelStyle: { fontSize: 11.5, fontWeight: '700', marginBottom: 2 },
        tabBarStyle: {
          backgroundColor: COLORS.white,
          borderTopColor: COLORS.borderLight,
          borderTopWidth: 1,
          height: 60 + insets.bottom,
          paddingTop: 6,
          paddingBottom: Math.max(insets.bottom, 6),
        },
        tabBarIcon: ({ focused, color, size }) => {
          const icons: Record<keyof MainTabParamList, string> = {
            Home: focused ? 'home' : 'home-outline',
            Templates: focused ? 'color-palette' : 'color-palette-outline',
            MyPortfolios: focused ? 'folder-open' : 'folder-open-outline',
            Profile: focused ? 'person' : 'person-outline',
          };
          return <Ionicons name={icons[route.name]} size={size || 22} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={DashboardScreen} options={{ title: 'Home' }} />
      <Tab.Screen name="Templates" component={TemplatesScreen} options={{ title: 'Templates' }} />
      <Tab.Screen name="MyPortfolios" component={MyPortfoliosScreen} options={{ title: 'My Portfolios' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
};

const SessionWatcher: React.FC = () => {
  const { isAuthenticated, initializing } = useAuth();
  const prevAuth = useRef<boolean | null>(null);

  useEffect(() => {
    if (initializing) return;
    if (prevAuth.current === true && !isAuthenticated && navigationRef.isReady()) {
      const current = navigationRef.getCurrentRoute()?.name;
      if (current && !['Auth', 'Splash', 'Onboarding', 'TemplatePreview'].includes(current)) {
        navigationRef.reset({ index: 0, routes: [{ name: 'Auth' }] });
      }
    }
    prevAuth.current = isAuthenticated;
  }, [isAuthenticated, initializing]);

  return null;
};

const AppShell: React.FC = () => {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
      <SessionWatcher />
      <NavigationContainer theme={navTheme} ref={navigationRef}>
        <RootStack.Navigator
          screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: COLORS.background } }}
          initialRouteName="Splash"
        >
          <RootStack.Screen name="Splash" component={SplashScreen} options={{ animation: 'none' }} />
          <RootStack.Screen name="Onboarding" component={OnboardingScreen} options={{ animation: 'fade' }} />
          <RootStack.Screen name="Auth" component={AuthFlow} options={{ animation: 'fade' }} />
          <RootStack.Screen name="MainTabs" component={MainTabs} options={{ animation: 'fade' }} />
          <RootStack.Screen name="TemplatePreview" component={TemplatePreviewScreen} />
          <RootStack.Screen name="PortfolioWizard" component={PortfolioWizardScreen} options={{ gestureEnabled: false }} />
          <RootStack.Screen name="Customization" component={PortfolioCustomizationScreen} options={{ gestureEnabled: false }} />
          <RootStack.Screen name="PortfolioDetail" component={PortfolioDetailScreen} />
          <RootStack.Screen name="LivePreview" component={LivePreviewScreen} />
          <RootStack.Screen name="PublicPortfolioViewer" component={PublicPortfolioViewerScreen} />
          <RootStack.Screen name="EditProfile" component={EditProfileScreen} />
          <RootStack.Screen name="ChangePassword" component={ChangePasswordScreen} />
          <RootStack.Screen name="Analytics" component={AnalyticsScreen} />
          <RootStack.Screen name="ServerSettings" component={ServerSettingsScreen} />
        </RootStack.Navigator>
      </NavigationContainer>

      <View pointerEvents="box-none" style={[styles.bannerFloat, { top: insets.top }]}>
        <NetworkBanner />
      </View>
    </View>
  );
};

const App: React.FC = () => {
  return (
    <SafeAreaProvider>
      <ToastProvider>
        <AuthProvider>
          <AppShell />
        </AuthProvider>
      </ToastProvider>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  bannerFloat: { position: 'absolute', left: 0, right: 0, zIndex: 999, elevation: 999 },
});

export default App;

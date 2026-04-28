// src/navigators/AppNavigator.tsx
import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuthStore } from '../store/useAuthStore';


import SplashScreen from '../components/SplashScreen';

import { DashboardScreen } from '../views/DashboardScreen';
import { AttendanceHistoryScreen } from '../views/AttenndanceHistoryScreen';
import { FullMapScreen } from '../views/FullMapScreen';
import { SettingsScreen } from '../views/SettingsScreen';
import { PermissionScreen } from '../views/PermissionScreen';
import { AuthScreen } from '../views/AuthScreen';

export type RootStackParamList = {
  Splash: undefined;
  Auth: undefined;
  Permissions: undefined;
  Main: undefined;
  AttendanceHistory: undefined;
  FullMap: undefined;
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator: React.FC = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Small delay to allow auth state to hydrate from AsyncStorage
    const timer = setTimeout(() => setIsReady(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  if (!isReady) {
    return (
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Splash" component={SplashScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        {isAuthenticated ? (
          // Authenticated flow
          <>
            <Stack.Screen name="Main" component={DashboardScreen} />
            <Stack.Screen name="Permissions" component={PermissionScreen} />
            <Stack.Screen name="AttendanceHistory" component={AttendanceHistoryScreen} />
            <Stack.Screen name="FullMap" component={FullMapScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
          </>
        ) : (
          // Unauthenticated flow
          <>
            <Stack.Screen name="Auth" component={AuthScreen} />
            <Stack.Screen name="Permissions" component={PermissionScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
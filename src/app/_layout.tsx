import { Karla_400Regular } from '@expo-google-fonts/karla/400Regular';
import { Karla_500Medium } from '@expo-google-fonts/karla/500Medium';
import { Karla_700Bold } from '@expo-google-fonts/karla/700Bold';
import { Karla_800ExtraBold } from '@expo-google-fonts/karla/800ExtraBold';
import { MarkaziText_400Regular } from '@expo-google-fonts/markazi-text/400Regular';
import { MarkaziText_500Medium } from '@expo-google-fonts/markazi-text/500Medium';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { AuthProvider, useAuth } from '@/context/auth';
import { ReservationDraftProvider } from '@/context/reservation-draft';
import { DATABASE_NAME, migrate } from '@/db/schema';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Karla_400Regular, Karla_500Medium, Karla_700Bold, Karla_800ExtraBold,
    MarkaziText_400Regular, MarkaziText_500Medium,
  });

  // Si una fuente falla, la app sigue con la del sistema.
  if (!loaded && !error) return null;

  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrate}>
      <AuthProvider>
        <ReservationDraftProvider>
          <StatusBar style="dark" />
          <Navigator />
        </ReservationDraftProvider>
      </AuthProvider>
    </SQLiteProvider>
  );
}

function Navigator() {
  const { user } = useAuth();

  useEffect(() => {
    void SplashScreen.hideAsync();
  }, []);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Sin sesión solo existen Sign In y Sign Up; con sesión, el resto. */}
      <Stack.Protected guard={user !== null}>
        <Stack.Screen name="index" />
        <Stack.Screen name="reserve" />
        <Stack.Screen name="confirm" />
        <Stack.Screen name="success" />
        <Stack.Screen name="profile" />
      </Stack.Protected>
      <Stack.Protected guard={user === null}>
        <Stack.Screen name="sign-in" />
        <Stack.Screen name="sign-up" />
      </Stack.Protected>
    </Stack>
  );
}

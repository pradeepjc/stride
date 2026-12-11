import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { colors } from '@/constants/theme';
import { setupNotifications } from '@/lib/notifications';

export const unstable_settings = { anchor: '(tabs)' };

/** Root stack: the three tabs, plus Log Activity and Activity Detail on top. */
export default function RootLayout() {
  useEffect(() => {
    setupNotifications();
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: colors.white,
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: colors.bg },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="log" options={{ title: 'Log Activity' }} />
        <Stack.Screen name="run/[id]" options={{ title: 'Activity' }} />
      </Stack>
    </>
  );
}

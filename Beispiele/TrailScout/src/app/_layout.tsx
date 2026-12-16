import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';

import { ToursProvider } from '@/state/tours-context';

export default function RootLayout() {
  return (
    <ToursProvider>
      <StatusBar style="auto" />
      <Stack>
        <Stack.Screen name="index" options={{ title: 'TrailScout' }} />
        <Stack.Screen name="tours/[id]" options={{ title: 'Tour' }} />
      </Stack>
    </ToursProvider>
  );
}

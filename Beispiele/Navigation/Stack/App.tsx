import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { JournalProvider } from '@/state/journal-context';

import { JournalScreen } from './screens/JournalScreen';
import { PhotosScreen } from './screens/PhotosScreen';
import { type RootStackParamList } from './src/navigation/types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <SafeAreaProvider>
      <JournalProvider>
        <NavigationContainer>
          <StatusBar style="auto" />
          <Stack.Navigator
            initialRouteName="Journal"
            screenOptions={{
              headerTintColor: '#1D4ED8',
              headerTitleStyle: { color: '#1c1c1e' },
              headerBackButtonDisplayMode: 'minimal',
            }}>
            <Stack.Screen name="Journal" component={JournalScreen} options={{ title: 'Tagebuch' }} />
            <Stack.Screen name="Photos" component={PhotosScreen} options={{ title: 'Fotos' }} />
          </Stack.Navigator>
        </NavigationContainer>
      </JournalProvider>
    </SafeAreaProvider>
  );
}

import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { JournalProvider } from '@/state/journal-context';

import { JournalScreen } from './screens/JournalScreen';
import { PhotosScreen } from './screens/PhotosScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <JournalProvider>
        <NavigationContainer>
          <StatusBar style="auto" />
          <Tab.Navigator
            initialRouteName="MyJournal"
            screenOptions={{
              tabBarActiveTintColor: '#1D4ED8',
              tabBarInactiveTintColor: '#475569',
            }}>
            <Tab.Screen
              name="Journal"
              component={JournalScreen}
              options={{
                title: 'Tagebuch',
                tabBarIcon: ({ color, size, focused }) => (
                  <Ionicons name={focused ? 'book' : 'book-outline'} color={color} size={size} />
                ),
              }}
            />
            <Tab.Screen
              name="Photos"
              component={PhotosScreen}
              options={{
                title: 'Fotos',
                tabBarIcon: ({ color, size, focused }) => (
                  <Ionicons name={focused ? 'images' : 'images-outline'} color={color} size={size} />
                ),
              }}
            />
          </Tab.Navigator>
        </NavigationContainer>
      </JournalProvider>
    </SafeAreaProvider>
  );
}

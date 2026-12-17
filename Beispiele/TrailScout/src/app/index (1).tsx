import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useTours } from '@/state/tours-context';
import { API, fetchTours } from '@/utils/api';
import { createId, mergeTours, type Tour } from '@/utils/tour';

export default function TourListScreen() {
  const { tours, setTours } = useTours();
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function saveTour() {
    const title = text.trim();
    if (title === '') {
      return; // Ungültig: Das Feld bleibt unverändert.
    }
    const newTour: Tour = {
      id: createId(),
      title,
      description: '',
      photoFile: null,
      photoUri: null,
      points: [],
      syncStatus: 'pending',
    };
    setTours((previous) => [newTour, ...previous]);
    setText('');
  }

  function sortTours() {
    setTours((previous) =>
      [...previous].sort((left, right) => left.title.localeCompare(right.title, 'de')),
    );
  }

  async function loadTours() {
    setLoading(true);
    setError(null);
    try {
      const remote = await fetchTours();
      setTours((previous) => mergeTours(previous, remote));
    } catch (cause) {
      console.warn('Laden fehlgeschlagen.', cause);
      setError('Touren konnten nicht geladen werden.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Titel der Tour"
          style={styles.input}
        />
        <Pressable accessibilityRole="button" onPress={saveTour} style={styles.button}>
          <Text style={styles.buttonLabel}>Sichern</Text>
        </Pressable>
        <View style={styles.actions}>
          <Pressable accessibilityRole="button" onPress={sortTours} style={styles.button}>
            <Text style={styles.buttonLabel}>Nach Titel sortieren</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={loading}
            onPress={() => void loadTours()}
            style={styles.button}>
            <Text style={styles.buttonLabel}>Erneut laden</Text>
          </Pressable>
        </View>
        {loading ? <ActivityIndicator /> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Text style={styles.meta}>API {API}/tours</Text>
      </View>
      <FlatList
        data={tours}
        keyExtractor={(tour) => tour.id}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<Text style={styles.empty}>Noch keine Touren.</Text>}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/tours/[id]', params: { id: item.id } })}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f2f2f7',
  },
  header: {
    gap: 12,
    padding: 16,
  },
  input: {
    fontSize: 17,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderCurve: 'continuous',
    backgroundColor: '#ffffff',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  button: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderCurve: 'continuous',
    backgroundColor: '#ffffff',
  },
  buttonLabel: {
    fontSize: 15,
    color: 'deepskyblue',
  },
  meta: {
    fontSize: 13,
    lineHeight: 18,
    color: '#666666',
  },
  error: {
    fontSize: 15,
    color: '#b00020',
  },
  empty: {
    padding: 16,
    fontSize: 15,
    color: '#666666',
  },
  pressed: {
    opacity: 0.6,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    minHeight: 48,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#ffffff',
  },
  title: {
    flex: 1,
    fontSize: 17,
    color: '#1c1c1e',
  },
  chevron: {
    fontSize: 22,
    color: '#8e8e93',
  },
});

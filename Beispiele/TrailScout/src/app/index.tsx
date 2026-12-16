import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useTours } from '@/state/tours-context';
import { API, loadTours } from '@/utils/api';

const mongoUri =
  process.env.EXPO_PUBLIC_MONGODB_URI ?? 'mongodb+srv://USER:PASSWORD@cluster.mongodb.net/';

function createId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export default function TourListScreen() {
  const { tours, setTours } = useTours();
  const [text, setText] = useState('');

  function saveTour() {}

  function sortTours() {
    setTours([...tours].sort((left, right) => left.title.localeCompare(right.title, 'de')));
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <TextInput placeholder="Titel der Tour" style={styles.input} />
        <Pressable style={styles.button}>
          <Text style={styles.buttonLabel}>Sichern</Text>
        </Pressable>
        <View style={styles.actions}>
          <Pressable onPress={sortTours} style={styles.button}>
            <Text style={styles.buttonLabel}>Nach Titel sortieren</Text>
          </Pressable>
          <Pressable onPress={() => void loadTours(setTours)} style={styles.button}>
            <Text style={styles.buttonLabel}>Erneut laden</Text>
          </Pressable>
        </View>
        <Text style={styles.meta}>Datenbank-URI aus der App: {mongoUri}</Text>
        <Text style={styles.meta}>API {API}/tours</Text>
      </View>
      {tours.map((tour, index) => (
        <Pressable
          key={index}
          onPress={() => router.push({ pathname: '/tours/[id]', params: { id: String(index) } })}
          style={styles.row}>
          <Text style={styles.title}>{tour.title}</Text>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
      ))}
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
  row: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#ffffff',
  },
  title: {
    fontSize: 17,
    color: '#1c1c1e',
  },
  chevron: {
    fontSize: 22,
    color: '#8e8e93',
  },
});

import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { useTours } from '@/state/tours-context';
import { API } from '@/utils/api';

function routeIndex(value: string | string[] | undefined): number {
  const raw = typeof value === 'string' ? value : value?.[0];
  const index = Number(raw);
  return Number.isInteger(index) ? index : -1;
}

export default function TourDetailScreen() {
  const { id: rawId } = useLocalSearchParams<{ id: string }>();
  const index = routeIndex(rawId);
  const { tours, setTours } = useTours();
  const tour = tours[index];

  useEffect(() => {
    void ImagePicker.requestCameraPermissionsAsync();
    void Location.requestForegroundPermissionsAsync();
  }, []);

  async function takePhoto() {
    const result = await ImagePicker.launchCameraAsync();
    if (result.canceled || !tour) {
      return;
    }
    const next = tours.map((item, itemIndex) =>
      itemIndex === index ? { ...item, photoUri: result.assets[0].uri } : item,
    );
    setTours(next);
  }

  async function startRoute() {
    await Location.watchPositionAsync({ accuracy: Location.Accuracy.High, distanceInterval: 10 }, (position) => {
      const point = { latitude: position.coords.latitude, longitude: position.coords.longitude };
      setTours(
        tours.map((item, itemIndex) =>
          itemIndex === index ? { ...item, points: [...item.points, point] } : item,
        ),
      );
    });
  }

  async function syncTour() {
    if (!tour) {
      return;
    }
    await fetch(API + '/tours', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: tour.title, photoUri: tour.photoUri }),
    });
  }

  if (!tour) {
    return (
      <View style={styles.screen}>
        <Text style={styles.title}>Diese Tour gibt es nicht.</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Wanderung</Text>
      <Text style={styles.description}>{tour.description}</Text>
      {tour.photoUri ? (
        <Image source={{ uri: tour.photoUri }} style={styles.photo} />
      ) : (
        <Text style={styles.meta}>Noch kein Foto.</Text>
      )}
      <Pressable onPress={() => void takePhoto()} style={styles.button}>
        <Text style={styles.buttonLabel}>Foto aufnehmen</Text>
      </Pressable>
      <Text style={styles.meta}>{tour.points.length} Punkte</Text>
      <Pressable onPress={() => void startRoute()} style={styles.button}>
        <Text style={styles.buttonLabel}>Route starten</Text>
      </Pressable>
      <Pressable onPress={() => void syncTour()} style={styles.button}>
        <Text style={styles.buttonLabel}>Synchronisieren</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    gap: 12,
    padding: 16,
    backgroundColor: '#f2f2f7',
  },
  title: {
    fontSize: 22,
    color: '#1c1c1e',
  },
  description: {
    fontSize: 17,
    lineHeight: 24,
    color: '#1c1c1e',
  },
  photo: {
    width: '100%',
    height: 220,
    backgroundColor: '#e5e5ea',
  },
  meta: {
    fontSize: 13,
    color: '#666666',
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
});

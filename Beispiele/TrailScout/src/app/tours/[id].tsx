import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { RouteMap } from '@/components/route-map';
import { useTours } from '@/state/tours-context';
import { sendTour, uploadPhoto } from '@/utils/api';
import { persistPhoto, photoSource, readPhotoBase64 } from '@/utils/photos';
import { type Tour } from '@/utils/tour';

type Notice = { text: string; openSettings?: boolean };

export default function TourDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { tours, setTours } = useTours();
  const tour = tours.find((item) => item.id === id);

  const [notice, setNotice] = useState<Notice | null>(null);
  const [tracking, setTracking] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const subscription = useRef<Location.LocationSubscription | null>(null);
  const run = useRef(0);

  function endTracking() {
    run.current += 1; // Macht einen noch laufenden Start ungültig.
    subscription.current?.remove();
    subscription.current = null;
  }

  // Beim Verlassen der Ansicht die Ortung beenden.
  useEffect(() => endTracking, []);

  function updateTour(change: (current: Tour) => Tour) {
    setTours((previous) => previous.map((item) => (item.id === id ? change(item) : item)));
  }

  async function takePhoto() {
    setNotice(null);
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        setNotice({
          text: 'Ohne Kamerazugriff gibt es kein Foto. Die Tour bleibt nutzbar.',
          openSettings: !permission.canAskAgain,
        });
        return;
      }
      const result = await ImagePicker.launchCameraAsync({ quality: 0.5 });
      if (result.canceled) {
        return;
      }
      const photoFile = await persistPhoto(result.assets[0].uri, id);
      updateTour((current) => ({ ...current, photoFile, photoUri: null, syncStatus: 'pending' }));
    } catch (error) {
      console.warn('Foto fehlgeschlagen.', error);
      setNotice({ text: 'Das Foto konnte nicht gespeichert werden.' });
    }
  }

  async function startRoute() {
    endTracking();
    const currentRun = run.current;
    setNotice(null);
    setTracking(true);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (run.current !== currentRun) {
        return;
      }
      if (!permission.granted) {
        setTracking(false);
        setNotice({
          text: 'Ohne Standortzugriff gibt es keine Route. Die Tour bleibt nutzbar.',
          openSettings: !permission.canAskAgain,
        });
        return;
      }
      const started = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, distanceInterval: 10 },
        ({ coords }) => {
          if (run.current !== currentRun) {
            return;
          }
          const point = { latitude: coords.latitude, longitude: coords.longitude };
          updateTour((current) => ({
            ...current,
            points: [...current.points, point],
            syncStatus: 'pending',
          }));
        },
      );
      if (run.current !== currentRun) {
        started.remove(); // Inzwischen gestoppt oder Ansicht verlassen.
        return;
      }
      subscription.current = started;
    } catch (error) {
      console.warn('Ortung fehlgeschlagen.', error);
      if (run.current === currentRun) {
        setTracking(false);
        setNotice({ text: 'Der Standort ist nicht verfügbar.' });
      }
    }
  }

  function stopRoute() {
    endTracking();
    setTracking(false);
  }

  async function syncTour(sent: Tour) {
    setNotice(null);
    setSyncing(true);
    try {
      let photoUri = sent.photoUri;
      if (sent.photoFile && !photoUri) {
        photoUri = await uploadPhoto(sent.id, await readPhotoBase64(sent.photoFile));
      }
      await sendTour(sent, photoUri);
      updateTour((current) => ({
        ...current,
        photoUri: current.photoFile === sent.photoFile ? photoUri : current.photoUri,
        // Wurde die Tour während des Uploads geändert, bleibt sie offen.
        syncStatus: current === sent ? 'synced' : 'pending',
      }));
    } catch (error) {
      console.warn('Synchronisieren fehlgeschlagen.', error);
      setNotice({ text: 'Synchronisieren fehlgeschlagen. Die Tour bleibt lokal gespeichert.' });
    } finally {
      setSyncing(false);
    }
  }

  if (!tour) {
    return (
      <View style={[styles.screen, styles.content]}>
        <Text style={styles.title}>Diese Tour gibt es nicht.</Text>
      </View>
    );
  }

  const photo = photoSource(tour);
  const startLabel = tour.points.length > 0 ? 'Route fortsetzen' : 'Route starten';

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{tour.title}</Text>
      {tour.description ? <Text style={styles.description}>{tour.description}</Text> : null}
      {photo ? (
        <Image source={{ uri: photo }} style={styles.photo} />
      ) : (
        <Text style={styles.meta}>Noch kein Foto.</Text>
      )}
      <Pressable accessibilityRole="button" onPress={() => void takePhoto()} style={styles.button}>
        <Text style={styles.buttonLabel}>Foto aufnehmen</Text>
      </Pressable>
      <Text style={styles.meta}>{tour.points.length} Punkte</Text>
      <RouteMap points={tour.points} />
      <Pressable
        accessibilityRole="button"
        onPress={tracking ? stopRoute : () => void startRoute()}
        style={styles.button}>
        <Text style={styles.buttonLabel}>{tracking ? 'Route stoppen' : startLabel}</Text>
      </Pressable>
      <Text style={styles.meta}>
        {tour.syncStatus === 'synced' ? 'Synchronisiert' : 'Noch nicht synchronisiert'}
      </Text>
      <Pressable
        accessibilityRole="button"
        disabled={syncing}
        onPress={() => void syncTour(tour)}
        style={styles.button}>
        <Text style={styles.buttonLabel}>{syncing ? 'Wird gesendet …' : 'Synchronisieren'}</Text>
      </Pressable>
      {notice ? <Text style={styles.notice}>{notice.text}</Text> : null}
      {notice?.openSettings ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => void Linking.openSettings()}
          style={styles.button}>
          <Text style={styles.buttonLabel}>Einstellungen öffnen</Text>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f2f2f7',
  },
  content: {
    gap: 12,
    padding: 16,
  },
  notice: {
    fontSize: 15,
    color: '#b00020',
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

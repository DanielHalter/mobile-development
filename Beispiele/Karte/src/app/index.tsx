import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MapCanvas } from '@/components/map-canvas';
import type { MapPoint } from '@/components/map-point';

const station: MapPoint = { latitude: 47.0502, longitude: 8.3102 };

const sampleRoute: MapPoint[] = [
  { latitude: 47.0502, longitude: 8.3102 },
  { latitude: 47.0514, longitude: 8.3116 },
  { latitude: 47.052, longitude: 8.3108 },
];

export default function MapScreen() {
  const insets = useSafeAreaInsets();
  const subscription = useRef<Location.LocationSubscription | null>(null);
  const recordingRef = useRef(false);
  const [delta, setDelta] = useState(0.01);
  const [marker, setMarker] = useState<MapPoint>(station);
  const [markerTitle, setMarkerTitle] = useState('Bahnhof Luzern');
  const [points, setPoints] = useState<MapPoint[]>(sampleRoute);
  const [recording, setRecording] = useState(false);
  const [hint, setHint] = useState(
    'Die Linie verbindet die Messpunkte direkt. Eine enge Kurve kann fehlen, wenn davor und danach ein Punkt liegt.',
  );

  useEffect(() => {
    return () => {
      subscription.current?.remove();
    };
  }, []);

  async function showMyPosition() {
    const position = await readPosition(setHint);
    if (!position) {
      return;
    }
    setMarker(position);
    setMarkerTitle('Meine Position');
    setHint('Der Beispielmarker zeigt jetzt die gemessene Position.');
  }

  async function startRecording() {
    if (recording) {
      return;
    }
    const permission = await Location.requestForegroundPermissionsAsync();
    if (!permission.granted) {
      setHint('Standortzugriff nicht erteilt.');
      return;
    }

    setPoints([]);
    recordingRef.current = true;
    setRecording(true);
    setHint('Aufzeichnung läuft. Neue Punkte folgen mit etwa 10 Metern Abstand.');
    try {
      const next = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, distanceInterval: 10 },
        ({ coords }) => {
          const point = { latitude: coords.latitude, longitude: coords.longitude };
          setPoints((previous) => [...previous, point]);
          setMarker(point);
          setMarkerTitle('Messpunkt');
        },
      );
      if (!recordingRef.current) {
        next.remove();
        return;
      }
      subscription.current = next;
    } catch {
      recordingRef.current = false;
      setRecording(false);
      setHint('Der Standort konnte technisch nicht gelesen werden.');
    }
  }

  function stopRecording() {
    recordingRef.current = false;
    subscription.current?.remove();
    subscription.current = null;
    setRecording(false);
    setHint('Aufzeichnung gestoppt. Die Linie bleibt sichtbar.');
  }

  return (
    <View style={styles.screen}>
      <MapCanvas marker={marker} markerTitle={markerTitle} points={points} delta={delta} />
      <View style={[styles.panel, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Text style={styles.meta}>
          {points.length === 1 ? '1 Punkt, noch keine Linie' : `${points.length} Punkte`}
        </Text>
        <View style={styles.actions}>
          <ActionButton label="Meine Position" onPress={() => void showMyPosition()} />
          <ActionButton
            label={recording ? 'Aufzeichnung stoppen' : 'Aufzeichnung starten'}
            onPress={recording ? stopRecording : () => void startRecording()}
          />
          <ActionButton
            label="Ausschnitt halbieren"
            onPress={() => {
              setDelta((current) => current / 2);
              setHint('Der Ausschnitt ist enger. Die Karte zeigt weniger Umgebung.');
            }}
          />
        </View>
        <Text style={styles.hint}>{hint}</Text>
      </View>
    </View>
  );
}

async function readPosition(setHint: (hint: string) => void) {
  try {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (!permission.granted) {
      setHint('Standortzugriff nicht erteilt.');
      return null;
    }
    const { coords } = await Location.getCurrentPositionAsync({});
    return { latitude: coords.latitude, longitude: coords.longitude };
  } catch {
    setHint('Der Standort konnte technisch nicht gelesen werden.');
    return null;
  }
}

function ActionButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.button}>
      <Text style={styles.buttonLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  panel: {
    gap: 8,
    paddingTop: 12,
    paddingHorizontal: 12,
    backgroundColor: '#f2f2f7',
  },
  meta: {
    fontSize: 13,
    color: '#666666',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  button: {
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
  hint: {
    fontSize: 13,
    lineHeight: 18,
    color: '#666666',
  },
});

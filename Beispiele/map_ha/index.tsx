import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polyline, type LatLng } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Fester Ort für den Marker (Teilauftrag 2) – bei Bedarf anpassen
const FIXED_PLACE: LatLng = { latitude: 47.0502, longitude: 8.3102 };

export default function WalkScreen() {
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);
  const subscriptionRef = useRef<Location.LocationSubscription | null>(null);
  const [recording, setRecording] = useState(false);
  const [points, setPoints] = useState<LatLng[]>([]);
  const [message, setMessage] = useState('');

  // Aufzeichnung beenden, wenn der Screen verlassen wird
  useEffect(() => {
    return () => subscriptionRef.current?.remove();
  }, []);

  async function start() {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      setMessage('Standortfreigabe verweigert');
      return;
    }

    setPoints([]);
    setMessage('');
    setRecording(true);

    subscriptionRef.current = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 2000, // Android: höchstens alle 2 s
        distanceInterval: 3, // erst nach 3 m Bewegung ein neuer Punkt
      },
      (location) => {
        const point: LatLng = {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        };
        setPoints((current) => [...current, point]);
        mapRef.current?.animateCamera({ center: point }, { duration: 500 });
      },
    );
  }

  function stop() {
    subscriptionRef.current?.remove();
    subscriptionRef.current = null;
    setRecording(false);
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        showsUserLocation
        initialRegion={{
          ...FIXED_PLACE,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}>
        <Marker coordinate={FIXED_PLACE} title="Startpunkt" description="Fester Ort" />
        {points.length > 1 ? (
          <Polyline coordinates={points} strokeColor="deepskyblue" strokeWidth={5} />
        ) : null}
      </MapView>

      <View style={[styles.panel, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Text style={styles.info}>Messpunkte: {points.length}</Text>
        {message ? <Text style={styles.error}>{message}</Text> : null}
        <Pressable
          accessibilityRole="button"
          onPress={recording ? stop : () => void start()}
          style={[styles.button, recording && styles.buttonStop]}>
          <Text style={styles.buttonText}>{recording ? 'Stopp' : 'Start'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  panel: {
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 8,
    backgroundColor: 'white',
  },
  info: {
    fontSize: 15,
    color: '#333333',
  },
  error: {
    fontSize: 13,
    color: 'crimson',
  },
  button: {
    backgroundColor: 'deepskyblue',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonStop: {
    backgroundColor: 'crimson',
  },
  buttonText: {
    color: 'white',
    fontSize: 17,
    fontWeight: '700',
  },
});
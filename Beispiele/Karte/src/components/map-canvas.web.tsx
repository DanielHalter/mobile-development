import { StyleSheet, Text, View } from 'react-native';

import type { MapPoint } from '@/components/map-point';

export function MapCanvas({
  marker,
  markerTitle,
  points,
}: {
  marker: MapPoint;
  markerTitle: string;
  points: MapPoint[];
  delta: number;
}) {
  return (
    <View style={styles.fallback}>
      <Text style={styles.title}>Karte auf dem Smartphone</Text>
      <Text style={styles.body}>
        Die Karte testest du in Expo Go. Android zeigt Google Maps, iOS Apple Maps. Der Code bleibt derselbe.
      </Text>
      <Text style={styles.body}>
        {markerTitle}: {marker.latitude.toFixed(4)}, {marker.longitude.toFixed(4)}
      </Text>
      <Text style={styles.body}>
        {points.length >= 2 ? `${points.length} Punkte ergeben eine Linie.` : 'Ein Punkt ergibt noch keine Linie.'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: {
    flex: 1,
    justifyContent: 'center',
    gap: 12,
    padding: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1c1c1e',
  },
  body: {
    fontSize: 16,
    lineHeight: 22,
    color: '#3c3c43',
  },
});

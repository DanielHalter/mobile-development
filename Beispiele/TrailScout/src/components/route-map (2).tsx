import { useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';

import { type MapPoint } from '@/utils/tour';

const DELTA = { latitudeDelta: 0.01, longitudeDelta: 0.01 };

export function RouteMap({ points }: { points: MapPoint[] }) {
  const mapRef = useRef<MapView>(null);
  const last = points[points.length - 1];

  useEffect(() => {
    if (last) {
      mapRef.current?.animateToRegion({ ...last, ...DELTA });
    }
  }, [last]);

  if (!last) {
    return null;
  }

  return (
    <MapView ref={mapRef} style={styles.map} initialRegion={{ ...last, ...DELTA }}>
      <Marker coordinate={last} title="Letzter Punkt" />
      {points.length >= 2 ? (
        <Polyline coordinates={points} strokeColor="#2563EB" strokeWidth={5} />
      ) : null}
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: {
    height: 260,
  },
});

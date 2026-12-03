import { useEffect, useRef } from 'react';
import MapView, { Marker, Polyline } from 'react-native-maps';

import type { MapPoint } from '@/components/map-point';

const station = { latitude: 47.0502, longitude: 8.3102 };

export function MapCanvas({
  marker,
  markerTitle,
  points,
  delta,
}: {
  marker: MapPoint;
  markerTitle: string;
  points: MapPoint[];
  delta: number;
}) {
  const mapRef = useRef<MapView>(null);
  const firstView = useRef(true);

  useEffect(() => {
    if (firstView.current) {
      firstView.current = false;
      return;
    }
    mapRef.current?.animateToRegion({
      ...marker,
      latitudeDelta: delta,
      longitudeDelta: delta,
    });
  }, [delta, marker]);

  return (
    <MapView
      ref={mapRef}
      style={{ flex: 1 }}
      initialRegion={{
        ...station,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }}
    >
      <Marker coordinate={marker} title={markerTitle} />
      {points.length >= 2 ? <Polyline coordinates={points} strokeColor="#2563EB" strokeWidth={5} /> : null}
    </MapView>
  );
}

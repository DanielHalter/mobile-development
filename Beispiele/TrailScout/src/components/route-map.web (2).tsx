import { Text } from 'react-native';

import { type MapPoint } from '@/utils/tour';

export function RouteMap({ points }: { points: MapPoint[] }) {
  return points.length > 0 ? <Text>Die Karte ist nur auf dem Smartphone sichtbar.</Text> : null;
}

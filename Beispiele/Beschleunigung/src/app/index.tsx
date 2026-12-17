import { Accelerometer } from 'expo-sensors';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { InfoRow } from '@/components/info-row';
import { Hint, Section } from '@/components/section';

type Axes = {
  x: number;
  y: number;
  z: number;
};

export default function AccelerometerScreen() {
  const [available, setAvailable] = useState<boolean | null>(null);
  const [{ x, y, z }, setData] = useState<Axes>({ x: 0, y: 0, z: 0 });

  useEffect(() => {
    let subscription: { remove: () => void } | undefined;
    let active = true;

    void Accelerometer.isAvailableAsync()
      .then((isAvailable) => {
        if (!active) {
          return;
        }
        setAvailable(isAvailable);
        if (!isAvailable) {
          return;
        }
        if (process.env.EXPO_OS !== 'web') {
          Accelerometer.setUpdateInterval(100);
        }
        subscription = Accelerometer.addListener((measurement) => {
          setData(measurement);
        });
      })
      .catch(() => {
        if (active) {
          setAvailable(false);
        }
      });

    return () => {
      active = false;
      subscription?.remove();
    };
  }, []);

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
      <Section
        title="Listener"
        purpose="Accelerometer.addListener liefert x, y und z, solange dieser Screen offen ist. remove() stoppt die Messwerte, wenn der Screen verschwindet."
      >
        <InfoRow label="Sensor" value={availabilityLabel(available)} />
        {available ? (
          <>
            <InfoRow label="x" value={axis(x)} />
            <InfoRow label="y" value={axis(y)} />
            <InfoRow label="z" value={axis(z)} />
            <View style={styles.field}>
              <View
                style={[
                  styles.ball,
                  {
                    left: `${clampUnit(x) * 100}%`,
                    top: `${clampUnit(-y) * 100}%`,
                  },
                ]}
              />
            </View>
          </>
        ) : null}
        <Hint>{hint(available)}</Hint>
      </Section>
    </ScrollView>
  );
}

function availabilityLabel(available: boolean | null) {
  if (available == null) {
    return '…';
  }
  return available ? 'verfügbar' : 'nicht verfügbar';
}

function axis(value: number) {
  return value.toFixed(2);
}

function hint(available: boolean | null) {
  if (available == null) {
    return 'Sensor wird gelesen.';
  }
  if (!available) {
    return 'Der Sensor läuft auf dem Handy in Expo Go. Dort folgt die Kugel der Neigung.';
  }
  return 'Die Werte sind in g. 1 ist die Erdanziehung. Kippen bewegt x und y, auf dem Tisch liegt z nahe bei 1 oder −1.';
}

function clampUnit(value: number) {
  return Math.min(1, Math.max(0, (value + 1) / 2));
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
  },
  field: {
    height: 280,
    borderRadius: 12,
    borderCurve: 'continuous',
    backgroundColor: '#ffffff',
  },
  ball: {
    position: 'absolute',
    width: 28,
    height: 28,
    marginLeft: -14,
    marginTop: -14,
    borderRadius: 14,
    backgroundColor: 'deepskyblue',
  },
});

import { Image, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { useJournal } from '@/state/journal-context';

export function PhotosScreen() {
  const { ready, entries } = useJournal();
  // Galerie über die ganze App-Breite: eine Seite = eine Bildschirmbreite
  const { width } = useWindowDimensions();
  const photos = entries.flatMap((entry) =>
    entry.photo ? [{ id: entry.date, uri: entry.photo }] : [],
  );

  if (!ready) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>Fotos werden geladen…</Text>
      </View>
    );
  }

  if (photos.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>Noch keine Fotos im Tagebuch.</Text>
      </View>
    );
  }

  return (
    <ScrollView
      horizontal // Scrollrichtung: horizontal statt vertikal
      pagingEnabled // nach dem Wischen an Seitengrenzen einrasten
      showsHorizontalScrollIndicator={false}>
      {photos.map((photo) => (
        <View key={photo.id} style={[styles.page, { width }]}>
          <Image
            source={{ uri: photo.uri }}
            style={{ width, height: width }}
            resizeMode="cover"
          />
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  emptyText: {
    color: 'darkslategray',
    fontSize: 22,
    fontWeight: '300',
    textAlign: 'center',
  },
  page: {
    justifyContent: 'center',
  },
});

import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useJournal } from '@/state/journal-context';

export function PhotosScreen() {
  const { ready, entries } = useJournal();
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
    <ScrollView contentContainerStyle={styles.gallery}>
      {photos.map((photo) => (
        <Image
          key={photo.id}
          source={{ uri: photo.uri }}
          style={styles.photo}
          resizeMode="cover"
        />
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
  gallery: {
    gap: 2,
  },
  photo: {
    width: '100%',
    aspectRatio: 1,
  },
});

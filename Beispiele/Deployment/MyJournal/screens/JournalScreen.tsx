import { useHeaderHeight } from '@react-navigation/elements';
import { useState } from 'react';
import { Alert, Keyboard, KeyboardAvoidingView, Pressable, StyleSheet, Text, View } from 'react-native';

import { JournalItemInput } from '@/components/journal-item-input';
import { JournalItems } from '@/components/journal-items';
import { useJournal } from '@/state/journal-context';
import { favoriteSections, sectionsFromEntries } from '@/utils/journal';

export function JournalScreen() {
  const headerHeight = useHeaderHeight();
  const { ready, entries, addEntry, toggleEntryFavorite, deleteAllEntries } = useJournal();
  const [grouped, setGrouped] = useState(true);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const sections = sectionsFromEntries(entries);
  const favoriteCount = entries.filter((item) => item.isFavorite).length;
  const visibleItems = favoritesOnly ? favoriteSections(sections) : sections;
  const emptyText = entries.length === 0 ? 'Noch keine Tagebucheinträge' : 'Noch keine Favoriten markiert';

  function clearItems() {
    setSelected(null);
    void deleteAllEntries();
  }

  function confirmDelete() {
    const title = 'Einträge löschen';
    const message = 'Sollen wirklich alle Einträge gelöscht werden?';
    if (process.env.EXPO_OS === 'web') {
      if (window.confirm(`${title}\n\n${message}`)) {
        clearItems();
      }
      return;
    }

    Alert.alert(title, message, [
      { text: 'Nein', style: 'cancel' },
      { text: 'Ja', onPress: clearItems },
    ]);
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={process.env.EXPO_OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={headerHeight}>
      <Pressable style={styles.main} onPress={Keyboard.dismiss}>
        <View style={styles.filters}>
          <Pressable onPress={() => setGrouped((current) => !current)}>
            <Text style={styles.filterAction}>{grouped ? 'Flache Liste' : 'Nach Tag'}</Text>
          </Pressable>
          <Text style={styles.meta}>{favoritesOnly ? 'Nur Favoriten' : 'Alle Einträge'}</Text>
          <Pressable onPress={() => setFavoritesOnly((current) => !current)}>
            <Text style={styles.filterAction}>{favoritesOnly ? 'Alle Einträge' : 'Nur Favoriten'}</Text>
          </Pressable>
          {entries.length > 0 ? (
            <Text style={styles.meta}>
              {favoriteCount} von {entries.length} Einträgen markiert
            </Text>
          ) : null}
        </View>
        {ready ? (
          <JournalItems
            items={visibleItems}
            grouped={grouped}
            emptyText={emptyText}
            onPressItem={(item) => {
              Keyboard.dismiss();
              setSelected(item.text);
            }}
            onToggleFavorite={(item) => toggleEntryFavorite(item.date)}
          />
        ) : (
          <View style={styles.loading}>
            <Text style={styles.loadingText}>Tagebuch wird geladen…</Text>
          </View>
        )}
        {selected ? <Text style={styles.selected}>Ausgewählt: {selected}</Text> : null}
      </Pressable>
      {ready ? <JournalItemInput onSubmit={addEntry} onDelete={confirmDelete} /> : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingBottom: 8,
  },
  main: {
    flex: 1,
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  filterAction: {
    fontSize: 15,
    color: 'deepskyblue',
    paddingVertical: 6,
  },
  meta: {
    fontSize: 13,
    lineHeight: 18,
    color: '#666666',
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: 'darkslategray',
    fontSize: 22,
    fontWeight: '300',
  },
  selected: {
    fontSize: 13,
    lineHeight: 18,
    color: '#666666',
    paddingHorizontal: 16,
    paddingTop: 4,
  },
});

import { useHeaderHeight } from 'expo-router/react-navigation';
import { useCallback, useEffect, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { JournalItemInput } from '@/components/journal-item-input';
import { JournalItems } from '@/components/journal-items';
import { createEntry, entriesUrl, loadEntries } from '@/utils/api';
import { newestFirst, sectionsFromEntries, type JournalEntry } from '@/utils/journal';

export default function MyJournalScreen() {
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const [ready, setReady] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [grouped, setGrouped] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);
  const [items, setItems] = useState<JournalEntry[]>([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const sections = sectionsFromEntries(items);

  const bottomInset = Math.max(insets.bottom, process.env.EXPO_OS === 'android' ? 48 : 12);

  const load = useCallback(async (isRefresh: boolean) => {
    if (isRefresh) {
      setRefreshing(true);
    }
    setError('');
    try {
      const stored = newestFirst(await loadEntries());
      setItems(stored);
      setReady(true);
      setNotice('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Abruf fehlgeschlagen.');
    } finally {
      if (isRefresh) {
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    void load(false);
  }, [load]);

  async function addEntry(text: string): Promise<boolean> {
    setNotice('');
    try {
      const created = await createEntry(text);
      setItems((current) => newestFirst([created, ...current.filter((item) => item.id !== created.id)]));
      return true;
    } catch (cause) {
      setNotice(cause instanceof Error ? cause.message : 'Der Eintrag konnte nicht gespeichert werden.');
      return false;
    }
  }

  if (!ready && !error) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingText}>Tagebuch wird geladen…</Text>
      </View>
    );
  }

  if (!ready && error) {
    return (
      <View style={styles.loading}>
        <Text selectable style={styles.message}>
          {error}
        </Text>
        <Text selectable style={styles.meta}>
          {entriesUrl()}
        </Text>
        <Pressable
          onPress={() => {
            setError('');
            void load(false);
          }}
          style={styles.retry}>
          <Text style={styles.retryText}>Erneut laden</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingBottom: bottomInset }]}
      behavior={process.env.EXPO_OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={headerHeight}>
      <Pressable style={styles.main} onPress={Keyboard.dismiss}>
        <Text style={styles.heading}>Tagebuch</Text>
        <View style={styles.filters}>
          <Pressable onPress={() => setGrouped((current) => !current)}>
            <Text style={styles.filterAction}>{grouped ? 'Flache Liste' : 'Nach Tag'}</Text>
          </Pressable>
          <Text style={styles.meta}>Gemeinsame Liste in MongoDB. Ziehen lädt neu.</Text>
        </View>
        <JournalItems
          items={sections}
          grouped={grouped}
          emptyText="Noch keine Tagebucheinträge"
          refreshing={refreshing}
          onRefresh={() => void load(true)}
          onPressItem={(item) => {
            Keyboard.dismiss();
            setSelected(item.text);
          }}
        />
        {selected ? <Text style={styles.selected}>Ausgewählt: {selected}</Text> : null}
        {error ? (
          <Text selectable style={styles.notice}>
            {error}
          </Text>
        ) : null}
      </Pressable>
      {notice ? (
        <Text selectable style={styles.notice}>
          {notice}
        </Text>
      ) : null}
      <JournalItemInput onSubmit={addEntry} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  main: {
    flex: 1,
  },
  heading: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1c1c1e',
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 8,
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
    gap: 12,
    padding: 24,
  },
  loadingText: {
    color: 'darkslategray',
    fontSize: 22,
    fontWeight: '300',
  },
  message: {
    fontSize: 17,
    textAlign: 'center',
  },
  retry: {
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  retryText: {
    fontSize: 17,
    color: 'deepskyblue',
  },
  notice: {
    fontSize: 15,
    lineHeight: 20,
    color: '#1c1c1e',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  selected: {
    fontSize: 13,
    lineHeight: 18,
    color: '#666666',
    paddingHorizontal: 16,
    paddingTop: 4,
  },
});

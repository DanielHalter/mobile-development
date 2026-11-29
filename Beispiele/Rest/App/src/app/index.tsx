import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';

// Server zuerst starten. Die ausgegebene Zeile hier einfügen, danach die App starten.
const API = 'https://CODESPACE-3000.app.github.dev/api/v1/contacts';

type Contact = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
};

type ContactsResponse = {
  data: Contact[];
};

function needsAddress(url: string) {
  return url.includes('CODESPACE');
}

export default function ContactsScreen() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (needsAddress(API)) {
      setContacts([]);
      setError('');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await fetch(API);
      const text = await response.text();
      if (!response.ok) {
        throw new Error(`Der Server antwortet mit Status ${response.status}.`);
      }
      if (text.trimStart().startsWith('<')) {
        throw new Error('Die Adresse liefert eine Webseite statt JSON. Port 3000 muss Public sein.');
      }
      let json: ContactsResponse;
      try {
        json = JSON.parse(text) as ContactsResponse;
      } catch {
        throw new Error('Die Antwort ist kein JSON.');
      }
      setContacts(Array.isArray(json.data) ? json.data : []);
    } catch (cause) {
      setContacts([]);
      setError(cause instanceof Error ? cause.message : 'Abruf fehlgeschlagen.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (needsAddress(API)) {
    return (
      <View style={styles.center}>
        <Text selectable style={styles.message}>
          Die Adresse fehlt noch in der Datei. Server starten, die ausgegebene Zeile bei API
          einfügen und die App danach neu starten.
        </Text>
      </View>
    );
  }

  if (loading && contacts.length === 0 && !error) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
        <Text selectable style={styles.message}>
          Kontakte werden geladen…
        </Text>
      </View>
    );
  }

  if (error && contacts.length === 0) {
    return (
      <View style={styles.center}>
        <Text selectable style={styles.message}>
          {error}
        </Text>
        <Text selectable style={styles.hint}>
          {API}
        </Text>
        <Pressable onPress={() => void load()} style={styles.button}>
          <Text style={styles.buttonText}>Erneut laden</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <FlatList
      data={contacts}
      keyExtractor={(item) => String(item.id)}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={contacts.length === 0 ? styles.center : styles.list}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void load()} />}
      ListEmptyComponent={
        <Text selectable style={styles.message}>
          Keine Kontakte auf dem Server.
        </Text>
      }
      renderItem={({ item }) => (
        <View style={styles.row}>
          <Text selectable style={styles.name}>
            {item.firstName} {item.lastName}
          </Text>
          <Text selectable style={styles.email}>
            {item.email}
          </Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
  },
  list: {
    padding: 16,
    gap: 12,
  },
  row: {
    gap: 4,
    paddingVertical: 8,
  },
  name: {
    fontSize: 18,
  },
  email: {
    fontSize: 15,
    color: '#475569',
  },
  message: {
    fontSize: 17,
    textAlign: 'center',
  },
  hint: {
    fontSize: 13,
    textAlign: 'center',
    color: '#475569',
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  buttonText: {
    fontSize: 17,
    color: '#1D4ED8',
  },
});

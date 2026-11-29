import Constants from 'expo-constants';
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

function contactsUrl() {
  const host = Constants.expoConfig?.hostUri ?? Constants.expoGoConfig?.debuggerHost;
  if (!host) {
    return 'http://127.0.0.1:3000/api/v1/contacts';
  }
  const secure = host.includes('exp.direct');
  return `${secure ? 'https' : 'http'}://${host}/api/v1/contacts`;
}

type Contact = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
};

type ContactsResponse = {
  data: Contact[];
};

export default function ContactsScreen() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const api = contactsUrl();
    setLoading(true);
    setError('');
    try {
      const response = await fetch(api);
      const text = await response.text();
      if (!response.ok) {
        throw new Error(
          response.status === 502
            ? 'Der REST-Server läuft nicht. Zuerst im Ordner Beispiele/Rest npm start.'
            : `Der Server antwortet mit Status ${response.status}.`,
        );
      }
      if (text.trimStart().startsWith('<')) {
        throw new Error('Die Antwort ist eine Webseite, kein JSON. REST-Server neu starten, danach die App.');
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
          {contactsUrl()}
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

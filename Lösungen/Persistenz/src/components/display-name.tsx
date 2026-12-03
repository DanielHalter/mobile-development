import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { loadDisplayName, resetDisplayName, saveDisplayName } from '@/utils/settings';

const MISSING_NAME = 'Noch kein Name gespeichert';

function report(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export function DisplayName() {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  async function save() {
    try {
      const stored = await saveDisplayName(name);
      setName(stored);
      setMessage(`Gespeichert: ${stored}`);
    } catch (error) {
      setMessage(report(error, 'Der Name konnte nicht gespeichert werden.'));
    }
  }

  async function load() {
    try {
      const stored = await loadDisplayName();
      if (!stored) {
        setMessage(MISSING_NAME);
        return;
      }
      setName(stored);
      setMessage(stored);
    } catch (error) {
      setMessage(report(error, 'Der gespeicherte Name konnte nicht geladen werden.'));
    }
  }

  async function reset() {
    try {
      await resetDisplayName();
      setName('');
      setMessage('Name zurückgesetzt.');
    } catch (error) {
      setMessage(report(error, 'Der gespeicherte Name konnte nicht zurückgesetzt werden.'));
    }
  }

  return (
    <View style={styles.box}>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="Name"
        autoCapitalize="words"
        autoCorrect={false}
        style={styles.input}
      />
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" onPress={() => void save()}>
          <Text style={styles.action}>Speichern</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => void load()}>
          <Text style={styles.action}>Laden</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => void reset()}>
          <Text style={styles.action}>Zurücksetzen</Text>
        </Pressable>
      </View>
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 8,
  },
  input: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: 'deepskyblue',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 17,
    color: '#1c1c1e',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  action: {
    fontSize: 15,
    color: 'deepskyblue',
    paddingVertical: 6,
  },
  message: {
    fontSize: 15,
    lineHeight: 20,
    color: '#1c1c1e',
  },
});

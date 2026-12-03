import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { loadDisplayName, resetDisplayName, saveDisplayName } from '@/utils/settings';

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function DisplayName() {
  // Beim Start leer – der gespeicherte Name erscheint erst nach «Laden»
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  async function handleSave() {
    try {
      const saved = await saveDisplayName(name);
      setName(saved);
      setMessage(`Gespeichert: ${saved}`);
    } catch (error) {
      setMessage(errorText(error));
    }
  }

  async function handleLoad() {
    try {
      const stored = await loadDisplayName();
      if (stored === null) {
        setMessage('Noch kein Name gespeichert');
        return;
      }
      setName(stored);
      setMessage(stored);
    } catch (error) {
      setMessage(errorText(error));
    }
  }

  async function handleReset() {
    try {
      await resetDisplayName();
      setName('');
      setMessage('Name zurückgesetzt.');
    } catch (error) {
      setMessage(errorText(error));
    }
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Name"
        value={name}
        onChangeText={setName}
        returnKeyType="done"
        onSubmitEditing={() => void handleSave()}
      />
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" onPress={() => void handleSave()}>
          <Text style={styles.action}>Speichern</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => void handleLoad()}>
          <Text style={styles.action}>Laden</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => void handleReset()}>
          <Text style={styles.action}>Zurücksetzen</Text>
        </Pressable>
      </View>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  input: {
    height: 40,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: 'deepskyblue',
    borderRadius: 8,
    fontSize: 15,
  },
  actions: {
    flexDirection: 'row',
    gap: 16,
    paddingTop: 4,
  },
  action: {
    fontSize: 15,
    color: 'deepskyblue',
    paddingVertical: 6,
  },
  message: {
    fontSize: 13,
    lineHeight: 18,
    minHeight: 18,
    color: '#666666',
  },
});
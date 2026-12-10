import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

type JournalItemInputProps = {
  onSubmit: (text: string) => Promise<boolean>;
};

export function JournalItemInput({ onSubmit }: JournalItemInputProps) {
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const entryRef = useRef('');
  const savingRef = useRef(false);
  const [entry, setEntry] = useState('');
  const [saving, setSaving] = useState(false);

  function updateEntry(value: string) {
    entryRef.current = value;
    setEntry(value);
  }

  async function submit() {
    const text = entryRef.current.trim();
    if (!text || savingRef.current) {
      return;
    }
    savingRef.current = true;
    setSaving(true);
    try {
      const saved = await onSubmit(text);
      if (saved) {
        updateEntry('');
      }
    } finally {
      savingRef.current = false;
      setSaving(false);
      inputRef.current?.focus();
    }
  }

  return (
    <View style={styles.composer}>
      <TextInput
        ref={inputRef}
        value={entry}
        onChangeText={updateEntry}
        onSubmitEditing={() => void submit()}
        placeholder="Tagebucheintrag erstellen"
        returnKeyType="done"
        blurOnSubmit
        editable={!saving}
        multiline
        underlineColorAndroid="transparent"
        style={styles.input}
      />
      <Pressable
        accessibilityRole="button"
        disabled={saving}
        onPress={() => void submit()}
        style={[styles.addButton, saving && styles.addButtonDisabled]}>
        <Text style={styles.addButtonLabel}>{saving ? 'Wird gespeichert…' : 'Eintrag hinzufügen'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  composer: {
    borderColor: 'deepskyblue',
    borderRadius: 8,
    borderWidth: 1,
    marginHorizontal: 12,
    marginTop: 8,
    padding: 8,
    gap: 8,
  },
  input: {
    minHeight: 40,
    maxHeight: 120,
    fontSize: 17,
    lineHeight: 24,
    color: '#1c1c1e',
    paddingHorizontal: 4,
    paddingVertical: 8,
  },
  addButton: {
    backgroundColor: 'deepskyblue',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  addButtonDisabled: {
    opacity: 0.6,
  },
  addButtonLabel: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '700',
  },
});

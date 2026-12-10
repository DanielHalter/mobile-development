import { Pressable, StyleSheet, Text, View } from 'react-native';

import { type JournalEntry } from '@/utils/journal';

type JournalItemRowProps = {
  item: JournalEntry;
  onPress: (item: JournalEntry) => void;
};

export function JournalItemRow({ item, onPress }: JournalItemRowProps) {
  const date = new Date(item.date);
  const minutes = (date.getMinutes() < 10 ? '0' : '') + date.getMinutes();
  const time = `${date.getHours()}:${minutes}`;

  return (
    <View style={styles.row}>
      <Pressable
        android_ripple={{ color: 'rgba(0, 0, 0, 0.12)' }}
        onPress={() => onPress(item)}
        style={({ pressed }) => [styles.text, pressed && styles.pressed]}>
        <Text style={styles.entryText} numberOfLines={3}>
          {item.text}
        </Text>
        <Text style={styles.time}>{time}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingLeft: 16,
    paddingRight: 8,
    paddingVertical: 4,
  },
  text: {
    flex: 1,
    paddingTop: 4,
    paddingRight: 4,
  },
  entryText: {
    fontSize: 17,
    lineHeight: 24,
    color: '#1c1c1e',
  },
  time: {
    color: '#666666',
    fontSize: 13,
    lineHeight: 18,
    alignSelf: 'flex-end',
  },
  pressed: {
    opacity: 0.6,
  },
});

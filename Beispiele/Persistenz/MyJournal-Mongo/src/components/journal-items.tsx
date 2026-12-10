import { FlatList, Keyboard, Pressable, RefreshControl, SectionList, StyleSheet, Text, View } from 'react-native';

import { JournalItemRow } from '@/components/journal-item-row';
import { type JournalEntry, type JournalSection } from '@/utils/journal';

type JournalItemsProps = {
  items: JournalSection[];
  grouped: boolean;
  emptyText: string;
  refreshing: boolean;
  onRefresh: () => void;
  onPressItem: (item: JournalEntry) => void;
};

export function JournalItems({
  items,
  grouped,
  emptyText,
  refreshing,
  onRefresh,
  onPressItem,
}: JournalItemsProps) {
  const refreshControl = <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />;

  function renderItem({ item }: { item: JournalEntry }) {
    return <JournalItemRow item={item} onPress={onPressItem} />;
  }

  const empty = (
    <Pressable style={styles.noItems} onPress={Keyboard.dismiss}>
      <Text style={styles.infoText}>{emptyText}</Text>
    </Pressable>
  );

  if (!grouped) {
    const data = items.flatMap((section) => section.data);
    return (
      <FlatList
        style={styles.list}
        contentContainerStyle={data.length === 0 ? styles.emptyContent : styles.listContent}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        onScrollBeginDrag={Keyboard.dismiss}
        data={data}
        keyExtractor={(item) => item.id}
        refreshControl={refreshControl}
        ItemSeparatorComponent={() => <View style={styles.listSeparator} />}
        ListEmptyComponent={empty}
        ListFooterComponent={
          data.length === 0 ? undefined : <Pressable style={styles.listFooter} onPress={Keyboard.dismiss} />
        }
        renderItem={renderItem}
      />
    );
  }

  return (
    <SectionList
      style={styles.list}
      contentContainerStyle={items.length === 0 ? styles.emptyContent : styles.listContent}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      onScrollBeginDrag={Keyboard.dismiss}
      sections={items}
      keyExtractor={(item) => item.id}
      refreshControl={refreshControl}
      renderSectionHeader={({ section }) => <Text style={styles.listHeader}>{section.title}</Text>}
      ItemSeparatorComponent={() => <View style={styles.listSeparator} />}
      ListEmptyComponent={empty}
      ListFooterComponent={
        items.length === 0 ? undefined : <Pressable style={styles.listFooter} onPress={Keyboard.dismiss} />
      }
      renderItem={renderItem}
    />
  );
}

const styles = StyleSheet.create({
  infoText: {
    color: 'darkslategray',
    fontSize: 22,
    fontWeight: '300',
    textAlign: 'center',
  },
  noItems: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  list: {
    flex: 1,
    marginTop: 16,
  },
  listContent: {
    flexGrow: 1,
  },
  emptyContent: {
    flexGrow: 1,
  },
  listFooter: {
    flexGrow: 1,
  },
  listHeader: {
    color: '#1c1c1e',
    backgroundColor: 'lightcyan',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    paddingVertical: 8,
  },
  listSeparator: {
    height: 16,
  },
});

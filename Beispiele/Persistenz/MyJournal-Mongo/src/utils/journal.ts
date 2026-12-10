export type JournalEntry = {
  id: string;
  text: string;
  date: number;
};

export type JournalSection = {
  title: string;
  data: JournalEntry[];
};

function formatDay(date: Date): string {
  return new Intl.DateTimeFormat('de-CH', {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function newestFirst(items: JournalEntry[]): JournalEntry[] {
  return [...items].sort((a, b) => {
    if (a.date !== b.date) {
      return b.date - a.date;
    }
    if (a.id === b.id) {
      return 0;
    }
    return a.id < b.id ? 1 : -1;
  });
}

export function sectionsFromEntries(items: JournalEntry[]): JournalSection[] {
  const sections: JournalSection[] = [];

  for (const item of items) {
    const title = formatDay(new Date(item.date));
    const last = sections[sections.length - 1];
    if (last && last.title === title) {
      last.data.push(item);
    } else {
      sections.push({ title, data: [item] });
    }
  }

  return sections;
}

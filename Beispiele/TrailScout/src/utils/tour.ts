export type MapPoint = {
  latitude: number;
  longitude: number;
};

export type SyncStatus = 'pending' | 'synced';

export type Tour = {
  id: string;
  title: string;
  description: string;
  /** Lokales Foto: Dateiname im Dokumentordner (im Web eine data:-URL). */
  photoFile: string | null;
  /** Zentrales Foto: Pfad auf dem Server, z.B. /uploads/a1-123.jpg. */
  photoUri: string | null;
  points: MapPoint[];
  syncStatus: SyncStatus;
};

export const INITIAL_TOURS: Tour[] = [
  {
    id: 'a1',
    title: 'Waldrunde',
    description:
      'Die Waldrunde startet beim Bahnhof Luzern und führt in den nahen Wald. Der Weg ist breit, stellenweise wurzelig und nach Regen rutschig. Unterwegs gibt es zwei Bänke und eine Aussicht auf den See. Die Runde dauert zu Fuss etwa eine Stunde. Wer früher umkehrt, bleibt auf demselben Weg. Dieser Text ist länger als ein Handybildschirm. Unter der Beschreibung liegen Foto und Route.',
    photoFile: null,
    photoUri: null,
    points: [],
    syncStatus: 'synced',
  },
];

export function createId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

function isPoint(value: unknown): value is MapPoint {
  const point = value as MapPoint | null;
  return typeof point?.latitude === 'number' && typeof point?.longitude === 'number';
}

/** Prüft Daten vom Server oder aus dem Speicher und übernimmt nur gültige Touren. */
export function parseTours(value: unknown): Tour[] {
  if (!Array.isArray(value)) {
    throw new Error('Die Antwort enthält keine Tourenliste.');
  }
  return value.flatMap((entry) => {
    const item = entry as Partial<Tour> | null;
    if (typeof item?.id !== 'string' || typeof item.title !== 'string') {
      return [];
    }
    return [
      {
        id: item.id,
        title: item.title,
        description: typeof item.description === 'string' ? item.description : '',
        photoFile: typeof item.photoFile === 'string' ? item.photoFile : null,
        photoUri: typeof item.photoUri === 'string' ? item.photoUri : null,
        points: Array.isArray(item.points) ? item.points.filter(isPoint) : [],
        syncStatus: item.syncStatus === 'pending' ? 'pending' : 'synced',
      } satisfies Tour,
    ];
  });
}

/** Serverstand übernehmen. Noch nicht synchronisierte lokale Touren bleiben erhalten. */
export function mergeTours(local: Tour[], remote: Tour[]): Tour[] {
  const pending = local.filter((tour) => tour.syncStatus === 'pending');
  const pendingIds = new Set(pending.map((tour) => tour.id));
  const localById = new Map(local.map((tour) => [tour.id, tour]));

  const fromServer = remote
    .filter((tour) => !pendingIds.has(tour.id))
    .map((tour): Tour => {
      const known = localById.get(tour.id);
      const samePhoto = known !== undefined && known.photoUri === tour.photoUri;
      return { ...tour, photoFile: samePhoto ? known.photoFile : null, syncStatus: 'synced' };
    });

  return [...pending, ...fromServer];
}

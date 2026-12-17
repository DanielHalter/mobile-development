export type MapPoint = {
  latitude: number;
  longitude: number;
};

export type Tour = {
  id: string;
  title: string;
  description: string;
  photoUri: string | null;
  points: MapPoint[];
};

export const INITIAL_TOURS: Tour[] = [
  {
    id: 'a1',
    title: 'Waldrunde',
    description:
      'Die Waldrunde startet beim Bahnhof Luzern und führt in den nahen Wald. Der Weg ist breit, stellenweise wurzelig und nach Regen rutschig. Unterwegs gibt es zwei Bänke und eine Aussicht auf den See. Die Runde dauert zu Fuss etwa eine Stunde. Wer früher umkehrt, bleibt auf demselben Weg. Dieser Text ist länger als ein Handybildschirm. Unter der Beschreibung liegen Foto und Route.',
    photoUri: null,
    points: [],
  },
];

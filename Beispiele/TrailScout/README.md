# TrailScout

Ausgangslage zur Praxisprüfung, Units 1–8. Die fertige App steht in
`Lösungen/TrailScout`.

Immer nur eine Expo-App. Der Server kann daneben laufen. Nicht gleichzeitig
mit `Beispiele/Backend`, `Rest` oder dem Server der Lösung. Alle hören auf
Port 3000.

## Start

Im Repo-Root, zuerst der Server, dann die App:

```bash
npm run start:trailscout-server
npm run start:trailscout
```

Oder `F1` → **Tasks: Run Task** → **TrailScout-Server starten**, danach
**TrailScout starten**. Den QR-Code mit Expo Go öffnen.

Textänderungen sind in Expo Go sichtbar. Die Liste zeigt Waldrunde, die
Touransicht schreibt als Titel «Wanderung». Der Auftrag steht in
`AUFGABE.md`.

## Stand

- `text` ist `''`. `tours` beginnt mit `{ id: 'a1', title: 'Waldrunde' }`.
  `setText`, `setTours` und `createId()` sind vorhanden. `saveTour` ist leer.
  Das Textfeld und «Sichern» sind nicht verbunden.
- Die Liste zeichnet jede Zeile mit der Position. Der Tipp öffnet
  `/tours/` plus diese Position. Titel und Chevron stehen untereinander.
- Die Wegbeschreibung steht in einer `View`. Die Ansicht scrollt nicht.
- Kamera und Standort werden beim Öffnen der Tour angefragt. Das Foto bleibt
  die Adresse aus der Kamera. `watchPositionAsync` läuft weiter, `remove()`
  wird nicht aufgerufen.
- Touren liegen nur im Speicher der laufenden App. Ein Neustart verwirft sie.
- «Erneut laden» ist `fetch(API + '/tours')` und `setTours(await r.json())`.
- «Synchronisieren» sendet `title` und `photoUri` an `POST /tours`.
- Die App liest `EXPO_PUBLIC_MONGODB_URI`. Vorlage: `.env.example`.
- Der Server übernimmt Titel und `photoUri`, wie sie ankommen, und antwortet
  mit Status 200.

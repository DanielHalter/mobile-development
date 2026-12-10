# MyJournal mit MongoDB

Dieselbe Tagebuchliste wie in `../MyJournal`, aber die Einträge liegen
nicht auf dem Gerät. Die App spricht mit der API in `../../Backend`.
Die API speichert jedes Dokument in MongoDB Atlas, Datenbank
`myjournal_demo`, Collection `entries`.

`../MyJournal` schreibt die ganze Liste unter `MYJOURNAL_ITEMS` in
`src/utils/store.ts`. Diese Variante hat keinen lokalen Speicher.
`src/utils/api.ts` ruft `GET /api/v1/entries?limit=100` und `POST /api/v1/entries` auf.
Die Liste kommt in `data`. Swagger, Filter, einzelne Einträge und Löschen
beschreibt `../../Backend/README.md`.

Fotos, Favoriten, Standort und Wetter gibt es in der App nicht.
Die App legt Einträge an und liest die Liste. Einzelne Einträge, Ändern
und Löschen stellt die API zusätzlich bereit.
Die API speichert nur den Text. `id` und `createdAt` setzt das Backend.
Die App übernimmt die Zeile aus der Antwort.

## Start

Zwei Terminals. Die API zuerst, sonst zeigt die App eine Meldung.

Im Ordner `Beispiele/Backend`, wie in `../../Backend/README.md`:

```bash
npm start
```

Im Ordner `Beispiele/Persistenz/MyJournal-Mongo`:

```bash
npm install
npm start
```

Im Repo-Root dieselben Starts:

```bash
npm run start:backend
npm run start:persistenz-mongo
```

Die Tasks heissen **Backend starten** und **Persistenz Mongo starten**.

Ohne `EXPO_PUBLIC_API_URL` geht die App über den Expo-Server.
`metro.config.js` leitet `/api/` an `http://127.0.0.1:3000` weiter.
Das Handy braucht dafür keine IP-Adresse.

Für Render oder einen Rechner im lokalen Netz `EXPO_PUBLIC_API_URL`
setzen, ohne Pfad am Ende. Beispiel: `https://myjournal-api.onrender.com`.
Der Datenbankzugang `MONGODB_URI` bleibt im Backend.

## Im Unterricht

1. Zwei Geräte öffnen dieselbe App. Beide zeigen dieselbe Liste.
2. Ein Gerät legt einen Eintrag an. Der Text bleibt im Feld, bis die
   API mit Status 201 antwortet. Die neue Zeile kommt aus dieser Antwort.
3. Das zweite Gerät zieht die Liste nach unten. Erst dann erscheint
   der Eintrag. Die API benachrichtigt Geräte nicht von selbst.
4. Die API mit Ctrl+C beenden. Ein neuer Text bleibt im Feld, die App
   stürzt nicht ab. `Erneut laden` zeigt weiter die Meldung.
5. Die API wieder starten und `Erneut laden` tippen. Die Einträge sind
   noch da. MongoDB behält sie. Der REST-Server aus `Beispiele/Rest`
   setzt seine Liste beim Start zurück, dieses Backend nicht.
6. In Atlas die Collection `entries` öffnen. Dort liegt dasselbe Dokument:
   `text`, `createdAt` und `_id`. Die App zeigt `_id` als `id`.

## Dateien

```
src/utils/api.ts       GET /api/v1/entries und POST /api/v1/entries
src/app/index.tsx      Laden, Hinzufügen, Ziehen
metro.config.js        /api/ an Port 3000
```

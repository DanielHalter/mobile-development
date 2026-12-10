# MyJournal-Backend

Node.js-API für die zentrale Speicherung. Die App spricht mit dieser API.
Die passende App steht in `../Persistenz/MyJournal-Mongo`.
Die Form folgt der Kontaktliste in `../Rest`: Version `/api/v1`, Swagger,
Paginierung, Filter und die übrigen HTTP-Methoden. Die Dokumente liegen in
MongoDB Atlas. Firebase in `../firebase` bietet dieselbe Schnittstelle
mit Cloud Functions und Firestore.

Ein bestätigter Eintrag geht an `POST /api/v1/entries`. Die API prüft den Text,
speichert ein Dokument und liefert `id`, `createdAt` und Links. Ein zweites Gerät
sieht den Eintrag, wenn es `GET /api/v1/entries` erneut abruft. Die API benachrichtigt
Geräte nicht von selbst.

Ohne Internet bleibt ein Entwurf in der App. Dieses Backend ist dann nicht erreichbar.

## Atlas

1. Das bestehende Atlas-Konto verwenden.
2. In einem Testcluster die Datenbank `myjournal_demo` anlegen.
3. Die Collection `entries` verwenden. Sie entsteht beim ersten Speichern.
4. Einen eigenen Database User für das Backend anlegen.
5. Die Rechte dieses Users auf `myjournal_demo` begrenzen.
6. Den Netzwerkzugang auf die Adresse begrenzen, von der dieses Backend
   nach aussen verbindet. Lokal ist das die öffentliche IP des Rechners.
7. Für die Unterrichtsdemo nur Beispieldaten verwenden.

Bei einem produktiven Cluster ein separates Demo-Projekt mit eigenem Cluster verwenden.

## Wohin welcher Wert gehört

| Wert | Speicherort |
| --- | --- |
| `EXPO_PUBLIC_API_URL` | Expo-App. Die API-Adresse darf öffentlich sein. |
| `MONGODB_URI` | Backend, als Secret in der Laufzeitumgebung. |
| Identität des Benutzers | Backend, abgeleitet aus der geprüften Anmeldung. |

Diese Demo speichert gemeinsame Unterrichtseinträge und prüft noch keine Anmeldung.

## Start

Im Ordner `Beispiele/Backend`:

```bash
npm install
```

`.env.example` nach `.env` kopieren und `MONGODB_URI` mit dem echten
Atlas-Zugang ersetzen. `.env` bleibt lokal.

```bash
npm start
```

Im Repo-Root geht derselbe Start über `npm run start:backend`.
Die API hört auf Port 3000 und ist im lokalen Netz erreichbar.
Auf demselben Rechner: `http://localhost:3000`.
Vom Smartphone: `http://` plus die IP dieses Rechners, zum Beispiel
`http://192.168.1.20:3000`. Diese Adresse kommt in der App nach
`EXPO_PUBLIC_API_URL`.

Das Backend kann neben einer Expo-App laufen.

## Deployment auf Render

Die Datei `render.yaml` im Repo-Root beschreibt den Dienst. Render baut
`Beispiele/Backend` mit `npm ci` und startet `npm start`. Der Dienst hört
auf den Port, den Render in `PORT` setzt.

1. Das Repository auf GitHub bereithalten.
2. In Atlas den Database User auf `myjournal_demo` begrenzen.
3. Unter Network Access für diese Demo `0.0.0.0/0` freigeben. Der kostenlose
   Render-Plan hat keine feste ausgehende Adresse. Ein bezahlter Plan kann
   stattdessen die statischen Ausgangsadressen von Render eintragen.
4. Im Render-Dashboard **New → Blueprint** wählen und dieses Repository
   verbinden.
5. `MONGODB_URI` eintragen, wenn Render danach fragt. Sonderzeichen im
   Passwort gehören URL-kodiert in die Adresse. Render speichert den Wert
   als Secret. `PORT` setzt Render selbst.
6. Nach dem Deploy die HTTPS-Adresse aus dem Dashboard in der App als
   `EXPO_PUBLIC_API_URL` eintragen, ohne Pfad am Ende.
   Beispiel: `https://myjournal-api.onrender.com`.

`GET /health` antwortet mit 200, sobald Atlas erreichbar ist. Render prüft
diesen Pfad vor dem Umschalten auf die neue Version.

Der kostenlose Plan schläft nach etwa 15 Minuten ohne Anfragen ein.
Der erste Aufruf danach braucht etwa eine Minute. Änderungen unter
`Beispiele/Backend` lösen einen neuen Deploy aus.

## Schnittstelle

Swagger liegt unter `http://localhost:3000/api-docs`.

| Methode | Pfad | Erfolg |
| --- | --- | --- |
| GET | `/health` | 200, wenn Atlas erreichbar ist |
| GET | `/api/v1/entries` | 200, `data` und `pagination` |
| GET | `/api/v1/entries/:id` | 200 und ein Eintrag, sonst 404 |
| POST | `/api/v1/entries` | 201 und der erstellte Eintrag |
| PUT | `/api/v1/entries/:id` | 200, der Text ist ersetzt |
| PATCH | `/api/v1/entries/:id` | 200, nur übergebene Felder ändern sich |
| DELETE | `/api/v1/entries/:id` | 204, ohne Körper |
| HEAD | `/api/v1/entries` | 200, `X-Total-Count` und `X-API-Version` |
| OPTIONS | `/api/v1/entries` | 204, `Allow` nennt die Methoden |

`page` beginnt bei 1. `limit` ist standardmässig 10 und höchstens 100.
`text` filtert Einträge, deren Text diese Zeichen enthält. Die Liste ist
nach `createdAt` absteigend sortiert.

Die Liste:

```json
{
  "data": [
    {
      "id": "6745d2f5ea3baf96ba553b20",
      "text": "Heute zentrale Speicherung ausprobiert",
      "createdAt": 1795262400000,
      "_links": {
        "self": "http://localhost:3000/api/v1/entries/6745d2f5ea3baf96ba553b20",
        "collection": "http://localhost:3000/api/v1/entries"
      }
    }
  ],
  "pagination": { "total": 1, "page": 1, "limit": 10, "pages": 1 }
}
```

Anfrage für einen neuen Eintrag:

```json
{ "text": "Heute zentrale Speicherung ausprobiert" }
```

Die App liefert den Text. Das Backend setzt `createdAt` in Millisekunden
und gibt die MongoDB-`_id` als `id` aus. `PUT` ersetzt den Text.
`PATCH` ändert ihn nur, wenn `text` mitkommt. `id` und `createdAt`
setzt der Client nicht. Die App übernimmt den Eintrag aus der Antwort.

Leerer Text, ein Wert ohne Zeichenkette und Text über 1000 Zeichen erhalten
Status 400:

```json
{ "error": "Validierungsfehler", "messages": ["Der Text darf nicht leer sein."] }
```

Die Prüfung liegt im Backend, weil Anfragen auch ausserhalb der App ankommen.
Eine unbekannte ID erhält Status 404. Eine ungültige ID erhält Status 400.

Abruf:

```bash
curl "http://localhost:3000/api/v1/entries?limit=10"
```

```powershell
Invoke-RestMethod "http://localhost:3000/api/v1/entries?limit=10"
```

Neuer Eintrag:

```bash
curl -X POST http://localhost:3000/api/v1/entries -H "Content-Type: application/json" -d "{\"text\":\"Heute zentrale Speicherung ausprobiert\"}"
```

```powershell
Invoke-RestMethod http://localhost:3000/api/v1/entries -Method Post -ContentType "application/json" -Body '{"text":"Heute zentrale Speicherung ausprobiert"}'
```

## Dateien

```
src/server.js      Routen, Swagger, Links, Fehler
src/validate.js    Prüfung von Text und ID
src/entries.js     Lesen, Schreiben, Ändern, Löschen, _id wird zu id
src/db.js          Verbindung mit MongoDB Atlas, Index auf createdAt
render.yaml        Render-Blueprint, im Repo-Root
```

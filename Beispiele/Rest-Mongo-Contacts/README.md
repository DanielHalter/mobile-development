# Kontaktliste mit MongoDB

Dieselbe API wie `../Rest`. Swagger, Paginierung, Filter und die
HTTP-Methoden sind unverändert. Die App bleibt `../Rest/App`.

Der Server in `../Rest` hält die Kontakte nur im Speicher und setzt sie
beim Start zurück. Dieser Server schreibt jedes Dokument nach MongoDB
Atlas.

| Begriff | Beispiel | Bedeutung |
| --- | --- | --- |
| Cluster | Unterrichtscluster in Atlas | Betreibt die Datenbank |
| Datenbank | `mobile_demo` | Fasst zusammengehörige Collections zusammen |
| Collection | `contacts` | Enthält die Kontaktdokumente |

`id` in der API bleibt eine Zahl, wie in `../Rest`. In MongoDB liegt sie
als `_id`. Die Antwort zeigt `_id` nicht.

## Start

Nicht gleichzeitig mit `../Rest` starten. Beide hören auf Port 3000.
Die App spricht mit dem Server, der gerade läuft.

Im Ordner `Beispiele/Rest-Mongo`:

```bash
npm install
```

`.env.example` nach `.env` kopieren und `MONGODB_URI` mit dem Zugang zum
Unterrichtscluster ersetzen. `.env` bleibt lokal.

```bash
npm start
```

Im Repo-Root: `npm run start:rest-mongo`. Die Task heisst
**Rest-Mongo starten**.

Danach die App in `Beispiele/Rest/App` mit `npm start`. Sie liest
`/api/v1/contacts` über die Expo-Verbindung.

Swagger: `http://localhost:3000/api-docs`.

## Beim Start

Ist die Collection leer, legt der Server Max Mustermann und Erika
Musterfrau an. Weitere Kontakte bleiben nach einem Neustart erhalten.
In `../Rest` ist Ada Lovelace nach dem Neustart weg.

## Schnittstelle

| Methode | Pfad | Erfolg |
| --- | --- | --- |
| GET | `/api/v1/contacts` | 200, `data` und `pagination` |
| GET | `/api/v1/contacts/:id` | 200 und ein Kontakt, sonst 404 |
| POST | `/api/v1/contacts` | 201 und der erstellte Kontakt |
| PUT | `/api/v1/contacts/:id` | 200, der Kontakt ist ersetzt |
| PATCH | `/api/v1/contacts/:id` | 200, nur übergebene Felder ändern sich |
| DELETE | `/api/v1/contacts/:id` | 204, ohne Körper |
| HEAD | `/api/v1/contacts` | 200, `X-Total-Count` und `X-API-Version` |
| OPTIONS | `/api/v1/contacts` | 204, `Allow` nennt die Methoden |

`page` beginnt bei 1. `limit` ist standardmässig 10. `lastName` filtert
Nachnamen, die diese Zeichen enthalten.

Neuer Kontakt:

```bash
curl -X POST http://localhost:3000/api/v1/contacts -H "Content-Type: application/json" -d "{\"firstName\":\"Ada\",\"lastName\":\"Lovelace\",\"email\":\"ada@example.com\"}"
```

```powershell
Invoke-RestMethod http://localhost:3000/api/v1/contacts -Method Post -ContentType "application/json" -Body '{"firstName":"Ada","lastName":"Lovelace","email":"ada@example.com"}'
```

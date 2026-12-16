# Beispiele

Die Anleitung für Codespace und die Expo-Apps steht in der
[README im Repo-Root](../README.md).

```
Startup-App/          erste App
JavaScript/           JavaScript-Themen als React Native
UI-Komponenten/
  MyJournal/          Tagebuch aus Kapitel 4, ohne Gestaltung
Styling/
  MyJournal/          gelöstes Tagebuch mit dem Styling aus Kapitel 5
  Layout/             Beispiele 5-1 bis 5-5
Fotos/
  MyJournal/          Styling-Lösung plus Foto und Kamera aus Kapitel 6
Persistenz/
  MyJournal/          Foto-Lösung plus Speichern, Löschen und Wetter aus Kapitel 7
  MyJournal-Mongo/    dasselbe Tagebuch, Einträge über die API in MongoDB
Navigation/
  MyJournal/          zwei Tabs, Tagebuch und Fotos, gemeinsamer State
  Stack/              dieselben Screens als Stack, Galerie über Zurück
Deployment/
  MyJournal/          dieselbe App ohne Server, EAS-Build als Android-APK
Backend/              MyJournal-API, Einträge in MongoDB Atlas
Rest/                 Kontaktliste, Liste nur im Speicher des Servers
Rest-Mongo/           dieselbe Kontaktliste, MongoDB mobile_demo, Collection contacts
firebase/             dieselbe API mit Firebase und Firestore
Gerät/                ein Screen zu Gerät, Fenster, Sprache, Netz, Akku, Ort und Sensor
Karte/                Karte, eigene Position und aufgezeichnete Route
Beschleunigung/       Beschleunigungssensor, x y z, Kugel folgt der Neigung
  Ereignis/             MyJournal, micro:bit Taste A wird ein Zeitmarker
  TrailScout/           Prüfung, Ausgangslage
```

`UI-Komponenten/MyJournal` ist der Durchgang aus Kapitel 4.
`Styling/MyJournal` ist die gelöste App aus `Lösungen/UI-Komponenten`
mit den Styles aus Kapitel 5, Beispiele 5-6 bis 5-14. `Styling/Layout`
sind die Beispiele 5-1 bis 5-5 mit Rechtecken und Flexbox.
`Fotos/MyJournal` nimmt `Lösungen/Styling` als Vorlage und ergänzt
sie um die Beispiele aus Kapitel 6.
`Persistenz/MyJournal` nimmt `Lösungen/Fotos` als Vorlage und ergänzt
sie um Kapitel 7: Einträge bleiben nach dem Neustart erhalten, alle
Einträge lassen sich löschen, und ein neuer Eintrag speichert Standort
und Wetter. Die Übung dazu steht in `Persistenz/AUFGABE.md`, die Folien
zum Speicherort in `Persistenz/folien.html`.
`Persistenz/MyJournal-Mongo` zeigt dieselbe Liste ohne lokalen Speicher.
Die App ruft `GET /api/v1/entries` und `POST /api/v1/entries` auf. Die API
in `Backend` schreibt die Dokumente nach MongoDB Atlas. Der Ablauf für den
Unterricht steht in `Persistenz/MyJournal-Mongo/README.md`.
`Navigation/MyJournal` nimmt diese App als Vorlage und teilt sie in zwei
Tabs: Tagebuch und Fotos. Der Navigator liegt in `App.tsx`, ohne Expo
Router. Beide Tabs lesen dieselben Einträge. Die Galerie leitet die Fotos
aus den Einträgen ab.
`Navigation/Stack` zeigt dieselben zwei Screens als Stack. «Fotos» im Kopf
des Tagebuchs legt die Galerie auf den Stapel, Zurück nimmt sie wieder herunter.
`Deployment/MyJournal` nimmt `Navigation/MyJournal` als Vorlage. Die Einträge
bleiben auf dem Gerät. Das Profil `preview` baut ein Android-APK, das Profil
`production` ein AAB für den Play Store. Der Ablauf steht in
`Deployment/MyJournal/README.md`.
`Backend` ist die MyJournal-API für die zentrale Speicherung. Sie folgt
der Kontaktliste: `/api/v1`, Swagger, Paginierung und die übrigen
HTTP-Methoden. Die Dokumente liegen in MongoDB Atlas, Datenbank
`myjournal_demo`, Collection `entries`. Start und Deployment auf Render
stehen in `Backend/README.md`.
`Rest` ist die Kontaktliste im Speicher des Servers. `Rest-Mongo` ist
dieselbe API. Die Dokumente liegen in MongoDB Atlas, Datenbank
`mobile_demo`, Collection `contacts`. Die App bleibt `Rest/App`.
Nicht beide Server gleichzeitig starten, beide hören auf Port 3000.
`firebase` ist dieselbe Schnittstelle mit Cloud Functions und Firestore.
Der Emulator und das Deployment stehen in `firebase/README.md`.
`Gerät` zeigt auf einem Screen Geräte- und App-Version, Fenstergrösse,
Sprache, Netzwerk, Akku, Standort und den Beschleunigungssensor.
`Karte` öffnet beim Bahnhof Luzern, liest auf Tipp die eigene Position
und zeichnet Messpunkte als Linie auf. Android nutzt Google Maps, iOS
Apple Maps, mit demselben Code.
`Beschleunigung` liest den Beschleunigungssensor. `Accelerometer.addListener`
liefert x, y und z, solange der Screen offen ist. Eine Kugel folgt der Neigung.
`remove()` stoppt die Messwerte, wenn der Screen verschwindet.
`Ereignis` ist MyJournal mit einem micro:bit als kabellosem Ereignisknopf.
Taste A wird «Ereignis empfangen · 14:35», «Übernehmen» schreibt den
Zeitmarker ins Tagebuch. In Expo Go läuft dieselbe Schnittstelle als
Simulation. Der echte Button Service braucht einen Development Build.
Ablauf, MakeCode und das Go Kit stehen in `Ereignis/README.md`.
Die Folien für die Klasse stehen in `Ereignis/folien.html`.
`TrailScout` ist die Ausgangslage zur Praxisprüfung, Units 1–8.
Die Liste zeigt Waldrunde, `saveTour` ist leer, die Touransicht schreibt
«Wanderung». Die fertige App steht in `Lösungen/TrailScout`.
Der Stand steht in `TrailScout/README.md`.

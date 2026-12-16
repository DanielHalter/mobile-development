# Mobile Development – React Native & Expo

Ein Codespace für das ganze Repository. Die Übungs-Apps liegen unter
`Beispiele`, die Lösungen im eigenen Ordner `Lösungen`. Es läuft immer nur
eine Expo-App.

Die Befehle unten gelten im **Repo-Root** (dort öffnet der Codespace).

Studierende arbeiten mit **QR-Code und Expo Go** auf dem Handy.

## Vorbereitung

- Bei GitHub anmelden.
- Kostenloses Konto auf https://expo.dev anlegen.
- Expo Go installieren und **dort mit demselben Konto anmelden**.
- Für dieses Repository muss GitHub Codespaces verfügbar sein.

## Entwicklungsumgebung öffnen

[![In GitHub Codespaces öffnen](https://github.com/codespaces/badge.svg)](https://codespaces.new/camenzro-teko/mobile-development)

1. Auf den Button klicken und den Codespace erstellen.
2. Warten, bis die automatische Einrichtung abgeschlossen ist.
3. Expo starten: `F1` → **Tasks: Run Task** → **Startup-App starten**
   oder `npm start`.
   Wenn niemand eingeloggt ist, startet `npx expo login` von selbst.
4. Den QR-Code im Terminal scannen:
   - Android: mit Expo Go.
   - iPhone: mit der Kamera-App, danach in Expo Go öffnen.

Beim nächsten Unterricht denselben Codespace unter
https://github.com/codespaces öffnen. Keinen zweiten Space anlegen.

## Ordner

`Beispiele` enthält die Apps für den Unterricht. `Lösungen` liegt daneben
und enthält die gelösten Aufgaben. `Javascript` sind dieselben Themen im
Browser.

```
Beispiele/
  Startup-App/                 erste App
  JavaScript/                  JavaScript-Themen als React Native
  UI-Komponenten/
    MyJournal/                 Tagebuch aus Kapitel 4, ohne Gestaltung
  Styling/
    MyJournal/                 gelöstes Tagebuch mit dem Styling aus Kapitel 5
    Layout/                    Beispiele 5-1 bis 5-5
  Fotos/
    MyJournal/                 Styling-Lösung plus Foto und Kamera aus Kapitel 6
  Persistenz/
    MyJournal/                 Foto-Lösung plus Speichern, Löschen und Wetter aus Kapitel 7
    MyJournal-Mongo/           dasselbe Tagebuch, Einträge über die API in MongoDB
  Navigation/
    MyJournal/                 zwei Tabs, Tagebuch und Fotos, gemeinsamer State
    Stack/                     dieselben Screens als Stack, Galerie über Zurück
  Deployment/
    MyJournal/                 dieselbe App ohne Server, EAS-Build als Android-APK
  Backend/                     MyJournal-API, Einträge in MongoDB Atlas
  Rest/                        Kontaktliste, Liste nur im Speicher des Servers
  Rest-Mongo/                  dieselbe Kontaktliste, MongoDB mobile_demo, Collection contacts
  firebase/                    dieselbe API mit Firebase und Firestore
  Gerät/                       ein Screen zu Gerät, Fenster, Sprache, Netz, Akku, Ort und Sensor
  Karte/                       Karte, eigene Position und aufgezeichnete Route
  Beschleunigung/              Beschleunigungssensor, x y z, Kugel folgt der Neigung
  Ereignis/                    MyJournal, micro:bit Taste A wird ein Zeitmarker
  TrailScout/                  Prüfung, Ausgangslage
Lösungen/
  JavaScript/                  Lösungen zu Javascript/Lösungen
  UI-Komponenten/              gelöste Aufgaben zum Tagebuch
  Styling/                     dasselbe Tagebuch mit klarerer Gestaltung
  Fotos/                       Foto-App, Entwurf wird beim Tippen daneben geleert
  Persistenz/                  MyJournal plus Name unter settings.displayName
  Navigation/                  horizontale Galerie, ein Foto pro Seite
  TrailScout/                  Prüfung, fertige App
Javascript/
  Beispiele/                   dieselben Themen im Browser
  Lösungen/                    Web-Lösungen zu den Übungen
```

`UI-Komponenten/MyJournal` ist der Durchgang aus Kapitel 4, ohne die
gelösten Aufgaben und ohne Gestaltung. `Styling/MyJournal` ist die gelöste
App aus `Lösungen/UI-Komponenten` mit den Styles aus Kapitel 5, Beispiele
5-6 bis 5-14. `Styling/Layout` sind die Beispiele 5-1 bis 5-5 mit Rechtecken
und Flexbox. `Fotos/MyJournal` nimmt `Lösungen/Styling` als Vorlage und ergänzt
sie um die Beispiele aus Kapitel 6: Uhrzeit, mehrzeiliger Text und Foto per Kamera.
`Persistenz/MyJournal` nimmt `Lösungen/Fotos` als Vorlage und ergänzt sie
um Kapitel 7: Die Einträge bleiben gespeichert, lassen sich komplett löschen
und erhalten beim Anlegen Standort und Wetter.
`Persistenz/MyJournal-Mongo` ist dieselbe Liste ohne lokalen Speicher.
`GET /api/v1/entries` und `POST /api/v1/entries` gehen an die API in
`Beispiele/Backend`, die Dokumente liegen in MongoDB Atlas. Start und
Unterrichtsablauf stehen in `Beispiele/Persistenz/MyJournal-Mongo/README.md`.
`Navigation/MyJournal` nimmt `Persistenz/MyJournal` als Vorlage und teilt sie
in zwei Tabs: Tagebuch und Fotos. Der Navigator liegt in `App.tsx`, ohne Expo
Router. Beide Tabs lesen dieselben Einträge. Die Galerie leitet die Fotos aus
den Einträgen ab, statt eine zweite Liste zu führen.
`Navigation/Stack` zeigt dieselben zwei Screens als Stack. «Fotos» im Kopf des
Tagebuchs legt die Galerie auf den Stapel, Zurück nimmt sie wieder herunter.
Der gemeinsame State bleibt über dem Navigator.
`Deployment/MyJournal` nimmt `Navigation/MyJournal` als Vorlage. Die Einträge
bleiben auf dem Gerät. `eas.json` beschreibt zwei Android-Builds: `preview`
liefert ein APK zum Installieren, `production` ein AAB für den Play Store.
Ablauf und der Unterschied zu Expo Go stehen in
`Beispiele/Deployment/MyJournal/README.md`.
`Backend` stellt die REST-API für MyJournal bereit. Sie folgt der
Kontaktliste: `/api/v1`, Swagger, Paginierung und die übrigen HTTP-Methoden.
Die Dokumente liegen in MongoDB Atlas, Datenbank `myjournal_demo`,
Collection `entries`. Der Datenbankzugang liegt in `MONGODB_URI` auf dem
Backend. Start, Atlas-Setup und das Deployment auf Render stehen in
`Beispiele/Backend/README.md`. Das Blueprint liegt in `render.yaml`.
`Rest` ist die Kontaktliste im Speicher des Servers. `Rest-Mongo` ist
dieselbe API. Die Dokumente liegen in MongoDB Atlas, Datenbank
`mobile_demo`, Collection `contacts`. Die App bleibt `Beispiele/Rest/App`.
Nicht beide Server gleichzeitig starten, beide hören auf Port 3000.
`firebase` bietet dieselbe Schnittstelle mit Cloud Functions und Firestore.
Emulator und Deployment stehen in `Beispiele/firebase/README.md`.
`Gerät` ist ein einzelner Screen: Geräte- und App-Version, Fenstergrösse,
Sprache, Netzwerk, Akku, Standort und Beschleunigungssensor.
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
Ablauf, MakeCode und das Go Kit stehen in `Beispiele/Ereignis/README.md`.
Die Folien für die Klasse stehen in `Beispiele/Ereignis/folien.html`.
`TrailScout` ist die Ausgangslage zur Praxisprüfung, Units 1–8.
`saveTour` ist leer, die Liste nutzt die Position, die Touransicht schreibt
«Wanderung» statt des Tourtitels, und der Server übernimmt
`photoUri`, wie es ankommt. Die fertige App steht in `Lösungen/TrailScout`.
Start und Stand stehen in `Beispiele/TrailScout/README.md`.
`Lösungen/Styling` ist dieselbe App mit klarerer Hierarchie,
gruppierter Eingabe, Abständen, lesbarem Eintragstext und umbrechenden Zeilen.
`Lösungen/Fotos` ist die Foto-App, bei der Text und Fotovorschau
verschwinden, wenn man neben die Eingabe tippt.
`Lösungen/Persistenz` löst `Beispiele/Persistenz/AUFGABE.md`: dasselbe
MyJournal, oben das Namensfeld. Der Name liegt unter `settings.displayName`,
die Einträge unter `MYJOURNAL_ITEMS`.
`Lösungen/TrailScout` ist die fertige TrailScout-App: Titel werden
bereinigt, die Liste öffnet `/tours/[id]`, Foto und Route fragen die
Berechtigung beim Tippen, Touren überstehen den Neustart, und `photoUri`
ist eine https-Adresse. `MONGODB_URI` bleibt auf dem Server.
`Lösungen/Navigation` ist `Navigation/MyJournal` mit der Vertiefung der
Galerie: sie scrollt horizontal, `pagingEnabled` lässt sie an den Seiten
einrasten, und jede Seite ist so breit wie `useWindowDimensions().width`.
Nach dem Wischen liegt genau ein Foto im sichtbaren Bereich.

## Erste Änderung

Öffne `Beispiele/Startup-App/src/app/index.tsx`, ändere einen sichtbaren
Text und speichere.

Die App aktualisiert sich automatisch auf dem Handy.

## App wechseln

Immer nur eine Expo-App gleichzeitig. Die laufende im Terminal mit
`Ctrl+C` beenden, danach die andere starten. Backend und Firebase-Beispiel
sind keine Expo-Apps und können gleichzeitig laufen.

- `F1` → **Tasks: Run Task**, oder im Repo-Root:

```bash
npm run start:javascript          # Beispiele/JavaScript
npm run start:ui                  # UI-Komponenten/MyJournal
npm run start:myjournal           # Styling/MyJournal
npm run start:layout              # Styling/Layout, Beispiele 5-1 bis 5-5
npm run start:fotos               # Fotos/MyJournal, Kapitel 6
npm run start:persistenz          # Persistenz/MyJournal, Kapitel 7
npm run start:persistenz-mongo    # Persistenz/MyJournal-Mongo, Einträge in MongoDB
npm run start:navigation          # Navigation/MyJournal, Tagebuch und Fotos
npm run start:navigation-stack    # Navigation/Stack, Tagebuch schiebt Fotos auf den Stapel
npm run start:deployment          # Deployment/MyJournal, dieselbe App in Expo Go
npm run build:myjournal-android   # Deployment/MyJournal, EAS-Build, Android-APK
npm run start:backend             # MyJournal-API, MongoDB Atlas
npm run start:rest-server         # Kontaktliste, nur im Speicher
npm run start:rest-mongo          # Kontaktliste, MongoDB mobile_demo
npm run start:firebase            # MyJournal-API, Firebase-Emulator
npm run start:geraet              # Gerät, ein Screen zu Gerät und Sensoren
npm run start:karte               # Karte, Bahnhof Luzern und Route
npm run start:beschleunigung      # Beschleunigung, Kugel folgt der Neigung
npm run start:ereignis            # Ereignis, micro:bit Taste A als Zeitmarker
npm run start:trailscout-server   # TrailScout-Ausgangslage, API auf Port 3000
npm run start:trailscout          # TrailScout, Ausgangslage der Prüfung
npm run start:javascript-loesung  # Lösungen/JavaScript
npm run start:ui-loesung          # Lösungen/UI-Komponenten
npm run start:styling-loesung     # Lösungen/Styling
npm run start:fotos-loesung       # Lösungen/Fotos
npm run start:persistenz-loesung  # Lösungen/Persistenz
npm run start:navigation-loesung  # Lösungen/Navigation, horizontale Galerie
npm run start:trailscout-loesung-server  # TrailScout-Lösung, API auf Port 3000
npm run start:trailscout-loesung         # TrailScout, fertige App
```

Die Tasks heissen **JavaScript starten**, **UI-Komponenten starten**,
**Styling MyJournal starten**, **Layout starten**, **Fotos starten**, **Persistenz starten**, **Persistenz Mongo starten**, **Navigation starten**, **Navigation Stack starten**, **Deployment starten**, **Backend starten**, **Rest-Server starten**, **Rest-Mongo starten**, **Rest-App starten**, **Firebase starten**, **Gerät starten**, **Karte starten**, **Beschleunigung starten**, **Ereignis starten**, **TrailScout starten**, **TrailScout-Server starten**, **TrailScout-Lösung starten**, **TrailScout-Lösung-Server starten**,
**JavaScript-Lösung starten**, **UI-Komponenten-Lösung starten**,
**Styling-Lösung starten**, **Fotos-Lösung starten**, **Persistenz-Lösung starten** und **Navigation-Lösung starten**.

Zurück zur Startup-App:

```bash
npm start
```

Den neuen QR-Code in Expo Go scannen.

## Falls der QR-Code nicht öffnet

1. `npx expo whoami` – eingeloggt? Sonst `npx expo login`.
2. In Expo Go derselbe Account wie im Terminal.
3. `npm start` neu starten und den QR-Code erneut scannen.

## Nach dem Unterricht

Änderungen speichern und den Codespace stoppen.

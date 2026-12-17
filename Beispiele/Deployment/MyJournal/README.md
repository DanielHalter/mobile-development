# MyJournal auf Android installieren

Dieselbe App wie in `../../Navigation/MyJournal`: zwei Tabs, Tagebuch und
Fotos. Die Einträge liegen auf dem Gerät, unter `MYJOURNAL_ITEMS` in
`src/utils/store.ts`. Es gibt keinen Server.

In Expo Go kommt das JavaScript vom Entwicklungsrechner. Metro muss
dafür laufen. Ein EAS-Build packt dasselbe Projekt in eine eigene
Android-App. Sie heisst MyJournal und liegt im Launcher.

Der Build für die Lektion ist ein APK. Den installiert man über den Link
aus dem Build. Ein AAB ist das Paket für den Play Store. Es lässt sich
nicht direkt öffnen.

Der Cloud-Build verbraucht ein Kontingent auf expo.dev. Den Tarif zeigt
https://expo.dev/pricing.

## Dateien

```
app.json    Name MyJournal, Paket ch.teko.myjournal, version, versionCode
eas.json    Profil preview (APK) und production (AAB)
```

## Profil preview

`distribution` ist `internal`. Android baut ein APK (`buildType: apk`).
Die Versionsnummer kommt aus `app.json` (`appVersionSource: local`).

`version` ist die Anzeige, zum Beispiel `1.0.0`. `android.versionCode`
ist die ganze Zahl, die Android für ein Update verlangt. Sie muss bei
jedem neuen APK steigen. Der Paketname `ch.teko.myjournal` bleibt gleich,
sonst legt Android eine zweite App an.

## Profil production

`buildType` ist `app-bundle`. Dabei entsteht ein AAB für den Play Store.
Die Lektion bleibt beim APK. Ein Play-Konto und der Upload sind ein
eigener Schritt.

## Start in Expo Go

Im Ordner `Beispiele/Deployment/MyJournal`:

```bash
npm install
npm start
```

Im Repo-Root:

```bash
npm run start:deployment
```

Die Task heisst **Deployment starten**.

## Build

Konto auf https://expo.dev, dasselbe wie in der README im Repo-Root.
Eingeloggt sein, bevor der Build startet.

Im Ordner `Beispiele/Deployment/MyJournal`. `npm install` zuerst.
EAS liest die Plugins aus `node_modules`, bevor der Cloud-Build startet.
Ohne diesen Ordner bricht der Befehl lokal ab:
`Failed to resolve plugin for module "expo-status-bar"`.

```bash
npm install
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview
```

Im Repo-Root derselbe Build:

```bash
npm run build:myjournal-android
```

Beim ersten Mal legt die CLI ein EAS-Projekt an und fragt nach einem
Keystore. Den Schlüssel von EAS erzeugen lassen. EAS speichert ihn zum
Konto. `extra.eas.projectId` steht danach in `app.json`. Diese Id gehört
zum eigenen Konto. Die Zeile vor dem Commit aus `app.json` entfernen,
sonst baut die nächste Person ins fremde Projekt.

Der Build dauert einige Minuten. Am Ende steht ein Link im Terminal.
Dieselbe Seite liegt auf https://expo.dev bei den Builds des Projekts.

EAS lädt den Projektordner hoch. Die CLI fragt nach, wenn Änderungen
noch nicht committet sind. Auf das Gerät kommt der Stand, den der Build
hochlädt.

## Im Unterricht

1. Die App in Expo Go öffnen. Metro beenden. In Expo Go ist die App dann
   weg, weil das JavaScript vom Rechner kam.
2. Das APK über den Build-Link auf dem Android-Gerät installieren.
   Android fragt, ob Installationen aus dieser Quelle erlaubt sind.
3. MyJournal im Launcher öffnen. Expo Go bleibt zu. Einen Eintrag
   anlegen, die App aus den zuletzt verwendeten Apps wischen und neu
   öffnen. Der Eintrag ist noch da. Er liegt in SQLite auf dem Gerät.
4. `android.versionCode` in `app.json` um eins erhöhen, neu bauen und
   das APK noch einmal installieren. Android ersetzt die vorhandene App.
   Der Eintrag bleibt, weil der Paketname gleich geblieben ist.
5. Dieselbe Zahl noch einmal installieren. Android weist das APK ab,
   weil `versionCode` nicht gestiegen ist.

Ein APK von einem anderen Expo-Konto trägt eine andere Signatur. Android
installiert es, nachdem MyJournal gelöscht wurde. Dabei gehen die
Einträge auf dem Gerät verloren.

## Play Store

```bash
npx eas-cli@latest build -p android --profile production
```

Dieser Build erzeugt ein AAB. Den Upload macht die Play Console. Dafür
braucht es ein Entwicklerkonto bei Google. Das APK aus `preview` geht
nicht in den Store.

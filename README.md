# Rehps

Fitness App – React Native mit Expo (SDK 58) und Expo Router.

## Starten

```bash
npm install
npm start        # Expo Dev Server (Expo Go / Simulator)
npm run ios
npm run android
npm run web
```

## Struktur

```
src/
  app/              Routen (Expo Router)
    (tabs)/         Heute, Workouts, Fortschritt, Profil
    welcome.tsx     Willkommen + Erfassung persönlicher Daten (nur ohne gespeicherte Daten)
    workout/[id]    Workout-Detail (Bearbeiten, Löschen)
    workout-editor  Modal zum Erstellen/Bearbeiten (?id=… für Bearbeiten)
    workout-session Training durchführen: Sätze mit +/− anpassen und abhaken (?id=…)
  components/       UI-Bausteine (Screen, Card, TextField, DateField, WorkoutForm, Stepper, …)
  constants/        Muskelgruppen-Labels
  context/          Provider für persönliche Daten, Workouts und Trainings
  data/
    index.ts        Austauschpunkt: welche Repository-Implementierung verwendet wird
    repositories/   Interfaces + lokale AsyncStorage-Implementierungen
    seed.ts         Startbestand an Workouts
  hooks/            useThemeColors (Light/Dark)
  theme/            Farben, Abstände
  types/            Domänentypen (Workout, PersonalData, …)
  utils/            Datum, Formatierung, IDs, Formular-Entwürfe, Trainings-Helfer
```

## Datenhaltung

Workouts, Trainings (Sessions) und persönliche Daten laufen über Repositories (`src/data/repositories/types.ts`). Aktuell sind sie
lokal mit AsyncStorage umgesetzt. Datensätze haben UUIDs sowie `createdAt`/`updatedAt`,
damit sie später 1:1 in eine Datenbank übernommen werden können. Ein Training speichert
nur die abgehakten Sätze und verweist über `exerciseId` auf die Übung im Workout; daraus
werden die „Werte vom letzten Mal“ ermittelt. Für den Umstieg wird nur
eine neue Implementierung geschrieben und in `src/data/index.ts` eingetragen; Screens und
Provider bleiben unverändert.

## Checks

```bash
npm run typecheck
npm run lint
npx expo-doctor
```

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
  app/            Routen (Expo Router)
    (tabs)/       Heute, Workouts, Fortschritt, Profil
    welcome.tsx   Willkommen + Erfassung von Name, E-Mail, Geburtsdatum (nur ohne gespeicherte Daten erreichbar)
    workout/[id]  Workout-Detail
  components/     UI-Bausteine (Screen, Card, StatTile, WorkoutCard, TextField, DateField)
  context/        PersonalDataProvider (lädt/speichert persönliche Daten)
  storage/        AsyncStorage-Zugriff
  utils/          Datums-Helfer
  data/mock.ts    Beispieldaten
  hooks/          useThemeColors (Light/Dark)
  theme/          Farben, Abstände
  types/          Domänentypen (Workout, Exercise, …)
```

## Checks

```bash
npm run typecheck
npm run lint
npx expo-doctor
```

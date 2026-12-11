# Stride 🏃

**Stride** is a simple activity log for staying active. Draw the route of a walk or run on a map, save it, and track your progress toward a weekly distance goal. When an activity takes you past your goal, Stride sends you a notification.

Class project for ACS-5413 (mobile app development), built with React Native and Expo. There is no login.

## Features

| Screen | What it does |
|---|---|
| **Home** | Greeting, progress toward this week's goal, the three latest activities, and a "Log an activity" button |
| **Log Activity** | A map that zooms to your location. Tap along your route to drop markers; Stride measures the distance between them. Add a title and minutes, then save |
| **Activities** | Every saved activity, newest first. Tap one to open it |
| **Activity Detail** | The saved route on a map with start and finish markers, the stats, an editable title, and Delete |
| **Goal** | Set, change or reset your weekly distance goal in miles |

Navigation: three bottom tabs (Home, Activities, Goal), with Log Activity and Activity Detail opening on top.

## Tech stack

- Expo SDK 58, React Native, TypeScript
- Expo Router (file-based tabs and stack)
- `react-native-maps` (Google Maps on Android) and `expo-location`
- `expo-notifications` (local notifications)
- Firebase JS SDK, Cloud Firestore

## Project structure

```
src/
  app/
    _layout.tsx            # Root stack, asks for notification permission
    (tabs)/
      _layout.tsx          # Bottom tabs
      index.tsx            # Home
      activities.tsx       # Activities list
      goals.tsx            # Weekly goal
    log.tsx                # Log Activity (map + form)
    run/[id].tsx           # Activity Detail (edit / delete)
  components/              # Shared UI (cards, progress bar, list row, form styles)
  constants/theme.ts       # Colours, spacing, font sizes
  db/                      # Firestore reads and writes (runs, goals)
  hooks/useStrideData.ts   # Live activities + goal from Firestore
  lib/                     # Firebase setup, distance maths, dates, notifications
```

## Data model (Cloud Firestore)

```
runs/{autoId}
  title: string
  minutes: number
  distanceMeters: number       # metres; shown in miles
  route: { latitude, longitude }[]
  createdAt: Timestamp

goals/current
  weeklyMiles: number
```

| | Activities (`runs`) | Goal (`goals/current`) |
|---|---|---|
| **Create** | Save on Log Activity | Save goal (first time) |
| **Read** | Home, Activities, Detail (live listeners) | Home, Goal |
| **Update** | Edit title on Detail | Save goal again |
| **Delete** | Delete on Detail | Reset goal |

## Getting started

### 1. Install

```bash
git clone https://github.com/pradeepjc/stride.git
cd stride
npm install
```

### 2. Create a Firebase project

1. Open the [Firebase console](https://console.firebase.google.com/), click **Add project**, name it `stride`, and skip Google Analytics.
2. Go to **Build → Firestore Database → Create database**. Pick a nearby location and start in **test mode**.
3. Go to **Project settings (⚙️) → Your apps → Web (`</>`)**, register an app called `stride`, and copy the `firebaseConfig` values.
4. Copy `.env.example` to `.env` and paste in the values:

   ```bash
   cp .env.example .env
   ```

   ```
   EXPO_PUBLIC_FIREBASE_API_KEY=...
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=stride-xxxx.firebaseapp.com
   EXPO_PUBLIC_FIREBASE_PROJECT_ID=stride-xxxx
   ...
   ```

> **Security note:** test mode allows anyone with the project ID to read and write for 30 days. That is fine for a class demo with no login. A production app would add Firebase Authentication and rules that limit each user to their own data.

### 3. Run on an Android emulator (AVD)

1. Start an emulator from Android Studio's Device Manager (an image with Google Play is recommended).
2. Run:

   ```bash
   npx expo start --android
   ```

   Expo Go installs and opens automatically. Allow the **location** and **notification** permissions when asked.

### 4. Try it

1. On the **Goal** tab, set a small goal such as `1` mile.
2. Tap **Log an activity** on Home. The map zooms to your location; in the emulator, set one under **Extended controls → Location**.
3. Tap a straight line along a street, for example W Lake St in Uptown, Minneapolis, until the distance passes 1 mile. Enter a title and minutes, and tap **Save activity**.
4. The **"Weekly goal reached! 🎉"** notification appears and the activity opens. Edit its title, or delete it.

## Assignment requirements

| Requirement | Where |
|---|---|
| Home + at least 3 screens | Home, Log Activity, Activities, Activity Detail, Goal |
| View, Text, Image, TextInput, StyleSheet, Button | Image: logo on Home and the empty-state picture. TextInput: Log Activity, Detail, Goal. Button: every main action. StyleSheet: every screen |
| Integrated map | Log Activity: zooms to your location, tap to add markers, route line. Detail: saved route with start and finish markers |
| Local push notification | "Weekly goal reached" when a saved activity takes the week past the goal (`src/lib/notifications.ts`) |
| Firebase database | Firestore, with full create, read, update and delete (table above) |

## Known limitations

- **Distance is approximate.** It is measured in straight lines between the points you tap.
- **No accounts.** Everyone using the same Firebase project shares one activity log and goal.

## Scripts

```bash
npm start            # Expo dev server
npm run android      # open on Android
npm run lint         # ESLint
npx tsc --noEmit     # type-check
```

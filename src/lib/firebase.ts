import { getApp, getApps, initializeApp } from 'firebase/app';
import { getFirestore, initializeFirestore, type Firestore } from 'firebase/firestore';

/**
 * Firebase web-app config. Values come from `.env` (see `.env.example`).
 * Expo inlines EXPO_PUBLIC_* variables into the bundle at build time, so each
 * one must be referenced by its full name like this (no dynamic lookups).
 */
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

/** False when `.env` is missing, so screens can show a helpful message. */
export const firebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

function createDb(): Firestore {
  // Reuse the app across Fast Refresh reloads instead of initialising twice.
  if (getApps().length) return getFirestore(getApp());
  const app = initializeApp(firebaseConfig);
  // React Native has no browser WebChannel transport; long-polling detection
  // keeps Firestore's realtime connection reliable on Android emulators.
  return initializeFirestore(app, { experimentalAutoDetectLongPolling: true });
}

export const db = createDb();

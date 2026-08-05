import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, Firestore } from 'firebase/firestore';
import { GameSettings } from '../types';

let app: FirebaseApp | null = null;
let auth: ReturnType<typeof getAuth> | null = null;
let db: Firestore | null = null;

// Lazy initialization of Firebase app from runtime or window config
export function getFirebaseApp(): FirebaseApp | null {
  if (app) return app;

  try {
    // Check if firebase config exists in global window or environment
    const windowConfig = (window as any).__FIREBASE_CONFIG__;
    if (windowConfig && windowConfig.apiKey) {
      app = getApps().length === 0 ? initializeApp(windowConfig) : getApp();
      return app;
    }
  } catch (err) {
    console.warn('Firebase config not yet initialized:', err);
  }
  return null;
}

export function getFirebaseAuth() {
  const firebaseApp = getFirebaseApp();
  if (firebaseApp && !auth) {
    auth = getAuth(firebaseApp);
  }
  return auth;
}

export function getFirebaseDb() {
  const firebaseApp = getFirebaseApp();
  if (firebaseApp && !db) {
    db = getFirestore(firebaseApp);
  }
  return db;
}

export async function signInWithGoogle(): Promise<User | null> {
  const authInstance = getFirebaseAuth();
  if (!authInstance) {
    throw new Error('Firebase Authentication is not configured yet.');
  }
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(authInstance, provider);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  const authInstance = getFirebaseAuth();
  if (authInstance) {
    await firebaseSignOut(authInstance);
  }
}

export function subscribeToAuth(callback: (user: User | null) => void) {
  const authInstance = getFirebaseAuth();
  if (!authInstance) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(authInstance, callback);
}

export async function saveUserData(userId: string, settings: GameSettings): Promise<void> {
  const firestore = getFirebaseDb();
  if (!firestore) return;

  try {
    const userRef = doc(firestore, 'users', userId);
    await setDoc(
      userRef,
      {
        playerName: settings.playerName || 'Player 1',
        coins: settings.coins,
        equippedSkinId: settings.equippedSkinId,
        ownedSkinIds: settings.ownedSkinIds,
        dailyStreak: settings.dailyStreak,
        lastDailyClaimDate: settings.lastDailyClaimDate,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (err) {
    console.warn('Failed to sync progress to cloud:', err);
  }
}

export async function loadUserData(userId: string): Promise<Partial<GameSettings> | null> {
  const firestore = getFirebaseDb();
  if (!firestore) return null;

  try {
    const userRef = doc(firestore, 'users', userId);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      return snap.data() as Partial<GameSettings>;
    }
  } catch (err) {
    console.warn('Failed to load cloud progress:', err);
  }
  return null;
}

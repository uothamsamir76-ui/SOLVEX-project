import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

const env = import.meta.env;

const isRealValue = (value: unknown): value is string => {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  // Treat template placeholders from .env.example as unconfigured
  if (trimmed.startsWith('your_') || trimmed.includes('your_project')) return false;
  return true;
};

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured: boolean = Boolean(
  isRealValue(firebaseConfig.apiKey) &&
    isRealValue(firebaseConfig.authDomain) &&
    isRealValue(firebaseConfig.projectId) &&
    isRealValue(firebaseConfig.storageBucket) &&
    isRealValue(firebaseConfig.messagingSenderId) &&
    isRealValue(firebaseConfig.appId),
);

let firebaseApp: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

if (isFirebaseConfigured) {
  try {
    firebaseApp = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
    auth = getAuth(firebaseApp);
    db = getFirestore(firebaseApp);
  } catch (error) {
    console.warn('[SOLVEX] Failed to initialize Firebase; falling back to Demo mode.', error);
    firebaseApp = null;
    auth = null;
    db = null;
  }
}

export { firebaseApp, auth, db };

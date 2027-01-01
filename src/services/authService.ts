import {
  confirmPasswordReset as firebaseConfirmPasswordReset,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile as firebaseUpdateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../lib/firebase';
import type { Language, UserProfile } from '../types';
import { loadUserProfileDoc, saveUserProfileDoc } from './dataService';
import { safeGetItem, safeRemoveItem, safeSetItem, STORAGE_KEYS } from './storage';

interface DemoAccountRecord {
  uid: string;
  email: string;
  password: string;
  profile: UserProfile;
}

const DEFAULT_DEMO_USER: UserProfile = {
  uid: 'demo-user-solvex',
  email: '',
  displayName: 'SOLVEX Coder',
  username: 'solvex_coder',
  bio: '',
  country: 'US',
  role: 'learner',
  emailVerified: false,
  joinedAt: new Date().toISOString(),
  streak: 0,
  maxStreak: 0,
  rating: 1200,
  xp: 0,
  preferredLanguage: 'javascript',
};

const toUsername = (nameOrEmail: string): string => {
  const base = nameOrEmail.split('@')[0] ?? 'coder';
  return base
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 18) || 'coder';
};

export function mapFirebaseUser(user: FirebaseUser): UserProfile {
  const displayName = user.displayName || user.email?.split('@')[0] || 'SOLVEX Coder';
  return {
    uid: user.uid,
    email: user.email || '',
    displayName,
    username: toUsername(displayName),
    avatarUrl: user.photoURL || undefined,
    bio: '',
    country: 'US',
    role: 'learner',
    emailVerified: user.emailVerified,
    joinedAt: user.metadata.creationTime || new Date().toISOString(),
    streak: 0,
    maxStreak: 0,
    rating: 1200,
    xp: 0,
    preferredLanguage: 'javascript',
  };
}

const loadDemoAccounts = (): Record<string, DemoAccountRecord> =>
  safeGetItem<Record<string, DemoAccountRecord>>(STORAGE_KEYS.usersDb, {});

const saveDemoAccounts = (accounts: Record<string, DemoAccountRecord>): void => {
  safeSetItem(STORAGE_KEYS.usersDb, accounts);
};

export function getDemoDefaultUser(): UserProfile {
  return { ...DEFAULT_DEMO_USER };
}

export function getStoredDemoUser(): UserProfile | null {
  return safeGetItem<UserProfile | null>(STORAGE_KEYS.user, null);
}

export function subscribeToAuthChanges(
  onUser: (user: UserProfile | null) => void,
): () => void {
  if (isFirebaseConfigured && auth) {
    return onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        onUser(null);
        return;
      }
      const baseProfile = mapFirebaseUser(fbUser);
      const saved = await loadUserProfileDoc(fbUser.uid);
      const merged: UserProfile = saved
        ? {
            ...baseProfile,
            ...saved,
            uid: fbUser.uid,
            email: fbUser.email || baseProfile.email,
            emailVerified: fbUser.emailVerified,
          }
        : baseProfile;
      if (!saved) {
        await saveUserProfileDoc(fbUser.uid, merged);
      }
      onUser(merged);
    });
  }
  onUser(getStoredDemoUser());
  return () => {};
}

export async function signIn(email: string, password: string): Promise<UserProfile> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !password) {
    throw new Error('Please enter both email and password.');
  }

  if (isFirebaseConfigured && auth) {
    const credential = await signInWithEmailAndPassword(auth, normalizedEmail, password);
    return mapFirebaseUser(credential.user);
  }

  await new Promise((r) => window.setTimeout(r, 250));
  const accounts = loadDemoAccounts();
  const existing = accounts[normalizedEmail];

  if (existing) {
    if (existing.password !== password) {
      throw new Error('Incorrect password for this demo account.');
    }
    safeSetItem(STORAGE_KEYS.user, existing.profile);
    return existing.profile;
  }

  // Seamless demo sign-in for any valid-looking email/password
  const displayName = normalizedEmail.split('@')[0] || 'Alex Mercer';
  const profile: UserProfile = {
    ...DEFAULT_DEMO_USER,
    uid: `demo-${toUsername(normalizedEmail)}`,
    email: normalizedEmail,
    displayName: displayName.charAt(0).toUpperCase() + displayName.slice(1),
    username: toUsername(normalizedEmail),
    emailVerified: safeGetItem<boolean>(STORAGE_KEYS.guestVerified, true),
  };

  accounts[normalizedEmail] = { uid: profile.uid, email: normalizedEmail, password, profile };
  saveDemoAccounts(accounts);
  safeSetItem(STORAGE_KEYS.user, profile);
  return profile;
}

export async function register(
  name: string,
  email: string,
  password: string,
): Promise<UserProfile> {
  const trimmedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  if (!trimmedName) throw new Error('Please enter your full name.');
  if (!normalizedEmail.includes('@')) throw new Error('Please enter a valid email address.');
  if (password.length < 6) throw new Error('Password must be at least 6 characters.');

  if (isFirebaseConfigured && auth) {
    const credential = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
    await firebaseUpdateProfile(credential.user, { displayName: trimmedName });
    try {
      await sendEmailVerification(credential.user);
    } catch {
      // Non-fatal if verification email rate-limits
    }
    const profile = mapFirebaseUser(credential.user);
    await saveUserProfileDoc(credential.user.uid, profile);
    return profile;
  }

  await new Promise((r) => window.setTimeout(r, 280));
  const accounts = loadDemoAccounts();
  if (accounts[normalizedEmail]) {
    throw new Error('An account with this email already exists in Demo mode.');
  }

  const profile: UserProfile = {
    uid: `demo-${Date.now()}`,
    email: normalizedEmail,
    displayName: trimmedName,
    username: toUsername(trimmedName),
    bio: 'New SOLVEX competitor ready to think, code, and solve.',
    country: 'US',
    role: 'learner',
    emailVerified: false,
    joinedAt: new Date().toISOString(),
    streak: 1,
    maxStreak: 1,
    rating: 1200,
    xp: 0,
    preferredLanguage: 'javascript',
  };

  accounts[normalizedEmail] = { uid: profile.uid, email: normalizedEmail, password, profile };
  saveDemoAccounts(accounts);
  safeSetItem(STORAGE_KEYS.user, profile);
  safeSetItem(STORAGE_KEYS.guestVerified, false);
  return profile;
}

export async function logout(): Promise<void> {
  if (isFirebaseConfigured && auth) {
    await signOut(auth);
    return;
  }
  safeRemoveItem(STORAGE_KEYS.user);
}

export async function sendPasswordReset(email: string): Promise<void> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail.includes('@')) {
    throw new Error('Please enter a valid email address.');
  }

  if (isFirebaseConfigured && auth) {
    await sendPasswordResetEmail(auth, normalizedEmail);
    return;
  }

  await new Promise((r) => window.setTimeout(r, 250));
}

export async function confirmResetPassword(code: string, newPassword: string): Promise<void> {
  if (newPassword.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }

  if (isFirebaseConfigured && auth) {
    if (!code) {
      throw new Error('Missing password reset code from the email link.');
    }
    await firebaseConfirmPasswordReset(auth, code, newPassword);
    return;
  }

  await new Promise((r) => window.setTimeout(r, 250));
}

export async function resendVerificationEmail(): Promise<void> {
  if (isFirebaseConfigured && auth && auth.currentUser) {
    await sendEmailVerification(auth.currentUser);
    return;
  }
  await new Promise((r) => window.setTimeout(r, 200));
}

export function markEmailVerifiedDemo(): UserProfile | null {
  const current = getStoredDemoUser();
  safeSetItem(STORAGE_KEYS.guestVerified, true);
  if (!current) return null;

  const updated: UserProfile = { ...current, emailVerified: true };
  safeSetItem(STORAGE_KEYS.user, updated);

  const accounts = loadDemoAccounts();
  const key = current.email.toLowerCase();
  if (accounts[key]) {
    accounts[key] = { ...accounts[key], profile: updated };
    saveDemoAccounts(accounts);
  }
  return updated;
}

export async function updateUserProfile(
  current: UserProfile | null,
  updates: Partial<{
    displayName: string;
    username: string;
    bio: string;
    country: string;
    preferredLanguage: Language;
  }>,
): Promise<UserProfile> {
  const base = current ?? DEFAULT_DEMO_USER;
  const updated: UserProfile = {
    ...base,
    ...updates,
    displayName: updates.displayName?.trim() || base.displayName,
    username: updates.username?.trim() || base.username,
  };

  if (isFirebaseConfigured && auth && auth.currentUser) {
    if (updates.displayName) {
      await firebaseUpdateProfile(auth.currentUser, {
        displayName: updated.displayName,
      });
    }
    await saveUserProfileDoc(auth.currentUser.uid, updated);
    return updated;
  }

  safeSetItem(STORAGE_KEYS.user, updated);
  const accounts = loadDemoAccounts();
  const key = updated.email.toLowerCase();
  if (accounts[key]) {
    accounts[key] = { ...accounts[key], profile: updated };
    saveDemoAccounts(accounts);
  }
  return updated;
}

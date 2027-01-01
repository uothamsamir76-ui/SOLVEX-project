import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { isFirebaseConfigured } from '../lib/firebase';
import {
  confirmResetPassword as confirmResetPasswordService,
  getDemoDefaultUser,
  logout as logoutService,
  markEmailVerifiedDemo,
  register as registerService,
  resendVerificationEmail as resendVerificationEmailService,
  sendPasswordReset as sendPasswordResetService,
  signIn as signInService,
  subscribeToAuthChanges,
  updateUserProfile,
} from '../services/authService';
import { safeSetItem, STORAGE_KEYS } from '../services/storage';
import type { AuthMode, Language, UserProfile } from '../types';

export interface ProfileUpdates {
  displayName?: string;
  username?: string;
  bio?: string;
  country?: string;
  preferredLanguage?: Language;
}

interface AuthContextValue {
  user: UserProfile | null;
  authMode: AuthMode;
  isAuthenticated: boolean;
  loading: boolean;
  isFirebaseConfigured: boolean;
  signIn: (email: string, password: string) => Promise<UserProfile>;
  register: (name: string, email: string, password: string) => Promise<UserProfile>;
  signOutUser: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  confirmResetPassword: (code: string, newPassword: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  updateProfile: (updates: ProfileUpdates) => Promise<UserProfile>;
  continueAsGuest: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const authMode: AuthMode = isFirebaseConfigured ? 'firebase' : 'demo';

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((nextUser) => {
      setUser(nextUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const signedInUser = await signInService(email, password);
    setUser(signedInUser);
    return signedInUser;
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const createdUser = await registerService(name, email, password);
    setUser(createdUser);
    return createdUser;
  }, []);

  const signOutUser = useCallback(async () => {
    await logoutService();
    setUser(null);
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    await sendPasswordResetService(email);
  }, []);

  const confirmResetPassword = useCallback(async (code: string, newPassword: string) => {
    await confirmResetPasswordService(code, newPassword);
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    await resendVerificationEmailService();
    if (!isFirebaseConfigured) {
      const verified = markEmailVerifiedDemo();
      if (verified) setUser(verified);
    }
  }, []);

  const updateProfile = useCallback(
    async (updates: ProfileUpdates) => {
      const updated = await updateUserProfile(user, updates);
      setUser(updated);
      return updated;
    },
    [user],
  );

  const continueAsGuest = useCallback(() => {
    const guest = getDemoDefaultUser();
    safeSetItem(STORAGE_KEYS.user, guest);
    setUser(guest);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      authMode,
      isAuthenticated: Boolean(user),
      loading,
      isFirebaseConfigured,
      signIn,
      register,
      signOutUser,
      sendPasswordReset,
      confirmResetPassword,
      resendVerificationEmail,
      updateProfile,
      continueAsGuest,
    }),
    [
      user,
      authMode,
      loading,
      signIn,
      register,
      signOutUser,
      sendPasswordReset,
      confirmResetPassword,
      resendVerificationEmail,
      updateProfile,
      continueAsGuest,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}

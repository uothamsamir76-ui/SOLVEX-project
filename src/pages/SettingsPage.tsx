import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Palette,
  Code2,
  ShieldCheck,
  Moon,
  Sun,
  LogOut,
  Check,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Select, Textarea } from '../components/ui/Input';
import { useToast } from '../components/ui/Toast';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useProgress } from '../contexts/ProgressContext';
import type { Language } from '../types';

export const SettingsPage: React.FC = () => {
  const { toast } = useToast();
  const { user, isAuthenticated, updateProfile, signOutUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const { settings, updateSettings } = useProgress();

  const [displayName, setDisplayName] = useState(user?.displayName ?? 'SOLVEX Learner');
  const [username, setUsername] = useState(user?.username ?? 'solvex_coder');
  const [bio, setBio] = useState(user?.bio ?? 'Mastering algorithms and competitive programming.');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName);
      setUsername(user.username);
      setBio(user.bio ?? '');
    }
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile({
        displayName: displayName.trim() || 'SOLVEX Learner',
        username: username.trim() || 'solvex_coder',
        bio: bio.trim(),
      });
      toast({
        title: 'Profile updated',
        description: 'Your profile changes have been saved.',
        variant: 'success',
      });
    } catch (err) {
      toast({
        title: 'Could not update profile',
        description: err instanceof Error ? err.message : 'Please try again.',
        variant: 'error',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Settings</h1>
        <p className="mt-1 text-sm text-secondary">
          Customize your profile, theme, editor preferences, and account session.
        </p>
      </div>

      {/* Profile Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <User className="h-4 w-4 text-primary-bright" />
            Profile
          </CardTitle>
          <CardDescription>
            Update how your name and handle appear on the dashboard and leaderboard.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Display Name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your name"
              />
              <Input
                label="Handle / Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="solvex_coder"
              />
            </div>
            <Textarea
              label="Bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell others what you're currently practicing..."
              rows={3}
            />
            <div className="flex justify-end">
              <Button type="submit" variant="primary" size="sm" loading={savingProfile}>
                Save Profile
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Appearance Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Palette className="h-4 w-4 text-primary-bright" />
            Appearance
          </CardTitle>
          <CardDescription>
            SOLVEX ships with a high-contrast Dark Mode default and a crisp Light Mode.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Dark Mode Card */}
            <button
              type="button"
              onClick={() => {
                setTheme('dark');
                updateSettings({ theme: 'dark' });
              }}
              className={`group rounded-xl border p-4 text-left transition-all ${
                theme === 'dark'
                  ? 'border-primary bg-primary-muted ring-1 ring-primary/40'
                  : 'border-border bg-elevated/40 hover:border-border hover:bg-hover'
              }`}
            >
              <div className="mb-3 overflow-hidden rounded-lg border border-zinc-800 bg-[#0B0B0D] p-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#E53935]" />
                  <span className="h-2 w-8 rounded bg-zinc-700" />
                </div>
                <div className="mt-2 grid grid-cols-3 gap-1.5">
                  <div className="h-7 rounded bg-[#1C1C21]" />
                  <div className="col-span-2 h-7 rounded bg-[#141417] border border-zinc-800" />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Moon className="h-4 w-4" />
                  Dark Mode
                </span>
                {theme === 'dark' && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white">
                    <Check className="h-3 w-3" />
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-secondary">Default deep charcoal &amp; crimson theme.</p>
            </button>

            {/* Light Mode Card */}
            <button
              type="button"
              onClick={() => {
                setTheme('light');
                updateSettings({ theme: 'light' });
              }}
              className={`group rounded-xl border p-4 text-left transition-all ${
                theme === 'light'
                  ? 'border-primary bg-primary-muted ring-1 ring-primary/40'
                  : 'border-border bg-elevated/40 hover:border-border hover:bg-hover'
              }`}
            >
              <div className="mb-3 overflow-hidden rounded-lg border border-zinc-200 bg-[#F4F4F6] p-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#E53935]" />
                  <span className="h-2 w-8 rounded bg-zinc-300" />
                </div>
                <div className="mt-2 grid grid-cols-3 gap-1.5">
                  <div className="h-7 rounded bg-white border border-zinc-200" />
                  <div className="col-span-2 h-7 rounded bg-white border border-zinc-200" />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Sun className="h-4 w-4" />
                  Light Mode
                </span>
                {theme === 'light' && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white">
                    <Check className="h-3 w-3" />
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-secondary">Bright daylight workspace with sharp contrast.</p>
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Code Editor Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Code2 className="h-4 w-4 text-primary-bright" />
            Code Editor Preferences
          </CardTitle>
          <CardDescription>
            Applied automatically across the Problem Solver and Code Playground.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Select
            label="Default Language"
            value={settings.defaultLanguage}
            onChange={(e) => {
              updateSettings({ defaultLanguage: e.target.value as Language });
              toast({ title: 'Default language updated', variant: 'info' });
            }}
          >
            <option value="javascript">JavaScript (ES2022)</option>
            <option value="python">Python 3</option>
            <option value="cpp">C++ 20</option>
          </Select>

          <Select
            label="Editor Font Size"
            value={String(settings.editorFontSize)}
            onChange={(e) => {
              updateSettings({ editorFontSize: Number(e.target.value) });
            }}
          >
            <option value="12">12 px</option>
            <option value="13">13 px</option>
            <option value="14">14 px (Default)</option>
            <option value="15">15 px</option>
            <option value="16">16 px</option>
          </Select>

          <Select
            label="Tab Size"
            value={String(settings.editorTabSize)}
            onChange={(e) => {
              updateSettings({ editorTabSize: Number(e.target.value) === 4 ? 4 : 2 });
            }}
          >
            <option value="2">2 spaces</option>
            <option value="4">4 spaces</option>
          </Select>
        </CardContent>
      </Card>

      {/* Account Session */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ShieldCheck className="h-4 w-4 text-primary-bright" />
            Account Session
          </CardTitle>
          <CardDescription>
            Manage your active session and email verification status.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {!isAuthenticated ? (
              <>
                <Link to="/login">
                  <Button variant="primary" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="secondary" size="sm">
                    Create Account
                  </Button>
                </Link>
              </>
            ) : (
              <>
                {user && !user.emailVerified && (
                  <Link to="/verify-email">
                    <Button variant="secondary" size="sm">
                      Verify Email
                    </Button>
                  </Link>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<LogOut className="h-3.5 w-3.5" />}
                  onClick={async () => {
                    await signOutUser();
                    toast({ title: 'Signed out', variant: 'info' });
                  }}
                >
                  Sign Out
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Mail,
  Lock,
  User,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { SolvexLogo } from '../components/brand/SolvexLogo';
import { AuthInteractivePanel } from '../components/auth/AuthInteractivePanel';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useToast } from '../components/ui/Toast';
import { useAuth } from '../contexts/AuthContext';

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

const AuthLayout: React.FC<AuthShellProps> = ({ title, subtitle, children }) => {
  return (
    <div className="relative grid min-h-screen w-full grid-cols-1 overflow-hidden bg-deep lg:grid-cols-12">
      {/* Left Auth Form Panel */}
      <main className="relative flex flex-col items-center justify-center px-4 py-10 sm:px-8 lg:col-span-6 xl:col-span-5">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(229,57,53,0.12),transparent_60%)]" />

        <div className="relative z-10 w-full max-w-md space-y-6 animate-fade-in">
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 select-none">
              <SolvexLogo variant="full" size="md" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{title}</h1>
            <p className="mt-1 text-sm text-secondary">{subtitle}</p>
          </div>

          <Card className="overflow-hidden border-border bg-card/90 shadow-2xl shadow-black/30 backdrop-blur-md">
            <div className="solvex-accent-line h-[2px] w-full" />
            <CardContent className="p-6 sm:p-7">{children}</CardContent>
          </Card>

          <p className="text-center text-[11px] text-muted lg:hidden">
            Developed and Designed by <strong className="text-foreground">Uotham Samir</strong>
          </p>
        </div>
      </main>

      {/* Right Interactive Showcase Panel (Desktop) */}
      <AuthInteractivePanel />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                                 LoginPage                                  */
/* -------------------------------------------------------------------------- */

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }
    setLoading(true);
    try {
      await signIn(email.trim(), password);
      toast({ title: 'Welcome back!', description: 'Signed in to SOLVEX.', variant: 'success' });
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Sign in to SOLVEX" subtitle="Continue your competitive programming journey.">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
            {error}
          </div>
        )}
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          leftIcon={<Mail className="h-4 w-4" />}
          autoComplete="email"
        />
        <Input
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          leftIcon={<Lock className="h-4 w-4" />}
          autoComplete="current-password"
        />
        <div className="flex items-center justify-end">
          <Link to="/forgot-password" className="text-xs font-medium text-primary-bright hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" variant="primary" className="w-full" loading={loading}>
          Sign In
        </Button>

        <p className="pt-2 text-center text-xs text-secondary">
          New to SOLVEX?{' '}
          <Link to="/register" className="font-medium text-primary-bright hover:underline">
            Create an account
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

/* -------------------------------------------------------------------------- */
/*                                RegisterPage                                */
/* -------------------------------------------------------------------------- */

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { register, signOutUser } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !email.trim() || !password) {
      setError('All fields are required.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
      await signOutUser();
      toast({
        title: 'Account created!',
        description: 'Please sign in with your email and password to enter the dashboard.',
        variant: 'success',
      });
      navigate('/login', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Track XP, streaks, paths, and problem mastery.">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
            {error}
          </div>
        )}
        <Input
          label="Full Name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ada Lovelace"
          leftIcon={<User className="h-4 w-4" />}
          autoComplete="name"
        />
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="ada@solvex.dev"
          leftIcon={<Mail className="h-4 w-4" />}
          autoComplete="email"
        />
        <Input
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 6 characters"
          leftIcon={<Lock className="h-4 w-4" />}
          autoComplete="new-password"
        />
        <Input
          label="Confirm Password"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Re-enter your password"
          leftIcon={<Lock className="h-4 w-4" />}
          autoComplete="new-password"
        />
        <Button type="submit" variant="primary" className="w-full" loading={loading}>
          Create Account
        </Button>
        <p className="pt-2 text-center text-xs text-secondary">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-primary-bright hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

/* -------------------------------------------------------------------------- */
/*                             ForgotPasswordPage                             */
/* -------------------------------------------------------------------------- */

export const ForgotPasswordPage: React.FC = () => {
  const { sendPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim()) {
      setError('Please enter your account email address.');
      return;
    }
    setLoading(true);
    try {
      await sendPasswordReset(email.trim());
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send reset link.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Reset your password" subtitle="We'll send you a secure link to regain access.">
      {sent ? (
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success/15 text-success">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-foreground">Check your inbox</h2>
            <p className="text-xs text-secondary">
              If an account exists for <strong className="text-foreground">{email}</strong>, a password reset link has been sent.
            </p>
          </div>
          <div className="flex flex-col gap-2 pt-2">
            <Link to="/reset-password?oobCode=demo-reset-token">
              <Button variant="secondary" className="w-full" size="sm">
                Continue to Reset Form (Demo)
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="ghost" className="w-full" size="sm">
                Back to Sign In
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
              {error}
            </div>
          )}
          <Input
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            leftIcon={<Mail className="h-4 w-4" />}
            autoComplete="email"
          />
          <Button type="submit" variant="primary" className="w-full" loading={loading}>
            Send Reset Link
          </Button>
          <p className="pt-2 text-center text-xs text-secondary">
            Remembered your password?{' '}
            <Link to="/login" className="font-medium text-primary-bright hover:underline">
              Sign in
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
};

/* -------------------------------------------------------------------------- */
/*                             ResetPasswordPage                              */
/* -------------------------------------------------------------------------- */

export const ResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { confirmResetPassword } = useAuth();
  const oobCode = searchParams.get('oobCode') ?? searchParams.get('token') ?? 'demo-token';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await confirmResetPassword(oobCode, password);
      toast({
        title: 'Password updated',
        description: 'You can now sign in with your new password.',
        variant: 'success',
      });
      navigate('/login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Set a new password" subtitle="Choose a strong password for your SOLVEX account.">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
            {error}
          </div>
        )}
        <Input
          label="New Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 6 characters"
          leftIcon={<Lock className="h-4 w-4" />}
          autoComplete="new-password"
        />
        <Input
          label="Confirm New Password"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Re-enter new password"
          leftIcon={<Lock className="h-4 w-4" />}
          autoComplete="new-password"
        />
        <Button type="submit" variant="primary" className="w-full" loading={loading}>
          Update Password
        </Button>
        <p className="pt-2 text-center text-xs text-secondary">
          <Link to="/login" className="font-medium text-primary-bright hover:underline">
            Back to Sign In
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

/* -------------------------------------------------------------------------- */
/*                              VerifyEmailPage                               */
/* -------------------------------------------------------------------------- */

export const VerifyEmailPage: React.FC = () => {
  const { toast } = useToast();
  const { user, resendVerificationEmail } = useAuth();
  const [sending, setSending] = useState(false);

  const isVerified = !!user?.emailVerified;

  const handleResend = async () => {
    setSending(true);
    try {
      await resendVerificationEmail();
      toast({
        title: 'Verification email sent',
        description: user?.email
          ? `Sent a verification link to ${user.email}.`
          : 'Check your inbox for the verification link.',
        variant: 'success',
      });
    } catch (err) {
      toast({
        title: 'Could not send email',
        description: err instanceof Error ? err.message : 'Please try again shortly.',
        variant: 'error',
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <AuthLayout
      title={isVerified ? 'Email verified' : 'Verify your email'}
      subtitle={
        isVerified
          ? 'Your account is verified and ready to go.'
          : 'Confirm your email address to protect your progress and leaderboard rank.'
      }
    >
      <div className="space-y-5 text-center">
        <div
          className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${
            isVerified ? 'bg-success/15 text-success' : 'bg-primary-muted text-primary-bright'
          }`}
        >
          {isVerified ? (
            <ShieldCheck className="h-6 w-6" />
          ) : (
            <Mail className="h-6 w-6" />
          )}
        </div>

        <div className="space-y-1 text-xs text-secondary">
          {user?.email ? (
            <p>
              Account email: <strong className="text-foreground">{user.email}</strong>
            </p>
          ) : (
            <p>You are currently exploring in Guest / Demo Mode.</p>
          )}
          {!isVerified && (
            <p>
              Click the link we sent to your inbox, or resend a fresh verification email below.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          {!isVerified && (
            <Button
              variant="secondary"
              className="w-full"
              loading={sending}
              onClick={handleResend}
              leftIcon={<RefreshCw className="h-4 w-4" />}
            >
              Resend Verification Email
            </Button>
          )}
          <Link to="/">
            <Button variant="primary" className="w-full" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Go to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
};

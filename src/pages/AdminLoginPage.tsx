/**
 * Owner login route (/admin/login) supporting Firebase Email/Password and Google sign-in.
 */
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Loader2, Lock, ShieldAlert } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { adminLoginSchema, type AdminLoginValues } from '../lib/validation';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const { user, authReady, isOwner, signInWithEmail, signInWithGoogle, signOut } = useAuth();
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AdminLoginValues>({
    resolver: zodResolver(adminLoginSchema),
  });

  useEffect(() => {
    if (authReady && isOwner) {
      navigate('/admin', { replace: true });
    }
  }, [authReady, isOwner, navigate]);

  const onSubmit = async (values: AdminLoginValues) => {
    setAuthError(null);
    setLoading(true);
    try {
      await signInWithEmail(values.email, values.password);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in failed.';
      setAuthError(
        msg.includes('auth/operation-not-allowed')
          ? 'Email/Password sign-in is not yet enabled in Firebase Console. Use Google sign-in or enable Email/Password in Authentication > Sign-in method.'
          : msg.includes('invalid-credential') || msg.includes('wrong-password')
            ? 'Invalid email or password.'
            : msg,
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setAuthError(null);
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#0A0A14] px-4 py-12 text-slate-100">
      <div aria-hidden="true" className="bg-grid-pattern pointer-events-none absolute inset-0 opacity-50" />

      <div className="relative z-10 w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Portfolio</span>
        </Link>

        <Card padding="lg">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
            <Lock className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-white">Owner Admin Sign In</h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Access is restricted to the verified portfolio owner account.
          </p>

          {user && !isOwner && (
            <div className="mt-4 space-y-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-200">
              <div className="flex items-start gap-2">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>
                  Signed in as <strong>{user.email}</strong>, which is not authorized for admin
                  access. Please sign out and use the owner account.
                </p>
              </div>
              <Button variant="secondary" size="sm" onClick={() => void signOut()}>
                Sign Out
              </Button>
            </div>
          )}

          {authError && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200"
            >
              {authError}
            </p>
          )}

          <div className="mt-6 space-y-4">
            <Button
              type="button"
              variant="primary"
              className="w-full"
              disabled={loading}
              onClick={() => void handleGoogle()}
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>Continue with Google</span>
            </Button>

            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span className="h-px flex-1 bg-white/10" />
              <span>or email &amp; password</span>
              <span className="h-px flex-1 bg-white/10" />
            </div>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-medium text-slate-300">
                  Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  {...register('email')}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                />
                {errors.email && (
                  <p role="alert" className="mt-1 text-xs text-rose-300">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-medium text-slate-300">
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  {...register('password')}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                />
                {errors.password && (
                  <p role="alert" className="mt-1 text-xs text-rose-300">{errors.password.message}</p>
                )}
              </div>

              <Button type="submit" variant="secondary" className="w-full" disabled={loading}>
                Sign In with Email
              </Button>
            </form>
          </div>
        </Card>
      </div>
    </div>
  );
}

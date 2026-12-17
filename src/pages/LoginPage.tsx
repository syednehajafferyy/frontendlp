import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ErrorAlert } from '../components/ui/ErrorAlert';
import { useToast } from '../components/ui/ToastProvider';
import { useAuth } from '../context/AuthContext';
import type { LoginPortal, UserRole } from '../types/api';

interface LocationState {
  readonly from?: string;
}

const ADMIN_ONLY_PATH_PREFIXES: ReadonlyArray<string> = ['/admin', '/billing', '/team'];

function resolvePostLoginTarget(role: UserRole, state: unknown): string {
  const defaultTarget = role === 'ADMIN' ? '/admin/dashboard' : '/dashboard';

  if (typeof state === 'object' && state !== null && 'from' in state) {
    const candidate = (state as LocationState).from;
    if (
      typeof candidate === 'string' &&
      candidate.startsWith('/') &&
      candidate !== '/' &&
      candidate !== '/login' &&
      candidate !== '/register' &&
      candidate !== '/unauthorized'
    ) {
      if (role === 'PUBLIC') {
        const isAdminRoute = ADMIN_ONLY_PATH_PREFIXES.some((prefix) =>
          candidate.startsWith(prefix),
        );
        return isAdminRoute ? defaultTarget : candidate;
      }
      if (role === 'ADMIN' && candidate === '/dashboard') {
        return '/admin/dashboard';
      }
      return candidate;
    }
  }
  return defaultTarget;
}

export function LoginPage(): React.JSX.Element {
  const {
    user,
    isAuthenticated,
    isBootstrapping,
    login,
    sessionExpiredReason,
    clearSessionExpiredReason,
  } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [portal, setPortal] = useState<LoginPortal>('PUBLIC');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<unknown>(null);

  if (!isBootstrapping && isAuthenticated && user) {
    return <Navigate to={resolvePostLoginTarget(user.role, location.state)} replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);
    clearSessionExpiredReason();
    setSubmitting(true);

    try {
      const session = await login({ email: email.trim(), password, portal });
      pushToast({
        variant: 'success',
        title: `Signed in as ${session.user.name}`,
      });
      navigate(resolvePostLoginTarget(session.user.role, location.state), { replace: true });
    } catch (err: unknown) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-white px-4 py-12 sm:px-6">
      <div className="mx-auto w-full max-w-sm">
        <p className="text-lg font-semibold tracking-tight text-black">LeadPulse</p>

        <div className="mt-6 rounded-lg border border-neutral-200 bg-white p-6">
          <h1 className="text-lg font-semibold text-black">Sign in</h1>

          {sessionExpiredReason && (
            <div
              role="status"
              className="mt-4 rounded-md border border-neutral-300 bg-neutral-50 p-3 text-xs text-black"
            >
              {sessionExpiredReason}
            </div>
          )}

          {error !== null && (
            <div className="mt-4">
              <ErrorAlert error={error} title="Unable to sign in" />
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-medium text-neutral-700">
                Email
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="mt-1.5 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-black transition focus:border-black focus:ring-1 focus:ring-black focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-medium text-neutral-700"
              >
                Password
              </label>
              <input
                id="login-password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="mt-1.5 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-black transition focus:border-black focus:ring-1 focus:ring-black focus:outline-none"
              />
            </div>

            {/* Animated Admin / Public Sliding Pill */}
            <div>
              <span className="block text-xs font-medium text-neutral-700">Portal</span>
              <div
                role="radiogroup"
                aria-label="Login portal"
                data-testid="portal-sliding-pill"
                className="relative mt-1.5 grid grid-cols-2 rounded-full border border-neutral-300 bg-neutral-100 p-1"
              >
                <span
                  aria-hidden="true"
                  data-testid="portal-sliding-thumb"
                  className={`pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-black shadow-xs transition-transform duration-200 ease-out ${
                    portal === 'PUBLIC' ? 'translate-x-full' : 'translate-x-0'
                  }`}
                />
                <button
                  type="button"
                  role="radio"
                  aria-checked={portal === 'ADMIN'}
                  data-testid="portal-pill-admin"
                  onClick={() => {
                    setPortal('ADMIN');
                    setError(null);
                  }}
                  className={`relative z-10 cursor-pointer rounded-full py-1.5 text-xs font-medium transition-colors duration-200 ${
                    portal === 'ADMIN' ? 'text-white' : 'text-neutral-600 hover:text-black'
                  }`}
                >
                  Admin
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={portal === 'PUBLIC'}
                  data-testid="portal-pill-public"
                  onClick={() => {
                    setPortal('PUBLIC');
                    setError(null);
                  }}
                  className={`relative z-10 cursor-pointer rounded-full py-1.5 text-xs font-medium transition-colors duration-200 ${
                    portal === 'PUBLIC' ? 'text-white' : 'text-neutral-600 hover:text-black'
                  }`}
                >
                  Public
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-md bg-black px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800 focus:ring-2 focus:ring-black focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-neutral-600">
            No account?{' '}
            <Link
              to="/register"
              className="font-medium text-black underline underline-offset-2 hover:text-neutral-700"
            >
              Create workspace
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

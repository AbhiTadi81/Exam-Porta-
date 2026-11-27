import { useState, type FormEvent } from 'react';
import { ArrowLeft, Eye, EyeOff, Info, Lock, Mail, User } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/utils/cn';

export type AuthMode = 'login' | 'signup';

interface AuthPlaceholderPageProps {
  mode: AuthMode;
}

export function AuthPlaceholderPage({ mode }: AuthPlaceholderPageProps) {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [previewMessage, setPreviewMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isSignUp = mode === 'signup';

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setPreviewMessage(null);

    if (isSignUp && !fullName.trim()) {
      setErrorMessage('Please enter your name to preview Sign Up.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    setPreviewMessage(
      isSignUp
        ? 'Stage 1 frontend preview: Sign Up form validated. Account creation will be enabled in Stage 4.'
        : 'Stage 1 frontend preview: Login form validated. Authentication will be enabled in Stage 4.'
    );
  };

  return (
    <section className="w-full max-w-lg mx-auto px-gutter-sm sm:px-gutter-lg py-10 sm:py-14">
      <div className="rounded-3xl bg-surface-container-low p-6 sm:p-9 shadow-sm border border-outline-variant/60">
        <div className="flex items-center justify-between gap-3 mb-6">
          <Link
            to={ROUTES.HOME}
            className="inline-flex items-center gap-1.5 text-label-lg font-label-lg text-on-surface-variant hover:text-primary transition-colors rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>

          <div className="inline-flex rounded-xl bg-surface-container-lowest p-1 shadow-xs">
            <button
              type="button"
              onClick={() => {
                setErrorMessage(null);
                setPreviewMessage(null);
                navigate(ROUTES.LOGIN);
              }}
              className={cn(
                'px-3.5 py-1.5 rounded-lg font-label-md text-label-md transition-colors cursor-pointer',
                !isSignUp
                  ? 'bg-primary-fixed text-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              )}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setErrorMessage(null);
                setPreviewMessage(null);
                navigate(ROUTES.SIGNUP);
              }}
              className={cn(
                'px-3.5 py-1.5 rounded-lg font-label-md text-label-md transition-colors cursor-pointer',
                isSignUp
                  ? 'bg-primary-fixed text-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              )}
            >
              Sign Up
            </button>
          </div>
        </div>

        <h1 className="font-display text-headline-lg-mobile sm:text-headline-lg text-on-surface font-bold">
          {isSignUp ? 'Create your Exam Portal account' : 'Welcome back to Exam Portal'}
        </h1>
        <p className="font-body-md text-body-md text-tertiary mt-1.5 mb-5">
          {isSignUp
            ? 'Unified access for Speed Math drills and SSC CGL preparation.'
            : 'Sign in to continue your practice track.'}
        </p>

        <div className="flex items-start gap-2.5 rounded-xl bg-surface-container-lowest px-3.5 py-3 text-body-sm text-on-surface-variant mb-6 shadow-xs">
          <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Stage 1 frontend-only placeholder. Backend authentication services will be connected in
            Stage 4.
          </span>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          {isSignUp && (
            <div>
              <label
                htmlFor="auth-full-name"
                className="block font-label-md text-label-md text-on-surface mb-1.5"
              >
                Full Name
              </label>
              <div className="relative">
                <User
                  className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="auth-full-name"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="w-full rounded-xl bg-surface-container-lowest border border-outline-variant pl-10 pr-4 py-2.5 text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block font-label-md text-label-md text-on-surface mb-1.5"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail
                className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aspirant@example.com"
                className="w-full rounded-xl bg-surface-container-lowest border border-outline-variant pl-10 pr-4 py-2.5 text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block font-label-md text-label-md text-on-surface mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <Lock
                className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-xl bg-surface-container-lowest border border-outline-variant pl-10 pr-11 py-2.5 text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface p-1 rounded cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="rounded-xl bg-error-container text-on-error-container px-3.5 py-2.5 text-body-sm font-medium"
            >
              {errorMessage}
            </p>
          )}

          {previewMessage && (
            <p
              role="status"
              className="rounded-xl bg-success-container text-success px-3.5 py-2.5 text-body-sm font-medium"
            >
              {previewMessage}
            </p>
          )}

          <Button type="submit" variant="primary" className="w-full mt-2">
            {isSignUp ? 'Sign Up (Preview)' : 'Login (Preview)'}
          </Button>
        </form>
      </div>
    </section>
  );
}

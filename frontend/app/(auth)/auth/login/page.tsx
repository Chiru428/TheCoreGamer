'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useUIStore } from '@/store/uiStore';
import { Check, Loader2, Lock, Mail, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { safeReturnPath } from '@/lib/returnTo';
import AuthCard from '@/components/auth/AuthCard';
import { AuthInput, AUTH_BUTTON, AUTH_LINK } from '@/components/auth/AuthFields';
import OAuthButtons from '@/components/auth/OAuthButtons';
import { useReturnQuery } from '@/components/auth/useReturnQuery';

const schema = z.object({
  email: z.string().email('Valid email required'),
  password: z.string().min(1, 'Password required'),
});

type FormData = z.infer<typeof schema>;
type ButtonState = 'idle' | 'loading' | 'success' | 'error';

// Read at sign-in time, so the page doesn't need a Suspense boundary for useSearchParams.
const returnPath = () => safeReturnPath(new URLSearchParams(window.location.search).get('callbackUrl'));

export default function LoginPage() {
  const router = useRouter();
  const { addToast } = useUIStore();
  const [buttonState, setButtonState] = useState<ButtonState>('idle');
  const [shaking, setShaking] = useState<Record<string, boolean>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const prevErrorKeysRef = useRef<string[]>([]);
  const returnQuery = useReturnQuery();

  // Two-factor challenge step — entered after a 2FA_REQUIRED response, holding
  // the already-validated credentials so they can be resubmitted with the code.
  const [pendingCredentials, setPendingCredentials] = useState<{ email: string; password: string } | null>(null);
  const [twoFactorMode, setTwoFactorMode] = useState<'totp' | 'recovery'>('totp');
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [twoFactorSubmitting, setTwoFactorSubmitting] = useState(false);
  const [twoFactorError, setTwoFactorError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
  });

  // Detect new validation errors and trigger shake
  const errorKeyStr = useMemo(() => Object.keys(errors).sort().join(','), [errors]);

  useEffect(() => {
    const currentKeys = errorKeyStr ? errorKeyStr.split(',') : [];
    const newErrors = currentKeys.filter(key => !prevErrorKeysRef.current.includes(key));
    newErrors.forEach(key => {
      setShaking(prev => ({ ...prev, [key]: true }));
      setTimeout(() => {
        setShaking(prev => ({ ...prev, [key]: false }));
      }, 400);
    });
    prevErrorKeysRef.current = currentKeys;
  }, [errorKeyStr]);

  const onSubmit = async (data: FormData) => {
    setButtonState('loading');
    setSubmitError(null);
    try {
      // 1. Pre-flight check to bypass NextAuth's aggressive error swallowing
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || '';
      const preFlightRes = await fetch(`${apiUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: data.email, password: data.password })
      });
      
      const preFlightJson = await preFlightRes.json();
      
      if (!preFlightRes.ok) {
        if (preFlightJson.error === '2FA_REQUIRED') {
          setPendingCredentials({ email: data.email, password: data.password });
          setButtonState('idle');
          return;
        }
        
        const friendlyError = preFlightJson.error === 'EMAIL_NOT_VERIFIED'
          ? 'Please verify your email before signing in. Check your inbox for the verification link.'
          : preFlightJson.error || preFlightJson.message || 'Invalid credentials';
          
        setButtonState('error');
        setSubmitError(friendlyError);
        addToast({ type: 'error', message: friendlyError });
        setTimeout(() => setButtonState('idle'), 1500);
        return;
      }

      // 2. Pre-flight succeeded; establish NextAuth session
      const result = await signIn('credentials', {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (result?.error) {
        setButtonState('error');
        setSubmitError('Invalid credentials');
        addToast({ type: 'error', message: 'Invalid credentials' });
        setTimeout(() => setButtonState('idle'), 1500);
      } else {
        setButtonState('success');
        addToast({ type: 'success', message: 'Welcome back!' });
        setTimeout(() => router.push(returnPath()), 800);
      }
    } catch {
      setButtonState('error');
      setSubmitError('Login failed');
      addToast({ type: 'error', message: 'Login failed' });
      setTimeout(() => setButtonState('idle'), 1500);
    }
  };

  const handleTwoFactorSubmit = async () => {
    if (!pendingCredentials || !twoFactorCode) return;
    setTwoFactorSubmitting(true);
    setTwoFactorError(null);
    try {
      // A recovery code works once, so it must reach the server only once: through signIn.
      // An authenticator code can be checked first, which gives a clearer error message.
      if (twoFactorMode === 'totp') {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || '';
        const preFlightRes = await fetch(`${apiUrl}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: pendingCredentials.email,
            password: pendingCredentials.password,
            totpCode: twoFactorCode,
          })
        });

        const preFlightJson = await preFlightRes.json();

        if (!preFlightRes.ok) {
          const msg = preFlightJson.error === '2FA_REQUIRED' ? 'Invalid code' : preFlightJson.error || preFlightJson.message || 'Invalid code';
          setTwoFactorError(msg);
          setTwoFactorCode('');
          return;
        }
      }

      const result = await signIn('credentials', {
        email: pendingCredentials.email,
        password: pendingCredentials.password,
        // Left out entirely when unused: signIn would send `undefined` as a string.
        ...(twoFactorMode === 'totp' ? { totpCode: twoFactorCode } : { recoveryCode: twoFactorCode }),
        redirect: false,
      });

      if (result?.error) {
        setTwoFactorError(twoFactorMode === 'totp' ? 'Invalid code' : 'That recovery code didn\u2019t work. Each code can be used once.');
        setTwoFactorCode('');
        return;
      }

      addToast({ type: 'success', message: 'Welcome back!' });
      router.push(returnPath());
    } catch {
      setTwoFactorError('Verification failed. Try again.');
    } finally {
      setTwoFactorSubmitting(false);
    }
  };


  const leaveTwoFactor = () => {
    setPendingCredentials(null);
    setTwoFactorCode('');
    setTwoFactorError(null);
    setTwoFactorMode('totp');
  };

  if (pendingCredentials) {
    return (
      <AuthCard
        title="Two-factor authentication"
        subtitle={twoFactorMode === 'totp'
          ? 'Enter the 6-digit code from your authenticator app'
          : 'Enter one of your saved recovery codes'}
        icon={<ShieldCheck className="h-10 w-10 text-(--brand-green)" aria-hidden />}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleTwoFactorSubmit();
          }}
          className="space-y-4"
        >
          <input
            type="text"
            inputMode={twoFactorMode === 'totp' ? 'numeric' : 'text'}
            autoComplete="one-time-code"
            maxLength={twoFactorMode === 'totp' ? 6 : 11}
            placeholder={twoFactorMode === 'totp' ? '000000' : 'XXXXX-XXXXX'}
            aria-label={twoFactorMode === 'totp' ? 'Authentication code' : 'Recovery code'}
            value={twoFactorCode}
            onChange={(e) => {
              const raw = e.target.value;
              setTwoFactorCode(twoFactorMode === 'totp' ? raw.replace(/\D/g, '').slice(0, 6) : raw.toUpperCase().slice(0, 11));
            }}
            autoFocus
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-center font-mono text-lg tracking-widest text-text-primary outline-none transition-colors focus:border-(--brand-green) focus:ring-1 focus:ring-(--brand-green) dark:border-border dark:bg-black/30"
          />

          {twoFactorError && <p className="text-center text-xs text-red-500">{twoFactorError}</p>}

          <button type="submit" disabled={twoFactorSubmitting || !twoFactorCode} className={AUTH_BUTTON}>
            {twoFactorSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Verify
          </button>

          <div className="flex items-center justify-between gap-3 pt-2 text-[12px]">
            <button type="button" onClick={leaveTwoFactor} className="text-text-dim transition-colors hover:text-text-primary">
              Back to sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setTwoFactorMode((m) => (m === 'totp' ? 'recovery' : 'totp'));
                setTwoFactorCode('');
                setTwoFactorError(null);
              }}
              className={AUTH_LINK}
            >
              {twoFactorMode === 'totp' ? 'Use a recovery code instead' : 'Use authenticator app instead'}
            </button>
          </div>
        </form>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Welcome Back"
      subtitle={<>Don&apos;t have an account yet?{' '}<Link href={`/auth/register${returnQuery}`} className={AUTH_LINK}>Sign up</Link></>}
    >
      <form onSubmit={handleSubmit(onSubmit as never)} className="space-y-4">
        <div className={cn(shaking.email && 'auth-shake-active')}>
          <AuthInput
            {...register('email')}
            type="email"
            icon={<Mail className="h-4 w-4" />}
            placeholder="Email address"
            aria-label="Email address"
            autoComplete="email"
            error={errors.email?.message}
          />
        </div>

        <div className={cn(shaking.password && 'auth-shake-active')}>
          <AuthInput
            {...register('password')}
            type="password"
            icon={<Lock className="h-4 w-4" />}
            placeholder="Password"
            aria-label="Password"
            autoComplete="current-password"
            error={errors.password?.message}
          />
        </div>

        {submitError && buttonState === 'error' && (
          <div className="text-center text-xs text-red-500">{submitError}</div>
        )}

        <button type="submit" disabled={buttonState === 'loading' || buttonState === 'success'} className={cn(AUTH_BUTTON, 'mt-2')}>
          {buttonState === 'loading' && <Loader2 className="h-4 w-4 animate-spin" />}
          {buttonState === 'success' && <Check className="h-4 w-4" />}
          {(buttonState === 'idle' || buttonState === 'error') && 'Sign in'}
        </button>
      </form>

      <div className="mt-4 text-center">
        <Link href="/auth/forgot-password" className="text-[13px] text-text-dim transition-colors hover:text-text-primary">Forgot password?</Link>
      </div>

      <OAuthButtons />
    </AuthCard>
  );
}

'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { registerUser } from '@/lib/api';
import { useUIStore } from '@/store/uiStore';
import { AtSign, Check, Loader2, Lock, Mail, MailCheck, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import AuthCard from '@/components/auth/AuthCard';
import { AuthInput, PasswordChecklist, AUTH_BUTTON, AUTH_LINK } from '@/components/auth/AuthFields';
import OAuthButtons from '@/components/auth/OAuthButtons';
import { useReturnQuery } from '@/components/auth/useReturnQuery';

const schema = z.object({
  displayName: z.string().min(1, 'Name required'),
  email: z.string().email('Valid email required'),
  username: z.string().min(3, 'Min 3 characters').regex(/^[a-zA-Z0-9_-]+$/, 'Letters, numbers, hyphens only'),
  password: z.string().min(8, 'Min 8 characters').regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Must include uppercase, lowercase, and number'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, { message: 'Passwords must match', path: ['confirmPassword'] });

type FormData = z.infer<typeof schema>;
type ButtonState = 'idle' | 'loading' | 'success' | 'error';

export default function RegisterPage() {
  const { addToast } = useUIStore();
  const [success, setSuccess] = useState(false);
  const [buttonState, setButtonState] = useState<ButtonState>('idle');
  const [shaking, setShaking] = useState<Record<string, boolean>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const prevErrorKeysRef = useRef<string[]>([]);
  const returnQuery = useReturnQuery();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
  });

  const pw = watch('password') || '';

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
      const res = await registerUser({
        displayName: data.displayName,
        email: data.email,
        username: data.username,
        password: data.password,
      });
      if (res.success) {
        setButtonState('success');
        setTimeout(() => setSuccess(true), 600);
      } else {
        setButtonState('error');
        setSubmitError(res.error || 'Registration failed');
        addToast({ type: 'error', message: res.error || 'Registration failed' });
        setTimeout(() => setButtonState('idle'), 1500);
      }
    } catch {
      setButtonState('error');
      setSubmitError('Registration failed');
      addToast({ type: 'error', message: 'Registration failed' });
      setTimeout(() => setButtonState('idle'), 1500);
    }
  };


  if (success) return (
    <AuthCard
      title="Check your email"
      subtitle="We've sent a verification link. Please check your inbox to activate your account."
      icon={<MailCheck className="h-10 w-10 text-(--brand-green)" aria-hidden />}
    >
      <Link href={`/auth/login${returnQuery}`} className={AUTH_BUTTON}>Back to sign in</Link>
    </AuthCard>
  );

  return (
    <AuthCard
      title="Create Account"
      subtitle={<>Already have an account?{' '}<Link href={`/auth/login${returnQuery}`} className={AUTH_LINK}>Sign in</Link></>}
    >
      <form onSubmit={handleSubmit(onSubmit as never)} className="space-y-4">
        <div className={cn(shaking.displayName && 'auth-shake-active')}>
          <AuthInput
            {...register('displayName')}
            icon={<User className="h-4 w-4" />}
            placeholder="Display name"
            aria-label="Display name"
            autoComplete="nickname"
            error={errors.displayName?.message}
          />
        </div>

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

        <div className={cn(shaking.username && 'auth-shake-active')}>
          <AuthInput
            {...register('username')}
            icon={<AtSign className="h-4 w-4" />}
            placeholder="Username"
            aria-label="Username"
            autoComplete="username"
            error={errors.username?.message}
          />
        </div>

        <div className={cn(shaking.password && 'auth-shake-active')}>
          <AuthInput
            {...register('password')}
            type="password"
            icon={<Lock className="h-4 w-4" />}
            placeholder="Password"
            aria-label="Password"
            autoComplete="new-password"
            error={errors.password?.message}
          >
            <PasswordChecklist value={pw} />
          </AuthInput>
        </div>

        <div className={cn(shaking.confirmPassword && 'auth-shake-active')}>
          <AuthInput
            {...register('confirmPassword')}
            type="password"
            icon={<Lock className="h-4 w-4" />}
            placeholder="Confirm password"
            aria-label="Confirm password"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
          />
        </div>

        {submitError && buttonState === 'error' && (
          <div className="text-center text-xs text-red-500">{submitError}</div>
        )}

        <button type="submit" disabled={buttonState === 'loading' || buttonState === 'success'} className={cn(AUTH_BUTTON, 'mt-2')}>
          {buttonState === 'loading' && <Loader2 className="h-4 w-4 animate-spin" />}
          {buttonState === 'success' && <Check className="h-4 w-4" />}
          {(buttonState === 'idle' || buttonState === 'error') && 'Create Account'}
        </button>
      </form>

      <OAuthButtons />

      <p className="mt-5 text-center text-[12px] leading-relaxed text-text-dim">
        By creating an account you agree to our{' '}
        <Link href="/terms" className={AUTH_LINK}>Terms</Link> and{' '}
        <Link href="/privacy" className={AUTH_LINK}>Privacy Policy</Link>.
      </p>
    </AuthCard>
  );
}

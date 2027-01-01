'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { resetPassword } from '@/lib/api';
import { useUIStore } from '@/store/uiStore';
import Link from 'next/link';
import { CheckCircle, Loader2, Lock, XCircle } from 'lucide-react';
import AuthCard from '@/components/auth/AuthCard';
import { AuthInput, PasswordChecklist, AUTH_BUTTON, AUTH_LINK } from '@/components/auth/AuthFields';

const schema = z.object({
  password: z.string().min(8, 'Min 8 characters').regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Must include uppercase, lowercase, and number'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, { message: 'Passwords must match', path: ['confirmPassword'] });

function ResetPasswordContent() {
  const sp = useSearchParams();
  const token = sp.get('token') || '';
  const { addToast } = useUIStore();
  const [success, setSuccess] = useState(false);
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema), mode: 'onTouched' });
  const password = (watch('password') as string | undefined) ?? '';

  if (!token) {
    return (
      <AuthCard
        title="Link not valid"
        subtitle="This reset link is invalid or incomplete."
        icon={<XCircle className="h-10 w-10 text-red-500" aria-hidden />}
      >
        <Link href="/auth/forgot-password" className={AUTH_BUTTON}>Request a new link</Link>
      </AuthCard>
    );
  }

  const onSubmit = async (data: z.infer<typeof schema>) => {
    const res = await resetPassword(token, data.password);
    if (res.success) setSuccess(true);
    else addToast({ type: 'error', message: res.error || 'Failed to reset password' });
  };

  if (success) {
    return (
      <AuthCard
        title="Password reset!"
        subtitle="Your password has been successfully reset."
        icon={<CheckCircle className="h-10 w-10 text-(--brand-green)" aria-hidden />}
      >
        <Link href="/auth/login" className={AUTH_BUTTON}>Return to sign in</Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Reset Password" subtitle="Enter your new password below.">
      <form onSubmit={handleSubmit(onSubmit as never)} className="space-y-4">
        <AuthInput
          {...register('password')}
          type="password"
          icon={<Lock className="h-4 w-4" />}
          placeholder="New password"
          aria-label="New password"
          autoComplete="new-password"
          error={errors.password?.message as string | undefined}
        >
          <PasswordChecklist value={password} />
        </AuthInput>

        <AuthInput
          {...register('confirmPassword')}
          type="password"
          icon={<Lock className="h-4 w-4" />}
          placeholder="Confirm password"
          aria-label="Confirm password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message as string | undefined}
        />

        <button type="submit" disabled={isSubmitting} className={AUTH_BUTTON}>
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {isSubmitting ? 'Resetting...' : 'Reset Password'}
        </button>
      </form>

      <p className="mt-5 text-center text-[13px]">
        <Link href="/auth/login" className={AUTH_LINK}>Back to sign in</Link>
      </p>
    </AuthCard>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<AuthCard title="Loading..." icon={<Loader2 className="h-10 w-10 animate-spin text-(--brand-green)" aria-hidden />} />}>
      <ResetPasswordContent />
    </Suspense>
  );
}

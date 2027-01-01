'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { forgotPassword } from '@/lib/api';
import { Loader2, Mail, MailCheck } from 'lucide-react';
import AuthCard from '@/components/auth/AuthCard';
import { AuthInput, AUTH_BUTTON, AUTH_LINK } from '@/components/auth/AuthFields';

const schema = z.object({ email: z.string().email('Valid email required') });

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data: z.infer<typeof schema>) => {
    await forgotPassword(data.email);
    setSent(true);
  };

  if (sent) return (
    <AuthCard
      title="Check your email"
      subtitle="If an account exists with that email, we've sent a password reset link."
      icon={<MailCheck className="h-10 w-10 text-(--brand-green)" aria-hidden />}
    >
      <Link href="/auth/login" className={AUTH_BUTTON}>Back to sign in</Link>
    </AuthCard>
  );

  return (
    <AuthCard title="Forgot password?" subtitle="Enter your email and we'll send you a reset link.">
      <form onSubmit={handleSubmit(onSubmit as never)} className="space-y-4">
        <AuthInput
          {...register('email')}
          type="email"
          icon={<Mail className="h-4 w-4" />}
          placeholder="Email address"
          aria-label="Email address"
          autoComplete="email"
          error={errors.email?.message as string | undefined}
        />
        <button type="submit" disabled={isSubmitting} className={AUTH_BUTTON}>
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          Send reset link
        </button>
      </form>

      <p className="mt-5 text-center text-[13px]">
        <Link href="/auth/login" className={AUTH_LINK}>Back to sign in</Link>
      </p>
    </AuthCard>
  );
}

'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { verifyEmail } from '@/lib/api';
import Link from 'next/link';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import AuthCard from '@/components/auth/AuthCard';
import { AUTH_BUTTON } from '@/components/auth/AuthFields';

function VerifyEmailContent() {
  const sp = useSearchParams();
  const token = sp.get('token') || '';
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    if (!token) { setStatus('error'); return; }
    verifyEmail(token).then(res => setStatus(res.success ? 'success' : 'error')).catch(() => setStatus('error'));
  }, [token]);

  if (status === 'loading') return <Verifying />;

  if (status === 'success') return (
    <AuthCard
      title="Email verified!"
      subtitle="Your account is now active."
      icon={<CheckCircle className="h-10 w-10 text-(--brand-green)" aria-hidden />}
    >
      <Link href="/auth/login" className={AUTH_BUTTON}>Sign in</Link>
    </AuthCard>
  );

  return (
    <AuthCard
      title="Verification failed"
      subtitle="The link may be invalid or expired."
      icon={<XCircle className="h-10 w-10 text-red-500" aria-hidden />}
    >
      <Link href="/auth/login" className={AUTH_BUTTON}>Back to sign in</Link>
    </AuthCard>
  );
}

function Verifying() {
  return <AuthCard title="Verifying your email..." icon={<Loader2 className="h-10 w-10 animate-spin text-(--brand-green)" aria-hidden />} />;
}

export default function VerifyEmailPage() {
  return <Suspense fallback={<Verifying />}><VerifyEmailContent /></Suspense>;
}

'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { AlertCircle } from 'lucide-react';
import { Suspense } from 'react';
import AuthCard from '@/components/auth/AuthCard';
import { AUTH_BUTTON } from '@/components/auth/AuthFields';

function AuthErrorContent() {
  const searchParams = useSearchParams();
  const error = searchParams.get('error');

  let errorMessage = 'An unknown authentication error occurred.';
  if (error === 'Configuration') {
    errorMessage = 'There is a problem with the server configuration. Check if all required environment variables are set.';
  } else if (error === 'AccessDenied') {
    errorMessage = 'You do not have permission to sign in.';
  } else if (error === 'Verification') {
    errorMessage = 'The verification token has expired or has already been used.';
  } else if (error) {
    errorMessage = `Authentication error: ${error}`;
  }

  return (
    <AuthCard
      title="Authentication Error"
      subtitle={errorMessage}
      icon={<AlertCircle className="h-10 w-10 text-red-500" aria-hidden />}
    >
      <Link href="/auth/login" className={AUTH_BUTTON}>Return to sign in</Link>
    </AuthCard>
  );
}

export default function AuthErrorPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-100 items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-(--brand-green)"></div>
      </div>
    }>
      <AuthErrorContent />
    </Suspense>
  );
}



'use client';

import { useState, type ComponentProps, type ReactNode } from 'react';
import { Check, Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';

export const AUTH_LINK = 'font-semibold text-(--brand-green) hover:underline';

export const AUTH_BUTTON =
  'flex w-full items-center justify-center gap-2 rounded-xl bg-(--brand-green) py-3 text-[14px] font-semibold text-white transition-colors hover:bg-(--brand-green-hover) disabled:opacity-60 dark:text-[#06140f]';

const FIELD =
  'w-full rounded-xl border border-gray-300 bg-white py-3 text-[14px] text-text-primary outline-none transition-colors placeholder:text-gray-500 focus:border-(--brand-green) focus:ring-1 focus:ring-(--brand-green) dark:border-border dark:bg-black/30 dark:placeholder:text-white/50';

type AuthInputProps = ComponentProps<'input'> & {
  icon: ReactNode;
  error?: string;
};

/** Input with a leading icon. Password inputs get their own show/hide button. */
export function AuthInput({ icon, error, type = 'text', className, children, ...props }: AuthInputProps) {
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === 'password';

  return (
    <div>
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-text-dim" aria-hidden>
          {icon}
        </div>
        <input
          {...props}
          type={isPassword && revealed ? 'text' : type}
          aria-invalid={error ? true : undefined}
          className={cn(FIELD, 'pl-10', isPassword ? 'pr-10 [&::-ms-reveal]:hidden' : 'pr-4', className)}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed((value) => !value)}
            aria-label={revealed ? 'Hide password' : 'Show password'}
            className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-text-dim transition-colors hover:text-text-primary"
          >
            {revealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
      {children}
      {error && <p className="mt-1 pl-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

// Keep in step with the password schema on the register and reset pages.
const PASSWORD_RULES: { label: string; test: (value: string) => boolean }[] = [
  { label: '8+ characters', test: (value) => value.length >= 8 },
  { label: 'Uppercase letter', test: (value) => /[A-Z]/.test(value) },
  { label: 'Lowercase letter', test: (value) => /[a-z]/.test(value) },
  { label: 'Number', test: (value) => /\d/.test(value) },
];

export function PasswordChecklist({ value }: { value: string }) {
  return (
    <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 pl-1">
      {PASSWORD_RULES.map(({ label, test }) => {
        const met = test(value);
        return (
          <li key={label} className={cn('flex items-center gap-1.5 text-[12px]', met ? 'text-(--brand-green)' : 'text-text-dim')}>
            {met ? <Check className="h-3 w-3" aria-hidden /> : <span className="mx-1 h-1 w-1 rounded-full bg-current" aria-hidden />}
            {label}
            <span className="sr-only">{met ? ' (done)' : ' (still needed)'}</span>
          </li>
        );
      })}
    </ul>
  );
}

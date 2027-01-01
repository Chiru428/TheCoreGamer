'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useUIStore } from '@/store/uiStore';
import { Mail, Loader2, Check, LifeBuoy, ShieldCheck, Megaphone, Copyright } from 'lucide-react';
import PageShell, { AccentBar, GIBSON, PANEL } from '@/components/legal/PageShell';
import { AUTH_BUTTON } from '@/components/auth/AuthFields';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import Link from 'next/link';
import { submitContactForm } from '@/lib/api';

const schema = z.object({ 
  name: z.string().min(1, 'Name is required'), 
  email: z.string().email('Valid email required'), 
  subject: z.string().min(1, 'Subject is required'), 
  message: z.string().min(10, 'Message must be at least 10 characters'),
  website: z.string().optional(),
});

const FIELD =
  'w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-[16px] text-text-primary outline-none transition-colors placeholder:text-gray-500 focus:border-(--brand-green) focus:ring-1 focus:ring-(--brand-green) dark:border-border dark:bg-black/30 dark:placeholder:text-white/50';
const LABEL = 'mb-1.5 block text-[14px] font-semibold text-text-primary';

const TOPICS = [
  { Icon: LifeBuoy, title: 'Help and corrections', text: 'Account trouble, feedback or an error in an article.', email: 'support@thecoregamer.com' },
  { Icon: ShieldCheck, title: 'Privacy', text: 'Questions about your data or a request to erase it.', email: 'privacy@thecoregamer.com' },
  { Icon: Megaphone, title: 'Advertising', text: 'Sponsorships and partnerships.', email: 'partnerships@thecoregamer.com' },
  { Icon: Copyright, title: 'Copyright', text: 'Report content that uses your work.', email: 'dmca@thecoregamer.com' },
];

export default function ContactPage() {
  const { addToast } = useUIStore();
  const [buttonState, setButtonState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const { register, handleSubmit, reset, formState: { errors } } = useForm({ 
    resolver: zodResolver(schema),
    mode: 'onTouched'
  });

  const onSubmit = async (values: z.infer<typeof schema> & { website?: string }) => {
    setButtonState('loading');
    try {
      const res = await submitContactForm(values);
      if (!res.success) throw new Error(res.error || 'Failed');
      setButtonState('success');
      addToast({ type: 'success', message: 'Message sent! We\'ll get back to you soon.' });
      reset();
      setTimeout(() => setButtonState('idle'), 2000);
    } catch {
      setButtonState('error');
      addToast({ type: 'error', message: 'Could not send your message. Please email support@thecoregamer.com directly.' });
      setTimeout(() => setButtonState('idle'), 2000);
    }
  };

  return (
    <PageShell group="company" current="/contact" title="Contact Us" intro="A question, a tip or something we got wrong? Send a message, or email the right team directly.">
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className={cn(PANEL, 'px-5 py-7 md:px-8')}>
          <AccentBar />
          <h2 className="mb-5 text-[23px] font-bold text-text-primary" style={GIBSON}>Send a message</h2>
          <form onSubmit={handleSubmit(onSubmit as never)} className="space-y-4">
            {/* Honeypot — hidden from people, bots fill it */}
            <input
              {...register('website')}
              type="text"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="absolute -left-2499.75 h-0 w-0 opacity-0"
            />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className={LABEL}>Your name</label>
                <input {...register('name')} id="contact-name" type="text" autoComplete="name" className={FIELD} />
                {errors.name && <p className="mt-1 pl-1 text-xs text-red-500">{errors.name?.message as string}</p>}
              </div>
              <div>
                <label htmlFor="contact-email" className={LABEL}>Email address</label>
                <input {...register('email')} id="contact-email" type="email" autoComplete="email" className={FIELD} />
                {errors.email && <p className="mt-1 pl-1 text-xs text-red-500">{errors.email?.message as string}</p>}
              </div>
            </div>
              <div>
                <label htmlFor="contact-subject" className={LABEL}>Subject</label>
                <input {...register('subject')} id="contact-subject" type="text" className={FIELD} />
                {errors.subject && <p className="mt-1 pl-1 text-xs text-red-500">{errors.subject?.message as string}</p>}
              </div>
            <div>
              <label htmlFor="contact-message" className={LABEL}>Message</label>
              <textarea {...register('message')} id="contact-message" rows={7} className={cn(FIELD, 'resize-y')} />
              {errors.message && <p className="mt-1 pl-1 text-xs text-red-500">{errors.message?.message as string}</p>}
            </div>

            <button type="submit" disabled={buttonState === 'loading' || buttonState === 'success'} className={AUTH_BUTTON}>
              {buttonState === 'loading' && <Loader2 className="h-4 w-4 animate-spin" />}
              {buttonState === 'success' && <Check className="h-4 w-4" />}
              {(buttonState === 'idle' || buttonState === 'error') && (
                <>
                  <Mail className="h-4 w-4" />
                  Send message
                </>
              )}
            </button>
            <p className="text-[13px] text-text-dim">
              We use these details only to answer you. See our <Link href="/privacy" className="text-(--brand-green) underline">Privacy Policy</Link>.
            </p>
          </form>
        </div>

        <ul className="grid content-start gap-3 sm:grid-cols-2 lg:grid-cols-1">
          {TOPICS.map(({ Icon, title, text, email }) => (
            <li key={email} className={cn(PANEL, 'p-5')}>
              <div className="flex items-center gap-2.5">
                <Icon className="h-5 w-5 text-(--brand-green)" aria-hidden />
                <h2 className="text-[17px] font-bold text-text-primary" style={GIBSON}>{title}</h2>
              </div>
              <p className="mt-1.5 text-[15px] leading-relaxed text-text-muted">{text}</p>
              <a href={`mailto:${email}`} className="mt-2 block break-all text-[15px] font-semibold text-(--brand-green) hover:underline">{email}</a>
            </li>
          ))}
        </ul>
      </div>
    </PageShell>
  );
}

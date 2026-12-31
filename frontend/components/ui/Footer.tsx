'use client';

import { useState, useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';


import { FOOTER_LINKS } from '@/lib/constants';
import { useUIStore } from '@/store/uiStore';
import { subscribeNewsletter } from '@/lib/api';

export default function Footer() {
  const { addToast, toggleCookieBanner } = useUIStore();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const footerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const pathname = usePathname();
  const isHomePage = pathname === '/';

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(el);
          }
        });
      },
      { rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);


  return (
    <div className="relative w-full pb-0" style={{ background: 'var(--bg)', fontFamily: "'Gibson', sans-serif" }}>
      {/* -- WEEKLY DIGEST FLOATING BANNER -- */}
      {isHomePage && (
        <div className="w-full px-4 lg:px-8 relative z-20 -mb-16 md:-mb-20 mt-8 md:mt-12">
          <div className="max-w-[1140px] w-full mx-auto overflow-hidden rounded-3xl border border-border bg-white dark:bg-bg-surface shadow-2xl flex flex-col md:flex-row relative">
            {/* Brand-colour edge along the top */}
            <div className="absolute inset-x-0 top-0 h-[3px] bg-(--brand-green)" aria-hidden />

            {/* Left: controller on a soft green glow */}
            <div className="relative w-full md:w-[42%] flex items-center justify-center px-6 pt-6 md:py-6">
              <div
                aria-hidden
                className="absolute inset-0"
                style={{ background: 'radial-gradient(closest-side, color-mix(in srgb, var(--brand-green) 26%, transparent), transparent)' }}
              />
              <img
                src="/gaming-newsletter-transparent.png"
                alt=""
                className="relative w-full max-h-[140px] md:max-h-[200px] object-contain drop-shadow-2xl"
              />
            </div>

            {/* Right: Newsletter Form */}
            <div className="w-full md:w-[58%] px-6 py-7 md:py-9 md:pr-12 md:pl-2 flex flex-col justify-center text-center md:text-left relative">
              <h2 className="text-2xl md:text-[30px] font-bold text-text-primary mb-2 leading-tight">
                Level up your inbox
              </h2>
              <p className="text-text-muted text-[15px] mb-5">
                The week&apos;s biggest gaming news, reviews and guides in one email.
              </p>
              
              <form onSubmit={async (e) => {
                e.preventDefault();
                if (!email) return;
                setIsLoading(true);
                try {
                  const res = await subscribeNewsletter(email);
                  if (res.success) {
                    if (res.message === "Already subscribed") {
                      addToast({ type: 'success', message: 'You are already subscribed!' });
                    } else {
                      addToast({ type: 'success', message: res.message || 'Subscribed! Check your email to confirm.' });
                    }
                    setEmail('');
                  } else {
                    addToast({ type: 'error', message: res.error || 'Failed to subscribe' });
                  }
                } catch (err) {
                  addToast({ type: 'error', message: 'An unexpected error occurred' });
                } finally {
                  setIsLoading(false);
                }
              }} className="flex flex-col sm:flex-row gap-2 w-full max-w-[460px] mx-auto md:mx-0">
              <input 
                type="email" 
                required
                aria-label="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                placeholder="Enter your email" 
                className="flex-1 min-w-0 min-h-11 bg-bg-primary border border-border text-text-primary placeholder:text-(--muted2) rounded-full px-5 text-sm focus:outline-none focus:border-(--brand-green) focus:ring-2 focus:ring-(--brand-green)/30 transition-colors disabled:opacity-50"
              />
                <button 
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary justify-center min-h-11 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isLoading ? 'Subscribing' : 'Subscribe'}
                </button>
              </form>
              
              <p className="text-(--muted2) text-xs mt-3">
                Unsubscribe any time. <Link href="/privacy" className="underline hover:text-(--brand-green)">Privacy Policy</Link>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* -- FOOTER MAIN -- */}
      <footer
        className={cn("transition-all duration-300", isHomePage ? "pt-24 md:pt-28" : "pt-8 md:pt-10")}
        style={{
          background: 'var(--footer-bg)',
          borderTop: '1px solid var(--border)',
          // Footer always uses the same dark slate as the header regardless of site theme,
          // so text/border vars are re-pinned to their dark-theme values here — otherwise
          // light theme would render black text (--text-strong) on this dark background.
          '--text': '#ffffff',
          '--text-strong': '#ffffff',
          '--muted': 'rgba(255,255,255,0.75)',
          '--text-muted': 'rgba(255,255,255,0.75)',
          '--border': 'rgba(255,255,255,0.14)',
        } as CSSProperties}
      >
        <div ref={footerRef} className="max-w-[1140px] mx-auto px-7 pb-6 flex flex-col lg:flex-row gap-6 lg:gap-20">

          {/* Col 1: Brand */}
          <div className={cn("footer-col-animate w-full lg:w-[35%] flex flex-col lg:flex-row items-center justify-center lg:justify-start gap-6", isVisible && "is-visible")} style={isVisible ? { transitionDelay: '0ms' } : {}}>
            <Link href="/" className="flex items-center" aria-label="TheCoreGamer Home">
              <div className="flex items-center">
                <img src="/logo_white.svg?v=2" alt="TheCoreGamer Logo" className="h-[24px] w-auto object-contain" />
              </div>
            </Link>

            <div className="flex items-center gap-3">
              {[
                { href: 'https://instagram.com', iconSrc: '/icons/links/instagram.svg', label: 'Instagram' },
                { href: 'https://twitter.com', iconSrc: '/icons/links/twitter.svg', label: 'Twitter' },
                { href: 'https://facebook.com', iconSrc: '/icons/links/facebook.svg', label: 'Facebook' },
              ].map(({ href, iconSrc, label }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
                  className="transition-transform hover:scale-110">
                  <img src={iconSrc} alt={label} className="w-7 h-7 object-contain rounded-md" />
                </a>
              ))}
            </div>
          </div>

          {/* 3 Columns Wrapper */}
          <div className="w-full lg:flex-1 flex justify-center lg:justify-end items-center">
            {/* Col 2: Company Links */}
            <div className={cn("footer-col-animate", isVisible && "is-visible")} style={isVisible ? { transitionDelay: '100ms' } : {}}>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: '24px', justifyContent: 'center' }}>
              {[
                { label: 'About Us', href: '/about' },
                { label: 'Contact', href: '/contact' },
                { label: 'Advertise', href: '/advertise' },
              ].map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="transition-colors hover:text-[#4270ed] font-bold hover:underline" style={{ fontSize: '14px', color: 'var(--text-muted)' }}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>


          </div>

        </div>

        {/* Bottom bar */}
        <div className="py-6">
          <div className="max-w-[1140px] mx-auto px-7 flex flex-col-reverse items-center gap-6">
            <p className="text-center font-bold" style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
              © Copyright by TheCoreGamer. All rights reserved.
            </p>
            <nav aria-label="Footer navigation" className="flex flex-wrap lg:flex-nowrap items-center justify-center lg:self-end gap-x-4 md:gap-x-6 gap-y-3 whitespace-nowrap">
              {FOOTER_LINKS.legal.map((link) => (
                <Link key={link.href} href={link.href} className="transition-colors hover:text-[#4270ed] font-bold hover:underline" style={{ fontSize: '14px', color: 'var(--text-muted)' }}>{link.label}</Link>
              ))}
              <Link href="/sitemap.xml" className="transition-colors hover:text-[#4270ed] font-bold hover:underline" style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Site Map</Link>
              <button type="button" onClick={toggleCookieBanner} className="cursor-pointer transition-colors hover:text-[#4270ed] font-bold hover:underline" style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Cookie Settings</button>
            </nav>
          </div>
        </div>
      </footer>

      {/* -- BOTTOM NEWSLETTER BAR (NOT HOMEPAGE) -- */}
      {!isHomePage && (
        <div className="w-full pt-5 pb-24 md:py-5 flex items-center justify-center border-t border-white/5" style={{ background: '#181818' }}>
          <div className="max-w-[1140px] px-4 w-full flex flex-col md:flex-row items-center justify-center gap-4 md:gap-6">
            <span className="text-white font-bold text-[15px] md:text-[16px] text-center">
              Level up your inbox with the latest gaming news, reviews, and guides.
            </span>
            <form onSubmit={async (e) => {
                e.preventDefault();
                if (!email) return;
                setIsLoading(true);
                try {
                  const res = await subscribeNewsletter(email);
                  if (res.success) {
                    if (res.message === "Already subscribed") {
                      addToast({ type: 'success', message: 'You are already subscribed!' });
                    } else {
                      addToast({ type: 'success', message: res.message || 'Subscribed! Check your email to confirm.' });
                    }
                    setEmail('');
                  } else {
                    addToast({ type: 'error', message: res.error || 'Failed to subscribe' });
                  }
                } catch (err) {
                  addToast({ type: 'error', message: 'An unexpected error occurred' });
                } finally {
                  setIsLoading(false);
                }
              }} className="flex items-stretch w-full md:w-auto max-w-[400px]">
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                placeholder="Email Address" 
                className="w-full md:w-[220px] bg-white text-black placeholder-gray-500 py-1.5 px-3 text-[14px] focus:outline-none"
                style={{ '--text': '#000000' } as React.CSSProperties}
              />
              <button 
                type="submit"
                disabled={isLoading}
                className="bg-transparent text-white border-2 border-white text-[13px] font-bold py-1.5 px-5 ml-2 transition-colors hover:bg-white hover:text-black active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Join'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
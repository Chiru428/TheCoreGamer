'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { X, Shield, BarChart2, Megaphone, type LucideIcon } from 'lucide-react';
import PixelScene from '@/components/ui/empty/PixelScene';
import { useUIStore } from '@/store/uiStore';

interface ConsentPrefs {
  necessary: boolean;
  analytics: boolean;
  advertising: boolean;
  timestamp: string;
}

const CONSENT_KEY = 'gdpr_consent';
const LEGACY_KEY = 'cookie-consent';
const CONSENT_MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

function readStoredConsent(): ConsentPrefs | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    if (raw === '1') return { necessary: true, analytics: true, advertising: true, timestamp: new Date(0).toISOString() };
    if (raw === '0') return { necessary: true, analytics: false, advertising: false, timestamp: new Date(0).toISOString() };
    const parsed: ConsentPrefs = JSON.parse(raw);
    return parsed;
  } catch {
    return null;
  }
}

function isExpired(prefs: ConsentPrefs): boolean {
  return Date.now() - new Date(prefs.timestamp).getTime() > CONSENT_MAX_AGE_MS;
}

function persistConsent(prefs: ConsentPrefs) {
  localStorage.setItem(CONSENT_KEY, JSON.stringify(prefs));
  localStorage.setItem(LEGACY_KEY, prefs.analytics ? 'essential,analytics' : 'essential');
}

function fireConsentEvent(prefs: ConsentPrefs) {
  window.dispatchEvent(new CustomEvent('consent-updated', { detail: prefs }));
}

type OptionalCategory = 'analytics' | 'advertising';

const CATEGORIES: { id: 'necessary' | OptionalCategory; label: string; Icon: LucideIcon; description: string; detail: string }[] = [
  {
    id: 'necessary',
    label: 'Necessary',
    Icon: Shield,
    description: 'Keeps you signed in, protects forms, and remembers your theme and this choice.',
    detail: 'The site can’t work without these.',
  },
  {
    id: 'analytics',
    label: 'Analytics',
    Icon: BarChart2,
    description: 'Shows us which pages are read and where people get stuck.',
    detail: 'Google Analytics 4 (data kept 14 months) and Microsoft Clarity, which records clicks, scrolling and session replays (kept 13 months).',
  },
  {
    id: 'advertising',
    label: 'Advertising',
    Icon: Megaphone,
    description: 'Lets Google show ads, including ads based on your interests.',
    detail: 'Google AdSense. Google and its partners may use cookies from your visits here and on other sites. If this is off, we don’t show ad slots.',
  },
];

const PANEL = 'border border-border bg-bg-surface shadow-2xl';
// Accept and Reject are the same size and both solid, so neither choice is played down.
const CHOICE = 'inline-flex items-center justify-center min-h-11 px-6 rounded-full text-sm font-bold cursor-pointer transition hover:-translate-y-px';
const ACCEPT = `${CHOICE} bg-(--brand-green) text-black dark:text-black hover:bg-(--brand-green-hover)`;
const REJECT = `${CHOICE} bg-(--text) text-(--bg) hover:opacity-90`;
const QUIET = 'inline-flex items-center justify-center min-h-11 px-4 rounded-full border border-border text-sm font-bold text-text-primary cursor-pointer transition-colors hover:border-(--brand-green) hover:text-(--brand-green)';

export default function CookieBanner() {
  const { setConsent, showCookieBanner, toggleCookieBanner } = useUIStore();
  const [visible, setVisible] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalPrefs, setModalPrefs] = useState({ analytics: false, advertising: false });
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const stored = readStoredConsent();
    if (stored && !isExpired(stored)) {
      setConsent(stored.advertising);
      fireConsentEvent(stored);
    } else {
      setVisible(true);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (showCookieBanner) {
      setVisible(true);
      toggleCookieBanner();
    }
  }, [showCookieBanner, toggleCookieBanner]);

  useEffect(() => {
    if (!showModal) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setShowModal(false);
    window.addEventListener('keydown', onKey);
    // Lock both, as Modal does: <body> alone isn't always what scrolls.
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [showModal]);

  const applyConsent = (analytics: boolean, advertising: boolean) => {
    const prefs: ConsentPrefs = {
      necessary: true,
      analytics,
      advertising,
      timestamp: new Date().toISOString(),
    };
    persistConsent(prefs);
    setConsent(advertising);
    fireConsentEvent(prefs);
    setVisible(false);
    setShowModal(false);
  };

  const handleAcceptAll = () => applyConsent(true, true);
  const handleRejectAll = () => applyConsent(false, false);
  const handleSavePrefs = () => applyConsent(modalPrefs.analytics, modalPrefs.advertising);

  const openModal = () => {
    const stored = readStoredConsent();
    if (stored) setModalPrefs({ analytics: stored.analytics, advertising: stored.advertising });
    setShowModal(true);
  };

  return (
    <>
      {/* Main banner */}
      <AnimatePresence>
        {visible && !showModal && (
          <motion.div
            data-cookie-banner
            role="dialog"
            aria-label="Cookie consent"
            initial={shouldReduceMotion ? { opacity: 0 } : { y: '100%', opacity: 0 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { y: 0, opacity: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { y: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 z-[90] p-3 md:p-6 flex justify-center"
          >
            <div className={`${PANEL} w-full max-w-3xl rounded-2xl p-5 md:p-6 flex items-center gap-5`}>
              <div className="hidden sm:block shrink-0 w-44"><PixelScene name="cookie" /></div>
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-text-primary mb-1">Cookie time?</h2>
                <p className="text-sm leading-relaxed text-text-muted mb-4">
                  Necessary cookies keep the site working. With your permission, we and partners such as Google and Microsoft also use cookies to measure traffic and show ads. You can change this any time from “Cookie Settings” in the footer.{' '}
                  <a href="/privacy" className="underline text-(--brand-green)">Privacy Policy</a>
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" onClick={handleAcceptAll} className={ACCEPT}>Accept All</button>
                  <button type="button" onClick={handleRejectAll} className={REJECT}>Reject All</button>
                  <button type="button" onClick={openModal} className={QUIET}>Manage Preferences</button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Preferences modal */}
      <AnimatePresence>
        {showModal && (
          <>
            <motion.div
              className="fixed inset-0 z-[95] bg-black/60 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
            />
            <div className="fixed inset-0 z-[96] flex items-end sm:items-center justify-center p-3 pointer-events-none">
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="Cookie preferences"
                className={`${PANEL} pointer-events-auto w-full max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain rounded-2xl p-5 md:p-6`}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-text-primary">Cookie Preferences</h2>
                  <button type="button" onClick={() => setShowModal(false)} className="p-1 rounded-md text-text-muted cursor-pointer hover:text-text-primary" aria-label="Close">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-3 mb-5">
                  {CATEGORIES.map(({ id, label, Icon, description, detail }) => {
                    const on = id === 'necessary' || modalPrefs[id];
                    return (
                      <div key={id} className="rounded-xl border border-border bg-bg-primary p-4">
                        <div className="flex items-center gap-3">
                          <Icon className="w-4 h-4 shrink-0 text-(--brand-green)" />
                          <p className="flex-1 text-sm font-bold text-text-primary">{label}</p>
                          {id === 'necessary' ? (
                            <span className="text-xs font-bold text-(--brand-green)">Always on</span>
                          ) : (
                            <button
                              type="button"
                              role="switch"
                              aria-checked={on}
                              aria-label={`${label} cookies`}
                              onClick={() => setModalPrefs((p) => ({ ...p, [id]: !p[id] }))}
                              className={`relative w-11 h-6 shrink-0 rounded-full cursor-pointer transition-colors ${on ? 'bg-(--brand-green)' : 'bg-(--muted3)'}`}
                            >
                              <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${on ? 'translate-x-5' : ''}`} />
                            </button>
                          )}
                        </div>
                        <p className="mt-2 text-[13px] leading-relaxed text-text-primary">{description}</p>
                        <p className="mt-1 text-xs leading-relaxed text-text-muted">{detail}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={handleSavePrefs} className={`${ACCEPT} flex-1 whitespace-nowrap`}>Save Preferences</button>
                  <button type="button" onClick={handleRejectAll} className={QUIET}>Reject All</button>
                  <button type="button" onClick={handleAcceptAll} className={QUIET}>Accept All</button>
                </div>
                <a href="/privacy" className="block mt-4 text-center text-xs underline text-text-muted">Read our Privacy Policy</a>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

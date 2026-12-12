'use client';

import React, { useEffect, useMemo } from 'react';
import { BellRing } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { compareVacanciesNewestFirst } from '../utils/dateUtils';

export const ALERT_SUBSCRIBED_STORAGE_KEY = 'svn_alert_subscribed_v1';
export const ALERT_DISMISSED_AT_STORAGE_KEY = 'svn_alert_dismissed_at_v1';
const DISMISS_COOLDOWN_MS = 24 * 60 * 60 * 1000;

export const AlertSubscriptionSheet: React.FC = () => {
  const {
    lang,
    vacancies,
    isAlertSheetOpen,
    setIsAlertSheetOpen,
    isAlertSubscribed,
    setIsAlertSubscribed,
    handleSelectVacancy,
    showToast,
  } = usePortal();

  const isHi = lang === 'hi';

  const latestAlert = useMemo(() => {
    const sorted = [...vacancies].sort(compareVacanciesNewestFirst);
    return sorted[0] ?? null;
  }, [vacancies]);

const AUTO_PROMPT_DELAY_MS = 2 * 60 * 1000;

  // Hydrate subscription status and softly auto-prompt new visitors after 2 minutes (once per day)
  useEffect(() => {
    let promptTimer: number | null = null;
    try {
      const savedSub = localStorage.getItem(ALERT_SUBSCRIBED_STORAGE_KEY) === 'true';
      setIsAlertSubscribed(savedSub);

      if (!savedSub) {
        const dismissedRaw = localStorage.getItem(ALERT_DISMISSED_AT_STORAGE_KEY);
        const dismissedAt = dismissedRaw ? Number(dismissedRaw) : 0;
        const isInCooldown = Number.isFinite(dismissedAt) && Date.now() - dismissedAt < DISMISS_COOLDOWN_MS;
        const permissionBlocked =
          typeof window !== 'undefined' &&
          'Notification' in window &&
          Notification.permission === 'denied';

        if (!isInCooldown && !permissionBlocked) {
          promptTimer = window.setTimeout(() => {
            try {
              const latestSub = localStorage.getItem(ALERT_SUBSCRIBED_STORAGE_KEY) === 'true';
              const latestDismissedRaw = localStorage.getItem(ALERT_DISMISSED_AT_STORAGE_KEY);
              const latestDismissedAt = latestDismissedRaw ? Number(latestDismissedRaw) : 0;
              const stillCooldown =
                Number.isFinite(latestDismissedAt) &&
                Date.now() - latestDismissedAt < DISMISS_COOLDOWN_MS;
              const stillBlocked =
                typeof window !== 'undefined' &&
                'Notification' in window &&
                Notification.permission === 'denied';

              if (!latestSub && !stillCooldown && !stillBlocked) {
                setIsAlertSheetOpen(true);
              }
            } catch {
              setIsAlertSheetOpen(true);
            }
          }, AUTO_PROMPT_DELAY_MS);
        }
      }
    } catch {
      // Ignore storage errors in restricted contexts
    }

    return () => {
      if (promptTimer !== null) {
        window.clearTimeout(promptTimer);
      }
    };
  }, [setIsAlertSheetOpen, setIsAlertSubscribed]);

  // Close sheet on Escape key
  useEffect(() => {
    if (!isAlertSheetOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleDismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleDismiss = () => {
    try {
      if (!isAlertSubscribed) {
        localStorage.setItem(ALERT_DISMISSED_AT_STORAGE_KEY, String(Date.now()));
      }
    } catch {
      // Ignore storage errors
    }
    setIsAlertSheetOpen(false);
  };

  const handleSubscribe = async () => {
    try {
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
        await Notification.requestPermission().catch(() => {});
      }
    } catch {
      // Ignore Notification permission error inside restricted iframes
    }

    try {
      localStorage.setItem(ALERT_SUBSCRIBED_STORAGE_KEY, 'true');
      localStorage.removeItem(ALERT_DISMISSED_AT_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }

    setIsAlertSubscribed(true);

    try {
      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted' &&
        latestAlert
      ) {
        const notifTitle = latestAlert.shortTitleHi || latestAlert.titleHi || latestAlert.title;
        const notif = new Notification('sarkarivacancynews.com Alert', {
          body: notifTitle,
          icon: '/pwa-192x192.png',
        });
        notif.onclick = () => {
          window.focus();
          handleSelectVacancy(latestAlert);
          notif.close();
        };
      }
    } catch {
      // Non-blocking fallback
    }
  };

  const handleUnsubscribe = () => {
    try {
      localStorage.setItem(ALERT_SUBSCRIBED_STORAGE_KEY, 'false');
      localStorage.setItem(ALERT_DISMISSED_AT_STORAGE_KEY, String(Date.now()));
    } catch {
      // Ignore storage errors
    }
    setIsAlertSubscribed(false);
    setIsAlertSheetOpen(false);
    showToast(isHi ? 'जॉब अलर्ट सब्सक्रिप्शन बंद कर दिया गया है।' : 'Unsubscribed from job alerts.');
  };

  const handleOpenLatestAlert = () => {
    if (!latestAlert) return;
    setIsAlertSheetOpen(false);
    handleSelectVacancy(latestAlert);
  };

  if (!isAlertSheetOpen) return null;

  const latestAlertTitle = latestAlert
    ? latestAlert.shortTitleHi || latestAlert.titleHi || latestAlert.title
    : isHi
      ? 'नई सरकारी भर्ती, एडमिट कार्ड व रिजल्ट अपडेट्स'
      : 'Latest Sarkari Jobs, Admit Cards & Results';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/35 backdrop-blur-[1px] p-2.5 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="svn-alert-sheet-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleDismiss();
        }
      }}
    >
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 sm:p-5 space-y-4">
        {/* Header with Bell Icon & Status Text */}
        <div className="flex items-start gap-3.5">
          <div
            className="w-11 h-11 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0 mt-0.5 shadow-2xs"
            aria-hidden="true"
          >
            <BellRing className="w-6 h-6 text-amber-500 fill-amber-400" />
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <h2
              id="svn-alert-sheet-title"
              className="text-[15px] sm:text-base font-extrabold text-slate-900 leading-snug"
              style={{ fontSize: '15px', lineHeight: 1.35 }}
            >
              {isAlertSubscribed
                ? 'You are subscribed to sarkarivacancynews.com updates'
                : 'Subscribe to sarkarivacancynews.com updates'}
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              <span className="font-semibold text-slate-700">Latest alert: </span>
              {latestAlert ? (
                <a
                  href={`/${encodeURIComponent(latestAlert.id)}`}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    handleOpenLatestAlert();
                  }}
                  className="text-[#15803d] hover:underline font-semibold cursor-pointer"
                >
                  {latestAlertTitle}
                </a>
              ) : (
                <span>{latestAlertTitle}</span>
              )}
            </p>
          </div>
        </div>

        {/* Action Buttons Row */}
        {isAlertSubscribed ? (
          <div className="grid grid-cols-2 gap-3 pt-0.5">
            <button
              type="button"
              onClick={handleUnsubscribe}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 active:scale-[0.99] text-slate-800 font-bold text-sm transition cursor-pointer"
            >
              Unsubscribe
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              className="w-full py-2.5 px-4 rounded-xl bg-[#15803d] hover:bg-[#166534] active:scale-[0.99] text-white font-bold text-sm transition shadow-xs cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 pt-0.5">
            <button
              type="button"
              onClick={handleDismiss}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 active:scale-[0.99] text-slate-700 font-bold text-sm transition cursor-pointer"
            >
              Not Now
            </button>
            <button
              type="button"
              onClick={handleSubscribe}
              className="w-full py-2.5 px-4 rounded-xl bg-[#15803d] hover:bg-[#166534] active:scale-[0.99] text-white font-bold text-sm transition shadow-xs cursor-pointer"
            >
              Subscribe
            </button>
          </div>
        )}

        {/* Bottom Tagline */}
        <div className="pt-2.5 border-t border-slate-100 text-center text-[11px] font-medium text-slate-500">
          {isHi
            ? 'Instant Sarkari Job, Admit Card & Result Alerts'
            : 'Instant Sarkari Job, Admit Card & Result Alerts'}
        </div>
      </div>
    </div>
  );
};

export default AlertSubscriptionSheet;

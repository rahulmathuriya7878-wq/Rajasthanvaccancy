'use client';

import React, { useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import { LanguageMode } from '../types';

interface FloatingSocialButtonsProps {
  lang?: LanguageMode;
  whatsappUrl?: string;
  telegramUrl?: string;
}

/**
 * Compact, dismissible social community shortcuts designed to avoid covering
 * article content or Google AdSense units (Better Ads Standards compliant).
 */
export const FloatingSocialButtons: React.FC<FloatingSocialButtonsProps> = ({
  lang = 'hi',
  whatsappUrl = 'https://whatsapp.com/channel/0029VbEOVh74dTnTUUmjcS0j',
  telegramUrl = 'https://t.me/rajsthan_vacancy',
}) => {
  const isHi = lang === 'hi';
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="fixed right-3 bottom-4 z-30 flex flex-col items-end gap-2 pointer-events-none">
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="pointer-events-auto w-6 h-6 rounded-full bg-white/90 border border-slate-300 text-slate-600 hover:text-slate-900 flex items-center justify-center shadow-xs transition cursor-pointer"
        aria-label={isHi ? 'सोशल बटन छिपाएं' : 'Hide social buttons'}
        title={isHi ? 'छिपाएं' : 'Hide'}
      >
        <X className="w-3 h-3" aria-hidden="true" />
      </button>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="no-link-color pointer-events-auto flex items-center gap-1.5 group transition-transform hover:scale-105 active:scale-95 cursor-pointer select-none"
        title={isHi ? 'व्हाट्सएप चैनल से जुड़ें' : 'Join WhatsApp Channel'}
        aria-label="Join WhatsApp Channel"
      >
        <span className="hidden sm:inline-block bg-[#15803d] text-white text-[11px] font-bold px-2 py-1 rounded-md shadow-sm">
          WhatsApp
        </span>
        <div
          className="w-10 h-10 rounded-full bg-[#15803d] text-white flex items-center justify-center shadow-md hover:bg-[#166534] transition"
          aria-hidden="true"
        >
          <MessageCircle className="w-5 h-5 fill-white" />
        </div>
      </a>

      <a
        href={telegramUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="no-link-color pointer-events-auto flex items-center gap-1.5 group transition-transform hover:scale-105 active:scale-95 cursor-pointer select-none"
        title={isHi ? 'टेलीग्राम चैनल से जुड़ें' : 'Join Telegram Channel'}
        aria-label="Join Telegram Channel"
      >
        <span className="hidden sm:inline-block bg-[#0369a1] text-white text-[11px] font-bold px-2 py-1 rounded-md shadow-sm">
          Telegram
        </span>
        <div
          className="w-10 h-10 rounded-full bg-[#0369a1] text-white flex items-center justify-center shadow-md hover:bg-[#075985] transition"
          aria-hidden="true"
        >
          <Send className="w-4 h-4 fill-white -translate-x-0.5 translate-y-0.5" />
        </div>
      </a>
    </div>
  );
};

export default FloatingSocialButtons;

'use client';

import React, { useEffect, useRef, useState } from 'react';

export interface AdSlotWrapperProps {
  /** Maximum height hint for filled ad slot */
  height?: number;
  /** Optional outer wrapper classes (margins, max-width, borders) */
  className?: string;
  /** Optional accessible label for the ad region */
  ariaLabel?: string;
  /** Optional muted text displayed above filled ads */
  skeletonLabel?: string;
  children: React.ReactNode;
}

/**
 * AdSlotWrapper
 * Renders Google AdSense units cleanly while strictly collapsing unfilled slots
 * so visitors and AdSense reviewers never see empty placeholder rectangles or
 * fake skeleton boxes when ads are unavailable or pending site approval.
 */
export const AdSlotWrapper: React.FC<AdSlotWrapperProps> = ({
  height = 120,
  className = '',
  ariaLabel = 'Advertisement',
  skeletonLabel = 'Advertisement',
  children,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'pending' | 'filled' | 'unfilled'>('pending');

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof MutationObserver === 'undefined') return;

    const inspectAdStatus = () => {
      const ins = el.querySelector('ins.adsbygoogle');
      if (!ins) return;
      const adStatus = ins.getAttribute('data-ad-status');
      const iframe = ins.querySelector('iframe');
      const iframeHeight = iframe ? iframe.getBoundingClientRect().height : 0;

      if (adStatus === 'filled' || (iframe && iframeHeight > 20)) {
        setStatus('filled');
      } else if (adStatus === 'unfilled') {
        setStatus('unfilled');
      }
    };

    inspectAdStatus();

    const observer = new MutationObserver(() => {
      inspectAdStatus();
    });

    observer.observe(el, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['data-ad-status', 'data-adsbygoogle-status', 'style'],
    });

    // If AdSense does not fill the slot within 3.5s (e.g. pending review or no inventory),
    // collapse gracefully so zero blank advertisement boxes remain on screen.
    const fallbackTimer = window.setTimeout(() => {
      setStatus((prev) => (prev === 'filled' ? 'filled' : 'unfilled'));
    }, 3500);

    return () => {
      window.clearTimeout(fallbackTimer);
      observer.disconnect();
    };
  }, []);

  if (status === 'unfilled') {
    return null;
  }

  return (
    <div
      ref={wrapperRef}
      role="region"
      aria-label={ariaLabel}
      className={
        status === 'filled'
          ? `relative w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50/70 p-2 ${className}`
          : `relative w-full overflow-hidden ${className}`
      }
      style={
        status === 'filled'
          ? { minHeight: `${Math.min(height, 140)}px` }
          : { height: '1px', minHeight: '1px', opacity: 0, pointerEvents: 'none' }
      }
    >
      {status === 'filled' && skeletonLabel && (
        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 text-center mb-1 select-none">
          {skeletonLabel}
        </div>
      )}
      <div className="relative w-full flex items-center justify-center overflow-hidden">
        {children}
      </div>
    </div>
  );
};

export default AdSlotWrapper;

import React, { useEffect, useState } from 'react';
import { X, ExternalLink, Sparkles, Clock } from 'lucide-react';
import { Language, PopupBannerConfig } from '../types';

const POPUP_SESSION_KEY = 'joutia_popup_dismissed';

interface PopupBannerModalProps {
  popupBanner: PopupBannerConfig;
  language: Language;
  previewMode?: boolean;
}

function normalizePopupUrl(rawUrl?: string): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('#') || trimmed.startsWith('/') || /^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export const PopupBannerModal: React.FC<PopupBannerModalProps> = ({
  popupBanner,
  language,
  previewMode = false,
}) => {
  const isAr = language === 'ar';
  const duration = Math.max(5, Number(popupBanner.durationSeconds) || 30);

  const [isVisible, setIsVisible] = useState<boolean>(() => {
    if (previewMode) return true;
    try {
      return sessionStorage.getItem(POPUP_SESSION_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const [secondsLeft, setSecondsLeft] = useState<number>(duration);

  const hasContent = Boolean(
    popupBanner.imageUrl?.trim() || popupBanner.title?.trim() || popupBanner.description?.trim()
  );
  const shouldRender = Boolean(popupBanner.enabled && hasContent && (previewMode || isVisible));

  useEffect(() => {
    if (previewMode) {
      setIsVisible(true);
      setSecondsLeft(duration);
      return;
    }

    if (!popupBanner.enabled || !hasContent) return;

    try {
      if (sessionStorage.getItem(POPUP_SESSION_KEY) === '1') {
        setIsVisible(false);
        return;
      }
    } catch {
      // ignore storage errors
    }

    setIsVisible(true);
    setSecondsLeft(duration);
  }, [popupBanner.enabled, popupBanner.imageUrl, popupBanner.title, popupBanner.description, duration, hasContent, previewMode]);

  const handleClose = () => {
    if (previewMode) return;
    setIsVisible(false);
    try {
      sessionStorage.setItem(POPUP_SESSION_KEY, '1');
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (previewMode || !shouldRender) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          handleClose();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [shouldRender, previewMode, duration]);

  if (!shouldRender) return null;

  const destinationUrl = normalizePopupUrl(popupBanner.targetUrl);
  const isAnchor = destinationUrl.startsWith('#');
  const openInNewTab = Boolean(destinationUrl && !isAnchor);
  const progressPercent = Math.max(0, Math.min(100, (secondsLeft / duration) * 100));

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (previewMode) {
      e.preventDefault();
      return;
    }
    if (isAnchor) {
      e.preventDefault();
      const targetEl = document.querySelector(destinationUrl);
      if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
    }
    handleClose();
  };

  const cardContent = (
    <div
      className="relative w-[310px] max-w-[calc(100vw-2rem)] bg-white rounded-3xl shadow-2xl border border-amber-200/80 overflow-hidden animate-popup-enter"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Top countdown progress bar */}
      <div className="h-1 w-full bg-slate-100 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-emerald-500 via-teal-500 to-amber-500 transition-all duration-1000 ease-linear"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Header bar with glowing badge, timer & close button */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-400/20 text-amber-300 border border-amber-400/40 shadow-[0_0_12px_rgba(251,191,36,0.25)]">
          <Sparkles className="w-3 h-3 text-amber-300 animate-pulse" />
          <span>{isAr ? 'عرض حصري' : 'Offre Spéciale'}</span>
        </span>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-300 bg-white/10 px-2 py-0.5 rounded-full">
            <Clock className="w-3 h-3 text-emerald-400" />
            <span>{secondsLeft}s</span>
          </span>
          <button
            type="button"
            onClick={handleClose}
            aria-label={isAr ? 'إغلاق' : 'Fermer'}
            className="p-1 rounded-full text-slate-300 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Body with crisp 250x250 image + animated title & description */}
      <div className="p-4 flex flex-col items-center text-center space-y-3 bg-gradient-to-b from-white via-slate-50/60 to-amber-50/30">
        {popupBanner.imageUrl && (
          <div className="w-[250px] h-[250px] shrink-0 rounded-2xl overflow-hidden border border-slate-200 shadow-md bg-slate-100 relative group">
            <img
              src={popupBanner.imageUrl}
              alt={popupBanner.title || 'Promotion Joutia Agadir'}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              referrerPolicy="no-referrer"
            />
            <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-black/5 rounded-2xl" />
          </div>
        )}

        {(popupBanner.title || popupBanner.description) && (
          <div className="w-full space-y-1.5 px-1">
            {popupBanner.title && (
              <h3 className="text-base font-black tracking-tight leading-snug bg-gradient-to-r from-slate-900 via-emerald-700 to-amber-600 bg-clip-text text-transparent animate-popup-title">
                {popupBanner.title}
              </h3>
            )}
            {popupBanner.description && (
              <p className="text-xs text-slate-600 font-medium leading-relaxed line-clamp-3 animate-popup-desc">
                {popupBanner.description}
              </p>
            )}
          </div>
        )}

        {destinationUrl && (
          <a
            href={destinationUrl}
            target={openInNewTab ? '_blank' : undefined}
            rel={openInNewTab ? 'noopener noreferrer' : undefined}
            onClick={handleLinkClick}
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-xs shadow-md shadow-emerald-700/20 hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{isAr ? 'اكتشف العرض الآن' : 'Découvrir maintenant'}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    </div>
  );

  if (previewMode) {
    return <div className="flex justify-center">{cardContent}</div>;
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label={popupBanner.title || 'Popup promotionnel'}
    >
      {cardContent}
    </div>
  );
};

import React, { useState } from 'react';
import { ExternalLink, Sparkles, X, ChevronRight, ChevronLeft } from 'lucide-react';
import { TopBannerConfig, Language } from '../types';

interface TopAnnouncementBannerProps {
  banner: TopBannerConfig;
  language: Language;
}

function normalizeBannerUrl(rawUrl?: string): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('#') ||
    trimmed.startsWith('/') ||
    /^https?:\/\//i.test(trimmed)
  ) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export const TopAnnouncementBanner: React.FC<TopAnnouncementBannerProps> = ({
  banner,
  language,
}) => {
  const [isDismissed, setIsDismissed] = useState(false);

  if (!banner || !banner.enabled || isDismissed) {
    return null;
  }

  const isAr = language === 'ar';
  const title = (isAr ? banner.titleAr : banner.titleFr) || banner.titleFr || banner.titleAr;
  const description = (isAr ? banner.descriptionAr : banner.descriptionFr) || banner.descriptionFr || banner.descriptionAr;
  const badgeText = (isAr ? banner.badgeTextAr : banner.badgeTextFr) || banner.badgeTextFr || (isAr ? 'إعلان مُميز' : 'En Vedette');
  const buttonText = (isAr ? banner.buttonTextAr : banner.buttonTextFr) || banner.buttonTextFr || (isAr ? 'عرض التفاصيل' : 'Découvrir');

  const destinationUrl = normalizeBannerUrl(banner.linkUrl);
  const isAnchor = destinationUrl.startsWith('#');
  const shouldOpenNewTab = Boolean(destinationUrl) && (Boolean(banner.openInNewTab) || !isAnchor);

  const handleActionClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isAnchor && !banner.openInNewTab) {
      e.preventDefault();
      const targetEl = document.querySelector(destinationUrl);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const bannerInner = (
    <>
      {/* Banner Image Preview / Thumbnail */}
      {banner.imageUrl && (
        <div className="relative shrink-0 w-full md:w-56 h-36 sm:h-44 md:h-32 rounded-xl sm:rounded-2xl overflow-hidden shadow-md border border-white/10 group-hover:border-amber-400/40 transition-colors">
          <img
            src={banner.imageUrl}
            alt={title || 'Bannière promotionnelle'}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=600&q=80';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent md:hidden"></div>
          {/* Badge positioned on image on mobile */}
          <div className="absolute top-2.5 start-2.5 md:hidden inline-flex items-center gap-1.5 bg-amber-500/90 text-slate-950 font-black text-[10px] px-2.5 py-0.5 rounded-full shadow-xs">
            <Sparkles className="w-3 h-3 text-slate-950" />
            <span>{badgeText}</span>
          </div>
        </div>
      )}

      {/* Banner Content (Title, Description) */}
      <div className="flex-1 min-w-0 flex flex-col justify-center text-start px-1 sm:px-2">
        {/* Desktop Badge */}
        <div className="hidden md:inline-flex items-center gap-1.5 self-start bg-amber-400/20 text-amber-300 border border-amber-400/30 px-3 py-0.5 rounded-full text-xs font-bold mb-2">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>{badgeText}</span>
        </div>

        <h2 className="text-base sm:text-lg lg:text-xl font-black text-white tracking-tight line-clamp-2 leading-tight">
          {title}
        </h2>

        {description && (
          <p className="mt-1 sm:mt-1.5 text-xs sm:text-sm text-slate-300/90 line-clamp-2 leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {/* Action CTA Pill */}
      {destinationUrl && (
        <div className="flex items-center shrink-0 self-end md:self-center w-full md:w-auto pt-2 md:pt-0 border-t md:border-t-0 border-slate-700/50">
          <span className="flex-1 md:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 group-hover:from-amber-400 group-hover:to-amber-500 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-lg shadow-amber-500/20 group-hover:shadow-amber-500/30 transition-all transform group-active:scale-95 whitespace-nowrap">
            <span>{buttonText}</span>
            {shouldOpenNewTab ? (
              <ExternalLink className="w-3.5 h-3.5" />
            ) : isAr ? (
              <ChevronLeft className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </span>
        </div>
      )}
    </>
  );

  return (
    <div className="w-full max-w-5xl mx-auto mb-6 px-2 sm:px-0 animate-in fade-in slide-in-from-top-4 duration-300">
      <div className="relative group overflow-hidden rounded-2xl sm:rounded-3xl border border-amber-400/30 bg-gradient-to-r from-slate-900/95 via-slate-800/90 to-emerald-950/95 shadow-xl shadow-amber-500/5 backdrop-blur-md transition-all hover:border-amber-400/50">
        {/* Glow ambient background elements */}
        <div className="absolute -top-12 -start-12 w-48 h-48 bg-amber-500/15 rounded-full blur-2xl pointer-events-none group-hover:bg-amber-500/25 transition-all"></div>
        <div className="absolute -bottom-12 -end-12 w-48 h-48 bg-emerald-500/15 rounded-full blur-2xl pointer-events-none group-hover:bg-emerald-500/25 transition-all"></div>

        <div className="relative flex items-center gap-2 p-3.5 sm:p-5">
          {destinationUrl ? (
            <a
              href={destinationUrl}
              target={shouldOpenNewTab ? '_blank' : undefined}
              rel={shouldOpenNewTab ? 'noopener noreferrer' : undefined}
              onClick={handleActionClick}
              className="flex-1 min-w-0 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 cursor-pointer"
            >
              {bannerInner}
            </a>
          ) : (
            <div className="flex-1 min-w-0 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
              {bannerInner}
            </div>
          )}

          {/* Close / Dismiss Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsDismissed(true);
            }}
            aria-label="Fermer la bannière"
            title={isAr ? 'إغلاق البانر' : 'Fermer la bannière'}
            className="self-start md:self-center shrink-0 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

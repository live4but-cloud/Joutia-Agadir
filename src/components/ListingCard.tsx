import React from 'react';
import { Heart, MapPin, Eye, Phone, MessageCircle, Sparkles } from 'lucide-react';
import { Listing, Language } from '../types';
import { translations } from '../i18n/translations';
import { getListingPath } from '../utils/slug';

interface ListingCardProps {
  listing: Listing;
  language: Language;
  isFavorite: boolean;
  onToggleFavorite: (id: string, e: React.MouseEvent) => void;
  onSelectListing: (listing: Listing) => void;
}

export const ListingCard: React.FC<ListingCardProps> = ({
  listing,
  language,
  isFavorite,
  onToggleFavorite,
  onSelectListing
}) => {
  const t = translations[language];

  // Format Moroccan Dirhams nicely with thousand separator
  const formatPrice = (price: number) => {
    return price.toLocaleString(language === 'ar' ? 'ar-MA' : 'fr-FR');
  };

  const title = language === 'ar' ? (listing.titleAr || listing.title) : listing.title;
  const cityName = language === 'ar' ? (listing.cityAr || listing.city) : listing.city;
  const neighborhoodName = language === 'ar' ? (listing.neighborhoodAr || listing.neighborhood) : listing.neighborhood;
  const listingUrl = getListingPath(listing);

  const handleCardClick = (e: React.MouseEvent) => {
    // If clicked on an interactive element like a button or a link inside, let that handle it
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('a')) {
      return;
    }
    if (!e.ctrlKey && !e.metaKey && e.button === 0) {
      e.preventDefault();
      onSelectListing(listing);
    }
  };

  return (
    <div
      onClick={handleCardClick}
      className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-lg transition-all duration-200 overflow-hidden flex flex-col group cursor-pointer hover:border-slate-300 relative text-inherit"
    >
      {/* Thumbnail Container */}
      <div className="relative aspect-4/3 w-full bg-slate-100 overflow-hidden">
        <img
          src={listing.images[0] || 'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=600&q=80'}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          referrerPolicy="no-referrer"
          loading="lazy"
        />

        {/* Featured Badge */}
        {listing.isFeatured && (
          <div className="absolute top-2.5 start-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[11px] font-extrabold px-2.5 py-0.5 rounded-md shadow-xs flex items-center gap-1 pointer-events-none">
            <Sparkles className="w-3 h-3" />
            <span>{language === 'ar' ? 'مميز' : 'À la une'}</span>
          </div>
        )}

        {/* Sold Badge */}
        {listing.status === 'sold' && (
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center pointer-events-none">
            <span className="bg-rose-600 text-white font-extrabold text-xs px-3 py-1 rounded-full uppercase tracking-wider">
              {t.soldBadge}
            </span>
          </div>
        )}

        {/* Favorite Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(listing.id, e);
          }}
          className={`absolute top-2.5 end-2.5 w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-xs z-10 ${
            isFavorite
              ? 'bg-rose-500 text-white hover:bg-rose-600'
              : 'bg-white/90 backdrop-blur-xs text-slate-700 hover:bg-white hover:text-rose-500'
          }`}
          title={isFavorite ? t.removeFavorite : t.addFavorite}
          aria-label="Toggle favorite"
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-white' : ''}`} />
        </button>

        {/* Category Pill Tag */}
        <div className="absolute bottom-2.5 start-2.5 bg-slate-950/70 backdrop-blur-xs text-white text-[10px] font-semibold px-2 py-0.5 rounded-md pointer-events-none">
          {listing.category}
        </div>
      </div>

      {/* Card Content */}
      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Price & Currency */}
          <div className="flex items-baseline justify-between gap-2 mb-1.5">
            <div className="text-emerald-700 font-extrabold text-base sm:text-lg">
              {formatPrice(listing.price)}{' '}
              <span className="text-xs font-bold text-slate-700">
                {language === 'ar' ? 'درهم' : 'DH'}
              </span>
            </div>
            {listing.isNegotiable && (
              <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                {t.negotiable}
              </span>
            )}
          </div>

          {/* Title as valid single Anchor for SEO */}
          <h3 className="mb-2">
            <a
              href={listingUrl}
              onClick={(e) => {
                if (!e.ctrlKey && !e.metaKey && e.button === 0) {
                  e.preventDefault();
                  onSelectListing(listing);
                }
              }}
              className="font-bold text-slate-900 text-sm sm:text-base leading-snug line-clamp-2 group-hover:text-emerald-700 transition-colors block hover:underline"
            >
              {title}
            </a>
          </h3>

          {/* Location */}
          <div className="flex items-center gap-1 text-slate-500 text-xs mb-3">
            <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="truncate">
              {cityName} {neighborhoodName ? `• ${neighborhoodName}` : ''}
            </span>
          </div>
        </div>

        {/* Footer Meta & Quick WhatsApp Contact */}
        <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span>{listing.date}</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Eye className="w-3 h-3" />
              {listing.views}
            </span>
          </div>

          <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
            {/* Quick WhatsApp button */}
            <a
              href={`https://wa.me/${listing.whatsapp}?text=${encodeURIComponent(
                language === 'ar'
                  ? `السلام عليكم، أنا مهتم بإعلانك على جوطية أكادير: ${title}`
                  : `Bonjour, je suis intéressé par votre annonce sur Joutia Agadir : ${title}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
              title="WhatsApp"
            >
              <MessageCircle className="w-4 h-4" />
            </a>

            {/* Quick Call */}
            <a
              href={`tel:${listing.phone}`}
              className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              title="Appeler"
            >
              <Phone className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { 
  X, 
  MapPin, 
  Phone, 
  MessageCircle, 
  ShieldCheck, 
  Eye, 
  Calendar, 
  Tag, 
  Heart, 
  Share2, 
  CheckCircle, 
  AlertTriangle,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Listing, Language } from '../types';
import { translations } from '../i18n/translations';

interface ListingDetailModalProps {
  listing: Listing | null;
  language: Language;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
}

export const ListingDetailModal: React.FC<ListingDetailModalProps> = ({
  listing,
  language,
  onClose,
  isFavorite,
  onToggleFavorite
}) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [phoneRevealed, setPhoneRevealed] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!listing) return null;

  const t = translations[language];
  const title = language === 'ar' ? (listing.titleAr || listing.title) : listing.title;
  const description = language === 'ar' ? (listing.descriptionAr || listing.description) : listing.description;
  const cityName = language === 'ar' ? (listing.cityAr || listing.city) : listing.city;
  const neighborhoodName = language === 'ar' ? (listing.neighborhoodAr || listing.neighborhood) : listing.neighborhood;

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `${title} | Joutia Agadir`,
        text: `${title} - ${listing.price} DH à ${cityName}`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div 
        className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden my-6 max-h-[92vh] flex flex-col relative animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-white sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              {cityName}
            </span>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs text-slate-500">{listing.date}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onToggleFavorite(listing.id)}
              className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                isFavorite
                  ? 'bg-rose-50 border-rose-200 text-rose-600'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
              title={isFavorite ? t.removeFavorite : t.addFavorite}
            >
              <Heart className={`w-5 h-5 ${isFavorite ? 'fill-rose-600' : ''}`} />
            </button>

            <button
              onClick={handleShare}
              className="p-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              title="Partager"
            >
              {copied ? <CheckCircle className="w-5 h-5 text-emerald-600" /> : <Share2 className="w-5 h-5" />}
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
              aria-label="Fermer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Main Grid: Gallery & Info */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Gallery (7 cols) */}
            <div className="lg:col-span-7 space-y-3">
              <div className="relative aspect-4/3 w-full bg-slate-900 rounded-2xl overflow-hidden shadow-inner flex items-center justify-center">
                <img
                  src={listing.images[activeImageIndex] || 'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=1000&q=80'}
                  alt={title}
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />

                {listing.images.length > 1 && (
                  <>
                    <button
                      onClick={() => setActiveImageIndex((prev) => (prev > 0 ? prev - 1 : listing.images.length - 1))}
                      className="absolute start-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-900/60 text-white hover:bg-slate-900 flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setActiveImageIndex((prev) => (prev < listing.images.length - 1 ? prev + 1 : 0))}
                      className="absolute end-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-900/60 text-white hover:bg-slate-900 flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}

                <div className="absolute bottom-3 end-3 bg-slate-950/80 text-white text-xs font-bold px-2.5 py-1 rounded-lg backdrop-blur-xs">
                  {activeImageIndex + 1} / {listing.images.length}
                </div>
              </div>

              {/* Thumbnails list */}
              {listing.images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {listing.images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                        activeImageIndex === idx ? 'border-emerald-600 ring-2 ring-emerald-600/30' : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="thumb" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Price & Contact Sidebar (5 cols) */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 mb-1">
                  {listing.price.toLocaleString(language === 'ar' ? 'ar-MA' : 'fr-FR')}{' '}
                  <span className="text-base text-slate-700 font-bold">
                    {language === 'ar' ? 'درهم' : 'DH'}
                  </span>
                </div>

                {listing.isNegotiable && (
                  <p className="text-xs font-semibold text-emerald-800 bg-emerald-100/70 inline-block px-2.5 py-0.5 rounded-full mb-3">
                    {t.negotiable}
                  </p>
                )}

                <h1 className="text-lg font-bold text-slate-900 leading-snug mb-3">
                  {title}
                </h1>

                <div className="space-y-2 text-xs text-slate-600 border-t border-slate-200 pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">{t.cityLabel}:</span>
                    <span className="font-semibold text-slate-800 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                      {cityName} ({neighborhoodName})
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">{t.condition}:</span>
                    <span className="font-semibold text-slate-800 bg-slate-200/70 px-2 py-0.5 rounded-md">
                      {listing.condition}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">{t.sellerType}:</span>
                    <span className="font-semibold text-slate-800 capitalize">
                      {listing.sellerType === 'professionnel' ? t.proSeller : t.privateSeller}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">{t.views}:</span>
                    <span className="font-semibold text-slate-800 flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5 text-slate-400" />
                      {listing.views} {t.views}
                    </span>
                  </div>
                </div>
              </div>

              {/* Seller & Action Buttons */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3 shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-base">
                    {listing.sellerName.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900">{listing.sellerName}</h4>
                    <p className="text-[11px] text-emerald-700 flex items-center gap-1 font-medium">
                      <CheckCircle className="w-3 h-3" />
                      {language === 'ar' ? 'بائع موثوق بأكادير' : 'Vendeur vérifié Grand Agadir'}
                    </p>
                  </div>
                </div>

                {/* Direct WhatsApp Call to Action */}
                <a
                  href={`https://wa.me/${listing.whatsapp}?text=${encodeURIComponent(
                    language === 'ar'
                      ? `السلام عليكم، أنا مهتم بإعلانك على جوطية أكادير: ${title} (${listing.price} د.م)`
                      : `Bonjour, je vous contacte depuis Joutia Agadir pour votre annonce : ${title} (${listing.price} DH)`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-700/20 cursor-pointer text-sm"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>{language === 'ar' ? 'مراسلة عبر واتساب' : 'Discuter sur WhatsApp'}</span>
                </a>

                {/* Phone reveal button */}
                {phoneRevealed ? (
                  <a
                    href={`tel:${listing.phone}`}
                    className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all text-sm"
                  >
                    <Phone className="w-4 h-4 text-amber-400" />
                    <span>{listing.phone}</span>
                  </a>
                ) : (
                  <button
                    onClick={() => setPhoneRevealed(true)}
                    className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer text-xs"
                  >
                    <Phone className="w-4 h-4 text-slate-500" />
                    <span>{t.showPhone}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Description Section */}
          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200">
            <h3 className="font-extrabold text-base text-slate-900 mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
              {t.descriptionLabel}
            </h3>
            <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-line">
              {description}
            </p>
          </div>

          {/* Safety Advisory Banner */}
          <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200 flex items-start gap-3">
            <ShieldCheck className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 space-y-1">
              <h4 className="font-bold text-sm text-amber-950">{t.safetyTipsTitle}</h4>
              <ul className="list-disc list-inside space-y-1 text-amber-800">
                <li>{t.safetyTip1}</li>
                <li>{t.safetyTip2}</li>
                <li>{t.safetyTip3}</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

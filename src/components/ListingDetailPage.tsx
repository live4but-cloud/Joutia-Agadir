import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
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
  ChevronLeft, 
  ChevronRight,
  Home,
  CheckCircle2,
  Clock,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { Listing, Language, SponsoredBannerConfig } from '../types';
import { translations } from '../i18n/translations';

interface ListingDetailPageProps {
  listing: Listing;
  language: Language;
  onBack: () => void;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onSelectListing: (listing: Listing) => void;
  relatedListings?: Listing[];
  sponsoredBanner?: SponsoredBannerConfig;
}

function normalizeTargetUrl(rawUrl?: string): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('#') || trimmed.startsWith('/') || /^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export const ListingDetailPage: React.FC<ListingDetailPageProps> = ({
  listing,
  language,
  onBack,
  isFavorite,
  onToggleFavorite,
  onSelectListing,
  relatedListings = [],
  sponsoredBanner
}) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [phoneRevealed, setPhoneRevealed] = useState(false);
  const [copied, setCopied] = useState(false);

  const t = translations[language];
  const title = language === 'ar' ? (listing.titleAr || listing.title) : listing.title;
  const description = language === 'ar' ? (listing.descriptionAr || listing.description) : listing.description;
  const cityName = language === 'ar' ? (listing.cityAr || listing.city) : listing.city;
  const neighborhoodName = language === 'ar' ? (listing.neighborhoodAr || listing.neighborhood) : listing.neighborhood;

  // SEO Update: dynamically update document title, meta tags, and JSON-LD schema
  useEffect(() => {
    const formattedPrice = `${listing.price.toLocaleString(language === 'ar' ? 'ar-MA' : 'fr-FR')} ${language === 'ar' ? 'درهم' : 'DH'}`;
    const pageTitle = `${title} - ${formattedPrice} à ${cityName} | Joutia Agadir`;
    document.title = pageTitle;

    // Meta description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    const cleanDesc = description.slice(0, 155).replace(/[\r\n]+/g, ' ');
    metaDesc.setAttribute('content', `${title} à ${cityName}. Prix: ${formattedPrice}. ${cleanDesc}`);

    // OpenGraph Tags
    const updateOrCreateMeta = (property: string, content: string) => {
      let el = document.querySelector(`meta[property="${property}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute('property', property);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    updateOrCreateMeta('og:title', pageTitle);
    updateOrCreateMeta('og:description', `${cleanDesc}...`);
    updateOrCreateMeta('og:type', 'product');
    updateOrCreateMeta('og:url', window.location.href);
    if (listing.images && listing.images[0]) {
      updateOrCreateMeta('og:image', listing.images[0]);
    }

    // Schema.org Structured Data for SEO Rich Snippets
    let scriptTag = document.getElementById('jsonld-listing-schema');
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.id = 'jsonld-listing-schema';
      scriptTag.setAttribute('type', 'application/ld+json');
      document.head.appendChild(scriptTag);
    }

    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: title,
      description: description,
      image: listing.images,
      offers: {
        '@type': 'Offer',
        price: listing.price,
        priceCurrency: 'MAD',
        availability: listing.status === 'active' ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut',
        itemCondition: listing.condition === 'Neuf' ? 'https://schema.org/NewCondition' : 'https://schema.org/UsedCondition',
        seller: {
          '@type': listing.sellerType === 'professionnel' ? 'Organization' : 'Person',
          name: listing.sellerName,
        },
        areaServed: {
          '@type': 'AdministrativeArea',
          name: `${cityName}, Souss-Massa, Maroc`
        }
      }
    };
    scriptTag.textContent = JSON.stringify(jsonLd);

    // Scroll smoothly to top when landing on page
    window.scrollTo({ top: 0, behavior: 'smooth' });

    return () => {
      // Revert base title when exiting
      document.title = 'Joutia Agadir | Petites Annonces Gratuites - جوطية أكادير';
      const schemaEl = document.getElementById('jsonld-listing-schema');
      if (schemaEl) schemaEl.remove();
    };
  }, [listing, language, title, description, cityName]);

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
    <div className="max-w-7xl mx-auto px-4 py-6 w-full space-y-6 animate-in fade-in duration-200">
      {/* Breadcrumb & Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <nav className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 font-medium">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-emerald-700 hover:text-emerald-800 font-bold hover:underline cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>{language === 'ar' ? 'الرئيسية' : 'Accueil'}</span>
          </button>
          <span>/</span>
          <span className="text-slate-600 font-semibold">{cityName}</span>
          <span>/</span>
          <span className="text-slate-900 font-bold max-w-[200px] sm:max-w-xs truncate" title={title}>
            {title}
          </span>
        </nav>

        <div className="flex items-center gap-2">
          {/* Back button */}
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 text-xs font-bold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{language === 'ar' ? 'رجوع للإعلانات' : 'Toutes les annonces'}</span>
          </button>

          {/* Favorite */}
          <button
            onClick={() => onToggleFavorite(listing.id)}
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              isFavorite
                ? 'bg-rose-50 border-rose-200 text-rose-600'
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
            title={isFavorite ? t.removeFavorite : t.addFavorite}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-600' : ''}`} />
          </button>

          {/* Share */}
          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 text-xs font-bold transition-colors cursor-pointer"
            title="Partager le lien SEO"
          >
            {copied ? (
              <>
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span className="text-emerald-600">{language === 'ar' ? 'تم النسخ!' : 'Copié !'}</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" />
                <span>{language === 'ar' ? 'مشاركة الرابط' : 'Partager'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Grid: Gallery & Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Images, Details, Description */}
        <div className="lg:col-span-8 space-y-6">
          {/* Main Showcase Gallery */}
          <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-6 shadow-xs space-y-4">
            <div className="relative aspect-16/10 w-full bg-slate-950 rounded-2xl overflow-hidden shadow-inner flex items-center justify-center">
              <img
                src={listing.images[activeImageIndex] || 'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=1200&q=80'}
                alt={title}
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />

              {listing.isFeatured && (
                <div className="absolute top-4 start-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-extrabold px-3 py-1 rounded-lg shadow-md flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{language === 'ar' ? 'إعلان مميز' : 'Annonce à la une'}</span>
                </div>
              )}

              {listing.status === 'sold' && (
                <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center">
                  <span className="bg-rose-600 text-white font-extrabold text-sm px-4 py-1.5 rounded-full uppercase tracking-wider shadow-lg">
                    {t.soldBadge}
                  </span>
                </div>
              )}

              {listing.images.length > 1 && (
                <>
                  <button
                    onClick={() => setActiveImageIndex((prev) => (prev > 0 ? prev - 1 : listing.images.length - 1))}
                    className="absolute start-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-slate-900/70 text-white hover:bg-slate-900 flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer shadow-lg"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    onClick={() => setActiveImageIndex((prev) => (prev < listing.images.length - 1 ? prev + 1 : 0))}
                    className="absolute end-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-slate-900/70 text-white hover:bg-slate-900 flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer shadow-lg"
                    aria-label="Next image"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}

              <div className="absolute bottom-3 end-3 bg-slate-950/80 text-white text-xs font-bold px-3 py-1 rounded-lg backdrop-blur-xs">
                {activeImageIndex + 1} / {listing.images.length}
              </div>
            </div>

            {/* Thumbnails */}
            {listing.images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {listing.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                      activeImageIndex === idx ? 'border-emerald-600 ring-2 ring-emerald-600/30' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt={`${title} thumb ${idx}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Description Section */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4">
            <h2 className="font-extrabold text-lg sm:text-xl text-slate-900 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
              {t.descriptionLabel}
            </h2>
            <div className="text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-line border-t border-slate-100 pt-4">
              {description}
            </div>
          </div>

          {/* Admin-Controlled Custom Sponsored Banner (shown only when enabled) */}
          {sponsoredBanner?.enabled && (sponsoredBanner.imageUrl || sponsoredBanner.title) && (() => {
            const href = normalizeTargetUrl(sponsoredBanner.targetUrl);
            const label = sponsoredBanner.title || t.sponsored;
            const content = (
              <div className="bg-white rounded-3xl border border-amber-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow group">
                <div className="flex items-center justify-between px-4 py-2.5 bg-amber-50/70 border-b border-amber-100">
                  <span className="bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
                    {label}
                  </span>
                  {href && (
                    <span className="text-[11px] font-semibold text-amber-800 flex items-center gap-1 group-hover:underline">
                      <span>{language === 'ar' ? 'زيارة الرابط' : 'Découvrir'}</span>
                      <ExternalLink className="w-3 h-3" />
                    </span>
                  )}
                </div>
                {sponsoredBanner.imageUrl && (
                  <div className="w-full max-h-72 overflow-hidden bg-slate-100">
                    <img
                      src={sponsoredBanner.imageUrl}
                      alt={label}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}
              </div>
            );

            return href ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                {content}
              </a>
            ) : (
              content
            );
          })()}

          {/* Safety Advisory Banner */}
          <div className="bg-amber-50 rounded-3xl p-5 border border-amber-200 flex items-start gap-4">
            <ShieldCheck className="w-7 h-7 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-amber-950 space-y-1.5">
              <h3 className="font-bold text-sm sm:text-base text-amber-950">{t.safetyTipsTitle}</h3>
              <ul className="list-disc list-inside space-y-1 text-amber-900">
                <li>{t.safetyTip1}</li>
                <li>{t.safetyTip2}</li>
                <li>{t.safetyTip3}</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Right Column (4 cols): Sticky Price, Details, Seller Contact */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-5 sticky top-20">
            {/* Price Badge */}
            <div>
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                {language === 'ar' ? 'السعر المطلوب' : 'Prix demandé'}
              </div>
              <div className="text-3xl sm:text-4xl font-black text-emerald-700 tracking-tight">
                {listing.price.toLocaleString(language === 'ar' ? 'ar-MA' : 'fr-FR')}{' '}
                <span className="text-lg text-slate-700 font-bold">
                  {language === 'ar' ? 'درهم' : 'DH'}
                </span>
              </div>
              {listing.isNegotiable && (
                <span className="inline-block mt-2 text-xs font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
                  {t.negotiable}
                </span>
              )}
            </div>

            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
              {title}
            </h1>

            {/* Quick Specs List */}
            <div className="space-y-3 text-xs sm:text-sm text-slate-600 border-t border-b border-slate-100 py-4">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">{t.cityLabel}:</span>
                <span className="font-bold text-slate-800 flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-emerald-600" />
                  {cityName} ({neighborhoodName})
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">{t.condition}:</span>
                <span className="font-bold text-slate-800 bg-slate-100 px-2.5 py-0.5 rounded-md">
                  {listing.condition}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">{t.sellerType}:</span>
                <span className="font-bold text-slate-800 capitalize">
                  {listing.sellerType === 'professionnel' ? t.proSeller : t.privateSeller}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">{language === 'ar' ? 'تاريخ النشر' : 'Date de publication'}:</span>
                <span className="font-medium text-slate-700 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  {listing.date}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">{t.views}:</span>
                <span className="font-medium text-slate-700 flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5 text-slate-400" />
                  {listing.views} {t.views}
                </span>
              </div>
            </div>

            {/* Seller profile */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-black flex items-center justify-center text-lg shadow-sm">
                  {listing.sellerName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{listing.sellerName}</h3>
                  <p className="text-xs text-emerald-700 flex items-center gap-1 font-semibold">
                    <CheckCircle className="w-3.5 h-3.5" />
                    {language === 'ar' ? 'بائع موثوق بسوس ماسة' : 'Vendeur vérifié Grand Agadir'}
                  </p>
                </div>
              </div>

              {/* Direct WhatsApp Action */}
              <a
                href={`https://wa.me/${listing.whatsapp}?text=${encodeURIComponent(
                  language === 'ar'
                    ? `السلام عليكم، أنا مهتم بإعلانك على جوطية أكادير: ${title} (${listing.price} د.م) - الرابط: ${window.location.href}`
                    : `Bonjour, je vous contacte depuis Joutia Agadir pour votre annonce : ${title} (${listing.price} DH) - Lien : ${window.location.href}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-2xl flex items-center justify-center gap-2.5 transition-all shadow-md shadow-emerald-700/20 cursor-pointer text-sm"
              >
                <MessageCircle className="w-5 h-5" />
                <span>{language === 'ar' ? 'مراسلة عبر واتساب' : 'Contacter sur WhatsApp'}</span>
              </a>

              {/* Phone Reveal Button */}
              {phoneRevealed ? (
                <a
                  href={`tel:${listing.phone}`}
                  className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-extrabold rounded-2xl flex items-center justify-center gap-2 transition-all text-sm shadow-xs"
                >
                  <Phone className="w-4 h-4 text-amber-400" />
                  <span>{listing.phone}</span>
                </a>
              ) : (
                <button
                  onClick={() => setPhoneRevealed(true)}
                  className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold rounded-2xl flex items-center justify-center gap-2 transition-all cursor-pointer text-xs sm:text-sm"
                >
                  <Phone className="w-4 h-4 text-slate-500" />
                  <span>{t.showPhone}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related listings in same city/category */}
      {relatedListings.length > 0 && (
        <div className="pt-8 border-t border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
              {language === 'ar' ? 'إعلانات مشابهة في نفس المنطقة' : 'Annonces similaires dans la région'}
            </h2>
            <button
              onClick={onBack}
              className="text-xs sm:text-sm text-emerald-700 font-bold hover:underline cursor-pointer"
            >
              {language === 'ar' ? 'مشاهدة الكل' : 'Voir tout'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {relatedListings.slice(0, 4).map((rel) => (
              <div
                key={rel.id}
                onClick={() => onSelectListing(rel)}
                className="bg-white rounded-2xl border border-slate-200 p-3 shadow-xs hover:shadow-md transition-all cursor-pointer group"
              >
                <div className="aspect-4/3 rounded-xl overflow-hidden bg-slate-100 mb-2.5">
                  <img
                    src={rel.images[0] || 'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=400&q=80'}
                    alt={rel.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="text-emerald-700 font-extrabold text-sm mb-1">
                  {rel.price.toLocaleString(language === 'ar' ? 'ar-MA' : 'fr-FR')} {language === 'ar' ? 'درهم' : 'DH'}
                </div>
                <h3 className="font-bold text-xs text-slate-900 line-clamp-1 group-hover:text-emerald-700 transition-colors">
                  {language === 'ar' ? (rel.titleAr || rel.title) : rel.title}
                </h3>
                <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-emerald-600" />
                  {rel.city}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

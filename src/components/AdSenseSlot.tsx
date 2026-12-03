import React, { useState } from 'react';
import { Info, Sparkles, ExternalLink } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../i18n/translations';

interface AdSenseSlotProps {
  type: 'leaderboard' | 'sidebar' | 'infeed';
  language: Language;
  slotId?: string;
  showAdSlots?: boolean;
}

export const AdSenseSlot: React.FC<AdSenseSlotProps> = ({
  type,
  language,
  slotId = 'ca-pub-789456123000',
  showAdSlots = false
}) => {
  const [showDetails, setShowDetails] = useState(false);
  const t = translations[language];

  if (!showAdSlots) {
    return null;
  }

  if (type === 'leaderboard') {
    return (
      <div className="w-full max-w-7xl mx-auto my-4 px-4">
        <div className="relative border border-dashed border-amber-300/80 bg-gradient-to-r from-amber-50/70 via-orange-50/50 to-amber-50/70 rounded-xl p-3 text-center overflow-hidden shadow-xs">
          <div className="flex items-center justify-between text-xs text-amber-800/80 font-medium mb-1.5 px-2">
            <span className="flex items-center gap-1.5 uppercase tracking-wider font-semibold">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
              {t.adSenseNotice}
            </span>
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="text-[11px] text-amber-700 hover:text-amber-900 underline flex items-center gap-1 cursor-pointer"
            >
              <Info className="w-3 h-3" />
              {showDetails ? 'Masquer détails' : 'Format 728x90 Leaderboard'}
            </button>
          </div>

          <div className="min-h-[72px] sm:min-h-[86px] flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-2 bg-white/90 rounded-lg border border-amber-150">
            <div className="flex items-center gap-3 text-start">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-amber-500 to-orange-500 text-white flex items-center justify-center font-bold text-lg shrink-0 shadow-xs">
                S
              </div>
              <div>
                <p className="font-bold text-slate-800 text-sm sm:text-base">
                  {language === 'ar' 
                    ? 'عروض سوس ماسة الكبرى | تخفيضات حصرية في أكادير وإنزكان'
                    : 'Offres Exclusives Souss-Massa | Services & Équipements Agadir'}
                </p>
                <p className="text-xs text-slate-500">
                  {language === 'ar'
                    ? 'إعلانات جوجل المعتمدة - المساحة المخصصة للإشهار الرقمي'
                    : 'Emplacement publicitaire réactif Google AdSense pour le Grand Agadir'}
                </p>
              </div>
            </div>

            <a
              href="#adsense-sponsor"
              onClick={(e) => e.preventDefault()}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg shrink-0 transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <span>{language === 'ar' ? 'اكتشف العرض' : 'En savoir plus'}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {showDetails && (
            <div className="mt-2 text-[11px] text-slate-600 bg-amber-100/50 rounded-md p-2 text-start flex items-center justify-between">
              <span>Google AdSense Slot ID: <code className="font-mono text-amber-900">{slotId}-header</code> (Leaderboard Responsive)</span>
              <span className="text-amber-800 font-medium">Auto-Ad Ready</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (type === 'sidebar') {
    return (
      <div className="w-full border border-dashed border-sky-300 bg-gradient-to-b from-sky-50/70 to-indigo-50/50 rounded-xl p-3 text-center overflow-hidden shadow-xs mb-6">
        <div className="flex items-center justify-between text-[11px] text-sky-800 font-semibold mb-2">
          <span className="flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-sky-600" />
            {t.adSenseNotice}
          </span>
          <span className="text-[10px] bg-sky-150 text-sky-800 px-1.5 py-0.5 rounded font-mono">300x250</span>
        </div>

        <div className="bg-white/95 rounded-lg p-4 border border-sky-150 flex flex-col items-center justify-center text-center gap-3">
          <div className="w-12 h-12 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-slate-800">
              {language === 'ar' ? 'فضاء تجاري بأكادير' : 'Espace Publicitaire'}
            </h4>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              {language === 'ar'
                ? 'وصل منتوجك لآلاف الزبناء يومياً في أكادير وسوس'
                : 'Mettez en avant votre marque auprès de milliers d\'acheteurs locaux'}
            </p>
          </div>

          <div className="w-full pt-1 border-t border-slate-100">
            <span className="text-[10px] text-slate-400 font-mono block">
              Slot ID: {slotId}-side
            </span>
          </div>
        </div>
      </div>
    );
  }

  // In-Feed Native Ad
  return (
    <div className="bg-gradient-to-br from-amber-50/80 via-white to-orange-50/70 rounded-2xl border border-dashed border-amber-300 p-4 flex flex-col justify-between shadow-xs hover:shadow-md transition-shadow relative overflow-hidden">
      <div className="flex items-center justify-between text-[11px] font-semibold text-amber-800 mb-2">
        <span className="bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
          {t.sponsored}
        </span>
        <span className="text-slate-400 text-[10px]">Google AdSense</span>
      </div>

      <div className="space-y-2">
        <div className="h-32 w-full rounded-xl overflow-hidden bg-slate-100 relative group">
          <img
            src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=600&q=80"
            alt="Sponsored property Agadir"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            referrerPolicy="no-referrer"
          />
          <div className="absolute top-2 start-2 bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
            {language === 'ar' ? 'شريك معتمد' : 'Partenaire'}
          </div>
        </div>

        <h4 className="font-bold text-slate-800 text-sm line-clamp-2">
          {language === 'ar'
            ? 'مشاريع سكنية وعقارية جديدة في باي تغازوت وأكادير مارينا'
            : 'Nouvelles Résidences & Investissements Immobiliers Agadir Bay'}
        </h4>

        <p className="text-xs text-slate-600 line-clamp-2">
          {language === 'ar'
            ? 'اكتشف الشقق الفاخرة المتاحة للبيع والتسليم الفوري مع تسهيلات في الدفع.'
            : 'Découvrez les appartements neufs avec vue sur mer et facilités de paiement.'}
        </p>
      </div>

      <div className="mt-4 pt-3 border-t border-amber-200/60 flex items-center justify-between">
        <span className="text-xs font-bold text-amber-700">
          {language === 'ar' ? 'عروض خاصة' : 'Offres Spéciales'}
        </span>
        <button
          onClick={() => alert(language === 'ar' ? 'هذه مساحة إعلانية تجريبية لـ Google AdSense' : 'Ceci est un emplacement de démonstration Google AdSense.')}
          className="text-xs font-semibold text-slate-800 hover:text-amber-700 flex items-center gap-1 cursor-pointer"
        >
          <span>{language === 'ar' ? 'زيارة الموقع' : 'Visiter'}</span>
          <ExternalLink className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};

import React from 'react';
import { Search, MapPin, Tag, Sparkles } from 'lucide-react';
import { Language, CityZone, Category, TopBannerConfig } from '../types';
import { translations } from '../i18n/translations';
import { TopAnnouncementBanner } from './TopAnnouncementBanner';

interface HeroSearchProps {
  language: Language;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCity: string;
  onCityChange: (city: string) => void;
  selectedCategory: string;
  onCategoryChange: (cat: string) => void;
  cities: CityZone[];
  categories: Category[];
  totalAdsCount: number;
  topBanner?: TopBannerConfig;
}

export const HeroSearch: React.FC<HeroSearchProps> = ({
  language,
  searchQuery,
  onSearchChange,
  selectedCity,
  onCityChange,
  selectedCategory,
  onCategoryChange,
  cities,
  categories,
  totalAdsCount,
  topBanner
}) => {
  const t = translations[language];

  return (
    <div className="relative bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white pt-8 pb-10 px-4 overflow-hidden">
      {/* Decorative background lights */}
      <div className="absolute top-0 start-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 end-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-5xl mx-auto relative z-10 text-center">
        {/* Top Announcement Banner configured from Admin Dashboard (placed above the hero badge) */}
        {topBanner && topBanner.enabled && (
          <TopAnnouncementBanner banner={topBanner} language={language} />
        )}

        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3.5 py-1 rounded-full text-xs font-semibold mb-4 backdrop-blur-xs">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>
            {language === 'ar'
              ? 'المنصة الأولى للإعلانات المبوبة بسوس ماسة'
              : 'La 1ère plateforme de petites annonces à Agadir & Souss'}
          </span>
        </div>

        {/* Hero Title */}
        <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-3">
          {language === 'ar' ? (
            <>
              بيع واشري فـ <span className="text-emerald-400">أكادير الكبير</span> بكل سهولة وأمان
            </>
          ) : (
            <>
              Achetez et Vendez au <span className="text-emerald-400">Grand Agadir</span>
            </>
          )}
        </h1>

        <p className="text-slate-300 text-sm sm:text-base max-w-2xl mx-auto mb-6">
          {t.siteTagline} — {totalAdsCount} {t.statsTotalAds}
        </p>

        {/* Search Input Bar */}
        <div className="bg-white p-2 rounded-2xl shadow-xl shadow-slate-950/40 max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-2 text-slate-800">
          {/* Keywords input */}
          <div className="flex items-center gap-2.5 px-3 py-2 w-full md:flex-1">
            <Search className="w-5 h-5 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </div>

          <div className="h-6 w-px bg-slate-200 hidden md:block"></div>

          {/* City Selector */}
          <div className="flex items-center gap-2 px-3 py-2 w-full md:w-56 border-t md:border-t-0 border-slate-100">
            <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
            <select
              value={selectedCity}
              onChange={(e) => onCityChange(e.target.value)}
              className="w-full bg-transparent text-xs sm:text-sm font-medium text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="all">{t.allCities}</option>
              {cities.map((city) => (
                <option key={city.id} value={city.nameFr}>
                  {language === 'ar' ? city.nameAr : city.nameFr}
                </option>
              ))}
            </select>
          </div>

          <div className="h-6 w-px bg-slate-200 hidden md:block"></div>

          {/* Category Selector */}
          <div className="flex items-center gap-2 px-3 py-2 w-full md:w-52 border-t md:border-t-0 border-slate-100">
            <Tag className="w-4 h-4 text-amber-500 shrink-0" />
            <select
              value={selectedCategory}
              onChange={(e) => onCategoryChange(e.target.value)}
              className="w-full bg-transparent text-xs sm:text-sm font-medium text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="all">{t.allCategories}</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {language === 'ar' ? cat.nameAr : cat.nameFr}
                </option>
              ))}
            </select>
          </div>

          {/* Search Button */}
          <button
            onClick={() => {
              const resultsElement = document.getElementById('listings-grid');
              resultsElement?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="w-full md:w-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl transition-colors shrink-0 cursor-pointer shadow-md flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" />
            <span>{t.searchBtn}</span>
          </button>
        </div>

        {/* Quick Area Filter Pills (Agadir, Inezgane, Dcheira, Ait Melloul, Taghazout, Tikiouine) */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mt-5 text-xs">
          <span className="text-slate-400 font-medium me-1">
            {language === 'ar' ? 'المناطق الأكثر طلباً:' : 'Villes & Communes :'}
          </span>
          <button
            onClick={() => onCityChange('all')}
            className={`px-3 py-1 rounded-full transition-all cursor-pointer font-medium ${
              selectedCity === 'all'
                ? 'bg-emerald-500 text-white font-bold'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 border border-slate-700'
            }`}
          >
            {t.allCities}
          </button>
          {cities.map((city) => (
            <button
              key={city.id}
              onClick={() => onCityChange(city.nameFr)}
              className={`px-3 py-1 rounded-full transition-all cursor-pointer font-medium ${
                selectedCity.toLowerCase() === city.nameFr.toLowerCase()
                  ? 'bg-emerald-500 text-white font-bold'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 border border-slate-700'
              }`}
            >
              {language === 'ar' ? city.nameAr : city.nameFr}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { PlusCircle, Heart, User, MapPin, Globe, Store, DollarSign, LogIn } from 'lucide-react';
import { Language, UserProfile } from '../types';
import { translations } from '../i18n/translations';

interface NavbarProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onOpenPostAd: () => void;
  onOpenDashboard: (tab?: 'ads' | 'favorites' | 'profile') => void;
  onOpenAuth?: (mode: 'login' | 'register') => void;
  currentUser?: UserProfile | null;
  onOpenAdmin?: () => void;
  favoriteCount: number;
  selectedCity: string;
  onSelectCity: (city: string) => void;
  onGoHome?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  language,
  onLanguageChange,
  onOpenPostAd,
  onOpenDashboard,
  onOpenAuth,
  currentUser,
  onOpenAdmin,
  favoriteCount,
  selectedCity,
  onSelectCity,
  onGoHome
}) => {
  const t = translations[language];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      {/* Top Bar for Region & Fast Links */}
      <div className="bg-slate-900 text-slate-300 text-xs py-1.5 px-4 hidden sm:block">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-emerald-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              {language === 'ar' ? 'أكادير الكبير - سوس ماسة' : 'Grand Agadir - Souss-Massa'}
            </span>
            <span className="text-slate-500">|</span>
            <span className="text-slate-300">
              {language === 'ar' ? 'أكثر من 1,500 إعلان مباشر' : '+1,500 annonces vérifiées'}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              <span>Agadir • Inezgane • Dcheira • Aït Melloul • Taghazout</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <div 
          onClick={() => {
            if (onGoHome) {
              onGoHome();
            } else {
              onSelectCity('all');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          className="flex items-center gap-2.5 cursor-pointer select-none group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-600 to-amber-500 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
            <Store className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-xl tracking-tight text-slate-900 group-hover:text-emerald-700 transition-colors">
                Joutia<span className="text-emerald-600 font-black">Agadir</span>
              </span>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded-full">
                MA
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium leading-none">
              {language === 'ar' ? 'جوطية أكادير الرقمية' : 'Petites Annonces Souss'}
            </p>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Language Switcher */}
          <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200 text-xs font-semibold">
            <button
              onClick={() => onLanguageChange('fr')}
              className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                language === 'fr'
                  ? 'bg-white text-slate-900 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Passer en Français"
            >
              FR
            </button>
            <button
              onClick={() => onLanguageChange('ar')}
              className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                language === 'ar'
                  ? 'bg-white text-emerald-800 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="التحويل للغة العربية مع دعم RTL"
            >
              العربية
            </button>
          </div>

          {/* Saved Favorites */}
          <button
            onClick={() => onOpenDashboard('favorites')}
            className="relative p-2 text-slate-700 hover:text-rose-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            title={t.favorites}
            aria-label="Favorites"
          >
            <Heart className="w-5 h-5" />
            {favoriteCount > 0 && (
              <span className="absolute -top-1 -end-1 w-5 h-5 bg-rose-500 text-white text-[11px] font-bold rounded-full flex items-center justify-center shadow-xs">
                {favoriteCount}
              </span>
            )}
          </button>

          {/* User Account / Mon Compte Button */}
          {currentUser ? (
            <button
              onClick={() => onOpenDashboard('profile')}
              className="flex items-center gap-2 px-3 py-2 text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-xl text-xs font-bold transition-colors cursor-pointer border border-emerald-200"
              title={language === 'ar' ? 'حسابي الشخصي' : 'Mon Compte'}
            >
              <div className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-black">
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
              <span className="hidden sm:inline max-w-[100px] truncate">{currentUser.name}</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onOpenAuth ? onOpenAuth('login') : onOpenDashboard('profile')}
                className="hidden sm:flex items-center gap-1.5 px-3 py-2 text-slate-700 hover:bg-slate-100 rounded-xl text-xs font-bold transition-colors cursor-pointer border border-slate-200"
                title={language === 'ar' ? 'تسجيل الدخول' : 'Connexion'}
              >
                <User className="w-4 h-4 text-emerald-600" />
                <span>{language === 'ar' ? 'دخول / حسابي' : 'Mon Compte'}</span>
              </button>
            </div>
          )}

          {/* Admin Master Dashboard button */}
          {onOpenAdmin && (
            <button
              onClick={onOpenAdmin}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-slate-700 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold transition-colors cursor-pointer border border-slate-200 shadow-2xs"
              title={language === 'ar' ? 'لوحة تحكم الإدارة (المدن، الإعلانات، AdSense)' : 'Tableau de bord Administrateur'}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="hidden md:inline">{language === 'ar' ? 'لوحة الإدارة' : 'Admin'}</span>
            </button>
          )}

          {/* Post Free Ad CTA Button */}
          <button
            onClick={onOpenPostAd}
            className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-md shadow-emerald-700/20 hover:shadow-lg transition-all cursor-pointer group"
          >
            <PlusCircle className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
            <span className="tracking-tight">{t.postAdBtn}</span>
          </button>
        </div>
      </div>
    </header>
  );
};

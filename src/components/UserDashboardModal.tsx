import React, { useState } from 'react';
import { 
  X, 
  User, 
  Tag, 
  Heart, 
  Eye, 
  Trash2, 
  CheckCircle2, 
  Sparkles, 
  ExternalLink, 
  PlusCircle,
  LogOut,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  Edit3,
  LogIn,
  UserPlus
} from 'lucide-react';
import { Listing, Language, UserProfile } from '../types';
import { translations } from '../i18n/translations';
import { authFetch } from '../utils/auth';

interface UserDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  initialTab?: 'ads' | 'favorites' | 'profile';
  currentUser: UserProfile | null;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onLogout: () => void;
  onUpdateUser: (updated: UserProfile) => void;
  userListings: Listing[];
  favoriteListings: Listing[];
  onDeleteListing: (id: string) => void;
  onToggleListingStatus: (id: string, newStatus: 'active' | 'sold') => void;
  onSelectListing: (listing: Listing) => void;
  onOpenPostAd: () => void;
}

export const UserDashboardModal: React.FC<UserDashboardModalProps> = ({
  isOpen,
  onClose,
  language,
  initialTab = 'ads',
  currentUser,
  onOpenAuth,
  onLogout,
  onUpdateUser,
  userListings,
  favoriteListings,
  onDeleteListing,
  onToggleListingStatus,
  onSelectListing,
  onOpenPostAd
}) => {
  const [activeTab, setActiveTab] = useState<'ads' | 'favorites' | 'profile'>(initialTab);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState(currentUser?.name || '');
  const [editPhone, setEditPhone] = useState(currentUser?.phone || '');
  const [editCity, setEditCity] = useState(currentUser?.city || 'Agadir Ville');

  const t = translations[language];

  if (!isOpen) return null;

  const totalViews = userListings.reduce((sum, l) => sum + l.views, 0);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    try {
      const res = await authFetch(`/api/auth/profile/${currentUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editName,
          phone: editPhone,
          city: editCity
        })
      });

      const data = await res.json();
      if (data.success && data.user) {
        onUpdateUser(data.user);
        setIsEditingProfile(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div 
        className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden my-6 max-h-[92vh] flex flex-col relative animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-white sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-black flex items-center justify-center text-lg shadow-sm">
              {currentUser ? currentUser.name.charAt(0).toUpperCase() : <User className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-slate-900">
                  {currentUser ? currentUser.name : (language === 'ar' ? 'حسابي' : 'Mon Compte')}
                </h2>
                {currentUser && (
                  <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full capitalize">
                    {currentUser.sellerType === 'professionnel' ? 'Pro' : 'Particulier'}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">
                {currentUser 
                  ? currentUser.email
                  : (language === 'ar' ? 'سجل الدخول لإدارة إعلاناتك ومفضلتك' : 'Connectez-vous pour gérer vos annonces et favoris')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {currentUser ? (
              <button
                onClick={onLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold transition-colors cursor-pointer"
                title="Déconnexion"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{language === 'ar' ? 'خروج' : 'Déconnexion'}</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onOpenAuth('login')}
                  className="px-3 py-1.5 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 text-xs font-bold transition-colors cursor-pointer"
                >
                  {language === 'ar' ? 'دخول' : 'Connexion'}
                </button>
                <button
                  onClick={() => onOpenAuth('register')}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-bold transition-colors cursor-pointer"
                >
                  {language === 'ar' ? 'تسجيل' : 'Inscription'}
                </button>
              </div>
            )}

            <button
              onClick={onClose}
              className="p-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Not Logged In Banner */}
        {!currentUser && (
          <div className="bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-amber-500/10 border-b border-emerald-100 p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-center sm:text-start">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900">
                  {language === 'ar' ? 'هل تمتلك حساباً على جوطية أكادير؟' : 'Avez-vous un compte Joutia Agadir ?'}
                </h3>
                <p className="text-xs text-slate-600">
                  {language === 'ar'
                    ? 'سجّل الدخول لتتمكن من تعديل إعلاناتك، متابعة المشاهدات، وحفظ الإعلانات المفضلة.'
                    : 'Connectez-vous pour retrouver vos annonces déposées, suivre vos statistiques et synchroniser vos favoris.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => onOpenAuth('login')}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'تسجيل الدخول' : 'Se Connecter'}</span>
              </button>
              <button
                onClick={() => onOpenAuth('register')}
                className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'حساب جديد' : 'Créer un compte'}</span>
              </button>
            </div>
          </div>
        )}

        {/* User Summary Stats */}
        <div className="grid grid-cols-3 gap-3 p-4 sm:p-6 bg-slate-50 border-b border-slate-100">
          <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200 shadow-xs">
            <div className="text-xs text-slate-500 font-medium">{t.myAds}</div>
            <div className="text-xl sm:text-2xl font-black text-emerald-700 mt-1">
              {userListings.length}
            </div>
          </div>

          <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200 shadow-xs">
            <div className="text-xs text-slate-500 font-medium">{t.totalViews}</div>
            <div className="text-xl sm:text-2xl font-black text-blue-600 mt-1">
              {totalViews}
            </div>
          </div>

          <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200 shadow-xs">
            <div className="text-xs text-slate-500 font-medium">{t.favorites}</div>
            <div className="text-xl sm:text-2xl font-black text-rose-600 mt-1">
              {favoriteListings.length}
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 px-6">
          <button
            onClick={() => setActiveTab('ads')}
            className={`py-3 px-4 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'ads'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Tag className="w-4 h-4" />
            <span>{t.myAds} ({userListings.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('favorites')}
            className={`py-3 px-4 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'favorites'
                ? 'border-rose-600 text-rose-600'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Heart className="w-4 h-4" />
            <span>{t.favorites} ({favoriteListings.length})</span>
          </button>

          {currentUser && (
            <button
              onClick={() => setActiveTab('profile')}
              className={`py-3 px-4 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'profile'
                  ? 'border-emerald-600 text-emerald-700'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              <User className="w-4 h-4" />
              <span>{language === 'ar' ? 'معلومات حسابي' : 'Profil & Coordonnées'}</span>
            </button>
          )}
        </div>

        {/* Tab Contents */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4">
          {/* ADS TAB */}
          {activeTab === 'ads' && (
            <div>
              {userListings.length === 0 ? (
                <div className="text-center py-12 space-y-3">
                  <Tag className="w-12 h-12 text-slate-300 mx-auto" />
                  <p className="text-sm font-bold text-slate-700">
                    {language === 'ar' ? 'لم تقم بنشر أي إعلان بعد' : 'Vous n\'avez pas encore déposé d\'annonce.'}
                  </p>
                  <button
                    onClick={() => {
                      onClose();
                      onOpenPostAd();
                    }}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs inline-flex items-center gap-2 cursor-pointer"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>{t.postAdBtn}</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {userListings.map((ad) => {
                    const isSold = ad.status === 'sold';
                    return (
                      <div
                        key={ad.id}
                        className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-slate-300 transition-colors shadow-xs"
                      >
                        <div
                          onClick={() => {
                            onClose();
                            onSelectListing(ad);
                          }}
                          className="flex items-center gap-3 cursor-pointer group flex-1"
                        >
                          <img
                            src={ad.images[0] || 'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=200&q=80'}
                            alt={ad.title}
                            className="w-16 h-16 rounded-xl object-cover shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${
                                  isSold
                                    ? 'bg-rose-100 text-rose-800'
                                    : 'bg-emerald-100 text-emerald-800'
                                }`}
                              >
                                {isSold ? t.soldBadge : t.activeBadge}
                              </span>
                              <span className="text-xs text-slate-400 font-medium">
                                {ad.city}
                              </span>
                            </div>
                            <h4 className="font-bold text-sm text-slate-900 group-hover:text-emerald-700 transition-colors mt-0.5 line-clamp-1">
                              {language === 'ar' ? (ad.titleAr || ad.title) : ad.title}
                            </h4>
                            <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                              <span className="font-extrabold text-emerald-700">
                                {ad.price.toLocaleString(language === 'ar' ? 'ar-MA' : 'fr-FR')} DH
                              </span>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                <Eye className="w-3 h-3 text-slate-400" />
                                {ad.views}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 self-end sm:self-center">
                          <button
                            onClick={() => onToggleListingStatus(ad.id, isSold ? 'active' : 'sold')}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                              isSold
                                ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                                : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            }`}
                          >
                            {isSold ? t.activeBadge : t.markSold}
                          </button>

                          <button
                            onClick={() => onDeleteListing(ad.id)}
                            className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer border border-rose-200"
                            title={t.deleteAd}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* FAVORITES TAB */}
          {activeTab === 'favorites' && (
            <div>
              {favoriteListings.length === 0 ? (
                <div className="text-center py-12 space-y-2">
                  <Heart className="w-12 h-12 text-slate-300 mx-auto" />
                  <p className="text-sm font-bold text-slate-700">
                    {language === 'ar' ? 'لا توجد أي إعلانات في المفضلة' : 'Aucune annonce sauvegardée dans vos favoris.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {favoriteListings.map((fav) => (
                    <div
                      key={fav.id}
                      onClick={() => {
                        onClose();
                        onSelectListing(fav);
                      }}
                      className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200 flex items-center justify-between gap-3 hover:border-slate-300 transition-colors shadow-xs cursor-pointer group"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={fav.images[0] || 'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=200&q=80'}
                          alt={fav.title}
                          className="w-14 h-14 rounded-xl object-cover shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <h4 className="font-bold text-sm text-slate-900 group-hover:text-emerald-700 transition-colors line-clamp-1">
                            {language === 'ar' ? (fav.titleAr || fav.title) : fav.title}
                          </h4>
                          <div className="text-xs font-bold text-emerald-700 mt-0.5">
                            {fav.price.toLocaleString(language === 'ar' ? 'ar-MA' : 'fr-FR')} DH
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {fav.city} ({fav.neighborhood})
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectListing(fav);
                          onClose();
                        }}
                        className="p-2 text-slate-400 hover:text-emerald-700 cursor-pointer"
                        title="Voir l'annonce"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PROFILE TAB */}
          {activeTab === 'profile' && currentUser && (
            <div className="space-y-6">
              {isEditingProfile ? (
                <form onSubmit={handleSaveProfile} className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
                  <h3 className="font-extrabold text-sm text-slate-900">
                    {language === 'ar' ? 'تعديل البيانات الشخصية' : 'Modifier mes coordonnées'}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {language === 'ar' ? 'الاسم' : 'Nom'}
                      </label>
                      <input
                        type="text"
                        required
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {language === 'ar' ? 'الهاتف' : 'Téléphone'}
                      </label>
                      <input
                        type="tel"
                        required
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {language === 'ar' ? 'المدينة' : 'Ville'}
                      </label>
                      <input
                        type="text"
                        required
                        value={editCity}
                        onChange={(e) => setEditCity(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="submit"
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
                    >
                      {language === 'ar' ? 'حفظ التعديلات' : 'Enregistrer'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditingProfile(false)}
                      className="px-4 py-2 border border-slate-200 bg-white text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-50 cursor-pointer"
                    >
                      {language === 'ar' ? 'إلغاء' : 'Annuler'}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                    <div>
                      <h3 className="font-extrabold text-base text-slate-900">{currentUser.name}</h3>
                      <p className="text-xs text-slate-500">
                        {language === 'ar' ? 'عضو منذ' : 'Membre depuis'} {currentUser.memberSince}
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setEditName(currentUser.name);
                        setEditPhone(currentUser.phone);
                        setEditCity(currentUser.city);
                        setIsEditingProfile(true);
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl text-xs font-bold text-slate-800 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? 'تعديل' : 'Modifier'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="flex items-center gap-2.5 text-slate-700 bg-white p-3 rounded-xl border border-slate-100">
                      <Mail className="w-4 h-4 text-emerald-600" />
                      <div>
                        <div className="text-[10px] text-slate-400 font-medium">Email</div>
                        <div className="font-bold">{currentUser.email}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 text-slate-700 bg-white p-3 rounded-xl border border-slate-100">
                      <Phone className="w-4 h-4 text-emerald-600" />
                      <div>
                        <div className="text-[10px] text-slate-400 font-medium">{language === 'ar' ? 'الهاتف' : 'Téléphone'}</div>
                        <div className="font-bold">{currentUser.phone}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 text-slate-700 bg-white p-3 rounded-xl border border-slate-100">
                      <MapPin className="w-4 h-4 text-emerald-600" />
                      <div>
                        <div className="text-[10px] text-slate-400 font-medium">{language === 'ar' ? 'المدينة' : 'Ville'}</div>
                        <div className="font-bold">{currentUser.city}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 text-slate-700 bg-white p-3 rounded-xl border border-slate-100">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <div>
                        <div className="text-[10px] text-slate-400 font-medium">{language === 'ar' ? 'نوع الحساب' : 'Type de compte'}</div>
                        <div className="font-bold capitalize">{currentUser.sellerType}</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

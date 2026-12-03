import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft,
  LayoutDashboard, 
  MapPin, 
  DollarSign, 
  FileText, 
  Plus, 
  Trash2, 
  CheckCircle, 
  AlertCircle, 
  ExternalLink, 
  Copy, 
  Eye, 
  TrendingUp, 
  ShieldCheck, 
  Search, 
  Sparkles, 
  Check, 
  FolderPlus, 
  Layers, 
  ToggleLeft, 
  ToggleRight,
  Code2,
  Tag,
  Building2,
  Settings2,
  Home,
  X,
  Image as ImageIcon,
  Upload,
  Link as LinkIcon,
  Globe,
  Save,
  RotateCcw,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import { CityZone, Listing, Language, Category, TopBannerConfig, SponsoredBannerConfig, AdSenseSettingsConfig, PopupBannerConfig } from '../types';
import { DEFAULT_TOP_BANNER } from '../data/initialData';
import { TopAnnouncementBanner } from './TopAnnouncementBanner';
import { PopupBannerModal } from './PopupBannerModal';
import { authFetch } from '../utils/auth';

interface AdminPageProps {
  language: Language;
  listings: Listing[];
  cities: CityZone[];
  categories: Category[];
  currentBanner?: TopBannerConfig;
  currentSponsoredBanner?: SponsoredBannerConfig;
  currentAdSenseSettings?: AdSenseSettingsConfig;
  currentPopupBanner?: PopupBannerConfig;
  onBack: () => void;
  onLocationsUpdated: (newLocations: CityZone[]) => void;
  onListingStatusChanged: (id: string, newStatus: 'active' | 'sold') => void;
  onListingDeleted: (id: string) => void;
  onBannerUpdated?: (banner: TopBannerConfig) => void;
  onSponsoredBannerUpdated?: (banner: SponsoredBannerConfig) => void;
  onAdSenseUpdated?: (settings: AdSenseSettingsConfig) => void;
  onPopupBannerUpdated?: (banner: PopupBannerConfig) => void;
}

export interface AdSenseConfig extends AdSenseSettingsConfig {
  testMode?: boolean;
}

const STORAGE_KEY = 'joutia_agadir_adsense_config';
const BANNER_STORAGE_KEY = 'joutia_agadir_top_banner_config';

export const getStoredAdSenseConfig = (): AdSenseConfig => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return {
        publisherId: '',
        enableAutoAds: true,
        showAdSlots: false,
        leaderboardSlot: '',
        sidebarSlot: '',
        infeedSlot: '',
        ...JSON.parse(saved),
      };
    }
  } catch (e) {
    // fallback
  }
  return {
    publisherId: '',
    enableAutoAds: true,
    showAdSlots: false,
    leaderboardSlot: '',
    sidebarSlot: '',
    infeedSlot: '',
    testMode: true
  };
};

export const getStoredBannerConfig = (): TopBannerConfig => {
  try {
    const saved = localStorage.getItem(BANNER_STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    // fallback
  }
  return DEFAULT_TOP_BANNER;
};

// Preset images for convenient 1-click selection
const BANNER_PRESETS = [
  {
    name: 'Agadir Beach & Marina',
    url: 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=1200&q=80'
  },
  {
    name: 'Souk El Had Shopping',
    url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80'
  },
  {
    name: 'Auto & Moto Deals',
    url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80'
  },
  {
    name: 'Immobilier & Villas',
    url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80'
  },
  {
    name: 'Smartphones & Tech',
    url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1200&q=80'
  }
];

export const AdminPage: React.FC<AdminPageProps> = ({
  language,
  listings,
  cities,
  categories,
  currentBanner,
  currentSponsoredBanner,
  currentAdSenseSettings,
  currentPopupBanner,
  onBack,
  onLocationsUpdated,
  onListingStatusChanged,
  onListingDeleted,
  onBannerUpdated,
  onSponsoredBannerUpdated,
  onAdSenseUpdated,
  onPopupBannerUpdated
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'banner' | 'locations' | 'listings' | 'adsense'>('overview');
  
  // Top Banner State
  const [bannerConfig, setBannerConfig] = useState<TopBannerConfig>(() => currentBanner || getStoredBannerConfig());
  const [isSavingBanner, setIsSavingBanner] = useState(false);
  const [bannerSaveSuccess, setBannerSaveSuccess] = useState(false);
  const [previewTabLang, setPreviewTabLang] = useState<'fr' | 'ar'>('fr');

  // Listing-Detail Sponsored Banner State
  const [sponsoredConfig, setSponsoredConfig] = useState<SponsoredBannerConfig>(() =>
    currentSponsoredBanner || { enabled: false, title: 'Sponsorisé', imageUrl: '', targetUrl: '' }
  );
  const [isSavingSponsored, setIsSavingSponsored] = useState(false);
  const [sponsoredSaveSuccess, setSponsoredSaveSuccess] = useState(false);
  const [sponsoredSaveError, setSponsoredSaveError] = useState('');

  // Promotional Popup Banner (250x250) State
  const [popupConfig, setPopupConfig] = useState<PopupBannerConfig>(() =>
    currentPopupBanner || {
      enabled: false,
      imageUrl: '',
      title: '',
      description: '',
      targetUrl: '',
      durationSeconds: 30,
    }
  );
  const [isSavingPopup, setIsSavingPopup] = useState(false);
  const [popupSaveSuccess, setPopupSaveSuccess] = useState(false);
  const [popupSaveError, setPopupSaveError] = useState('');

  // AdSense State
  const [adSenseConfig, setAdSenseConfig] = useState<AdSenseConfig>(() =>
    currentAdSenseSettings ? { ...currentAdSenseSettings } : getStoredAdSenseConfig()
  );
  const [isSavingAdSense, setIsSavingAdSense] = useState(false);
  const [adSenseSaved, setAdSenseSaved] = useState(false);
  const [adSenseError, setAdSenseError] = useState('');
  const [copiedScript, setCopiedScript] = useState(false);

  // Locations state
  const [newCityFr, setNewCityFr] = useState('');
  const [newCityAr, setNewCityAr] = useState('');
  const [newQuartiersFr, setNewQuartiersFr] = useState('');
  const [newQuartiersAr, setNewQuartiersAr] = useState('');
  const [locationSuccessMsg, setLocationSuccessMsg] = useState('');
  const [isSubmittingLocation, setIsSubmittingLocation] = useState(false);

  // Selected city to append quartiers
  const [selectedCityForQuartier, setSelectedCityForQuartier] = useState<string>('');
  const [singleQuartierFr, setSingleQuartierFr] = useState('');
  const [singleQuartierAr, setSingleQuartierAr] = useState('');

  // Listings search in Admin
  const [listingSearch, setListingSearch] = useState('');

  useEffect(() => {
    if (currentBanner) {
      setBannerConfig(currentBanner);
    }
  }, [currentBanner]);

  useEffect(() => {
    if (currentSponsoredBanner) {
      setSponsoredConfig(currentSponsoredBanner);
    }
  }, [currentSponsoredBanner]);

  useEffect(() => {
    if (currentAdSenseSettings) {
      setAdSenseConfig((prev) => ({ ...prev, ...currentAdSenseSettings }));
    }
  }, [currentAdSenseSettings]);

  useEffect(() => {
    if (currentPopupBanner) {
      setPopupConfig(currentPopupBanner);
    }
  }, [currentPopupBanner]);

  useEffect(() => {
    if (cities.length > 0 && !selectedCityForQuartier) {
      setSelectedCityForQuartier(cities[0].id);
    }
  }, [cities]);

  // Handle Banner Save
  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingBanner(true);
    try {
      // 1. Save in localStorage
      localStorage.setItem(BANNER_STORAGE_KEY, JSON.stringify(bannerConfig));

      // 2. Persist to server API
      const res = await authFetch('/api/banner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bannerConfig)
      });

      if (res.ok) {
        const json = await res.json();
        if (json.data && onBannerUpdated) {
          onBannerUpdated(json.data);
        }
      } else if (onBannerUpdated) {
        onBannerUpdated(bannerConfig);
      }

      setBannerSaveSuccess(true);
      setTimeout(() => setBannerSaveSuccess(false), 3500);
    } catch (err) {
      console.error('Error saving banner:', err);
      // Fallback local update
      if (onBannerUpdated) onBannerUpdated(bannerConfig);
      setBannerSaveSuccess(true);
      setTimeout(() => setBannerSaveSuccess(false), 3500);
    } finally {
      setIsSavingBanner(false);
    }
  };

  // Handle Local Image Upload
  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setBannerConfig((prev) => ({
            ...prev,
            imageUrl: event.target!.result as string
          }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Reset to default sample banner
  const handleResetDefaultBanner = () => {
    if (confirm(language === 'ar' ? 'هل تريد استعادة الإعدادات الافتراضية للبانر؟' : 'Rétablir la bannière par défaut ?')) {
      setBannerConfig(DEFAULT_TOP_BANNER);
    }
  };

  // Save Listing-Detail Sponsored Banner
  const handleSaveSponsoredBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSponsored(true);
    setSponsoredSaveError('');
    setSponsoredSaveSuccess(false);

    try {
      const res = await authFetch('/api/settings/sponsored-banner', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sponsoredConfig),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setSponsoredSaveError(json.error || 'Erreur lors de la sauvegarde.');
        return;
      }
      if (json.data) {
        setSponsoredConfig(json.data);
        onSponsoredBannerUpdated?.(json.data);
      }
      setSponsoredSaveSuccess(true);
      setTimeout(() => setSponsoredSaveSuccess(false), 3500);
    } catch {
      setSponsoredSaveError('Erreur de connexion au serveur.');
    } finally {
      setIsSavingSponsored(false);
    }
  };

  const handleSponsoredImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setSponsoredConfig((prev) => ({
            ...prev,
            imageUrl: event.target!.result as string,
          }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Save Promotional Popup Banner (250x250)
  const handleSavePopupBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingPopup(true);
    setPopupSaveError('');
    setPopupSaveSuccess(false);

    try {
      const res = await authFetch('/api/settings/popup-banner', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(popupConfig),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setPopupSaveError(json.error || 'Erreur lors de la sauvegarde.');
        return;
      }
      if (json.data) {
        setPopupConfig(json.data);
        onPopupBannerUpdated?.(json.data);
      }
      setPopupSaveSuccess(true);
      setTimeout(() => setPopupSaveSuccess(false), 3500);
    } catch {
      setPopupSaveError('Erreur de connexion au serveur.');
    } finally {
      setIsSavingPopup(false);
    }
  };

  const handlePopupImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setPopupConfig((prev) => ({
            ...prev,
            imageUrl: event.target!.result as string,
          }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Save AdSense Settings to Supabase + localStorage
  const handleSaveAdSense = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingAdSense(true);
    setAdSenseError('');
    setAdSenseSaved(false);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(adSenseConfig));
      const res = await authFetch('/api/settings/adsense', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          publisherId: adSenseConfig.publisherId,
          enableAutoAds: adSenseConfig.enableAutoAds,
          showAdSlots: adSenseConfig.showAdSlots,
          leaderboardSlot: adSenseConfig.leaderboardSlot,
          sidebarSlot: adSenseConfig.sidebarSlot,
          infeedSlot: adSenseConfig.infeedSlot,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setAdSenseError(json.error || 'Erreur lors de la sauvegarde.');
        return;
      }
      if (json.data) {
        setAdSenseConfig((prev) => ({ ...prev, ...json.data }));
        onAdSenseUpdated?.(json.data);
      }
      setAdSenseSaved(true);
      setTimeout(() => setAdSenseSaved(false), 3500);
    } catch (err) {
      console.error(err);
      setAdSenseError('Erreur de connexion au serveur.');
    } finally {
      setIsSavingAdSense(false);
    }
  };

  const adSenseScriptTag = `<!-- Google AdSense - Joutia Agadir -->
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adSenseConfig.publisherId || 'ca-pub-XXXXXXXXXXXXXXXX'}"
     crossorigin="anonymous"></script>`;

  const copyScript = () => {
    navigator.clipboard.writeText(adSenseScriptTag);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2500);
  };

  // Create new City / Commune
  const handleCreateCity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCityFr.trim() || !newCityAr.trim()) return;

    setIsSubmittingLocation(true);
    try {
      const qFrList = newQuartiersFr
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const qArList = newQuartiersAr
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await authFetch('/api/locations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nameFr: newCityFr.trim(),
          nameAr: newCityAr.trim(),
          neighborhoodsFr: qFrList,
          neighborhoodsAr: qArList
        })
      });

      if (res.ok) {
        const json = await res.json();
        if (json.success && json.allLocations) {
          onLocationsUpdated(json.allLocations);
          setNewCityFr('');
          setNewCityAr('');
          setNewQuartiersFr('');
          setNewQuartiersAr('');
          setLocationSuccessMsg(language === 'ar' ? 'تمت إضافة المدينة / الجماعة بنجاح!' : 'Nouvelle Ville / Commune ajoutée avec succès !');
          setTimeout(() => setLocationSuccessMsg(''), 3500);
        }
      }
    } catch (err) {
      console.error('Error creating city:', err);
    } finally {
      setIsSubmittingLocation(false);
    }
  };

  // Add individual Quartier to existing City
  const handleAddQuartierToCity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!singleQuartierFr.trim() || !selectedCityForQuartier) return;

    const targetCity = cities.find((c) => c.id === selectedCityForQuartier);
    if (!targetCity) return;

    const updatedQFr = [...targetCity.neighborhoodsFr, singleQuartierFr.trim()];
    const updatedQAr = singleQuartierAr.trim() 
      ? [...targetCity.neighborhoodsAr, singleQuartierAr.trim()] 
      : [...targetCity.neighborhoodsAr, singleQuartierFr.trim()];

    try {
      const res = await authFetch(`/api/locations/${targetCity.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          neighborhoodsFr: updatedQFr,
          neighborhoodsAr: updatedQAr
        })
      });

      if (res.ok) {
        const json = await res.json();
        if (json.success && json.allLocations) {
          onLocationsUpdated(json.allLocations);
          setSingleQuartierFr('');
          setSingleQuartierAr('');
          setLocationSuccessMsg(language === 'ar' ? 'تمت إضافة الحي بنجاح!' : 'Quartier ajouté avec succès !');
          setTimeout(() => setLocationSuccessMsg(''), 3500);
        }
      }
    } catch (err) {
      console.error('Error adding quartier:', err);
    }
  };

  // Delete Quartier from City
  const handleDeleteQuartier = async (cityId: string, quartierIndex: number) => {
    const targetCity = cities.find((c) => c.id === cityId);
    if (!targetCity) return;

    const updatedQFr = targetCity.neighborhoodsFr.filter((_, idx) => idx !== quartierIndex);
    const updatedQAr = targetCity.neighborhoodsAr.filter((_, idx) => idx !== quartierIndex);

    try {
      const res = await authFetch(`/api/locations/${targetCity.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          neighborhoodsFr: updatedQFr,
          neighborhoodsAr: updatedQAr
        })
      });

      if (res.ok) {
        const json = await res.json();
        if (json.success && json.allLocations) {
          onLocationsUpdated(json.allLocations);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete City
  const handleDeleteCity = async (cityId: string) => {
    if (!confirm(language === 'ar' ? 'هل أنت متأكد من حذف هذه المدينة وجميع أحيائها؟' : 'Supprimer cette ville et tous ses quartiers ?')) {
      return;
    }
    try {
      const res = await authFetch(`/api/locations/${cityId}`, { method: 'DELETE' });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.allLocations) {
          onLocationsUpdated(json.allLocations);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Total stats
  const totalViews = listings.reduce((sum, l) => sum + l.views, 0);
  const activeAdsCount = listings.filter((l) => l.status === 'active').length;
  const totalQuartiersCount = cities.reduce((sum, c) => sum + c.neighborhoodsFr.length, 0);

  // Filter listings in admin table
  const filteredListings = listings.filter((l) => {
    if (!listingSearch) return true;
    const term = listingSearch.toLowerCase();
    return (
      l.title.toLowerCase().includes(term) ||
      l.city.toLowerCase().includes(term) ||
      l.sellerName.toLowerCase().includes(term) ||
      l.id.toLowerCase().includes(term)
    );
  });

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
          <span className="text-slate-900 font-bold">
            {language === 'ar' ? 'لوحة تحكم الإدارة (Admin Dashboard)' : 'Tableau de bord Administrateur'}
          </span>
        </nav>

        <button
          onClick={onBack}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 text-xs font-bold transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{language === 'ar' ? 'الرجوع للموقع' : 'Retour au site'}</span>
        </button>
      </div>

      {/* Main Container */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
        {/* Top Header Banner */}
        <div className="flex items-center justify-between px-6 py-5 bg-slate-950 text-white border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-amber-500 flex items-center justify-center text-slate-950 shadow-md">
              <LayoutDashboard className="w-6 h-6 font-black text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-lg sm:text-xl font-black tracking-tight text-white">
                  {language === 'ar' ? 'لوحة تحكم إدارة جوطية أكادير' : 'Dashboard Administrateur Joutia Agadir'}
                </h1>
                <span className="text-[10px] bg-emerald-500 text-slate-950 font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  Admin Master
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {language === 'ar' ? 'إدارة الإعلانات، المدن والجماعات، بانر الواجهة الترويجي، و AdSense' : 'Gestion globale : Annonces, Villes, Quartiers, Bannière Accueil & AdSense'}
              </p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-100/90 px-4 sm:px-6 pt-2.5 gap-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-2 px-4 py-3 rounded-t-xl font-bold text-xs sm:text-sm transition-all cursor-pointer border-b-2 whitespace-nowrap ${
              activeTab === 'overview'
                ? 'bg-white text-emerald-800 border-emerald-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 border-transparent hover:bg-white/50'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>{language === 'ar' ? 'نظرة عامة وإحصائيات' : 'Vue d\'ensemble & Stats'}</span>
          </button>

          {/* NEW BANNER TAB */}
          <button
            onClick={() => setActiveTab('banner')}
            className={`flex items-center gap-2 px-4 py-3 rounded-t-xl font-bold text-xs sm:text-sm transition-all cursor-pointer border-b-2 whitespace-nowrap ${
              activeTab === 'banner'
                ? 'bg-white text-amber-900 border-amber-500 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 border-transparent hover:bg-white/50'
            }`}
          >
            <ImageIcon className="w-4 h-4 text-amber-500" />
            <span>{language === 'ar' ? 'البانرات (الواجهة والممول)' : "Bannières (Accueil & Annonces)"}</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
              bannerConfig.enabled ? 'bg-amber-100 text-amber-900' : 'bg-slate-200 text-slate-600'
            }`}>
              {bannerConfig.enabled ? (language === 'ar' ? 'مُفعّل' : 'Actif') : (language === 'ar' ? 'مُعطّل' : 'Inactif')}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('locations')}
            className={`flex items-center gap-2 px-4 py-3 rounded-t-xl font-bold text-xs sm:text-sm transition-all cursor-pointer border-b-2 whitespace-nowrap ${
              activeTab === 'locations'
                ? 'bg-white text-emerald-800 border-emerald-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 border-transparent hover:bg-white/50'
            }`}
          >
            <MapPin className="w-4 h-4 text-emerald-600" />
            <span>{language === 'ar' ? 'المدن والجماعات والأحياء' : 'Villes & Quartiers'}</span>
            <span className="bg-slate-200 text-slate-700 text-[10px] px-2 py-0.5 rounded-full font-bold">
              {cities.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('listings')}
            className={`flex items-center gap-2 px-4 py-3 rounded-t-xl font-bold text-xs sm:text-sm transition-all cursor-pointer border-b-2 whitespace-nowrap ${
              activeTab === 'listings'
                ? 'bg-white text-emerald-800 border-emerald-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 border-transparent hover:bg-white/50'
            }`}
          >
            <FileText className="w-4 h-4 text-teal-600" />
            <span>{language === 'ar' ? 'إدارة الإعلانات' : 'Toutes les Annonces'}</span>
            <span className="bg-slate-200 text-slate-700 text-[10px] px-2 py-0.5 rounded-full font-bold">
              {listings.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('adsense')}
            className={`flex items-center gap-2 px-4 py-3 rounded-t-xl font-bold text-xs sm:text-sm transition-all cursor-pointer border-b-2 whitespace-nowrap ${
              activeTab === 'adsense'
                ? 'bg-white text-amber-800 border-amber-500 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 border-transparent hover:bg-white/50'
            }`}
          >
            <DollarSign className="w-4 h-4 text-amber-500" />
            <span>Google AdSense</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-5 sm:p-8 space-y-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Quick Stat Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-emerald-50/80 border border-emerald-200 p-5 rounded-2xl">
                  <div className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                    {language === 'ar' ? 'إجمالي الإعلانات' : 'Total Annonces'}
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-emerald-950 mt-1">
                    {listings.length}
                  </div>
                  <div className="text-xs text-emerald-700 font-semibold mt-1">
                    {activeAdsCount} {language === 'ar' ? 'إعلان نشط حالياً' : 'actives en ligne'}
                  </div>
                </div>

                <div className="bg-blue-50/80 border border-blue-200 p-5 rounded-2xl">
                  <div className="text-xs font-bold text-blue-700 uppercase tracking-wider">
                    {language === 'ar' ? 'مشاهدات الإعلانات' : 'Vues Cumulées'}
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-blue-950 mt-1">
                    {totalViews.toLocaleString()}
                  </div>
                  <div className="text-xs text-blue-700 font-semibold mt-1">
                    {language === 'ar' ? 'تفاعل يومي مباشر' : 'Intérêt des acheteurs'}
                  </div>
                </div>

                <div className="bg-amber-50/80 border border-amber-200 p-5 rounded-2xl">
                  <div className="text-xs font-bold text-amber-700 uppercase tracking-wider">
                    {language === 'ar' ? 'المدن والجماعات' : 'Villes / Communes'}
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-amber-950 mt-1">
                    {cities.length}
                  </div>
                  <div className="text-xs text-amber-700 font-semibold mt-1">
                    {totalQuartiersCount} {language === 'ar' ? 'حي مغطى بسوس' : 'quartiers répertoriés'}
                  </div>
                </div>

                <div className="bg-purple-50/80 border border-purple-200 p-5 rounded-2xl">
                  <div className="text-xs font-bold text-purple-700 uppercase tracking-wider">
                    {language === 'ar' ? 'حالة البانر العلوي' : 'Bannière d\'accueil'}
                  </div>
                  <div className="text-xl sm:text-2xl font-black text-purple-950 mt-1 flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full ${bannerConfig.enabled ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`}></span>
                    <span>{bannerConfig.enabled ? (language === 'ar' ? 'مُفعّل' : 'Actif') : (language === 'ar' ? 'مُعطّل' : 'Inactif')}</span>
                  </div>
                  <div className="text-xs text-purple-700 font-semibold mt-1">
                    {language === 'ar' ? 'يظهر أعلى المنصة الرئيسية' : 'Visible au-dessus du Hero'}
                  </div>
                </div>
              </div>

              {/* Quick Actions Panel */}
              <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 space-y-4">
                <h3 className="font-extrabold text-sm sm:text-base text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  <span>{language === 'ar' ? 'إجراءات سريعة للمدير' : 'Actions Rapides d\'Administration'}</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Banner Action */}
                  <button
                    onClick={() => setActiveTab('banner')}
                    className="p-4 bg-white hover:bg-amber-50 border border-slate-200 hover:border-amber-300 rounded-2xl text-start transition-all cursor-pointer shadow-xs group"
                  >
                    <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center font-bold mb-2 group-hover:scale-105 transition-transform">
                      <ImageIcon className="w-5 h-5 text-amber-700" />
                    </div>
                    <h4 className="font-bold text-sm text-slate-900">
                      {language === 'ar' ? 'البانرات (الواجهة والممول)' : 'Bannières (Accueil & Annonces)'}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">
                      {language === 'ar' ? 'بانر الواجهة الرئيسي والبانر الممول للإعلانات' : "Bannière d'accueil & Sponsorisé (Détail Annonce)"}
                    </p>
                  </button>

                  <button
                    onClick={() => setActiveTab('locations')}
                    className="p-4 bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 rounded-2xl text-start transition-all cursor-pointer shadow-xs group"
                  >
                    <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold mb-2 group-hover:scale-105 transition-transform">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <h4 className="font-bold text-sm text-slate-900">
                      {language === 'ar' ? 'إضافة مدينة أو حي جديد' : 'Ajouter Ville ou Quartier'}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">
                      {language === 'ar' ? 'أكادير، إنزكان، أورير، تغازوت، الخ' : 'Étendre la couverture Souss'}
                    </p>
                  </button>

                  <button
                    onClick={() => setActiveTab('listings')}
                    className="p-4 bg-white hover:bg-teal-50 border border-slate-200 hover:border-teal-300 rounded-2xl text-start transition-all cursor-pointer shadow-xs group"
                  >
                    <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center font-bold mb-2 group-hover:scale-105 transition-transform">
                      <FileText className="w-5 h-5" />
                    </div>
                    <h4 className="font-bold text-sm text-slate-900">
                      {language === 'ar' ? 'مراقبة وحذف الإعلانات' : 'Modérer les Annonces'}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">
                      {language === 'ar' ? 'تحديد كـ مباع أو حذف إعلان' : 'Vendu, suppression et statut'}
                    </p>
                  </button>

                  <button
                    onClick={() => setActiveTab('adsense')}
                    className="p-4 bg-white hover:bg-amber-50 border border-slate-200 hover:border-amber-300 rounded-2xl text-start transition-all cursor-pointer shadow-xs group"
                  >
                    <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold mb-2 group-hover:scale-105 transition-transform">
                      <DollarSign className="w-5 h-5" />
                    </div>
                    <h4 className="font-bold text-sm text-slate-900">
                      {language === 'ar' ? 'تعديل Google AdSense' : 'Régler Google AdSense'}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">
                      {language === 'ar' ? 'Publisher ID وشفرات الوحدات' : 'Gérer vos bannières publicitaires'}
                    </p>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: TOP BANNER CONFIGURATION (NEW) */}
          {activeTab === 'banner' && (
            <div className="space-y-6">
              {/* Success Notification */}
              {bannerSaveSuccess && (
                <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 p-4 rounded-2xl flex items-center justify-between gap-3 shadow-xs animate-in fade-in">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span className="text-xs sm:text-sm font-bold">
                      {language === 'ar' 
                        ? 'تم حفظ وتحديث بانر الواجهة بنجاح! يظهر الآن مباشرة أعلى الواجهة الرئيسية.' 
                        : 'Bannière enregistrée avec succès ! Elle apparaît désormais au-dessus de la plateforme d\'accueil.'}
                    </span>
                  </div>
                  <button
                    onClick={onBack}
                    className="text-xs font-bold text-emerald-700 hover:text-emerald-900 underline whitespace-nowrap cursor-pointer"
                  >
                    {language === 'ar' ? 'معاينة في الموقع' : 'Voir sur le site'}
                  </button>
                </div>
              )}

              {/* Explanatory Header Box */}
              <div className="bg-amber-50/70 border border-amber-200/80 p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black shrink-0 mt-0.5">
                    <Sparkles className="w-5 h-5 text-slate-950" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-amber-950">
                      {language === 'ar'
                        ? 'تخصيص البانر الترويجي أعلى منصة أكادير وسوس'
                        : 'Bannière promotionnelle au-dessus de "La 1ère plateforme..."'}
                    </h3>
                    <p className="text-xs text-amber-800/90 mt-0.5">
                      {language === 'ar'
                        ? 'أدخل صورة البانر، العنوان (3onwan)، الوصف (Discription)، ورابط التوجيه (Lien). يظهر فوراً للمستخدمين في الصفحة الرئيسية.'
                        : 'Personnalisez l\'image, le titre, la description et le lien d\'action pour vos promotions, événements ou sponsors.'}
                    </p>
                  </div>
                </div>

                {/* Enable / Disable Switch */}
                <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-amber-200 shadow-2xs shrink-0">
                  <span className="text-xs font-bold text-slate-700">
                    {language === 'ar' ? 'إظهار البانر' : 'Afficher la bannière'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setBannerConfig((prev) => ({ ...prev, enabled: !prev.enabled }))}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                      bannerConfig.enabled ? 'bg-emerald-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                        bannerConfig.enabled ? (language === 'ar' ? '-translate-x-5' : 'translate-x-5') : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Form & Live Preview Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Column: Form Fields (7 cols) */}
                <form onSubmit={handleSaveBanner} className="lg:col-span-7 space-y-5 bg-white border border-slate-200 p-6 rounded-3xl shadow-xs">
                  {/* Section 1: Image du Banner */}
                  <div className="space-y-3 pb-4 border-b border-slate-100">
                    <label className="text-xs font-bold text-slate-800 flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <ImageIcon className="w-4 h-4 text-emerald-600" />
                        <span>{language === 'ar' ? '1. صورة البانر (Image du Banner)' : '1. Image de la Bannière'}</span>
                      </span>
                      <span className="text-[11px] text-slate-400 font-normal">URL ou Fichier local</span>
                    </label>

                    {/* Image URL input */}
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={bannerConfig.imageUrl}
                        onChange={(e) => setBannerConfig({ ...bannerConfig, imageUrl: e.target.value })}
                        placeholder="https://images.unsplash.com/... ou lien de votre image"
                        className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                      />
                    </div>

                    {/* File Upload Option */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer transition-colors border border-slate-200">
                        <Upload className="w-3.5 h-3.5 text-slate-600" />
                        <span>{language === 'ar' ? 'رفع صورة من حاسوبك / هاتفك' : 'Charger depuis mon appareil'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageFileUpload}
                          className="hidden"
                        />
                      </label>
                      <span className="text-[11px] text-slate-400">
                        {language === 'ar' ? 'أو اختر من النماذج الجاهزة:' : 'Ou présets rapides :'}
                      </span>
                    </div>

                    {/* Presets buttons */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {BANNER_PRESETS.map((preset) => (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() => setBannerConfig({ ...bannerConfig, imageUrl: preset.url })}
                          className={`text-[10px] px-2.5 py-1 rounded-lg border font-semibold transition-all cursor-pointer ${
                            bannerConfig.imageUrl === preset.url
                              ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                              : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border-slate-200'
                          }`}
                        >
                          {preset.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Section 2: 3onwan (Titre) */}
                  <div className="space-y-3 pb-4 border-b border-slate-100">
                    <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Tag className="w-4 h-4 text-emerald-600" />
                      <span>{language === 'ar' ? '2. عنوان البانر (3onwan / Titre)' : '2. Titre de la Bannière (3onwan)'}</span>
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <span className="text-[11px] font-bold text-slate-500 mb-1 block">Titre en Français :</span>
                        <input
                          type="text"
                          value={bannerConfig.titleFr}
                          onChange={(e) => setBannerConfig({ ...bannerConfig, titleFr: e.target.value })}
                          placeholder="Ex: Grand Festival des Bonnes Affaires à Agadir !"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                          required
                        />
                      </div>
                      <div dir="rtl">
                        <span className="text-[11px] font-bold text-slate-500 mb-1 block text-right">العنوان بالعربية :</span>
                        <input
                          type="text"
                          value={bannerConfig.titleAr}
                          onChange={(e) => setBannerConfig({ ...bannerConfig, titleAr: e.target.value })}
                          placeholder="مثال: مهرجان التخفيضات والفرص الكبرى بأكادير !"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 text-right"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 3: Discription (Description) */}
                  <div className="space-y-3 pb-4 border-b border-slate-100">
                    <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-emerald-600" />
                      <span>{language === 'ar' ? '3. وصف البانر (Discription)' : '3. Description de la Bannière (Discription)'}</span>
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <span className="text-[11px] font-bold text-slate-500 mb-1 block">Description en Français :</span>
                        <textarea
                          rows={2}
                          value={bannerConfig.descriptionFr}
                          onChange={(e) => setBannerConfig({ ...bannerConfig, descriptionFr: e.target.value })}
                          placeholder="Ex: Découvrez les meilleures opportunités en immobilier, voitures et équipements au Grand Agadir."
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 resize-none"
                        />
                      </div>
                      <div dir="rtl">
                        <span className="text-[11px] font-bold text-slate-500 mb-1 block text-right">الوصف بالعربية :</span>
                        <textarea
                          rows={2}
                          value={bannerConfig.descriptionAr}
                          onChange={(e) => setBannerConfig({ ...bannerConfig, descriptionAr: e.target.value })}
                          placeholder="مثال: اكتشف أفضل فرص العقارات، السيارات والأجهزة الإلكترونية بأسعار استثنائية هذا الأسبوع."
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 resize-none text-right"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 4: Lien & Action */}
                  <div className="space-y-3 pb-4 border-b border-slate-100">
                    <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <LinkIcon className="w-4 h-4 text-emerald-600" />
                      <span>{language === 'ar' ? '4. الرابط وزر التحويل (Lien / URL & Bouton)' : '4. Lien de Redirection (URL) & Bouton d\'Action'}</span>
                    </label>

                    <div>
                      <span className="text-[11px] font-bold text-slate-500 mb-1 block">
                        {language === 'ar' ? 'رابط الوجهة (URL destination) :' : 'URL de destination :'}
                      </span>
                      <input
                        type="text"
                        value={bannerConfig.linkUrl}
                        onChange={(e) => setBannerConfig({ ...bannerConfig, linkUrl: e.target.value })}
                        placeholder="Ex: #listings-grid ou /publier-une-annonce ou https://lien-sponsor.com"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 font-mono"
                        required
                      />
                      <span className="text-[10px] text-slate-400 mt-1 block">
                        {language === 'ar' 
                          ? 'يمكن كتابة رابط خارجي (https://...) أو داخلي (#listings-grid للنزول للإعلانات أو /publier-une-annonce)' 
                          : 'Lien externe (https://...) ou interne (#listings-grid pour faire défiler vers les annonces)'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <span className="text-[11px] font-bold text-slate-500 mb-1 block">Texte du bouton (FR) :</span>
                        <input
                          type="text"
                          value={bannerConfig.buttonTextFr}
                          onChange={(e) => setBannerConfig({ ...bannerConfig, buttonTextFr: e.target.value })}
                          placeholder="Ex: Découvrir les offres"
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                        />
                      </div>
                      <div dir="rtl">
                        <span className="text-[11px] font-bold text-slate-500 mb-1 block text-right">نص الزر (AR) :</span>
                        <input
                          type="text"
                          value={bannerConfig.buttonTextAr}
                          onChange={(e) => setBannerConfig({ ...bannerConfig, buttonTextAr: e.target.value })}
                          placeholder="مثال: استكشف العروض الآن"
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 text-right"
                        />
                      </div>
                    </div>

                    <label className="flex items-center gap-2 pt-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={bannerConfig.openInNewTab}
                        onChange={(e) => setBannerConfig({ ...bannerConfig, openInNewTab: e.target.checked })}
                        className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="text-xs text-slate-700 font-medium">
                        {language === 'ar' ? 'فتح الرابط في صفحة جديدة (Ouvrir dans un nouvel onglet)' : 'Ouvrir dans un nouvel onglet (target="_blank")'}
                      </span>
                    </label>
                  </div>

                  {/* Section 5: Badge text */}
                  <div className="space-y-3 pb-2">
                    <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <span>{language === 'ar' ? '5. الشارة الصغيرة (Badge optionnel)' : '5. Badge en-tête (optionnel)'}</span>
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <span className="text-[11px] font-bold text-slate-500 mb-1 block">Badge (FR) :</span>
                        <input
                          type="text"
                          value={bannerConfig.badgeTextFr || ''}
                          onChange={(e) => setBannerConfig({ ...bannerConfig, badgeTextFr: e.target.value })}
                          placeholder="Ex: Promotion Spéciale Souss"
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:border-emerald-600"
                        />
                      </div>
                      <div dir="rtl">
                        <span className="text-[11px] font-bold text-slate-500 mb-1 block text-right">الشارة (AR) :</span>
                        <input
                          type="text"
                          value={bannerConfig.badgeTextAr || ''}
                          onChange={(e) => setBannerConfig({ ...bannerConfig, badgeTextAr: e.target.value })}
                          placeholder="مثال: عرض خاص سوس ماسة"
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:border-emerald-600 text-right"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={handleResetDefaultBanner}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? 'استعادة الافتراضي' : 'Valeurs par défaut'}</span>
                    </button>

                    <button
                      type="submit"
                      disabled={isSavingBanner}
                      className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs sm:text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {isSavingBanner ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>{language === 'ar' ? 'جارٍ الحفظ...' : 'Enregistrement...'}</span>
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4" />
                          <span>{language === 'ar' ? 'حفظ وتفعيل البانر' : 'Enregistrer la Bannière'}</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>

                {/* Right Column: Interactive Live Preview (5 cols) */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="bg-slate-900 rounded-3xl p-5 text-white border border-slate-800 space-y-4 shadow-lg sticky top-6">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <div className="flex items-center gap-2">
                        <Eye className="w-4 h-4 text-amber-400" />
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                          {language === 'ar' ? 'معاينة حية ومباشرة' : 'Aperçu en Direct sur l\'Accueil'}
                        </h4>
                      </div>

                      {/* Language preview toggle */}
                      <div className="flex items-center bg-slate-800 rounded-lg p-0.5 border border-slate-700">
                        <button
                          type="button"
                          onClick={() => setPreviewTabLang('fr')}
                          className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition-colors cursor-pointer ${
                            previewTabLang === 'fr' ? 'bg-amber-500 text-slate-950 shadow-xs' : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          FR
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewTabLang('ar')}
                          className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition-colors cursor-pointer ${
                            previewTabLang === 'ar' ? 'bg-amber-500 text-slate-950 shadow-xs' : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          عربية
                        </button>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      {language === 'ar'
                        ? 'هذا هو المظهر الدقيق الذي سيظهر به البانر للمستخدمين أعلى "La 1ère plateforme de petites annonces à Agadir & Souss":'
                        : 'Visualisez exactement le rendu tel qu\'il apparaîtra au-dessus du texte "La 1ère plateforme..." :'}
                    </p>

                    {/* Live Rendered Banner Preview Component */}
                    <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-800 overflow-hidden">
                      {bannerConfig.enabled ? (
                        <div className="space-y-4">
                          <TopAnnouncementBanner banner={bannerConfig} language={previewTabLang} />

                          {/* Context visualization of the badge below it */}
                          <div className="text-center pt-2 border-t border-slate-800/80">
                            <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3 py-1 rounded-full text-[10px] font-semibold opacity-75">
                              <Sparkles className="w-3 h-3 text-amber-400" />
                              <span>
                                {previewTabLang === 'ar'
                                  ? 'المنصة الأولى للإعلانات المبوبة بسوس ماسة'
                                  : 'La 1ère plateforme de petites annonces à Agadir & Souss'}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-400 font-bold mt-1">
                              {previewTabLang === 'ar'
                                ? 'بيع واشري فـ أكادير الكبير بكل سهولة وأمان'
                                : 'Achetez et Vendez au Grand Agadir'}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="py-8 text-center text-slate-400 space-y-2">
                          <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center mx-auto text-slate-500">
                            <Eye className="w-5 h-5" />
                          </div>
                          <p className="text-xs font-semibold text-slate-400">
                            {language === 'ar' ? 'البانر مُعطّل حالياً ولن يظهر في الصفحة' : 'La bannière est actuellement désactivée.'}
                          </p>
                          <button
                            type="button"
                            onClick={() => setBannerConfig((prev) => ({ ...prev, enabled: true }))}
                            className="text-xs text-amber-400 hover:text-amber-300 font-bold underline cursor-pointer"
                          >
                            {language === 'ar' ? 'تفعيل وإظهار البانر الآن' : 'Activer la bannière maintenant'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 2: LISTING-DETAIL SPONSORED BANNER */}
              <div className="pt-6 border-t border-slate-200 space-y-6">
                {sponsoredSaveSuccess && (
                  <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 p-4 rounded-2xl flex items-center gap-2.5 text-xs sm:text-sm font-semibold animate-in fade-in">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>
                      {language === 'ar'
                        ? 'تم حفظ إعدادات البانر الممول لصفحات الإعلانات بنجاح!'
                        : 'Bannière sponsorisée des fiches annonces enregistrée en base de données !'}
                    </span>
                  </div>
                )}

                {sponsoredSaveError && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-2xl flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
                    <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                    <span>{sponsoredSaveError}</span>
                  </div>
                )}

                <div className="bg-gradient-to-r from-amber-50 via-white to-orange-50 border border-amber-200 p-5 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-extrabold text-sm sm:text-base text-slate-900">
                      {language === 'ar' ? 'البانر الممول داخل صفحة تفاصيل الإعلان (Sponsorisé)' : 'Sponsorisé (Détail Annonce)'}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {language === 'ar'
                        ? 'مستقل تماماً عن Google AdSense. يظهر أسفل وصف الإعلان عند تفعيله.'
                        : 'Indépendante de Google AdSense. Affichée sous la description des annonces lorsque activée.'}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`text-xs font-bold ${sponsoredConfig.enabled ? 'text-emerald-700' : 'text-slate-500'}`}>
                      {sponsoredConfig.enabled ? (language === 'ar' ? 'مُفعّل' : 'Activée') : (language === 'ar' ? 'مُعطّل' : 'Désactivée')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSponsoredConfig((prev) => ({ ...prev, enabled: !prev.enabled }))}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                        sponsoredConfig.enabled ? 'bg-emerald-600' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                          sponsoredConfig.enabled ? (language === 'ar' ? '-translate-x-5' : 'translate-x-5') : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <form onSubmit={handleSaveSponsoredBanner} className="lg:col-span-7 space-y-5 bg-white border border-slate-200 p-6 rounded-3xl shadow-xs">
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1.5">
                        {language === 'ar' ? 'العنوان / الشارة (Label)' : 'Titre / Libellé du badge'}
                      </label>
                      <input
                        type="text"
                        value={sponsoredConfig.title}
                        onChange={(e) => setSponsoredConfig({ ...sponsoredConfig, title: e.target.value })}
                        placeholder="Sponsorisé"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-slate-800">
                        {language === 'ar' ? 'رابط الصورة أو رفع ملف' : "URL de l'image ou fichier local"}
                      </label>
                      <input
                        type="text"
                        value={sponsoredConfig.imageUrl}
                        onChange={(e) => setSponsoredConfig({ ...sponsoredConfig, imageUrl: e.target.value })}
                        placeholder="https://images.unsplash.com/..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                      />
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer transition-colors border border-slate-200">
                        <Upload className="w-3.5 h-3.5 text-slate-600" />
                        <span>{language === 'ar' ? 'رفع صورة من الجهاز' : 'Charger une image'}</span>
                        <input type="file" accept="image/*" onChange={handleSponsoredImageUpload} className="hidden" />
                      </label>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1.5">
                        {language === 'ar' ? 'رابط الوجهة (Destination URL)' : 'Lien de destination (Target URL)'}
                      </label>
                      <input
                        type="text"
                        value={sponsoredConfig.targetUrl}
                        onChange={(e) => setSponsoredConfig({ ...sponsoredConfig, targetUrl: e.target.value })}
                        placeholder="https://votre-partenaire.com"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono text-slate-800 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                      />
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        type="submit"
                        disabled={isSavingSponsored}
                        className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm shadow-md transition-all cursor-pointer flex items-center gap-2 disabled:opacity-60"
                      >
                        {isSavingSponsored ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        <span>{language === 'ar' ? 'حفظ البانر الممول' : 'Enregistrer la bannière'}</span>
                      </button>
                    </div>
                  </form>

                  <div className="lg:col-span-5 bg-slate-50 border border-slate-200 p-5 rounded-3xl space-y-3">
                    <div className="text-xs font-bold text-slate-700">
                      {language === 'ar' ? 'معاينة داخل صفحة الإعلان :' : 'Aperçu sur la fiche annonce :'}
                    </div>
                    {sponsoredConfig.enabled && (sponsoredConfig.imageUrl || sponsoredConfig.title) ? (
                      <div className="bg-white rounded-2xl border border-amber-200 overflow-hidden shadow-xs">
                        <div className="flex items-center justify-between px-3.5 py-2 bg-amber-50/70 border-b border-amber-100">
                          <span className="bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase">
                            {sponsoredConfig.title || 'Sponsorisé'}
                          </span>
                          {sponsoredConfig.targetUrl && (
                            <ExternalLink className="w-3.5 h-3.5 text-amber-700" />
                          )}
                        </div>
                        {sponsoredConfig.imageUrl ? (
                          <img
                            src={sponsoredConfig.imageUrl}
                            alt={sponsoredConfig.title || 'Sponsorisé'}
                            className="w-full h-44 object-cover"
                          />
                        ) : (
                          <div className="h-32 flex items-center justify-center text-xs text-slate-400">
                            Aucune image configurée
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-8 text-center text-xs text-slate-400">
                        {language === 'ar'
                          ? 'البانر معطل حالياً ولن يظهر للزوار.'
                          : 'Bannière désactivée — masquée sur les annonces.'}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* SECTION 3: PROMOTIONAL POPUP BANNER (250x250) */}
              <div className="pt-6 border-t border-slate-200 space-y-6">
                {popupSaveSuccess && (
                  <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 p-4 rounded-2xl flex items-center gap-2.5 text-xs sm:text-sm font-semibold animate-in fade-in">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>
                      {language === 'ar'
                        ? 'تم حفظ إعدادات النافذة المنبثقة الترويجية (250x250) بنجاح!'
                        : 'Popup promotionnel (250x250) enregistré en base de données !'}
                    </span>
                  </div>
                )}

                {popupSaveError && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-2xl flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
                    <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                    <span>{popupSaveError}</span>
                  </div>
                )}

                <div className="bg-gradient-to-r from-emerald-50 via-white to-amber-50 border border-emerald-200 p-5 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-extrabold text-sm sm:text-base text-slate-900">
                      {language === 'ar' ? 'النافذة المنبثقة الترويجية (Popup 250x250)' : 'Popup Promotionnel (250x250)'}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {language === 'ar'
                        ? 'نافذة منبثقة أنيقة بمقاس 250x250 تغلق تلقائياً بعد 30 ثانية وتعرض مرة واحدة في الجلسة.'
                        : 'Popup flottant élégant avec image 250x250, texte animé et fermeture automatique après 30 secondes.'}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`text-xs font-bold ${popupConfig.enabled ? 'text-emerald-700' : 'text-slate-500'}`}>
                      {popupConfig.enabled
                        ? language === 'ar' ? 'مُفعّل' : 'Activé'
                        : language === 'ar' ? 'مُعطّل' : 'Désactivé'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPopupConfig((prev) => ({ ...prev, enabled: !prev.enabled }))}
                      aria-label="Activer le Popup Promotionnel"
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                        popupConfig.enabled ? 'bg-emerald-600' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                          popupConfig.enabled ? (language === 'ar' ? '-translate-x-5' : 'translate-x-5') : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <form onSubmit={handleSavePopupBanner} className="lg:col-span-7 space-y-5 bg-white border border-slate-200 p-6 rounded-3xl shadow-xs">
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1.5">
                        {language === 'ar' ? 'عنوان العرض (Titre)' : 'Titre'}
                      </label>
                      <input
                        type="text"
                        value={popupConfig.title}
                        onChange={(e) => setPopupConfig({ ...popupConfig, title: e.target.value })}
                        placeholder="Ex: Offre Spéciale Souss-Massa !"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1.5">
                        {language === 'ar' ? 'الوصف (Description)' : 'Description'}
                      </label>
                      <textarea
                        rows={2}
                        value={popupConfig.description}
                        onChange={(e) => setPopupConfig({ ...popupConfig, description: e.target.value })}
                        placeholder="Ex: Profitez de nos meilleures opportunités immobilières et auto à Agadir."
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 resize-none"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-slate-800">
                        {language === 'ar' ? 'صورة 250x250 (رابط أو رفع من الجهاز)' : 'Image 250x250 (URL ou fichier local)'}
                      </label>
                      <input
                        type="text"
                        value={popupConfig.imageUrl}
                        onChange={(e) => setPopupConfig({ ...popupConfig, imageUrl: e.target.value })}
                        placeholder="https://images.unsplash.com/..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                      />
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer transition-colors border border-slate-200">
                        <Upload className="w-3.5 h-3.5 text-slate-600" />
                        <span>{language === 'ar' ? 'رفع صورة 250x250' : 'Charger une image 250x250'}</span>
                        <input type="file" accept="image/*" onChange={handlePopupImageUpload} className="hidden" />
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-800 mb-1.5">
                          {language === 'ar' ? 'رابط الوجهة (URL de destination)' : 'URL de destination'}
                        </label>
                        <input
                          type="text"
                          value={popupConfig.targetUrl}
                          onChange={(e) => setPopupConfig({ ...popupConfig, targetUrl: e.target.value })}
                          placeholder="https://votre-lien.com"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono text-slate-800 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1.5">
                          {language === 'ar' ? 'المدة (ثانية)' : 'Durée (secondes)'}
                        </label>
                        <input
                          type="number"
                          min={5}
                          max={300}
                          value={popupConfig.durationSeconds}
                          onChange={(e) =>
                            setPopupConfig({
                              ...popupConfig,
                              durationSeconds: Math.max(5, Number(e.target.value) || 30),
                            })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono text-slate-800 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        type="submit"
                        disabled={isSavingPopup}
                        className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm shadow-md transition-all cursor-pointer flex items-center gap-2 disabled:opacity-60"
                      >
                        {isSavingPopup ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        <span>{language === 'ar' ? 'حفظ النافذة المنبثقة' : 'Enregistrer le Popup'}</span>
                      </button>
                    </div>
                  </form>

                  <div className="lg:col-span-5 bg-slate-50 border border-slate-200 p-5 rounded-3xl space-y-3">
                    <div className="text-xs font-bold text-slate-700">
                      {language === 'ar' ? 'معاينة Popup (250x250) :' : 'Aperçu du Popup (250x250) :'}
                    </div>
                    {popupConfig.enabled && (popupConfig.imageUrl || popupConfig.title || popupConfig.description) ? (
                      <PopupBannerModal popupBanner={popupConfig} language={language} previewMode />
                    ) : (
                      <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-8 text-center text-xs text-slate-400">
                        {language === 'ar'
                          ? 'النافذة المنبثقة معطلة حالياً ولن تظهر للزوار.'
                          : 'Popup désactivé — masqué pour les visiteurs.'}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: LOCATIONS & QUARTIERS */}
          {activeTab === 'locations' && (
            <div className="space-y-6">
              {locationSuccessMsg && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl flex items-center gap-2.5 text-xs sm:text-sm font-semibold animate-in fade-in">
                  <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>{locationSuccessMsg}</span>
                </div>
              )}

              {/* Form 1: Add New City / Commune */}
              <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm sm:text-base text-slate-900">
                      {language === 'ar' ? 'إضافة مدينة أو جماعة ترابية جديدة' : 'Ajouter une Nouvelle Ville / Commune'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {language === 'ar' ? 'أدخل اسم المدينة بالفرنسية والعربية وقائمة الأحياء التابعة لها' : 'Nom de la commune en FR & AR avec sa liste initiale de quartiers'}
                    </p>
                  </div>
                </div>

                <form onSubmit={handleCreateCity} className="space-y-4 pt-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Nom Ville/Commune (Français) *
                      </label>
                      <input
                        type="text"
                        value={newCityFr}
                        onChange={(e) => setNewCityFr(e.target.value)}
                        placeholder="Ex: Aourir, Taghazout, Tiznit..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                        required
                      />
                    </div>

                    <div dir="rtl">
                      <label className="block text-xs font-bold text-slate-700 mb-1 text-right">
                        اسم المدينة / الجماعة (بالعربية) *
                      </label>
                      <input
                        type="text"
                        value={newCityAr}
                        onChange={(e) => setNewCityAr(e.target.value)}
                        placeholder="مثال: أورير، تغازوت، تيزنيت..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 text-right"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Quartiers initiaux (Français, séparés par virgule)
                      </label>
                      <textarea
                        rows={2}
                        value={newQuartiersFr}
                        onChange={(e) => setNewQuartiersFr(e.target.value)}
                        placeholder="Ex: Centre, Plage, Hay Salam, Tamraght..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                      />
                    </div>

                    <div dir="rtl">
                      <label className="block text-xs font-bold text-slate-700 mb-1 text-right">
                        الأحياء الأولية (بالعربية، مفصولة بفواصل)
                      </label>
                      <textarea
                        rows={2}
                        value={newQuartiersAr}
                        onChange={(e) => setNewQuartiersAr(e.target.value)}
                        placeholder="مثال: المركز، الشاطئ، حي السلام، تمراغت..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 text-right"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={isSubmittingLocation}
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{language === 'ar' ? 'إضافة المدينة' : 'Créer la Ville / Commune'}</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Form 2: Add Quartier to Existing City */}
              <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center font-bold">
                    <FolderPlus className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm sm:text-base text-slate-900">
                      {language === 'ar' ? 'إضافة حي إلى مدينة حالية' : 'Ajouter un Quartier à une Ville existante'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {language === 'ar' ? 'اختر المدينة ثم أضف الحي الجديد' : 'Sélectionnez la ville et saisissez le nom du quartier'}
                    </p>
                  </div>
                </div>

                <form onSubmit={handleAddQuartierToCity} className="space-y-4 pt-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {language === 'ar' ? 'اختر المدينة المستهدفة *' : 'Sélectionnez la Ville / Commune *'}
                    </label>
                    <select
                      value={selectedCityForQuartier}
                      onChange={(e) => setSelectedCityForQuartier(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-white focus:outline-hidden focus:border-emerald-600"
                      required
                    >
                      {cities.map((city) => (
                        <option key={city.id} value={city.id}>
                          {city.nameFr} ({city.nameAr}) - {city.neighborhoodsFr.length} quartiers
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Nom du Quartier (Français) *
                      </label>
                      <input
                        type="text"
                        value={singleQuartierFr}
                        onChange={(e) => setSingleQuartierFr(e.target.value)}
                        placeholder="Ex: Haut Founty, Talborjt, Dakhla..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:border-emerald-600"
                        required
                      />
                    </div>

                    <div dir="rtl">
                      <label className="block text-xs font-bold text-slate-700 mb-1 text-right">
                        اسم الحي (بالعربية)
                      </label>
                      <input
                        type="text"
                        value={singleQuartierAr}
                        onChange={(e) => setSingleQuartierAr(e.target.value)}
                        placeholder="مثال: فونتي العليا، تالبرجت، الداخلة..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:border-emerald-600 text-right"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{language === 'ar' ? 'إضافة هذا الحي' : 'Ajouter le Quartier'}</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* List of Current Cities & Neighborhoods */}
              <div className="space-y-4">
                <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-emerald-600" />
                  <span>{language === 'ar' ? 'قائمة المدن والأحياء المسجلة في النظام' : 'Villes & Quartiers Enregistrés'}</span>
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {cities.map((city) => (
                    <div
                      key={city.id}
                      className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-2xs hover:border-emerald-300 transition-colors"
                    >
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                        <div>
                          <h5 className="font-extrabold text-sm text-slate-900">
                            {city.nameFr}{' '}
                            <span className="text-slate-400 font-normal">/ {city.nameAr}</span>
                          </h5>
                          <span className="text-[11px] text-emerald-700 font-semibold">
                            {city.neighborhoodsFr.length} {language === 'ar' ? 'حي مسجل' : 'quartiers'}
                          </span>
                        </div>

                        <button
                          onClick={() => handleDeleteCity(city.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title={language === 'ar' ? 'حذف المدينة' : 'Supprimer'}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Quartiers Badges */}
                      <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto no-scrollbar pt-1">
                        {city.neighborhoodsFr.map((quartier, qIdx) => (
                          <span
                            key={qIdx}
                            className="inline-flex items-center gap-1 text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-lg border border-slate-200"
                          >
                            <span>{quartier}</span>
                            {city.neighborhoodsAr[qIdx] && (
                              <span className="text-slate-400 text-[10px]">({city.neighborhoodsAr[qIdx]})</span>
                            )}
                            <button
                              onClick={() => handleDeleteQuartier(city.id, qIdx)}
                              className="text-slate-400 hover:text-rose-600 ml-0.5 cursor-pointer"
                              title="Supprimer ce quartier"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: ALL LISTINGS */}
          {activeTab === 'listings' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute start-3 top-3 pointer-events-none" />
                  <input
                    type="text"
                    value={listingSearch}
                    onChange={(e) => setListingSearch(e.target.value)}
                    placeholder={language === 'ar' ? 'البحث في الإعلانات...' : 'Rechercher une annonce...'}
                    className="w-full ps-9 pe-4 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:border-emerald-600"
                  />
                </div>

                <div className="text-xs text-slate-500 font-semibold self-end sm:self-center">
                  {filteredListings.length} {language === 'ar' ? 'إعلان معروض' : 'annonces trouvées'}
                </div>
              </div>

              {/* Listings Table */}
              <div className="border border-slate-200 rounded-2xl overflow-hidden overflow-x-auto">
                <table className="w-full text-start text-xs">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                    <tr>
                      <th className="p-3 text-start">Annonce</th>
                      <th className="p-3 text-start">Ville / Quartier</th>
                      <th className="p-3 text-start">Prix</th>
                      <th className="p-3 text-start">Vues</th>
                      <th className="p-3 text-start">Statut</th>
                      <th className="p-3 text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredListings.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="p-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={item.images[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=150&q=80'}
                              alt=""
                              className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="font-bold text-slate-900 truncate max-w-xs">{item.title}</div>
                              <div className="text-[10px] text-slate-400">Réf: {item.id} • {item.sellerName}</div>
                            </div>
                          </div>
                        </td>
                        <td className="p-3">
                          <span className="font-semibold text-slate-700">{item.city}</span>
                          <span className="text-[10px] text-slate-400 block">{item.neighborhood}</span>
                        </td>
                        <td className="p-3 font-bold text-emerald-700 whitespace-nowrap">
                          {item.price.toLocaleString()} {item.currency}
                        </td>
                        <td className="p-3 text-slate-600 font-medium">{item.views}</td>
                        <td className="p-3 whitespace-nowrap">
                          <button
                            onClick={() => onListingStatusChanged(item.id, item.status === 'active' ? 'sold' : 'active')}
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-colors ${
                              item.status === 'active'
                                ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                            }`}
                          >
                            {item.status === 'active' ? (language === 'ar' ? 'نشط' : 'Actif') : (language === 'ar' ? 'مباع' : 'Vendu')}
                          </button>
                        </td>
                        <td className="p-3 text-end whitespace-nowrap">
                          <button
                            onClick={() => onListingDeleted(item.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Supprimer cette annonce"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: GOOGLE ADSENSE */}
          {activeTab === 'adsense' && (
            <form onSubmit={handleSaveAdSense} className="space-y-6">
              {adSenseSaved && (
                <div className="bg-amber-50 border border-amber-300 text-amber-900 p-4 rounded-2xl flex items-center gap-2.5 text-xs sm:text-sm font-semibold animate-in fade-in">
                  <CheckCircle className="w-5 h-5 text-amber-600 shrink-0" />
                  <span>
                    {language === 'ar' 
                      ? 'تم حفظ إعدادات Google AdSense في قاعدة البيانات بنجاح!' 
                      : 'Configuration Google AdSense enregistrée en base de données et appliquée sur le site !'}
                  </span>
                </div>
              )}

              {adSenseError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-2xl flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  <span>{adSenseError}</span>
                </div>
              )}

              {/* Publisher ID Box */}
              <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-bold">
                    <DollarSign className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm sm:text-base text-slate-900">
                      {language === 'ar' ? 'معرف الناشر في جوجل أدسنس (Publisher ID)' : 'Identifiant Éditeur Google AdSense'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {language === 'ar' ? 'ادخل المعرف الخاص بك بصيغة ca-pub-XXXXXXXXXXXXXXXX' : 'Format requis : ca-pub-XXXXXXXXXXXXXXXX'}
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  <input
                    type="text"
                    value={adSenseConfig.publisherId}
                    onChange={(e) => setAdSenseConfig({ ...adSenseConfig, publisherId: e.target.value })}
                    placeholder="ca-pub-XXXXXXXXXXXXXXXX"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 font-mono text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:border-amber-500 focus:ring-1 focus:ring-amber-500 bg-white"
                  />
                </div>

                {/* AdSense Visibility Toggle for Placeholder Boxes */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                  <div>
                    <div className="text-xs font-bold text-slate-800">
                      {language === 'ar'
                        ? 'إظهار مساحات إعلانات AdSense على الموقع (ظاهر / مخفي)'
                        : 'Afficher les emplacements publicitaires AdSense sur le site (Visible / Masqué)'}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {language === 'ar'
                        ? 'قم بإخفائها للحفاظ على مظهر نظيف أثناء انتظار موافقة Google AdSense'
                        : "Masquez-les pour garder un site propre en attendant l'approbation Google AdSense"}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setAdSenseConfig({ ...adSenseConfig, showAdSlots: !adSenseConfig.showAdSlots })}
                    className="cursor-pointer shrink-0 flex items-center gap-2"
                  >
                    <span className={`text-[11px] font-bold ${adSenseConfig.showAdSlots ? 'text-emerald-700' : 'text-slate-500'}`}>
                      {adSenseConfig.showAdSlots ? (language === 'ar' ? 'ظاهر' : 'Visible') : (language === 'ar' ? 'مخفي' : 'Masqué')}
                    </span>
                    {adSenseConfig.showAdSlots ? (
                      <ToggleRight className="w-8 h-8 text-emerald-600" />
                    ) : (
                      <ToggleLeft className="w-8 h-8 text-slate-300" />
                    )}
                  </button>
                </div>

                {/* Auto Ads Toggle */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                  <div>
                    <div className="text-xs font-bold text-slate-800">
                      {language === 'ar' ? 'الإعلانات التلقائية (Auto Ads)' : 'Activer les Annonces Automatiques (Auto Ads)'}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {language === 'ar' ? 'يقوم جوجل بوضع الإعلانات تلقائياً في أفضل الأماكن' : 'Google optimise automatiquement les emplacements'}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setAdSenseConfig({ ...adSenseConfig, enableAutoAds: !adSenseConfig.enableAutoAds })}
                    className="cursor-pointer"
                  >
                    {adSenseConfig.enableAutoAds ? (
                      <ToggleRight className="w-8 h-8 text-emerald-600" />
                    ) : (
                      <ToggleLeft className="w-8 h-8 text-slate-300" />
                    )}
                  </button>
                </div>
              </div>

              {/* Verification & ads.txt info */}
              <div className="bg-emerald-50/60 border border-emerald-200 rounded-3xl p-5 space-y-2 text-xs">
                <div className="font-bold text-emerald-900 flex items-center justify-between">
                  <span>{language === 'ar' ? 'ملف التحقق ads.txt وحقن <head> التلقائي' : 'Vérification Google AdSense (<head> & /ads.txt)'}</span>
                  <a
                    href="/ads.txt"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-700 hover:text-emerald-900 underline inline-flex items-center gap-1"
                  >
                    <span>/ads.txt</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <p className="text-emerald-800">
                  {/^ca-pub-\d{8,}$/i.test(adSenseConfig.publisherId.trim())
                    ? (language === 'ar'
                        ? `تم تفعيل التحقق لـ ${adSenseConfig.publisherId.trim()} في رأس الصفحة و /ads.txt.`
                        : `Script AdSense & balise meta actifs dans <head> et /ads.txt pour ${adSenseConfig.publisherId.trim()}.`)
                    : (language === 'ar'
                        ? 'أدخل معرف ca-pub-... صالح واضغط حفظ لتفعيل السكربت تلقائياً في <head> و /ads.txt.'
                        : 'Saisissez un Publisher ID ca-pub-... valide et enregistrez pour activer le script dans <head> et /ads.txt.')}
                </p>
              </div>

              {/* Code Snippet Box */}
              <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Code2 className="w-4 h-4 text-emerald-600" />
                    <span>{language === 'ar' ? 'كود التفعيل (AdSense Script)' : 'Script d\'intégration AdSense'}</span>
                  </label>

                  <button
                    type="button"
                    onClick={copyScript}
                    className="text-[11px] text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    {copiedScript ? (
                      <>
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>{language === 'ar' ? 'تم النسخ!' : 'Copié !'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{language === 'ar' ? 'نسخ الكود' : 'Copier'}</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="bg-slate-900 text-slate-200 p-3 rounded-xl font-mono text-[11px] overflow-x-auto select-all leading-relaxed">
                  {adSenseScriptTag}
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSavingAdSense}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black text-xs sm:text-sm shadow-md transition-all cursor-pointer flex items-center gap-2 disabled:opacity-60"
                >
                  {isSavingAdSense && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{language === 'ar' ? 'حفظ إعدادات Google AdSense' : 'Enregistrer la configuration AdSense'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

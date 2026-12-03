import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSearch } from './components/HeroSearch';
import { AdSenseSlot } from './components/AdSenseSlot';
import { CategoryGrid } from './components/CategoryGrid';
import { ListingCard } from './components/ListingCard';
import { FilterSidebar } from './components/FilterSidebar';
import { ListingDetailPage } from './components/ListingDetailPage';
import { PostAdPage } from './components/PostAdPage';
import { UserDashboardModal } from './components/UserDashboardModal';
import { AdminPage } from './components/AdminPage';
import { AdminLoginGate } from './components/AdminLoginGate';
import { AuthModal } from './components/AuthModal';
import { Footer } from './components/Footer';
import { PopupBannerModal } from './components/PopupBannerModal';
import { Listing, Category, CityZone, FilterState, Language, UserProfile, TopBannerConfig, SponsoredBannerConfig, AdSenseSettingsConfig, PopupBannerConfig } from './types';
import { CATEGORIES, CITY_ZONES, INITIAL_LISTINGS, DEFAULT_TOP_BANNER } from './data/initialData';
import { translations } from './i18n/translations';
import { generateListingSlug, extractIdFromSlug, getListingPath } from './utils/slug';
import { authFetch, clearAuthSession, getAuthToken } from './utils/auth';
import { Sparkles, Grid, Frown, Loader2 } from 'lucide-react';

export default function App() {
  // Localization State
  const [language, setLanguage] = useState<Language>('fr');

  // Core Data States
  const [listings, setListings] = useState<Listing[]>(INITIAL_LISTINGS);
  const [categories, setCategories] = useState<Category[]>(() =>
    CATEGORIES.map((cat) => ({ ...cat, count: 0 }))
  );
  const [cities, setCities] = useState<CityZone[]>(CITY_ZONES);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [sponsoredBanner, setSponsoredBanner] = useState<SponsoredBannerConfig>({
    enabled: false,
    title: 'Sponsorisé',
    imageUrl: '',
    targetUrl: '',
  });
  const [adSenseSettings, setAdSenseSettings] = useState<AdSenseSettingsConfig>({
    publisherId: '',
    enableAutoAds: true,
    showAdSlots: false,
    leaderboardSlot: '',
    sidebarSlot: '',
    infeedSlot: '',
  });
  const [popupBanner, setPopupBanner] = useState<PopupBannerConfig>({
    enabled: false,
    imageUrl: '',
    title: '',
    description: '',
    targetUrl: '',
    durationSeconds: 30,
  });

  // Top Announcement Banner State (configured via Admin Dashboard)
  const [topBanner, setTopBanner] = useState<TopBannerConfig>(() => {
    try {
      const saved = localStorage.getItem('joutia_agadir_top_banner_config');
      return saved ? JSON.parse(saved) : DEFAULT_TOP_BANNER;
    } catch {
      return DEFAULT_TOP_BANNER;
    }
  });

  // User posted ads (stored in state for active session)
  const [userCreatedAdIds, setUserCreatedAdIds] = useState<string[]>([]);

  // User Account & Session State
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('joutia_agadir_current_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  // Dedicated Page or Modals
  const [activeListingSlug, setActiveListingSlug] = useState<string | null>(null);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [isPostingAd, setIsPostingAd] = useState<boolean>(false);
  const [isDashboardOpen, setIsDashboardOpen] = useState<boolean>(false);
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(false);
  const [dashboardTab, setDashboardTab] = useState<'ads' | 'favorites' | 'profile'>('ads');

  // Filters
  const [filters, setFilters] = useState<FilterState>({
    query: '',
    category: 'all',
    city: 'all',
    neighborhood: 'all',
    minPrice: '',
    maxPrice: '',
    condition: 'all',
    sellerType: 'all',
    sortBy: 'recent'
  });

  // Handle URL route inspection on mount and popstate (browser back/forward button)
  useEffect(() => {
    const handleUrlRoute = () => {
      const pathname = window.location.pathname;
      if (pathname === '/gisteadmin' || pathname === '/gisteadmin/adsense') {
        setIsAdminOpen(true);
        setSelectedListing(null);
        setActiveListingSlug(null);
        setIsPostingAd(false);
        setIsDashboardOpen(false);
        return;
      }

      if (pathname === '/mon-compte' || pathname === '/compte') {
        setIsDashboardOpen(true);
        setDashboardTab('profile');
        setSelectedListing(null);
        setActiveListingSlug(null);
        setIsPostingAd(false);
        return;
      }

      if (pathname === '/connexion' || pathname === '/login') {
        setAuthMode('login');
        setIsAuthOpen(true);
        return;
      }

      if (pathname === '/inscription' || pathname === '/register') {
        setAuthMode('register');
        setIsAuthOpen(true);
        return;
      }

      if (pathname === '/publier-une-annonce' || pathname === '/deposer-une-annonce') {
        setIsPostingAd(true);
        setSelectedListing(null);
        setActiveListingSlug(null);
        setIsAdminOpen(false);
        setIsDashboardOpen(false);
        return;
      }

      if (pathname.startsWith('/annonce/')) {
        const slug = pathname.replace('/annonce/', '');
        if (slug) {
          setIsPostingAd(false);
          setActiveListingSlug(slug);
          const listingId = extractIdFromSlug(slug);
          // Look in current listings or initialListings
          const found = listings.find((l) => l.id === listingId) || INITIAL_LISTINGS.find((l) => l.id === listingId);
          if (found) {
            setSelectedListing(found);
          } else {
            // Fetch directly from server
            authFetch(`/api/listings/${listingId}`)
              .then((res) => res.json())
              .then((data) => {
                if (data.success && data.data) {
                  setSelectedListing(data.data);
                }
              })
              .catch(() => {});
          }
          return;
        }
      }
      // If root or other path
      setIsPostingAd(false);
      setActiveListingSlug(null);
      setSelectedListing(null);
      setIsAdminOpen(false);
    };

    handleUrlRoute();
    window.addEventListener('popstate', handleUrlRoute);
    return () => window.removeEventListener('popstate', handleUrlRoute);
  }, [listings]);

  // Handle RTL & LTR changes in document element
  useEffect(() => {
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  // Fetch listings from backend with active filters
  const fetchListings = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.query) params.append('query', filters.query);
      if (filters.category && filters.category !== 'all') {
        params.append('category', filters.category);
        params.append('status', 'active');
      }
      if (filters.city && filters.city !== 'all') params.append('city', filters.city);
      if (filters.neighborhood && filters.neighborhood !== 'all') params.append('neighborhood', filters.neighborhood);
      if (filters.condition && filters.condition !== 'all') params.append('condition', filters.condition);
      if (filters.sellerType && filters.sellerType !== 'all') params.append('sellerType', filters.sellerType);
      if (filters.minPrice) params.append('minPrice', String(filters.minPrice));
      if (filters.maxPrice) params.append('maxPrice', String(filters.maxPrice));
      if (filters.sortBy) params.append('sortBy', filters.sortBy);

      const res = await authFetch(`/api/listings?${params.toString()}`);
      if (res.ok) {
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setListings(json.data);
        }
      }
    } catch (err) {
      console.warn('Using client-side store fallback:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch initial locations from backend
  const fetchLocations = async () => {
    try {
      const res = await authFetch('/api/locations');
      if (res.ok) {
        const json = await res.json();
        if (json.success && Array.isArray(json.data) && json.data.length > 0) {
          setCities(json.data);
        }
      }
    } catch (err) {
      // Keep initial
    }
  };

  // Fetch top announcement banner from backend
  const fetchBanner = async () => {
    try {
      const res = await authFetch('/api/banner');
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          setTopBanner(json.data);
        }
      }
    } catch (err) {
      // Keep initial
    }
  };

  // Fetch categories with live DB counts
  const fetchCategories = async () => {
    try {
      const res = await authFetch('/api/categories');
      if (res.ok) {
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setCategories(json.data);
        }
      }
    } catch {
      // Keep current categories
    }
  };

  // Fetch listing-detail sponsored banner settings
  const fetchSponsoredBanner = async () => {
    try {
      const res = await authFetch('/api/settings/sponsored-banner');
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          setSponsoredBanner(json.data);
        }
      }
    } catch {
      // Keep default disabled state
    }
  };

  // Fetch Google AdSense settings
  const fetchAdSenseSettings = async () => {
    try {
      const res = await authFetch('/api/settings/adsense');
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          setAdSenseSettings(json.data);
        }
      }
    } catch {
      // Keep default settings
    }
  };

  // Fetch promotional popup banner settings
  const fetchPopupBanner = async () => {
    try {
      const res = await authFetch('/api/settings/popup-banner');
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          setPopupBanner(json.data);
        }
      }
    } catch {
      // Keep default disabled state
    }
  };

  // Inject Google AdSense verification meta & script into <head> when valid ca-pub-... ID is configured
  useEffect(() => {
    const pubId = (adSenseSettings.publisherId || '').trim();
    const isValidPubId = /^ca-pub-\d{8,}$/i.test(pubId);
    const scriptId = 'google-adsense-script';

    let metaEl = document.querySelector('meta[name="google-adsense-account"]') as HTMLMetaElement | null;
    const existingScript = document.getElementById(scriptId) as HTMLScriptElement | null;

    if (isValidPubId) {
      if (!metaEl) {
        metaEl = document.createElement('meta');
        metaEl.name = 'google-adsense-account';
        document.head.appendChild(metaEl);
      }
      metaEl.content = pubId;

      const desiredSrc = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(pubId)}`;
      if (existingScript) {
        if (existingScript.src !== desiredSrc) {
          existingScript.src = desiredSrc;
        }
      } else {
        const scriptEl = document.createElement('script');
        scriptEl.id = scriptId;
        scriptEl.async = true;
        scriptEl.src = desiredSrc;
        scriptEl.crossOrigin = 'anonymous';
        document.head.appendChild(scriptEl);
      }
    } else {
      if (metaEl) metaEl.remove();
      if (existingScript) existingScript.remove();
    }
  }, [adSenseSettings.publisherId, adSenseSettings.enableAutoAds]);

  // Fetch authenticated user's favorites from backend
  const fetchFavorites = async () => {
    if (!currentUser || !getAuthToken()) {
      setFavoriteIds([]);
      return;
    }
    try {
      const res = await authFetch('/api/favorites');
      if (res.ok) {
        const json = await res.json();
        if (json.success && Array.isArray(json.favoriteIds)) {
          setFavoriteIds(json.favoriteIds);
        }
      } else if (res.status === 401) {
        setFavoriteIds([]);
      }
    } catch {
      // Keep current favorites on transient error
    }
  };

  useEffect(() => {
    fetchLocations();
    fetchBanner();
    fetchCategories();
    fetchSponsoredBanner();
    fetchAdSenseSettings();
    fetchPopupBanner();

    if (getAuthToken()) {
      authFetch('/api/auth/me')
        .then(async (res) => {
          if (res.ok) {
            const json = await res.json();
            if (json.success && json.user) {
              handleAuthSuccess(json.user);
            }
          } else if (res.status === 401) {
            setCurrentUser(null);
            setFavoriteIds([]);
            clearAuthSession();
          }
        })
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    fetchFavorites();
  }, [currentUser?.id]);

  useEffect(() => {
    fetchListings();
  }, [filters]);

  // Toggle Favorite
  const handleToggleFavorite = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    const wasFavorite = favoriteIds.includes(id);
    // Optimistic update
    setFavoriteIds((prev) =>
      wasFavorite ? prev.filter((favId) => favId !== id) : [...prev, id]
    );

    if (!currentUser || !getAuthToken()) {
      return;
    }

    try {
      const res = await authFetch(`/api/favorites/${id}`, { method: 'POST' });
      if (res.ok) {
        const json = await res.json();
        if (json.success && Array.isArray(json.favoriteIds)) {
          setFavoriteIds(json.favoriteIds);
        }
      } else {
        // Revert optimistic update on failure
        setFavoriteIds((prev) =>
          wasFavorite ? [...prev, id] : prev.filter((favId) => favId !== id)
        );
      }
    } catch {
      // Ignored on transient network error
    }
  };

  // Open single listing detail on its OWN DEDICATED PAGE with SEO URL
  const handleSelectListing = async (listing: Listing) => {
    setSelectedListing(listing);
    const newPath = getListingPath(listing);
    window.history.pushState({ listingId: listing.id }, '', newPath);
    setActiveListingSlug(generateListingSlug(listing));
    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      const res = await authFetch(`/api/listings/${listing.id}`);
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setSelectedListing(json.data);
          // Update in local state view count
          setListings((prev) => prev.map((item) => (item.id === listing.id ? json.data : item)));
        }
      }
    } catch (err) {
      // Keep existing
    }
  };

  // Open Post Ad page with clean URL
  const handleOpenPostAd = () => {
    setSelectedListing(null);
    setActiveListingSlug(null);
    setIsPostingAd(true);
    window.history.pushState({}, '', '/publier-une-annonce');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Auth Handlers
  const handleAuthSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    try {
      localStorage.setItem('joutia_agadir_current_user', JSON.stringify(user));
    } catch {
      // ignore
    }
  };

  const handleLogout = async () => {
    setCurrentUser(null);
    setFavoriteIds([]);
    clearAuthSession();
    try {
      await authFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
  };

  const handleOpenAuth = (mode: 'login' | 'register' = 'login') => {
    setAuthMode(mode);
    setIsAuthOpen(true);
  };

  // Open Admin page with clean URL (restricted to admin role)
  const handleOpenAdmin = () => {
    if (currentUser?.role !== 'admin') return;
    setSelectedListing(null);
    setActiveListingSlug(null);
    setIsPostingAd(false);
    setIsAdminOpen(true);
    window.history.pushState({}, '', '/gisteadmin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Back to home listings page
  const handleBackToHome = () => {
    setSelectedListing(null);
    setActiveListingSlug(null);
    setIsPostingAd(false);
    setIsAdminOpen(false);
    window.history.pushState({}, '', '/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Site logo click: navigate home and reset active search/category/views
  const handleGoHome = () => {
    setSelectedListing(null);
    setActiveListingSlug(null);
    setIsPostingAd(false);
    setIsAdminOpen(false);
    setIsDashboardOpen(false);
    setIsAuthOpen(false);
    handleResetFilters();
    window.history.pushState({}, '', '/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Category selection: navigate to listings view and filter active listings
  const handleSelectCategory = (category: string) => {
    if (selectedListing || activeListingSlug || isPostingAd || isAdminOpen) {
      handleBackToHome();
    }
    updateFilters({ category });
    setTimeout(() => {
      const el = document.getElementById('listings-grid');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 50);
  };

  // Callback when a new ad is created
  const handleAdCreated = (newListing: Listing) => {
    setListings(prev => [newListing, ...prev]);
    setUserCreatedAdIds(prev => [newListing.id, ...prev]);
    fetchCategories();
  };

  // Delete listing from user dashboard
  const handleDeleteListing = async (id: string) => {
    setListings(prev => prev.filter(l => l.id !== id));
    setUserCreatedAdIds(prev => prev.filter(item => item !== id));
    try {
      await authFetch(`/api/listings/${id}`, { method: 'DELETE' });
      fetchCategories();
    } catch (err) {
      // Ignored
    }
  };

  // Toggle active/sold status
  const handleToggleListingStatus = async (id: string, newStatus: 'active' | 'sold') => {
    setListings(prev => prev.map(l => l.id === id ? { ...l, status: newStatus } : l));
    try {
      await authFetch(`/api/listings/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      fetchCategories();
    } catch (err) {
      // Ignored
    }
  };

  // Filter setters
  const updateFilters = (newFilters: Partial<FilterState>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const handleResetFilters = () => {
    setFilters({
      query: '',
      category: 'all',
      city: 'all',
      neighborhood: 'all',
      minPrice: '',
      maxPrice: '',
      condition: 'all',
      sellerType: 'all',
      sortBy: 'recent'
    });
  };

  const t = translations[language];

  const userListings = listings.filter((l) =>
    currentUser ? l.userId === currentUser.id || userCreatedAdIds.includes(l.id) : userCreatedAdIds.includes(l.id)
  );
  const favoriteListings = listings.filter(l => favoriteIds.includes(l.id));

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-emerald-500 selection:text-white">
      {/* Header & Navbar */}
      <Navbar
        language={language}
        onLanguageChange={setLanguage}
        onOpenPostAd={handleOpenPostAd}
        onOpenDashboard={(tab) => {
          setDashboardTab(tab || 'ads');
          setIsDashboardOpen(true);
        }}
        onOpenAuth={handleOpenAuth}
        currentUser={currentUser}
        onOpenAdmin={currentUser?.role === 'admin' ? handleOpenAdmin : undefined}
        favoriteCount={favoriteIds.length}
        selectedCity={filters.city}
        onSelectCity={(city) => updateFilters({ city })}
        onGoHome={handleGoHome}
      />

      {/* Conditional: Dedicated Listing Page OR Dedicated Post Ad Page OR Dedicated Admin Dashboard Page OR Main Catalog */}
      {selectedListing ? (
        <ListingDetailPage
          listing={selectedListing}
          language={language}
          onBack={handleBackToHome}
          isFavorite={favoriteIds.includes(selectedListing.id)}
          onToggleFavorite={handleToggleFavorite}
          onSelectListing={handleSelectListing}
          relatedListings={listings.filter((l) => l.id !== selectedListing.id && (l.city === selectedListing.city || l.category === selectedListing.category))}
          sponsoredBanner={sponsoredBanner}
        />
      ) : isPostingAd ? (
        <PostAdPage
          language={language}
          categories={categories}
          cities={cities}
          onBack={handleBackToHome}
          onAdCreated={handleAdCreated}
          onSelectListing={handleSelectListing}
        />
      ) : isAdminOpen ? (
        currentUser?.role === 'admin' ? (
          <AdminPage
            language={language}
            listings={listings}
            cities={cities}
            categories={categories}
            currentBanner={topBanner}
            currentSponsoredBanner={sponsoredBanner}
            currentAdSenseSettings={adSenseSettings}
            currentPopupBanner={popupBanner}
            onBack={handleBackToHome}
            onLocationsUpdated={(newLocs) => setCities(newLocs)}
            onListingStatusChanged={handleToggleListingStatus}
            onListingDeleted={handleDeleteListing}
            onBannerUpdated={(newBanner) => setTopBanner(newBanner)}
            onSponsoredBannerUpdated={(newSponsored) => setSponsoredBanner(newSponsored)}
            onAdSenseUpdated={(newAdSense) => setAdSenseSettings(newAdSense)}
            onPopupBannerUpdated={(newPopup) => setPopupBanner(newPopup)}
          />
        ) : (
          <AdminLoginGate
            language={language}
            currentUser={currentUser}
            onAuthSuccess={handleAuthSuccess}
            onLogout={handleLogout}
            onBack={handleBackToHome}
          />
        )
      ) : (
        <>
          {/* Hero & Search Engine */}
          <HeroSearch
            language={language}
            searchQuery={filters.query}
            onSearchChange={(query) => updateFilters({ query })}
            selectedCity={filters.city}
            onCityChange={(city) => updateFilters({ city })}
            selectedCategory={filters.category}
            onCategoryChange={(category) => updateFilters({ category })}
            cities={cities}
            categories={categories}
            totalAdsCount={listings.length}
            topBanner={topBanner}
          />

          {/* Google AdSense Top Leaderboard Banner */}
          <AdSenseSlot
            type="leaderboard"
            language={language}
            slotId={adSenseSettings.leaderboardSlot || adSenseSettings.publisherId || 'ca-pub-123456'}
            showAdSlots={adSenseSettings.showAdSlots}
          />

          {/* Category Pills Bar */}
          <CategoryGrid
            categories={categories}
            selectedCategory={filters.category}
            onSelectCategory={handleSelectCategory}
            language={language}
          />

          {/* Main Content: Filters + Listings Grid */}
          <main id="listings-grid" className="max-w-7xl mx-auto px-4 py-6 w-full flex-1">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Sidebar: Filters & 300x250 AdSense Banner */}
              <aside className="lg:col-span-3">
                <FilterSidebar
                  filters={filters}
                  onFilterChange={updateFilters}
                  onResetFilters={handleResetFilters}
                  language={language}
                  showAdSlots={adSenseSettings.showAdSlots}
                  adSlotId={adSenseSettings.sidebarSlot || adSenseSettings.publisherId}
                />
              </aside>

              {/* Right Main Column: Listings Grid */}
              <div className="lg:col-span-9 space-y-6">
                {/* Active search headline & count */}
                <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-xs">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
                    <Grid className="w-4 h-4 text-emerald-600" />
                    <span>
                      {filters.city !== 'all' ? `${filters.city} : ` : ''}
                      {listings.length} {language === 'ar' ? 'إعلان متاح' : 'annonces disponibles'}
                    </span>
                    {filters.category !== 'all' && (
                      <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md font-semibold">
                        {categories.find((c) => c.id === filters.category)?.nameFr}
                      </span>
                    )}
                  </div>

                  {/* Reset button if filtered */}
                  {(filters.query || filters.category !== 'all' || filters.city !== 'all' || filters.condition !== 'all' || filters.minPrice || filters.maxPrice) && (
                    <button
                      onClick={handleResetFilters}
                      className="text-xs text-emerald-700 hover:text-emerald-800 font-bold underline cursor-pointer"
                    >
                      {t.clearFilters}
                    </button>
                  )}
                </div>

                {/* Loading Indicator */}
                {isLoading && (
                  <div className="py-12 text-center flex items-center justify-center gap-2 text-slate-500">
                    <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
                    <span className="text-sm font-semibold">Chargement des annonces...</span>
                  </div>
                )}

                {/* Empty State */}
                {!isLoading && listings.length === 0 && (
                  <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4 shadow-xs">
                    <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                      <Frown className="w-8 h-8" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">{t.noListingsFound}</h3>
                    <p className="text-xs text-slate-500 max-w-md mx-auto">{t.tryAnotherSearch}</p>
                    <button
                      onClick={handleResetFilters}
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer transition-colors"
                    >
                      {t.clearFilters}
                    </button>
                  </div>
                )}

                {/* Grid of Listings with In-Feed AdSense insertions */}
                {!isLoading && listings.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                    {listings.map((listing, index) => {
                      const isFav = favoriteIds.includes(listing.id);
                      return (
                        <React.Fragment key={listing.id}>
                          <ListingCard
                            listing={listing}
                            language={language}
                            isFavorite={isFav}
                            onToggleFavorite={handleToggleFavorite}
                            onSelectListing={handleSelectListing}
                          />

                          {/* In-Feed AdSense native banner injected after 4th item */}
                          {index === 3 && (
                            <AdSenseSlot
                              type="infeed"
                              language={language}
                              slotId={adSenseSettings.infeedSlot || adSenseSettings.publisherId || 'ca-pub-infeed-456'}
                              showAdSlots={adSenseSettings.showAdSlots}
                            />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </main>
        </>
      )}

      {/* Footer */}
      <Footer
        language={language}
        onSelectCity={(city) => {
          if (selectedListing || activeListingSlug || isPostingAd || isAdminOpen) handleBackToHome();
          updateFilters({ city });
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSelectCategory={handleSelectCategory}
        onOpenAdmin={currentUser?.role === 'admin' ? handleOpenAdmin : undefined}
      />

      <UserDashboardModal
        isOpen={isDashboardOpen}
        onClose={() => {
          setIsDashboardOpen(false);
          if (window.location.pathname === '/mon-compte' || window.location.pathname === '/compte') {
            window.history.pushState({}, '', '/');
          }
        }}
        language={language}
        initialTab={dashboardTab}
        currentUser={currentUser}
        onOpenAuth={(mode) => {
          setIsDashboardOpen(false);
          handleOpenAuth(mode);
        }}
        onLogout={handleLogout}
        onUpdateUser={handleAuthSuccess}
        userListings={userListings}
        favoriteListings={favoriteListings}
        onDeleteListing={handleDeleteListing}
        onToggleListingStatus={handleToggleListingStatus}
        onSelectListing={handleSelectListing}
        onOpenPostAd={() => {
          setIsDashboardOpen(false);
          handleOpenPostAd();
        }}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => {
          setIsAuthOpen(false);
          if (window.location.pathname === '/connexion' || window.location.pathname === '/inscription') {
            window.history.pushState({}, '', '/');
          }
        }}
        language={language}
        initialMode={authMode}
        cities={cities}
        onAuthSuccess={handleAuthSuccess}
      />

      {!isAdminOpen && (
        <PopupBannerModal popupBanner={popupBanner} language={language} />
      )}
    </div>
  );
}

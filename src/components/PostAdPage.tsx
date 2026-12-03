import React, { useState } from 'react';
import { 
  ArrowLeft,
  UploadCloud, 
  Trash2, 
  CheckCircle, 
  AlertCircle, 
  Sparkles,
  MapPin,
  Tag,
  DollarSign,
  Phone,
  User,
  Home,
  Check,
  ShieldCheck,
  HelpCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Category, CityZone, Language, Condition, SellerType, Listing } from '../types';
import { translations } from '../i18n/translations';
import { authFetch } from '../utils/auth';

interface PostAdPageProps {
  language: Language;
  categories: Category[];
  cities: CityZone[];
  onBack: () => void;
  onAdCreated: (newListing: Listing) => void;
  onSelectListing: (listing: Listing) => void;
}

export const PostAdPage: React.FC<PostAdPageProps> = ({
  language,
  categories,
  cities,
  onBack,
  onAdCreated,
  onSelectListing
}) => {
  const t = translations[language];

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(categories[0]?.id || 'multimedia');
  const [condition, setCondition] = useState<Condition>('Très bon état');
  const [price, setPrice] = useState('');
  const [isNegotiable, setIsNegotiable] = useState(true);
  const [description, setDescription] = useState('');
  const [city, setCity] = useState(cities[0]?.nameFr || 'Agadir Ville');
  const [neighborhood, setNeighborhood] = useState('');
  const [sellerName, setSellerName] = useState('');
  const [phone, setPhone] = useState('');
  const [sellerType, setSellerType] = useState<SellerType>('particulier');
  const [images, setImages] = useState<string[]>([
    'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=800&q=80'
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [createdListing, setCreatedListing] = useState<Listing | null>(null);

  const currentCityObj = cities.find(c => c.nameFr === city) || cities[0];

  // Simulated image upload with FileReader
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setImages((prev) => [...prev, event.target!.result as string].slice(0, 5));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const addSamplePhoto = (url: string) => {
    if (images.length < 5) {
      setImages(prev => [...prev, url]);
    }
  };

  const removePhoto = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!title.trim()) {
      setErrorMsg(language === 'ar' ? 'يرجى إدخال عنوان الإعلان' : 'Veuillez saisir un titre pour votre annonce.');
      return;
    }
    if (!price || isNaN(Number(price))) {
      setErrorMsg(language === 'ar' ? 'يرجى إدخال سعر صحيح بالدرهم' : 'Veuillez saisir un prix valide en DH.');
      return;
    }
    if (!phone.trim()) {
      setErrorMsg(language === 'ar' ? 'يرجى إدخال رقم هاتف للتواصل' : 'Veuillez saisir un numéro de téléphone de contact.');
      return;
    }

    setIsSubmitting(true);

    try {
      const selectedCityObj = cities.find(c => c.nameFr === city);
      const cityAr = selectedCityObj?.nameAr || city;
      
      const payload = {
        title,
        titleAr: title,
        description,
        descriptionAr: description,
        price: Number(price),
        isNegotiable,
        category,
        city,
        cityAr,
        neighborhood: neighborhood || (selectedCityObj?.neighborhoodsFr[0] || 'Centre'),
        neighborhoodAr: neighborhood || (selectedCityObj?.neighborhoodsAr[0] || 'وسط المدينة'),
        images: images.length > 0 ? images : ['https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=800&q=80'],
        phone: phone.trim(),
        whatsapp: phone.replace(/[^0-9]/g, ''),
        condition,
        sellerName: sellerName.trim() || (language === 'ar' ? 'بائع أكادير' : 'Vendeur Agadir'),
        sellerType,
        isFeatured: true
      };

      const res = await authFetch('/api/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (data.success && data.data) {
        setCreatedListing(data.data);
        onAdCreated(data.data);

        // Confetti celebration
        try {
          confetti({
            particleCount: 100,
            spread: 75,
            origin: { y: 0.6 }
          });
        } catch {
          // ignore
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setErrorMsg(data.error || (language === 'ar' ? 'حدث خطأ أثناء نشر الإعلان' : 'Erreur lors de la création de l\'annonce'));
      }
    } catch (err) {
      setErrorMsg(language === 'ar' ? 'خطأ في الاتصال بالخادم. يرجى إعادة المحاولة.' : 'Erreur de connexion au serveur. Réessayez.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 w-full space-y-6 animate-in fade-in duration-200">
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
            {language === 'ar' ? 'نشر إعلان مجاني جديد' : 'Déposer une annonce gratuite'}
          </span>
        </nav>

        <button
          onClick={onBack}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 text-xs font-bold transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{language === 'ar' ? 'رجوع للإعلانات' : 'Toutes les annonces'}</span>
        </button>
      </div>

      {createdListing ? (
        /* Success Screen inside full page */
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center shadow-xs space-y-6 max-w-2xl mx-auto">
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner animate-bounce">
            <CheckCircle className="w-12 h-12" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {t.adPostSuccess}
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
              {language === 'ar'
                ? 'تهانينا! إعلانك منشور الآن ومتاح لجميع زوار موقع جوطية أكادير في سوس ماسة وباقي المدن.'
                : 'Félicitations ! Votre annonce a été publiée avec succès et est désormais visible par tous les acheteurs du Grand Agadir.'}
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-start flex items-center gap-3">
            <img 
              src={createdListing.images[0]} 
              alt={createdListing.title}
              className="w-16 h-16 rounded-xl object-cover shrink-0" 
            />
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-sm text-slate-900 truncate">{createdListing.title}</h4>
              <div className="text-emerald-700 font-black text-sm">{createdListing.price} DH</div>
              <div className="text-xs text-slate-400">{createdListing.city} ({createdListing.neighborhood})</div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={() => onSelectListing(createdListing)}
              className="w-full sm:w-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md shadow-emerald-700/20 transition-all cursor-pointer"
            >
              {language === 'ar' ? 'مشاهدة صفحة إعلاني الآن' : 'Voir mon annonce en ligne'}
            </button>

            <button
              onClick={() => {
                setCreatedListing(null);
                setTitle('');
                setPrice('');
                setDescription('');
                setPhone('');
              }}
              className="w-full sm:w-auto px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm rounded-xl transition-all cursor-pointer"
            >
              {language === 'ar' ? 'نشر إعلان آخر' : 'Publier une autre annonce'}
            </button>

            <button
              onClick={onBack}
              className="w-full sm:w-auto px-5 py-3 border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold text-sm rounded-xl transition-all cursor-pointer"
            >
              {language === 'ar' ? 'الرجوع للرئيسية' : 'Retour à l\'accueil'}
            </button>
          </div>
        </div>
      ) : (
        /* Full Page Publishing Form */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Form (8 cols) */}
          <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200 mb-2">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>{language === 'ar' ? '100% مجاني وبدون وسيط' : '100% Gratuit & Sans intermédiaire'}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900">
                {t.postNewAdTitle}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                {t.postAdSubtitle}
              </p>
            </div>

            {errorMsg && (
              <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-xs sm:text-sm flex items-center gap-2.5 font-medium animate-in fade-in">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Section 1: Informations Générales */}
              <div className="space-y-4">
                <h2 className="font-extrabold text-sm sm:text-base text-emerald-800 uppercase tracking-wider flex items-center gap-2 border-b border-emerald-100 pb-2">
                  <Tag className="w-4 h-4 text-emerald-600" />
                  <span>{t.step1}</span>
                </h2>

                {/* Title */}
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    {t.titleLabel} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={t.titlePlaceholder}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 text-sm focus:outline-none bg-slate-50/50 focus:bg-white transition-all font-medium"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    {language === 'ar' ? 'اكتب عنواناً واضحاً وموجزاً يجذب المشتري' : 'Indiquez la marque, le modèle et les caractéristiques principales.'}
                  </p>
                </div>

                {/* Category & Condition */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                      {t.categoryLabel} <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white text-sm focus:border-emerald-600 focus:outline-none font-medium cursor-pointer"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {language === 'ar' ? c.nameAr : c.nameFr}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                      {t.condition} <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={condition}
                      onChange={(e) => setCondition(e.target.value as Condition)}
                      className="w-full px-3.5 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white text-sm focus:border-emerald-600 focus:outline-none font-medium cursor-pointer"
                    >
                      <option value="Neuf">Neuf / جديد</option>
                      <option value="Très bon état">Très bon état / حالة ممتازة</option>
                      <option value="Bon état">Bon état / حالة جيدة</option>
                      <option value="Pour pièces">Pour pièces / قطع غيار</option>
                    </select>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    {t.descriptionLabel}
                  </label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={t.descriptionPlaceholder}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 text-sm focus:outline-none resize-none bg-slate-50/50 focus:bg-white transition-all font-medium leading-relaxed"
                  />
                </div>
              </div>

              {/* Section 2: Photos & Prix */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <h2 className="font-extrabold text-sm sm:text-base text-emerald-800 uppercase tracking-wider flex items-center gap-2 border-b border-emerald-100 pb-2">
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                  <span>{t.step2}</span>
                </h2>

                {/* Price & Négociable */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                      {t.priceLabel} <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        required
                        min="0"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder={t.pricePlaceholder}
                        className="w-full ps-4 pe-12 py-3 rounded-xl border border-slate-200 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 text-base focus:outline-none font-black text-emerald-700 bg-slate-50/50 focus:bg-white"
                      />
                      <div className="absolute inset-y-0 end-0 pe-4 flex items-center pointer-events-none text-slate-500 font-bold text-xs">
                        {language === 'ar' ? 'د.م' : 'DH'}
                      </div>
                    </div>
                  </div>

                  <div className="sm:pt-6">
                    <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/60 cursor-pointer select-none hover:bg-slate-100 transition-colors">
                      <input
                        type="checkbox"
                        checked={isNegotiable}
                        onChange={(e) => setIsNegotiable(e.target.checked)}
                        className="w-4 h-4 text-emerald-600 rounded-md border-slate-300 focus:ring-emerald-500 cursor-pointer"
                      />
                      <span className="text-xs sm:text-sm font-bold text-slate-800">
                        {t.negotiable}
                      </span>
                    </label>
                  </div>
                </div>

                {/* Photos Upload Dropzone */}
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    {t.uploadPhotos} <span className="text-emerald-700 font-normal">({images.length}/5)</span>
                  </label>
                  <div className="border-2 border-dashed border-emerald-300 hover:border-emerald-500 rounded-2xl p-6 bg-emerald-50/40 text-center transition-all">
                    <input
                      type="file"
                      id="ad-photo-upload-page"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <label
                      htmlFor="ad-photo-upload-page"
                      className="flex flex-col items-center justify-center cursor-pointer py-2"
                    >
                      <UploadCloud className="w-10 h-10 text-emerald-600 mb-2" />
                      <span className="text-sm font-bold text-slate-800">
                        {t.uploadPhotosSub}
                      </span>
                      <span className="text-xs text-slate-500 mt-1">
                        PNG, JPG, WEBP (Jusqu'à 5 photos claires)
                      </span>
                    </label>

                    {/* Quick photo presets */}
                    <div className="mt-4 pt-3 border-t border-emerald-200/60 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-600">
                      <span className="font-semibold">{language === 'ar' ? 'صور توضيحية سريعة:' : 'Exemples rapides :'}</span>
                      <button
                        type="button"
                        onClick={() => addSamplePhoto('https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=600&q=80')}
                        className="px-2.5 py-1 bg-white rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer font-medium text-xs"
                      >
                        + Voiture
                      </button>
                      <button
                        type="button"
                        onClick={() => addSamplePhoto('https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=600&q=80')}
                        className="px-2.5 py-1 bg-white rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer font-medium text-xs"
                      >
                        + Maison
                      </button>
                      <button
                        type="button"
                        onClick={() => addSamplePhoto('https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80')}
                        className="px-2.5 py-1 bg-white rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer font-medium text-xs"
                      >
                        + Smartphone
                      </button>
                    </div>
                  </div>

                  {/* Thumbnails list */}
                  {images.length > 0 && (
                    <div className="flex gap-3 mt-3 overflow-x-auto pb-1">
                      {images.map((img, idx) => (
                        <div key={idx} className="relative w-20 h-20 rounded-xl overflow-hidden border-2 border-slate-200 shrink-0 group shadow-xs">
                          <img src={img} alt="preview" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => removePhoto(idx)}
                            className="absolute top-1 end-1 bg-rose-600 hover:bg-rose-700 text-white rounded-full p-1 shadow-sm transition-all cursor-pointer"
                            title="Supprimer la photo"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Section 3: Coordonnées & Localisation */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <h2 className="font-extrabold text-sm sm:text-base text-emerald-800 uppercase tracking-wider flex items-center gap-2 border-b border-emerald-100 pb-2">
                  <MapPin className="w-4 h-4 text-emerald-600" />
                  <span>{t.step3}</span>
                </h2>

                {/* City & Neighborhood */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                      {t.cityLabel} <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={city}
                      onChange={(e) => {
                        setCity(e.target.value);
                        setNeighborhood('');
                      }}
                      className="w-full px-3.5 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white text-sm focus:border-emerald-600 focus:outline-none font-medium cursor-pointer"
                    >
                      {cities.map((c) => (
                        <option key={c.id} value={c.nameFr}>
                          {language === 'ar' ? c.nameAr : c.nameFr}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                      {t.neighborhoodLabel}
                    </label>
                    <select
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white text-sm focus:border-emerald-600 focus:outline-none font-medium cursor-pointer"
                    >
                      <option value="">{language === 'ar' ? 'اختر الحي...' : 'Sélectionner le quartier...'}</option>
                      {currentCityObj.neighborhoodsFr.map((n, i) => (
                        <option key={i} value={n}>
                          {language === 'ar' ? currentCityObj.neighborhoodsAr[i] || n : n}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Seller Name & Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                      {t.sellerNameLabel} <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={sellerName}
                      onChange={(e) => setSellerName(e.target.value)}
                      placeholder="Ex: Youssef / Fatima"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 text-sm focus:outline-none bg-slate-50/50 focus:bg-white font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                      {t.phoneLabel} <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="06 61 23 45 67"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 text-sm focus:outline-none bg-slate-50/50 focus:bg-white font-bold"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      {language === 'ar' ? 'يُستخدم للاتصال المباشر ومحادثة واتساب' : 'Permet de recevoir les appels et messages WhatsApp des acheteurs.'}
                    </p>
                  </div>
                </div>

                {/* Seller Type Radio */}
                <div className="flex items-center gap-6 text-xs sm:text-sm font-semibold pt-2">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="radio"
                      name="sellerTypePage"
                      checked={sellerType === 'particulier'}
                      onChange={() => setSellerType('particulier')}
                      className="text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                    />
                    <span>{t.privateSeller}</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="radio"
                      name="sellerTypePage"
                      checked={sellerType === 'professionnel'}
                      onChange={() => setSellerType('professionnel')}
                      className="text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                    />
                    <span>{t.proSeller}</span>
                  </label>
                </div>
              </div>

              {/* Submit CTA Bar */}
              <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={onBack}
                  className="w-full sm:w-auto px-5 py-3 rounded-xl border border-slate-200 text-slate-700 text-xs sm:text-sm font-bold hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  {language === 'ar' ? 'إلغاء والرجوع' : 'Annuler et retourner'}
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black rounded-xl text-sm sm:text-base shadow-lg shadow-emerald-700/25 transition-all cursor-pointer flex items-center justify-center gap-2.5"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>{isSubmitting ? t.publishing : t.submitAd}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Right Sidebar: Tips & Safety (4 cols) */}
          <div className="lg:col-span-4 space-y-5">
            {/* Advice Box */}
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-3xl p-6 space-y-3.5">
              <h3 className="font-extrabold text-sm sm:text-base text-emerald-950 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-700" />
                <span>{language === 'ar' ? 'نصائح لبيع أسرع بأكادير' : 'Conseils pour vendre vite'}</span>
              </h3>
              <ul className="space-y-2.5 text-xs text-emerald-900 leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 shrink-0"></span>
                  <span>{language === 'ar' ? 'التقط صوراً واضحة في ضوء النهار الطبيعي.' : 'Prenez des photos nettes en lumière naturelle.'}</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 shrink-0"></span>
                  <span>{language === 'ar' ? 'حدد سعراً واقعياً ومطابقاً لأسعار السوق المحلية.' : 'Fixez un prix réaliste aligné sur le marché local.'}</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 shrink-0"></span>
                  <span>{language === 'ar' ? 'اذكر المدينة والحي بالضبط لتقريب المسافة على المشترين.' : 'Précisez votre quartier exact pour rassurer l\'acheteur.'}</span>
                </li>
              </ul>
            </div>

            {/* Safety Box */}
            <div className="bg-amber-50/70 border border-amber-200 rounded-3xl p-6 space-y-3">
              <h3 className="font-extrabold text-sm sm:text-base text-amber-950 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-700" />
                <span>{t.safetyTipsTitle}</span>
              </h3>
              <p className="text-xs text-amber-900 leading-relaxed">
                {language === 'ar'
                  ? 'جوطية أكادير منصة مجانية تربط بينك وبين المشترين مباشرة. لا تقبل تحويل الأموال مسبقاً وتفضل دائماً المعاينة والتسليم يداً بيد.'
                  : 'Ne demandez jamais d\'acompte à distance et privilégiez la remise en main propre dans un lieu public sécurisé.'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

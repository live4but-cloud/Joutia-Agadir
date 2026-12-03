import React from 'react';
import { Store, ShieldCheck, MapPin, Heart, Mail, Phone } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../i18n/translations';

interface FooterProps {
  language: Language;
  onSelectCity: (city: string) => void;
  onSelectCategory: (cat: string) => void;
  onOpenAdmin?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  language,
  onSelectCity,
  onSelectCategory,
  onOpenAdmin
}) => {
  const t = translations[language];

  return (
    <footer className="bg-slate-900 text-slate-300 pt-12 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
          {/* Col 1: Brand & Bio */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-amber-500 flex items-center justify-center text-white font-bold shadow-md">
                <Store className="w-5 h-5 text-white" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-white">
                Joutia<span className="text-emerald-400">Agadir</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {t.footerDesc}
            </p>
            <div className="flex items-center gap-3 text-xs text-emerald-400 font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>{language === 'ar' ? 'معاملات مباشرة وآمنة 100%' : '100% Transactions locales directes'}</span>
            </div>
          </div>

          {/* Col 2: Popular Zones in Grand Agadir */}
          <div className="space-y-3">
            <h4 className="font-bold text-white text-sm flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-emerald-400" />
              <span>{t.popularZones}</span>
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button
                  onClick={() => onSelectCity('Agadir Ville')}
                  className="hover:text-emerald-400 transition-colors cursor-pointer text-start"
                >
                  {language === 'ar' ? 'أكادير (تالبورجت، فونتي، السلام، الداخلة)' : 'Agadir Ville (Talborjt, Founty, Salam, Dakhla)'}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCity('Inezgane')}
                  className="hover:text-emerald-400 transition-colors cursor-pointer text-start"
                >
                  {language === 'ar' ? 'إنزكان (سوق الأحد، المسيرة، تراست)' : 'Inezgane (Souk El Had, Al Massira, Tarrast)'}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCity('Dcheira El Jihadia')}
                  className="hover:text-emerald-400 transition-colors cursor-pointer text-start"
                >
                  {language === 'ar' ? 'الدشيرة الجهادية (الرحبة، الإنارة)' : 'Dcheira El Jihadia (Lrhaba, Inara)'}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCity('Aït Melloul')}
                  className="hover:text-emerald-400 transition-colors cursor-pointer text-start"
                >
                  {language === 'ar' ? 'آيت ملول (المنطقة الصناعية، القصبة، أزرو)' : 'Aït Melloul (Zone Industrielle, Azrou)'}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCity('Taghazout & Aourir')}
                  className="hover:text-emerald-400 transition-colors cursor-pointer text-start"
                >
                  {language === 'ar' ? 'تغازوت، تمراغت وأورير (باي وسورف)' : 'Taghazout & Aourir (Taghazout Bay, Tamraght)'}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Categories */}
          <div className="space-y-3">
            <h4 className="font-bold text-white text-sm">
              {t.allCategories}
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button onClick={() => onSelectCategory('vehicles')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                  {language === 'ar' ? 'سيارات ودراجات مستعملة' : 'Voitures & Motos d\'occasion'}
                </button>
              </li>
              <li>
                <button onClick={() => onSelectCategory('real-estate')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                  {language === 'ar' ? 'شقق وعقارات للبيع والكراء' : 'Immobilier & Terrains à Agadir'}
                </button>
              </li>
              <li>
                <button onClick={() => onSelectCategory('multimedia')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                  {language === 'ar' ? 'هواتف ذكية وحواسيب' : 'Smartphones & Informatique'}
                </button>
              </li>
              <li>
                <button onClick={() => onSelectCategory('home')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                  {language === 'ar' ? 'أثاث منزلي وصالونات مغربية' : 'Salons marocains & Électroménager'}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Safety & Contact */}
          <div className="space-y-3">
            <h4 className="font-bold text-white text-sm flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>{t.safetyAndTerms}</span>
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              {language === 'ar'
                ? 'جوطية أكادير منصة مجانية تربط بين المشترين والبائعين مباشرة. نوصي دائماً باللقاء المباشر لمعاينة المنتجات.'
                : 'Joutia Agadir est un portail de mise en relation directe entre vendeurs et acheteurs au Souss-Massa.'}
            </p>
            <div className="pt-2 text-xs text-slate-500">
              Support : <span className="text-slate-300 font-mono">contact@joutia-agadir.ma</span>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 border-t border-slate-800 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            © {new Date().getFullYear()} Joutia Agadir. {t.allRightsReserved}
          </div>
          <div className="flex items-center gap-3">
            {onOpenAdmin && (
              <>
                <button
                  onClick={onOpenAdmin}
                  className="text-slate-400 hover:text-emerald-400 transition-colors font-medium cursor-pointer"
                >
                  {language === 'ar' ? 'لوحة تحكم الإدارة (Admin Dashboard)' : 'Tableau de bord Administrateur'}
                </button>
                <span className="text-slate-700">•</span>
              </>
            )}
            <div className="flex items-center gap-1 text-slate-400">
              <span>Fait avec passion pour le Grand Agadir</span>
              <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

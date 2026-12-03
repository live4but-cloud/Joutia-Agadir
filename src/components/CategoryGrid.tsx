import React from 'react';
import { 
  Car, 
  Home, 
  Smartphone, 
  Tv, 
  Briefcase, 
  ShoppingBag, 
  Waves, 
  Wrench,
  Grid
} from 'lucide-react';
import { Category, Language } from '../types';

interface CategoryGridProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (categoryId: string) => void;
  language: Language;
}

export const CategoryGrid: React.FC<CategoryGridProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  language
}) => {
  const getIcon = (iconName: string) => {
    const props = { className: "w-5 h-5 sm:w-6 sm:h-6" };
    switch (iconName) {
      case 'Car': return <Car {...props} />;
      case 'Home': return <Home {...props} />;
      case 'Smartphone': return <Smartphone {...props} />;
      case 'Tv': return <Tv {...props} />;
      case 'Briefcase': return <Briefcase {...props} />;
      case 'ShoppingBag': return <ShoppingBag {...props} />;
      case 'Waves': return <Waves {...props} />;
      case 'Wrench': return <Wrench {...props} />;
      default: return <Grid {...props} />;
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
          {language === 'ar' ? 'تصفح حسب الأصناف' : 'Explorer par Catégories'}
        </h2>
        {selectedCategory !== 'all' && (
          <button
            onClick={() => onSelectCategory('all')}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 underline cursor-pointer"
          >
            {language === 'ar' ? 'عرض جميع الأصناف' : 'Toutes les catégories'}
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 sm:gap-3">
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(isSelected ? 'all' : cat.id)}
              className={`p-3 rounded-2xl border transition-all flex flex-col items-center text-center group cursor-pointer ${
                isSelected
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-700/20 scale-[1.02]'
                  : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800 shadow-xs hover:border-slate-300'
              }`}
            >
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center mb-2 transition-transform group-hover:scale-110 ${
                  isSelected
                    ? 'bg-white/20 text-white'
                    : cat.color
                }`}
              >
                {getIcon(cat.icon)}
              </div>

              <span className={`text-xs font-bold line-clamp-2 ${isSelected ? 'text-white' : 'text-slate-800'}`}>
                {language === 'ar' ? cat.nameAr : cat.nameFr}
              </span>

              <span className={`text-[10px] mt-1 font-medium ${isSelected ? 'text-emerald-100' : 'text-slate-400'}`}>
                {cat.count} {language === 'ar' ? 'إعلان' : cat.count === 1 ? 'annonce' : 'annonces'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

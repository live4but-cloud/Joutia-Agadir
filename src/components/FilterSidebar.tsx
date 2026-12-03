import React from 'react';
import { SlidersHorizontal, RotateCcw, ArrowDownUp, Check } from 'lucide-react';
import { FilterState, Language } from '../types';
import { translations } from '../i18n/translations';
import { AdSenseSlot } from './AdSenseSlot';

interface FilterSidebarProps {
  filters: FilterState;
  onFilterChange: (filters: Partial<FilterState>) => void;
  onResetFilters: () => void;
  language: Language;
  showAdSlots?: boolean;
  adSlotId?: string;
}

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
  filters,
  onFilterChange,
  onResetFilters,
  language,
  showAdSlots = false,
  adSlotId
}) => {
  const t = translations[language];

  return (
    <div className="space-y-6">
      {/* Filters Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-emerald-600" />
            <span>{t.filterTitle}</span>
          </h3>

          <button
            onClick={onResetFilters}
            className="text-xs text-slate-400 hover:text-emerald-700 font-medium flex items-center gap-1 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{t.clearFilters}</span>
          </button>
        </div>

        {/* Sort By */}
        <div className="mb-5">
          <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1">
            <ArrowDownUp className="w-3.5 h-3.5 text-slate-400" />
            <span>{t.sortBy}</span>
          </label>
          <select
            value={filters.sortBy}
            onChange={(e) => onFilterChange({ sortBy: e.target.value as any })}
            className="w-full px-3 py-2 text-xs font-medium rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none cursor-pointer"
          >
            <option value="recent">{t.sortRecent}</option>
            <option value="price-asc">{t.sortPriceAsc}</option>
            <option value="price-desc">{t.sortPriceDesc}</option>
            <option value="popular">{t.sortPopular}</option>
          </select>
        </div>

        {/* Price Range Filter */}
        <div className="mb-5">
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            {t.priceRange}
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min="0"
              placeholder={t.minPrice}
              value={filters.minPrice}
              onChange={(e) => onFilterChange({ minPrice: e.target.value ? Number(e.target.value) : '' })}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none"
            />
            <input
              type="number"
              min="0"
              placeholder={t.maxPrice}
              value={filters.maxPrice}
              onChange={(e) => onFilterChange({ maxPrice: e.target.value ? Number(e.target.value) : '' })}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>

        {/* Condition Filter */}
        <div className="mb-5">
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            {t.condition}
          </label>
          <select
            value={filters.condition}
            onChange={(e) => onFilterChange({ condition: e.target.value })}
            className="w-full px-3 py-2 text-xs font-medium rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none cursor-pointer"
          >
            <option value="all">{t.allConditions}</option>
            <option value="Neuf">Neuf / جديد</option>
            <option value="Très bon état">Très bon état / حالة ممتازة</option>
            <option value="Bon état">Bon état / حالة جيدة</option>
            <option value="Pour pièces">Pour pièces / قطع غيار</option>
          </select>
        </div>

        {/* Seller Type Filter */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            {t.sellerType}
          </label>
          <div className="flex gap-2">
            <button
              onClick={() => onFilterChange({ sellerType: filters.sellerType === 'particulier' ? 'all' : 'particulier' })}
              className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                filters.sellerType === 'particulier'
                  ? 'bg-emerald-50 border-emerald-600 text-emerald-800'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {t.privateSeller}
            </button>
            <button
              onClick={() => onFilterChange({ sellerType: filters.sellerType === 'professionnel' ? 'all' : 'professionnel' })}
              className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                filters.sellerType === 'professionnel'
                  ? 'bg-emerald-50 border-emerald-600 text-emerald-800'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {t.proSeller}
            </button>
          </div>
        </div>
      </div>

      {/* Google AdSense Sidebar Slot */}
      <AdSenseSlot
        type="sidebar"
        language={language}
        slotId={adSlotId || 'ca-pub-998877'}
        showAdSlots={showAdSlots}
      />
    </div>
  );
};

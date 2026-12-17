import { useMemo, useState } from 'react';
import { Check, Languages, Plus, Sparkles } from 'lucide-react';
import {
  getAllIngredientAliases,
  getCategoryLabel,
  getDietaryTagLabel,
  getIngredientName,
  t,
  type AppLanguage,
  type DietaryTag,
  type IngredientCatalogItem,
  type IngredientCategory,
  type UserPreferences,
} from '@shared/index.ts';
import { LanguageSwitcher } from '../components/LanguageSwitcher.tsx';

interface PantryViewProps {
  language: AppLanguage;
  catalog: IngredientCatalogItem[];
  pantryIds: string[];
  preferences: UserPreferences;
  onTogglePantry: (id: string) => void;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onToggleDietary: (tag: DietaryTag) => void;
}

const DIETARY_TAGS: DietaryTag[] = [
  'vegetarian',
  'vegan',
  'high-protein',
  'gluten-free',
  'dairy-free',
  'low-carb',
];

export function PantryView({
  language,
  catalog,
  pantryIds,
  preferences,
  onTogglePantry,
  onUpdatePreferences,
  onToggleDietary,
}: PantryViewProps) {
  const [filter, setFilter] = useState('');
  const pantrySet = useMemo(() => new Set(pantryIds), [pantryIds]);

  const grouped = useMemo(() => {
    const q = filter.trim().toLowerCase();
    const map = new Map<IngredientCategory, IngredientCatalogItem[]>();
    for (const item of catalog) {
      if (q) {
        const localizedName = getIngredientName(item, language).toLowerCase();
        const hit =
          localizedName.includes(q) ||
          getAllIngredientAliases(item).some((a) => a.toLowerCase().includes(q));
        if (!hit) continue;
      }
      const list = map.get(item.category) ?? [];
      list.push(item);
      map.set(item.category, list);
    }
    return Array.from(map.entries());
  }, [catalog, filter, language]);

  return (
    <div className="space-y-6">
      {/* Language & Voice Translation Card */}
      <section className="rounded-3xl bg-white p-5 border border-stone-200/80 shadow-2xs space-y-3.5">
        <div className="flex items-start gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
            <Languages className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-stone-900">
              {t(language, 'languageSectionTitle')}
            </h2>
            <p className="text-xs text-stone-500">
              {t(language, 'languageSectionDesc')}
            </p>
          </div>
        </div>
        <LanguageSwitcher
          language={language}
          onChange={(nextLang) => onUpdatePreferences({ language: nextLang })}
        />
      </section>

      {/* Future-Ready Preferences Card */}
      <section className="rounded-3xl bg-white p-5 border border-stone-200/80 shadow-2xs space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-orange-600" />
          <h2 className="text-base font-extrabold text-stone-900">{t(language, 'preferencesTitle')}</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <label className="flex items-center justify-between rounded-2xl bg-stone-50 p-3.5 cursor-pointer">
            <div className="pr-2">
              <div className="font-bold text-stone-800">{t(language, 'assumeStaplesTitle')}</div>
              <div className="text-stone-500">{t(language, 'assumeStaplesDesc')}</div>
            </div>
            <input
              type="checkbox"
              checked={preferences.includeStaplesByDefault}
              onChange={(e) => onUpdatePreferences({ includeStaplesByDefault: e.target.checked })}
              className="h-4 w-4 accent-orange-600"
            />
          </label>

          <label className="flex items-center justify-between rounded-2xl bg-stone-50 p-3.5 cursor-pointer">
            <div className="pr-2">
              <div className="font-bold text-stone-800">{t(language, 'reducedMotionTitle')}</div>
              <div className="text-stone-500">{t(language, 'reducedMotionDesc')}</div>
            </div>
            <input
              type="checkbox"
              checked={preferences.motionLevel === 'reduced'}
              onChange={(e) =>
                onUpdatePreferences({ motionLevel: e.target.checked ? 'reduced' : 'full' })
              }
              className="h-4 w-4 accent-orange-600"
            />
          </label>

          <label className="flex items-center justify-between rounded-2xl bg-stone-50 p-3.5 cursor-pointer">
            <div className="pr-2">
              <div className="font-bold text-stone-800">{t(language, 'voiceAssistantTitle')}</div>
              <div className="text-stone-500">{t(language, 'voiceAssistantDesc')}</div>
            </div>
            <input
              type="checkbox"
              checked={preferences.voiceEnabled}
              onChange={(e) => onUpdatePreferences({ voiceEnabled: e.target.checked })}
              className="h-4 w-4 accent-orange-600"
            />
          </label>
        </div>

        <div>
          <div className="text-xs font-bold text-stone-700 mb-2">{t(language, 'defaultDietaryFilters')}</div>
          <div className="flex flex-wrap gap-1.5">
            {DIETARY_TAGS.map((tag) => {
              const active = preferences.dietary.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onToggleDietary(tag)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-emerald-600 text-white'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  {getDietaryTagLabel(language, tag)}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Categorized Pantry Inventory */}
      <section className="rounded-3xl bg-white p-5 border border-stone-200/80 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-stone-900">
            {t(language, 'fullPantryInventory', { count: pantryIds.length })}
          </h2>
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder={t(language, 'filterIngredientsPlaceholder')}
            className="rounded-full bg-stone-100 px-3.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>

        <div className="space-y-4">
          {grouped.map(([category, items]) => (
            <div key={category} className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">
                {getCategoryLabel(language, category)}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                {items.map((item) => {
                  const inStock = pantrySet.has(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onTogglePantry(item.id)}
                      className={`flex items-center justify-between rounded-2xl px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                        inStock
                          ? 'bg-orange-600 text-white shadow-xs'
                          : 'bg-stone-50 text-stone-700 hover:bg-stone-100 border border-stone-200/70'
                      }`}
                    >
                      <span className="truncate pr-1">{getIngredientName(item, language)}</span>
                      {inStock ? (
                        <Check className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <Plus className="h-3.5 w-3.5 shrink-0 text-stone-400" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

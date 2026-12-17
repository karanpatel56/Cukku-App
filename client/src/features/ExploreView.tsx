import { useMemo, useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import {
  getCuisineLabel,
  getLocalizedRecipe,
  getRecipeDietaryClass,
  t,
  type AppLanguage,
  type DietaryClass,
  type MatchResult,
  type Recipe,
} from '@shared/index.ts';
import { RecipeCard } from '../components/MotionPrimitives.tsx';

interface ExploreViewProps {
  language: AppLanguage;
  recipes: Recipe[];
  allMatches: MatchResult[];
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onSelectRecipe: (match: MatchResult) => void;
  onOpenAddModal: () => void;
  onDeleteCustomRecipe: (id: string) => void;
}

export function ExploreView({
  language,
  recipes,
  allMatches,
  favorites,
  onToggleFavorite,
  onSelectRecipe,
  onOpenAddModal,
  onDeleteCustomRecipe,
}: ExploreViewProps) {
  const [cuisine, setCuisine] = useState('All');
  const [vegSection, setVegSection] = useState<'all' | DietaryClass>('all');
  const [onlySpecials, setOnlySpecials] = useState(false);
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [query, setQuery] = useState('');

  const favSet = useMemo(() => new Set(favorites), [favorites]);

  const cuisines = useMemo(() => {
    const set = new Set(recipes.map((r) => r.cuisine));
    return ['All', ...Array.from(set)];
  }, [recipes]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allMatches.filter(({ recipe }) => {
      if (vegSection !== 'all' && getRecipeDietaryClass(recipe) !== vegSection) return false;
      if (onlySpecials && (recipe.occasionTags?.length ?? 0) === 0) return false;
      if (cuisine !== 'All' && recipe.cuisine !== cuisine) return false;
      if (onlyFavs && !favSet.has(recipe.id)) return false;
      if (q) {
        const loc = getLocalizedRecipe(recipe, language);
        const haystack = `${recipe.title} ${recipe.cuisine} ${recipe.description} ${loc.title} ${loc.cuisine} ${loc.description}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [allMatches, vegSection, onlySpecials, cuisine, onlyFavs, favSet, query, language]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-stone-900">
            {t(language, 'datasetTitle', { count: recipes.length })}
          </h2>
          <p className="text-xs text-stone-500">
            {t(language, 'datasetSubtitle')}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddModal}
          className="inline-flex items-center gap-1.5 rounded-full bg-orange-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-orange-700"
        >
          <Plus className="h-4 w-4" /> {t(language, 'addOrImportRecipe')}
        </button>
      </div>

      {/* Dedicated Veg / Non-Veg Section Switch */}
      <div className="flex flex-wrap items-center gap-2">
        {(['all', 'veg', 'non-veg'] as const).map((cls) => (
          <button
            key={cls}
            type="button"
            onClick={() => setVegSection(cls)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
              vegSection === cls
                ? cls === 'veg'
                  ? 'bg-emerald-600 text-white'
                  : cls === 'non-veg'
                    ? 'bg-rose-600 text-white'
                    : 'bg-stone-900 text-white'
                : 'bg-white border border-stone-200 text-stone-700'
            }`}
          >
            {cls === 'all'
              ? t(language, 'allSections')
              : cls === 'veg'
                ? t(language, 'pureVeg')
                : t(language, 'nonVeg')}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setOnlySpecials((v) => !v)}
          className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
            onlySpecials
              ? 'bg-purple-600 text-white'
              : 'bg-purple-50 text-purple-800 border border-purple-200'
          }`}
        >
          {t(language, 'specialAndCelebration')}
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center justify-between">
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {cuisines.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCuisine(c)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
                cuisine === c
                  ? 'bg-stone-900 text-white'
                  : 'bg-white border border-stone-200 text-stone-700'
              }`}
            >
              {c === 'All' ? t(language, 'allCuisines') : getCuisineLabel(c, language)}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setOnlyFavs((v) => !v)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
              onlyFavs
                ? 'bg-rose-600 text-white'
                : 'bg-white border border-stone-200 text-stone-700'
            }`}
          >
            {t(language, 'favoritesFilter', { count: favorites.length })}
          </button>
        </div>

        <div className="relative sm:w-60">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-stone-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(language, 'searchRecipesPlaceholder')}
            className="w-full rounded-full bg-white border border-stone-200 pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((match, idx) => (
          <div key={match.recipe.id} className="relative">
            <RecipeCard
              language={language}
              match={match}
              index={idx}
              isFavorite={favSet.has(match.recipe.id)}
              onToggleFavorite={onToggleFavorite}
              onSelect={onSelectRecipe}
            />
            {match.recipe.isCustom && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteCustomRecipe(match.recipe.id);
                }}
                aria-label="Delete custom recipe"
                className="absolute bottom-3.5 right-3.5 rounded-full bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

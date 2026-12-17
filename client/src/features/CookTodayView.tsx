import { useMemo, useState } from 'react';
import { m } from 'motion/react';
import {
  Cake,
  Calendar,
  Check,
  Clock,
  Flame,
  Plus,
  Search,
  Shuffle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  getAllIngredientAliases,
  getCategoryLabel,
  getDietaryTagLabel,
  getIngredientName,
  getLocalizedRecipe,
  getMealLabel,
  t,
  type AppLanguage,
  type CalendarEvent,
  type DietaryClass,
  type DietaryTag,
  type IngredientCatalogItem,
  type IngredientCategory,
  type MatchResult,
  type MealType,
  type OccasionTag,
} from '@shared/index.ts';
import { RecipeCard } from '../components/MotionPrimitives.tsx';

interface CookTodayViewProps {
  language: AppLanguage;
  catalog: IngredientCatalogItem[];
  pantryIds: string[];
  matches: MatchResult[];
  allMatches: MatchResult[];
  upcomingEvents: Array<CalendarEvent & { effectiveDate: string }>;
  favorites: string[];
  mealFilter: MealType | 'all';
  dietaryClassFilter: DietaryClass | 'all';
  occasionFilter: OccasionTag | 'all';
  maxMinutesFilter: number | undefined;
  dietaryFilter: DietaryTag[];
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  onMealFilterChange: (m: MealType | 'all') => void;
  onDietaryClassChange: (cls: DietaryClass | 'all') => void;
  onOccasionChange: (occ: OccasionTag | 'all') => void;
  onMaxMinutesChange: (mins: number | undefined) => void;
  onToggleDietaryFilter: (tag: DietaryTag) => void;
  onTogglePantry: (id: string) => void;
  onClearPantry: () => void;
  onToggleFavorite: (id: string) => void;
  onSelectRecipe: (match: MatchResult) => void;
  onOpenCalendar: () => void;
}

const CATEGORIES: Array<IngredientCategory | 'all'> = [
  'all',
  'produce',
  'protein',
  'dairy',
  'grains',
  'spices',
  'pantry',
];

const MEAL_TABS: Array<MealType | 'all'> = ['all', 'breakfast', 'lunch', 'dinner', 'snack'];

export function CookTodayView({
  language,
  catalog,
  pantryIds,
  matches,
  allMatches,
  upcomingEvents,
  favorites,
  mealFilter,
  dietaryClassFilter,
  occasionFilter,
  maxMinutesFilter,
  dietaryFilter,
  searchQuery,
  onSearchQueryChange,
  onMealFilterChange,
  onDietaryClassChange,
  onOccasionChange,
  onMaxMinutesChange,
  onToggleDietaryFilter,
  onTogglePantry,
  onClearPantry,
  onToggleFavorite,
  onSelectRecipe,
  onOpenCalendar,
}: CookTodayViewProps) {
  const [ingQuery, setIngQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<IngredientCategory | 'all'>('all');
  const [pickOffset, setPickOffset] = useState(0);

  const pantrySet = useMemo(() => new Set(pantryIds), [pantryIds]);
  const favSet = useMemo(() => new Set(favorites), [favorites]);

  const filteredCatalog = useMemo(() => {
    const q = ingQuery.trim().toLowerCase();
    return catalog.filter((item) => {
      if (item.isStaple && !q) return false;
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (!q) return true;
      const localizedName = getIngredientName(item, language).toLowerCase();
      return (
        localizedName.includes(q) ||
        getAllIngredientAliases(item).some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [catalog, ingQuery, activeCategory, language]);

  const readyMatches = useMemo(() => matches.filter((m) => m.status === 'ready'), [matches]);
  const almostMatches = useMemo(() => matches.filter((m) => m.status !== 'ready'), [matches]);

  const topPool = readyMatches.length > 0 ? readyMatches : matches;
  const dailyPick = topPool.length > 0 ? topPool[pickOffset % topPool.length] : null;
  const dailyPickLoc = dailyPick ? getLocalizedRecipe(dailyPick.recipe, language) : null;
  const nextEvent = upcomingEvents[0] ?? null;
  const allMatchMap = useMemo(
    () => new Map(allMatches.map((m) => [m.recipe.id, m])),
    [allMatches],
  );

  return (
    <div className="space-y-6">
      {/* Upcoming Family Event / Birthday Celebration Banner */}
      {nextEvent && (
        <section className="rounded-3xl bg-gradient-to-r from-purple-50 via-rose-50 to-orange-50 border border-purple-200/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-purple-800">
              <Cake className="h-4 w-4 text-rose-600" />
              {t(language, 'upcomingCelebration')} • {nextEvent.effectiveDate}
            </div>
            <div className="text-sm sm:text-base font-extrabold text-stone-900">
              {nextEvent.title}{' '}
              <span className="text-xs font-semibold text-purple-700">
                ({nextEvent.dietaryPreference === 'both'
                  ? t(language, 'vegAndNonVeg')
                  : nextEvent.dietaryPreference === 'veg'
                    ? t(language, 'vegLabel')
                    : t(language, 'nonVegLabel')})
              </span>
            </div>
            {nextEvent.specialRecipeIds.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {nextEvent.specialRecipeIds.map((rid) => {
                  const found = allMatchMap.get(rid);
                  if (!found) return null;
                  const foundLoc = getLocalizedRecipe(found.recipe, language);
                  return (
                    <button
                      key={rid}
                      type="button"
                      onClick={() => onSelectRecipe(found)}
                      className="rounded-full bg-white border border-purple-200 px-3 py-1 text-xs font-semibold text-stone-800 hover:border-orange-400"
                    >
                      ✨ {foundLoc.title}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onOpenCalendar}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-2xl bg-purple-700 px-4 py-2 text-xs font-bold text-white hover:bg-purple-800"
          >
            <Calendar className="h-3.5 w-3.5" /> {t(language, 'openCalendar')}
          </button>
        </section>
      )}

      {/* Daily Top Pick Hero */}
      {dailyPick && dailyPickLoc && (
        <m.section
          key={dailyPick.recipe.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="relative overflow-hidden rounded-3xl bg-stone-900 text-white shadow-lg"
        >
          <img
            src={dailyPick.recipe.image}
            alt={dailyPickLoc.title}
            className="absolute inset-0 h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-stone-950/90 via-stone-950/70 to-stone-950/30" />

          <div className="relative p-5 sm:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-lg space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/25 border border-orange-400/40 px-3 py-1 text-xs font-bold text-orange-200">
                <Sparkles className="h-3.5 w-3.5" />
                {t(language, 'pickedForToday')} • {t(language, 'matchSuffix', { score: dailyPick.score })}
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {dailyPickLoc.title}
              </h2>
              <p className="text-xs sm:text-sm text-stone-200 line-clamp-2">
                {dailyPickLoc.description}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-semibold text-orange-200">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {dailyPick.recipe.prepMinutes + dailyPick.recipe.cookMinutes} {t(language, 'minShort')}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Flame className="h-3.5 w-3.5" />
                  {t(language, 'kcalPerServing', { cal: dailyPick.nutritionPerServing.calories })}
                </span>
                <span>{t(language, 'proteinGrams', { g: dailyPick.nutritionPerServing.protein })}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setPickOffset((o) => o + 1)}
                className="flex items-center gap-1.5 rounded-2xl bg-white/15 px-3.5 py-2.5 text-xs font-bold text-white backdrop-blur-sm hover:bg-white/25"
              >
                <Shuffle className="h-3.5 w-3.5" /> {t(language, 'shuffle')}
              </button>
              <button
                type="button"
                onClick={() => onSelectRecipe(dailyPick)}
                className="rounded-2xl bg-orange-600 px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md hover:bg-orange-500 active:scale-95 transition-transform"
              >
                {t(language, 'viewRecipe')}
              </button>
            </div>
          </div>
        </m.section>
      )}

      {/* Ingredient Picker Card */}
      <section className="rounded-3xl bg-white p-4 sm:p-5 border border-stone-200/80 shadow-2xs space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-stone-900">
              {t(language, 'whatsInKitchen')}
            </h2>
            <p className="text-xs text-stone-500">
              {t(language, 'tapIngredientsHint', { count: pantryIds.length })}
            </p>
          </div>
          {pantryIds.length > 0 && (
            <button
              type="button"
              onClick={onClearPantry}
              className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-600 hover:bg-stone-200"
            >
              <Trash2 className="h-3 w-3" /> {t(language, 'clear')}
            </button>
          )}
        </div>

        {/* Search Ingredient */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
          <input
            type="text"
            value={ingQuery}
            onChange={(e) => setIngQuery(e.target.value)}
            placeholder={t(language, 'searchIngredientsPlaceholder')}
            className="w-full rounded-2xl bg-stone-100 pl-10 pr-4 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>

        {/* Category Pills */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                activeCategory === cat
                  ? 'bg-stone-900 text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {getCategoryLabel(language, cat)}
            </button>
          ))}
        </div>

        {/* Interactive Ingredient Chips */}
        <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto pr-1">
          {filteredCatalog.map((item) => {
            const active = pantrySet.has(item.id);
            return (
              <m.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.93 }}
                onClick={() => onTogglePantry(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors will-change-transform ${
                  active
                    ? 'bg-orange-600 text-white shadow-xs'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {active ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3 text-stone-400" />}
                {getIngredientName(item, language)}
              </m.button>
            );
          })}
        </div>
      </section>

      {/* Veg / Non-Veg Section, Meal, Occasion & Diet Filters */}
      <section className="space-y-3">
        {/* Prominent Veg / Non-Veg Segmented Control */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl bg-white p-2.5 border border-stone-200/80">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-stone-500 px-2">{t(language, 'sectionLabel')}</span>
            {(['all', 'veg', 'non-veg'] as const).map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => onDietaryClassChange(cls)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  dietaryClassFilter === cls
                    ? cls === 'veg'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : cls === 'non-veg'
                        ? 'bg-rose-600 text-white shadow-xs'
                        : 'bg-stone-900 text-white shadow-xs'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {cls === 'all'
                  ? t(language, 'allDishes')
                  : cls === 'veg'
                    ? t(language, 'pureVeg')
                    : t(language, 'nonVeg')}
              </button>
            ))}
          </div>

          <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
            {([
              { id: 'all', label: t(language, 'anyOccasion') },
              { id: 'birthday', label: t(language, 'occBirthday') },
              { id: 'dinner-party', label: t(language, 'occDinnerParty') },
              { id: 'festival', label: t(language, 'occFestival') },
              { id: 'family-feast', label: t(language, 'occFamilyFeast') },
            ] as const).map((occ) => (
              <button
                key={occ.id}
                type="button"
                onClick={() => onOccasionChange(occ.id)}
                className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                  occasionFilter === occ.id
                    ? 'bg-purple-600 text-white'
                    : 'bg-purple-50 text-purple-800 hover:bg-purple-100'
                }`}
              >
                {occ.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 justify-between">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
            {MEAL_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => onMealFilterChange(tab)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  mealFilter === tab
                    ? 'bg-orange-600 text-white'
                    : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
                }`}
              >
                {getMealLabel(language, tab)}
              </button>
            ))}
          </div>

          <div className="relative sm:w-56">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              placeholder={t(language, 'filterDishesPlaceholder')}
              className="w-full rounded-full bg-white border border-stone-200 pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => onMaxMinutesChange(maxMinutesFilter === 20 ? undefined : 20)}
            className={`rounded-full px-3 py-1 text-[11px] font-semibold border ${
              maxMinutesFilter === 20
                ? 'bg-stone-900 text-white border-stone-900'
                : 'bg-white text-stone-600 border-stone-200'
            }`}
          >
            {t(language, 'quickUnder20')}
          </button>
          {(['vegetarian', 'vegan', 'high-protein', 'gluten-free'] as DietaryTag[]).map((tag) => {
            const active = dietaryFilter.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => onToggleDietaryFilter(tag)}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold border ${
                  active
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-stone-600 border-stone-200'
                }`}
              >
                {getDietaryTagLabel(language, tag)}
              </button>
            );
          })}
        </div>
      </section>

      {/* Matched Results */}
      {matches.length === 0 ? (
        <div className="rounded-3xl bg-white p-8 text-center border border-stone-200">
          <p className="text-sm font-bold text-stone-800">{t(language, 'noMatchesTitle')}</p>
          <p className="text-xs text-stone-500 mt-1">
            {t(language, 'noMatchesBody')}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {readyMatches.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-stone-900 flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  {t(language, 'readyToCookNow', { count: readyMatches.length })}
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {readyMatches.map((match, idx) => (
                  <RecipeCard
                    key={match.recipe.id}
                    language={language}
                    match={match}
                    index={idx}
                    isFavorite={favSet.has(match.recipe.id)}
                    onToggleFavorite={onToggleFavorite}
                    onSelect={onSelectRecipe}
                  />
                ))}
              </div>
            </div>
          )}

          {almostMatches.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-stone-900 flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                {t(language, 'almostThere', { count: almostMatches.length })}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {almostMatches.map((match, idx) => (
                  <RecipeCard
                    key={match.recipe.id}
                    language={language}
                    match={match}
                    index={idx}
                    isFavorite={favSet.has(match.recipe.id)}
                    onToggleFavorite={onToggleFavorite}
                    onSelect={onSelectRecipe}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

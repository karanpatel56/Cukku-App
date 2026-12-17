import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import {
  Activity,
  BookOpen,
  Calendar,
  ChefHat,
  Plus,
  Refrigerator,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import {
  t,
  type DietaryClass,
  type DietaryTag,
  type MatchResult,
  type MealType,
  type OccasionTag,
  type Recipe,
  type UiTranslationKey,
  type VoiceAction,
} from '@shared/index.ts';
import { useCukkuStore } from './storage/useCukkuStore.ts';
import { MotionShell } from './components/MotionPrimitives.tsx';
import { RecipeDetailSheet } from './components/RecipeDetailSheet.tsx';
import { CookModeModal } from './components/CookModeModal.tsx';
import { AddRecipeModal } from './components/AddRecipeModal.tsx';
import { VoiceAgentOrb } from './components/VoiceAgentOrb.tsx';
import { LanguageSwitcher } from './components/LanguageSwitcher.tsx';
import { CookTodayView } from './features/CookTodayView.tsx';

// Lazy-loaded secondary tabs keep startup bundle ultra-lightweight on Android
const ExploreView = lazy(() =>
  import('./features/ExploreView.tsx').then((mod) => ({ default: mod.ExploreView })),
);
const CalendarView = lazy(() =>
  import('./features/CalendarView.tsx').then((mod) => ({ default: mod.CalendarView })),
);
const NutritionView = lazy(() =>
  import('./features/NutritionView.tsx').then((mod) => ({ default: mod.NutritionView })),
);
const PantryView = lazy(() =>
  import('./features/PantryView.tsx').then((mod) => ({ default: mod.PantryView })),
);
const ShoppingListView = lazy(() =>
  import('./features/ShoppingListView.tsx').then((mod) => ({ default: mod.ShoppingListView })),
);

type TabId = 'cook' | 'explore' | 'calendar' | 'nutrition' | 'pantry' | 'shopping';

const NAV_ITEMS: Array<{ id: TabId; labelKey: UiTranslationKey; icon: typeof ChefHat }> = [
  { id: 'cook', labelKey: 'navCook', icon: Sparkles },
  { id: 'explore', labelKey: 'navExplore', icon: BookOpen },
  { id: 'calendar', labelKey: 'navCalendar', icon: Calendar },
  { id: 'nutrition', labelKey: 'navNutrition', icon: Activity },
  { id: 'pantry', labelKey: 'navPantry', icon: Refrigerator },
  { id: 'shopping', labelKey: 'navShopping', icon: ShoppingBag },
];

export function App() {
  const store = useCukkuStore();
  const language = store.state.preferences.language;

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language === 'hinglish' ? 'en-IN' : language;
    }
  }, [language]);
  const [activeTab, setActiveTab] = useState<TabId>('cook');
  const [mealFilter, setMealFilter] = useState<MealType | 'all'>('all');
  const [dietaryClassFilter, setDietaryClassFilter] = useState<DietaryClass | 'all'>('all');
  const [occasionFilter, setOccasionFilter] = useState<OccasionTag | 'all'>('all');
  const [maxMinutesFilter, setMaxMinutesFilter] = useState<number | undefined>(undefined);
  const [dietaryFilter, setDietaryFilter] = useState<DietaryTag[]>(store.state.preferences.dietary);
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedMatch, setSelectedMatch] = useState<MatchResult | null>(null);
  const [cookSession, setCookSession] = useState<{
    recipe: Recipe;
    servings: number;
    portionMultiplier: number;
    omittedIds: string[];
  } | null>(null);
  const [cookVoiceCommand, setCookVoiceCommand] = useState<{
    command: 'next' | 'prev' | 'repeat' | 'timer';
    timerSeconds?: number;
    seq: number;
  } | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const cookMatches = useMemo(
    () =>
      store.matchRecipes({
        mealType: mealFilter,
        dietaryClass: dietaryClassFilter,
        occasion: occasionFilter,
        maxMinutes: maxMinutesFilter,
        dietary: dietaryFilter,
        searchQuery,
      }),
    [store, mealFilter, dietaryClassFilter, occasionFilter, maxMinutesFilter, dietaryFilter, searchQuery],
  );

  // Unfiltered match list for Explore view so user sees all recipes with pantry % badges
  const allMatches = useMemo(
    () =>
      store.index.match({
        availableIds: store.state.pantryIds,
        includeStaples: store.state.preferences.includeStaplesByDefault,
        mealType: 'all',
        dietary: [],
        recentlyCookedIds: store.recentlyCookedIds,
        preferences: store.state.preferences,
      }),
    [store.index, store.state.pantryIds, store.state.preferences, store.recentlyCookedIds],
  );

  const toggleDietaryFilter = (tag: DietaryTag) => {
    setDietaryFilter((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const handleVoiceAction = (action: VoiceAction, suggested?: MatchResult[]) => {
    if (action.type === 'SET_PANTRY_FROM_SPEECH') {
      store.setPantryItems(action.ingredientIds, 'merge');
      setActiveTab('cook');
    } else if (action.type === 'PICK_MEAL') {
      if (action.mealType) setMealFilter(action.mealType);
      if (action.maxMinutes) setMaxMinutesFilter(action.maxMinutes);
      if (action.dietaryClass) setDietaryClassFilter(action.dietaryClass);
      setActiveTab('cook');
      if (suggested && suggested[0]) setSelectedMatch(suggested[0]);
    } else if (action.type === 'ANALYZE_NUTRITION') {
      // Nutrition breakdown is spoken & displayed directly inside Cukku Voice without stacking a background modal
      if (!action.recipeId) {
        setActiveTab('nutrition');
      }
    } else if (action.type === 'COOK_COMMAND') {
      setCookVoiceCommand((prev) => ({
        command: action.command,
        timerSeconds: action.timerSeconds,
        seq: (prev?.seq ?? 0) + 1,
      }));
    } else if (action.type === 'NAVIGATE') {
      setActiveTab(action.tab);
    } else if (action.type === 'SET_LANGUAGE') {
      store.updatePreferences({ language: action.language });
    }
  };

  return (
    <MotionShell reducedMotion={store.state.preferences.motionLevel === 'reduced'}>
      <div className="min-h-screen flex flex-col bg-[#faf8f5] pb-20 md:pb-8">
        {/* Top App Bar */}
        <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#faf8f5]/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-600 text-white shadow-xs">
                <ChefHat className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-black tracking-tight text-stone-900 leading-none">
                  {t(language, 'appName')}
                </h1>
                <p className="text-[11px] font-medium text-stone-500">
                  {t(language, 'kcalLoggedToday', { cal: store.todaySummary.calories })}
                </p>
              </div>
            </div>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1 rounded-full bg-stone-200/60 p-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                      active ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {t(language, item.labelKey)}
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <LanguageSwitcher
                compact
                language={language}
                onChange={(nextLang) => store.updatePreferences({ language: nextLang })}
              />
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="inline-flex items-center gap-1 rounded-full bg-stone-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-stone-800 active:scale-95 transition-transform"
              >
                <Plus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t(language, 'addRecipe')}</span>
                <span className="sm:hidden">{t(language, 'addRecipeShort')}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5">
          <Suspense
            fallback={
              <div className="py-16 text-center text-sm font-medium text-stone-400 animate-pulse-soft">
                {t(language, 'loadingView')}
              </div>
            }
          >
            {activeTab === 'cook' && (
              <CookTodayView
                language={language}
                catalog={store.catalog}
                pantryIds={store.state.pantryIds}
                matches={cookMatches}
                allMatches={allMatches}
                upcomingEvents={store.upcomingEvents}
                favorites={store.state.favorites}
                mealFilter={mealFilter}
                dietaryClassFilter={dietaryClassFilter}
                occasionFilter={occasionFilter}
                maxMinutesFilter={maxMinutesFilter}
                dietaryFilter={dietaryFilter}
                searchQuery={searchQuery}
                onSearchQueryChange={setSearchQuery}
                onMealFilterChange={setMealFilter}
                onDietaryClassChange={setDietaryClassFilter}
                onOccasionChange={setOccasionFilter}
                onMaxMinutesChange={setMaxMinutesFilter}
                onToggleDietaryFilter={toggleDietaryFilter}
                onTogglePantry={store.togglePantryItem}
                onClearPantry={store.clearPantry}
                onToggleFavorite={store.toggleFavorite}
                onSelectRecipe={setSelectedMatch}
                onOpenCalendar={() => setActiveTab('calendar')}
              />
            )}

            {activeTab === 'explore' && (
              <ExploreView
                language={language}
                recipes={store.recipes}
                allMatches={allMatches}
                favorites={store.state.favorites}
                onToggleFavorite={store.toggleFavorite}
                onSelectRecipe={setSelectedMatch}
                onOpenAddModal={() => setShowAddModal(true)}
                onDeleteCustomRecipe={store.deleteCustomRecipe}
              />
            )}

            {activeTab === 'calendar' && (
              <CalendarView
                language={language}
                events={store.state.calendarEvents}
                recipes={store.recipes}
                allMatches={allMatches}
                favorites={store.state.favorites}
                onAddEvent={store.addCalendarEvent}
                onDeleteEvent={store.deleteCalendarEvent}
                onToggleFavorite={store.toggleFavorite}
                onSelectRecipe={setSelectedMatch}
              />
            )}

            {activeTab === 'nutrition' && (
              <NutritionView
                language={language}
                recipes={store.recipes}
                catalogMap={store.catalogMap}
                preferences={store.state.preferences}
                todaySummary={store.todaySummary}
                onUpdatePreferences={store.updatePreferences}
              />
            )}

            {activeTab === 'pantry' && (
              <PantryView
                language={language}
                catalog={store.catalog}
                pantryIds={store.state.pantryIds}
                preferences={store.state.preferences}
                onTogglePantry={store.togglePantryItem}
                onUpdatePreferences={store.updatePreferences}
                onToggleDietary={store.toggleDietaryPref}
              />
            )}

            {activeTab === 'shopping' && (
              <ShoppingListView
                language={language}
                items={store.state.shoppingList}
                catalog={store.catalog}
                onToggleItem={store.toggleShoppingItem}
                onRemoveItem={store.removeShoppingItem}
                onMoveCheckedToPantry={store.moveCheckedShoppingToPantry}
                onAddManual={(item) => store.addToShoppingList([item])}
              />
            )}
          </Suspense>
        </main>

        {/* Android-Style Thumb-Friendly Bottom Nav */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-stone-200 bg-white/95 backdrop-blur-md pb-safe">
          <div className="grid grid-cols-6">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <m.button
                  key={item.id}
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex flex-col items-center justify-center py-2 text-[10px] font-bold ${
                    active ? 'text-orange-600' : 'text-stone-500'
                  }`}
                >
                  <Icon className="h-5 w-5 mb-0.5" />
                  <span className="truncate max-w-full px-0.5">{t(language, item.labelKey)}</span>
                </m.button>
              );
            })}
          </div>
        </nav>

        {/* Recipe Detail Sheet */}
        <AnimatePresence>
          {selectedMatch && (
            <RecipeDetailSheet
              language={language}
              match={selectedMatch}
              catalogMap={store.catalogMap}
              pantryIds={store.state.pantryIds}
              preferences={store.state.preferences}
              isFavorite={store.state.favorites.includes(selectedMatch.recipe.id)}
              onToggleFavorite={store.toggleFavorite}
              onClose={() => setSelectedMatch(null)}
              onAddMissingToShopping={(mResult) =>
                store.addToShoppingList(
                  mResult.missingIngredients.map((ing) => ({
                    ingredientId: ing.ingredientId,
                    name: ing.name,
                    amount: ing.amount,
                    unit: ing.unit,
                  })),
                  mResult.recipe.title,
                )
              }
              onStartCook={(recipe, servings, portionMultiplier, omittedIds) => {
                setSelectedMatch(null);
                setCookSession({ recipe, servings, portionMultiplier, omittedIds });
              }}
            />
          )}
        </AnimatePresence>

        {/* Hands-Free Cook Mode */}
        <AnimatePresence>
          {cookSession && (
            <CookModeModal
              language={language}
              recipe={cookSession.recipe}
              servings={cookSession.servings}
              portionMultiplier={cookSession.portionMultiplier}
              omittedIds={cookSession.omittedIds}
              catalogMap={store.catalogMap}
              externalCommand={cookVoiceCommand}
              onClose={() => setCookSession(null)}
              onFinishAndLog={(servingsEaten, caloriesEaten, proteinEaten, carbsEaten, fatEaten) => {
                store.logCookedMeal({
                  recipeId: cookSession.recipe.id,
                  recipeTitle: cookSession.recipe.title,
                  servingsEaten,
                  caloriesEaten,
                  proteinEaten,
                  carbsEaten,
                  fatEaten,
                });
                setCookSession(null);
                setActiveTab('nutrition');
              }}
            />
          )}
        </AnimatePresence>

        {/* Add / Bulk Import Recipe Modal */}
        <AnimatePresence>
          {showAddModal && (
            <AddRecipeModal
              language={language}
              catalog={store.catalog}
              onClose={() => setShowAddModal(false)}
              onAddRecipe={store.addCustomRecipe}
              onImportBulk={store.importRecipesBulk}
            />
          )}
        </AnimatePresence>

        {/* Cukku Voice Mini Agent */}
        {store.state.preferences.voiceEnabled && (
          <VoiceAgentOrb
            language={language}
            onLanguageChange={(nextLang) => store.updatePreferences({ language: nextLang })}
            index={store.index}
            recipes={store.recipes}
            catalog={store.catalog}
            pantryIds={store.state.pantryIds}
            activeRecipe={cookSession?.recipe ?? selectedMatch?.recipe ?? null}
            activeServings={cookSession?.servings ?? 1}
            onAction={handleVoiceAction}
          />
        )}
      </div>
    </MotionShell>
  );
}

export default App;

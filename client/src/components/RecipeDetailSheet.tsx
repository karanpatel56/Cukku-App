import { useMemo, useState } from 'react';
import { m } from 'motion/react';
import {
  Check,
  ChefHat,
  Clock,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import {
  analyzeRecipeNutrition,
  getIngredientName,
  getLanguageOption,
  getLocalizedRecipe,
  getRecipeDietaryClass,
  getUnitLabel,
  scaleAmount,
  t,
  type AppLanguage,
  type IngredientCatalogItem,
  type MatchResult,
  type Recipe,
  type UserPreferences,
} from '@shared/index.ts';
import { MacroRing, VegMark } from './MotionPrimitives.tsx';
import { speakWithLanguage } from '../utils/speech.ts';

interface RecipeDetailSheetProps {
  language: AppLanguage;
  match: MatchResult;
  catalogMap: Map<string, IngredientCatalogItem>;
  pantryIds: string[];
  preferences: UserPreferences;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onClose: () => void;
  onStartCook: (recipe: Recipe, servings: number, portionMultiplier: number, omittedIds: string[]) => void;
  onAddMissingToShopping: (match: MatchResult) => void;
}

const PORTION_OPTIONS = [
  { key: 'portionLight' as const, value: 0.75 },
  { key: 'portionStandard' as const, value: 1 },
  { key: 'portionHearty' as const, value: 1.25 },
  { key: 'portionDouble' as const, value: 1.5 },
];

export function RecipeDetailSheet({
  language,
  match,
  catalogMap,
  pantryIds,
  preferences,
  isFavorite,
  onToggleFavorite,
  onClose,
  onStartCook,
  onAddMissingToShopping,
}: RecipeDetailSheetProps) {
  const { recipe, missingIngredients, substitutableMissing } = match;
  const localized = useMemo(() => getLocalizedRecipe(recipe, language), [recipe, language]);
  const [servings, setServings] = useState(recipe.servings);
  const [portionMultiplier, setPortionMultiplier] = useState(1);
  const [omittedIds, setOmittedIds] = useState<string[]>([]);
  const [addedToCart, setAddedToCart] = useState(false);

  const pantrySet = useMemo(() => new Set(pantryIds), [pantryIds]);
  const omittedSet = useMemo(() => new Set(omittedIds), [omittedIds]);

  const analysis = useMemo(
    () =>
      analyzeRecipeNutrition(
        recipe,
        catalogMap,
        servings,
        portionMultiplier,
        omittedSet,
        preferences,
      ),
    [recipe, catalogMap, servings, portionMultiplier, omittedSet, preferences],
  );

  const toggleOmit = (ingredientId: string) => {
    setOmittedIds((prev) =>
      prev.includes(ingredientId)
        ? prev.filter((id) => id !== ingredientId)
        : [...prev, ingredientId],
    );
  };

  const handleListenRecipe = () => {
    const stepsSpeech = localized.steps.map((s) => `${s.order}. ${s.instruction}`).join(' ');
    speakWithLanguage(`${localized.title}. ${localized.description} ${stepsSpeech}`, language);
  };

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <m.div
        role="dialog"
        aria-modal="true"
        aria-label={localized.title}
        initial={{ y: 48, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 48, opacity: 0 }}
        transition={{ type: 'spring', damping: 28, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        className="relative flex flex-col w-full sm:max-w-2xl max-h-[92vh] rounded-t-3xl sm:rounded-3xl bg-[#faf8f5] shadow-2xl overflow-hidden"
      >
        {/* Hero Image */}
        <div className="relative h-56 sm:h-64 shrink-0 bg-stone-200">
          <img
            src={recipe.image}
            alt={localized.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/30" />

          <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <VegMark type={getRecipeDietaryClass(recipe)} showLabel language={language} />
              <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-stone-900 backdrop-blur-sm">
                {localized.cuisine} • {recipe.difficulty}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleListenRecipe}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-stone-800 backdrop-blur-sm hover:bg-white"
                aria-label={t(language, 'listenRecipeVoice', { lang: getLanguageOption(language).nativeName })}
              >
                <Volume2 className="h-3.5 w-3.5 text-orange-600" />
                <span className="hidden sm:inline">
                  {t(language, 'listenRecipeVoice', { lang: getLanguageOption(language).nativeName })}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onToggleFavorite(recipe.id)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-stone-800 backdrop-blur-sm"
                aria-label="Toggle favorite"
              >
                <Heart className={`h-4 w-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-stone-800 backdrop-blur-sm"
                aria-label="Close recipe"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="absolute bottom-4 left-4 right-4 text-white">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-orange-200 mb-1">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> {recipe.prepMinutes + recipe.cookMinutes} {t(language, 'minShort')}
              </span>
              <span>•</span>
              <span>{t(language, 'pantryMatchPct', { score: match.score })}</span>
              <span>•</span>
              <span>{t(language, 'gramsPerServing', { g: analysis.gramsPerServing })}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold leading-tight">{localized.title}</h2>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          <p className="text-sm text-stone-600 leading-relaxed">{localized.description}</p>

          {/* Servings & Portion Scaler */}
          <div className="rounded-2xl bg-white p-4 border border-stone-200/80 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                  {t(language, 'servingsLabel')}
                </span>
                <div className="mt-1 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setServings((s) => Math.max(1, s - 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
                    aria-label="Decrease servings"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-6 text-center text-base font-bold text-stone-900">
                    {servings}
                  </span>
                  <button
                    type="button"
                    onClick={() => setServings((s) => Math.min(12, s + 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
                    aria-label="Increase servings"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                  {t(language, 'portionSizeLabel')}
                </span>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {PORTION_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setPortionMultiplier(opt.value)}
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                        portionMultiplier === opt.value
                          ? 'bg-orange-600 text-white'
                          : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                      }`}
                    >
                      {t(language, opt.key)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Live Nutrition & Calorie Analysis */}
          <div className="rounded-2xl bg-white p-4 border border-stone-200/80">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-stone-900">
                {t(language, 'nutritionPerServingTitle')}
              </h3>
              <span className="text-xs font-medium text-stone-500">
                {t(language, 'totalBatchKcal', { cal: analysis.total.calories })}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-5">
              <MacroRing
                calories={analysis.perServing.calories}
                protein={analysis.perServing.protein}
                carbs={analysis.perServing.carbs}
                fat={analysis.perServing.fat}
              />

              <div className="flex-1 w-full grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-emerald-50 p-2.5">
                  <div className="text-xs font-medium text-emerald-700">{t(language, 'proteinLabel')}</div>
                  <div className="text-base font-extrabold text-emerald-950">
                    {analysis.perServing.protein}g
                  </div>
                  <div className="text-[10px] text-emerald-700">
                    {t(language, 'pctKcal', { pct: analysis.macroSplitPct.protein })}
                  </div>
                </div>
                <div className="rounded-xl bg-amber-50 p-2.5">
                  <div className="text-xs font-medium text-amber-700">{t(language, 'carbsLabel')}</div>
                  <div className="text-base font-extrabold text-amber-950">
                    {analysis.perServing.carbs}g
                  </div>
                  <div className="text-[10px] text-amber-700">
                    {t(language, 'pctKcal', { pct: analysis.macroSplitPct.carbs })}
                  </div>
                </div>
                <div className="rounded-xl bg-rose-50 p-2.5">
                  <div className="text-xs font-medium text-rose-700">{t(language, 'fatLabel')}</div>
                  <div className="text-base font-extrabold text-rose-950">
                    {analysis.perServing.fat}g
                  </div>
                  <div className="text-[10px] text-rose-700">
                    {t(language, 'pctKcal', { pct: analysis.macroSplitPct.fat })}
                  </div>
                </div>
              </div>
            </div>

            {/* Micronutrients & Daily Goal */}
            <div className="mt-4 pt-3 border-t border-stone-100 grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
              <div className="rounded-lg bg-stone-50 px-2.5 py-1.5">
                <span className="text-stone-500">{t(language, 'fiberShort')}</span>{' '}
                <strong className="text-stone-800">{analysis.perServing.fiber}g</strong>
              </div>
              <div className="rounded-lg bg-stone-50 px-2.5 py-1.5">
                <span className="text-stone-500">{t(language, 'sugarShort')}</span>{' '}
                <strong className="text-stone-800">{analysis.perServing.sugar}g</strong>
              </div>
              <div className="rounded-lg bg-stone-50 px-2.5 py-1.5">
                <span className="text-stone-500">{t(language, 'sodiumShort')}</span>{' '}
                <strong className="text-stone-800">{analysis.perServing.sodium}mg</strong>
              </div>
              <div className="rounded-lg bg-stone-50 px-2.5 py-1.5">
                <span className="text-stone-500">{t(language, 'ironShort')}</span>{' '}
                <strong className="text-stone-800">{analysis.perServing.iron}mg</strong>
              </div>
              <div className="rounded-lg bg-stone-50 px-2.5 py-1.5">
                <span className="text-stone-500">{t(language, 'vitCShort')}</span>{' '}
                <strong className="text-stone-800">{analysis.perServing.vitaminC}mg</strong>
              </div>
            </div>

            <div className="mt-3 text-[11px] text-stone-500 flex items-center justify-between">
              <span>{t(language, 'dailyCalorieTargetPct', { pct: analysis.dailyGoalPct.calories })}</span>
              <span>{t(language, 'dailyProteinTargetPct', { pct: analysis.dailyGoalPct.protein })}</span>
            </div>
          </div>

          {/* Substitutions Hint */}
          {substitutableMissing.length > 0 && (
            <div className="rounded-2xl bg-orange-50 border border-orange-200 p-3.5 text-xs text-orange-900 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-orange-600" /> {t(language, 'smartSubstitutions')}
              </div>
              {substitutableMissing.map((s) => (
                <div key={s.missing.ingredientId}>
                  {t(language, 'swapSuggestion', {
                    missing: getIngredientName(s.missing.ingredientId, language, s.missing.name),
                    sub: getIngredientName(s.substituteId, language, s.substituteName),
                  })}
                </div>
              ))}
            </div>
          )}

          {/* Ingredients (interactive toggle to check calorie impact) */}
          <div className="rounded-2xl bg-white p-4 border border-stone-200/80">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-bold text-stone-900">
                {t(language, 'ingredientsCount', { count: recipe.ingredients.length })}
              </h3>
              <span className="text-[11px] text-stone-400">{t(language, 'tapToToggleCalories')}</span>
            </div>
            <ul className="divide-y divide-stone-100">
              {recipe.ingredients.map((ing) => {
                const isOmitted = omittedSet.has(ing.ingredientId);
                const inPantry =
                  pantrySet.has(ing.ingredientId) ||
                  (preferences.includeStaplesByDefault &&
                    catalogMap.get(ing.ingredientId)?.isStaple);
                const row = analysis.perIngredient.find((r) => r.ingredientId === ing.ingredientId);

                return (
                  <li
                    key={ing.ingredientId}
                    onClick={() => toggleOmit(ing.ingredientId)}
                    className={`flex items-center justify-between py-2.5 text-sm cursor-pointer transition-opacity ${
                      isOmitted ? 'opacity-40 line-through' : ''
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                          !isOmitted
                            ? inPantry
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'bg-amber-100 border-amber-400 text-amber-800'
                            : 'border-stone-300 text-transparent'
                        }`}
                      >
                        <Check className="h-3 w-3" />
                      </span>
                      <div>
                        <span className="font-medium text-stone-800">
                          {getIngredientName(ing.ingredientId, language, ing.name)}
                        </span>
                        {ing.optional && (
                          <span className="ml-1.5 text-[10px] font-medium text-stone-400">
                            {t(language, 'optionalLabel')}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right text-xs">
                      <div className="font-semibold text-stone-700">
                        {scaleAmount(ing.amount, recipe.servings, servings, portionMultiplier)}{' '}
                        {getUnitLabel(ing.unit, language)}
                      </div>
                      {row && !isOmitted && (
                        <div className="text-[10px] text-stone-400">
                          {Math.round(row.nutrients.calories / servings)} kcal/srv
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Steps preview */}
          <div className="rounded-2xl bg-white p-4 border border-stone-200/80">
            <h3 className="text-sm font-bold text-stone-900 mb-3">{t(language, 'cookingSteps')}</h3>
            <ol className="space-y-3">
              {localized.steps.map((step) => (
                <li key={step.order} className="flex gap-3 text-sm text-stone-700">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-700">
                    {step.order}
                  </span>
                  <div className="flex-1">
                    <p>{step.instruction}</p>
                    {step.timerSeconds && (
                      <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600">
                        <Clock className="h-3 w-3" />
                        {step.timerSeconds >= 60
                          ? `${Math.round(step.timerSeconds / 60)} ${t(language, 'minShort')}`
                          : `${step.timerSeconds} sec`}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Sticky Footer CTA */}
        <div className="flex items-center gap-2.5 p-4 bg-white border-t border-stone-200 pb-safe">
          {missingIngredients.length > 0 && (
            <button
              type="button"
              onClick={() => {
                onAddMissingToShopping(match);
                setAddedToCart(true);
              }}
              className="flex items-center justify-center gap-1.5 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-xs sm:text-sm font-bold text-stone-800 hover:bg-stone-100"
            >
              <ShoppingBag className="h-4 w-4 text-orange-600" />
              {addedToCart
                ? t(language, 'addedBtn')
                : t(language, 'addMissingBtn', { count: missingIngredients.length })}
            </button>
          )}
          <button
            type="button"
            onClick={() => onStartCook(recipe, servings, portionMultiplier, omittedIds)}
            className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-orange-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-orange-600/25 hover:bg-orange-700 active:scale-[0.99] transition-transform"
          >
            <ChefHat className="h-4 w-4" />
            {t(language, 'startCookMode', { cal: analysis.perServing.calories })}
          </button>
        </div>
      </m.div>
    </m.div>
  );
}

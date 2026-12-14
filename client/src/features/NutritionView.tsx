import { useMemo, useState } from 'react';
import { Flame, Minus, Plus, SlidersHorizontal } from 'lucide-react';
import {
  analyzeRecipeNutrition,
  type CookLogEntry,
  type IngredientCatalogItem,
  type Recipe,
  type UserPreferences,
} from '@shared/index.ts';
import { MacroRing } from '../components/MotionPrimitives.tsx';

interface NutritionViewProps {
  recipes: Recipe[];
  catalogMap: Map<string, IngredientCatalogItem>;
  preferences: UserPreferences;
  todaySummary: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    mealsCount: number;
    entries: CookLogEntry[];
  };
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
}

export function NutritionView({
  recipes,
  catalogMap,
  preferences,
  todaySummary,
  onUpdatePreferences,
}: NutritionViewProps) {
  const [selectedId, setSelectedId] = useState(recipes[0]?.id ?? '');
  const [servings, setServings] = useState(1);
  const [portionScale, setPortionScale] = useState(1);

  const selectedRecipe = useMemo(
    () => recipes.find((r) => r.id === selectedId) ?? recipes[0],
    [recipes, selectedId],
  );

  const analysis = useMemo(
    () =>
      selectedRecipe
        ? analyzeRecipeNutrition(selectedRecipe, catalogMap, servings, portionScale, new Set(), preferences)
        : null,
    [selectedRecipe, catalogMap, servings, portionScale, preferences],
  );

  const calPct = Math.min(100, Math.round((todaySummary.calories / preferences.dailyCalorieTarget) * 100));
  const protPct = Math.min(100, Math.round((todaySummary.protein / preferences.dailyProteinTarget) * 100));

  return (
    <div className="space-y-6">
      {/* Daily Intake Summary */}
      <section className="rounded-3xl bg-white p-5 border border-stone-200/80 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-stone-900">Today&apos;s Nutrition Tracker</h2>
            <p className="text-xs text-stone-500">
              {todaySummary.mealsCount} meal{todaySummary.mealsCount === 1 ? '' : 's'} cooked &amp; logged today
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <label className="flex items-center gap-1.5 rounded-xl bg-stone-100 px-2.5 py-1.5">
              <span className="text-stone-500">Goal kcal:</span>
              <input
                type="number"
                step={100}
                min={1000}
                max={5000}
                value={preferences.dailyCalorieTarget}
                onChange={(e) => onUpdatePreferences({ dailyCalorieTarget: Number(e.target.value) || 2000 })}
                className="w-14 bg-transparent font-bold text-stone-900 focus:outline-none"
              />
            </label>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-5">
          <MacroRing
            calories={todaySummary.calories}
            protein={todaySummary.protein}
            carbs={todaySummary.carbs}
            fat={todaySummary.fat}
            size={112}
          />
          <div className="flex-1 w-full space-y-3">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-stone-700">Daily Calories</span>
                <span className="text-stone-900">
                  {todaySummary.calories} / {preferences.dailyCalorieTarget} kcal ({calPct}%)
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-stone-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-orange-600 transition-all duration-500"
                  style={{ width: `${calPct}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-emerald-700">Daily Protein</span>
                <span className="text-stone-900">
                  {todaySummary.protein}g / {preferences.dailyProteinTarget}g ({protPct}%)
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-stone-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                  style={{ width: `${protPct}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1 text-center text-xs">
              <div className="rounded-xl bg-stone-50 py-1.5">
                <span className="text-stone-400">Protein</span>{' '}
                <strong className="text-stone-800">{todaySummary.protein}g</strong>
              </div>
              <div className="rounded-xl bg-stone-50 py-1.5">
                <span className="text-stone-400">Carbs</span>{' '}
                <strong className="text-stone-800">{todaySummary.carbs}g</strong>
              </div>
              <div className="rounded-xl bg-stone-50 py-1.5">
                <span className="text-stone-400">Fat</span>{' '}
                <strong className="text-stone-800">{todaySummary.fat}g</strong>
              </div>
            </div>
          </div>
        </div>

        {todaySummary.entries.length > 0 && (
          <div className="pt-3 border-t border-stone-100 space-y-1.5">
            <div className="text-xs font-bold text-stone-700">Logged Today</div>
            {todaySummary.entries.map((entry) => (
              <div key={entry.id} className="flex items-center justify-between text-xs bg-stone-50 rounded-xl px-3 py-2">
                <span className="font-semibold text-stone-800">
                  {entry.recipeTitle} ({entry.servingsEaten}x)
                </span>
                <span className="text-stone-600">
                  {entry.caloriesEaten} kcal • {entry.proteinEaten}g P
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Interactive Dish Nutrient & Portion Calculator */}
      {selectedRecipe && analysis && (
        <section className="rounded-3xl bg-white p-5 border border-stone-200/80 shadow-2xs space-y-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-orange-600" />
            <h2 className="text-base font-extrabold text-stone-900">
              Nutrient, Calorie &amp; Portion Lab
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={selectedRecipe.id}
              onChange={(e) => setSelectedId(e.target.value)}
              className="sm:col-span-2 rounded-2xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm font-semibold text-stone-900"
            >
              {recipes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title} ({r.cuisine})
                </option>
              ))}
            </select>

            <div className="flex items-center justify-between rounded-2xl border border-stone-200 bg-stone-50 px-3 py-1.5">
              <span className="text-xs font-semibold text-stone-500">Servings</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.max(1, s - 1))}
                  className="h-7 w-7 flex items-center justify-center rounded-full bg-white border border-stone-200"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="font-bold text-sm">{servings}</span>
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.min(10, s + 1))}
                  className="h-7 w-7 flex items-center justify-center rounded-full bg-white border border-stone-200"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>

          {/* Portion Multiplier Slider */}
          <div className="rounded-2xl bg-stone-50 p-3.5">
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-stone-600">Portion Size Weight ({analysis.gramsPerServing}g / serving)</span>
              <span className="text-orange-700">{portionScale}x portion</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={2}
              step={0.25}
              value={portionScale}
              onChange={(e) => setPortionScale(Number(e.target.value))}
              className="w-full accent-orange-600"
            />
          </div>

          {/* Per-Serving Macro Breakdown */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-2xl bg-orange-50 p-3">
              <div className="text-xs text-orange-700 font-medium flex items-center gap-1">
                <Flame className="h-3.5 w-3.5" /> Calories
              </div>
              <div className="text-xl font-extrabold text-orange-950 mt-0.5">
                {analysis.perServing.calories} kcal
              </div>
              <div className="text-[11px] text-orange-700">Batch: {analysis.total.calories} kcal</div>
            </div>
            <div className="rounded-2xl bg-emerald-50 p-3">
              <div className="text-xs text-emerald-700 font-medium">Protein</div>
              <div className="text-xl font-extrabold text-emerald-950 mt-0.5">
                {analysis.perServing.protein}g
              </div>
              <div className="text-[11px] text-emerald-700">{analysis.macroSplitPct.protein}% of energy</div>
            </div>
            <div className="rounded-2xl bg-amber-50 p-3">
              <div className="text-xs text-amber-700 font-medium">Carbs &amp; Fiber</div>
              <div className="text-xl font-extrabold text-amber-950 mt-0.5">
                {analysis.perServing.carbs}g
              </div>
              <div className="text-[11px] text-amber-700">Fiber: {analysis.perServing.fiber}g</div>
            </div>
            <div className="rounded-2xl bg-rose-50 p-3">
              <div className="text-xs text-rose-700 font-medium">Fat &amp; Sodium</div>
              <div className="text-xl font-extrabold text-rose-950 mt-0.5">
                {analysis.perServing.fat}g
              </div>
              <div className="text-[11px] text-rose-700">Sodium: {analysis.perServing.sodium}mg</div>
            </div>
          </div>

          {/* Ingredient Calorie Contribution Bars */}
          <div className="space-y-2 pt-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">
              Calorie Contribution by Ingredient
            </h3>
            {analysis.perIngredient.map((row) => (
              <div key={row.ingredientId} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-stone-800">
                    {row.name} ({row.grams}g)
                  </span>
                  <span className="text-stone-600">
                    {Math.round(row.nutrients.calories)} kcal ({row.calorieSharePct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-stone-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-orange-500"
                    style={{ width: `${row.calorieSharePct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

import type {
  IngredientCatalogItem,
  NutrientProfile,
  Recipe,
  RecipeIngredient,
  UserPreferences,
} from '../types/index.ts';

export function emptyNutrients(): NutrientProfile {
  return {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: 0,
    sugar: 0,
    sodium: 0,
    iron: 0,
    calcium: 0,
    vitaminC: 0,
  };
}

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

export interface IngredientNutritionRow {
  ingredientId: string;
  name: string;
  grams: number;
  nutrients: NutrientProfile;
  calorieSharePct: number;
}

export interface NutritionAnalysis {
  total: NutrientProfile;
  perServing: NutrientProfile;
  totalGrams: number;
  gramsPerServing: number;
  macroSplitPct: {
    protein: number;
    carbs: number;
    fat: number;
  };
  dailyGoalPct: {
    calories: number;
    protein: number;
  };
  perIngredient: IngredientNutritionRow[];
}

export function computeIngredientNutrients(
  ing: RecipeIngredient,
  catalogItem: IngredientCatalogItem | undefined,
  scaleFactor = 1,
): NutrientProfile {
  if (!catalogItem) return emptyNutrients();
  const grams = ing.grams * scaleFactor;
  const factor = grams / 100;
  const n = catalogItem.nutrientsPer100g;
  return {
    calories: round1(n.calories * factor),
    protein: round1(n.protein * factor),
    carbs: round1(n.carbs * factor),
    fat: round1(n.fat * factor),
    fiber: round1(n.fiber * factor),
    sugar: round1(n.sugar * factor),
    sodium: round1(n.sodium * factor),
    iron: round1(n.iron * factor),
    calcium: round1(n.calcium * factor),
    vitaminC: round1(n.vitaminC * factor),
  };
}

/**
 * Computes full nutrition analysis for a recipe at a chosen serving count and portion multiplier.
 * Supports toggling off optional/excluded ingredients to see exact calorie savings immediately.
 */
export function analyzeRecipeNutrition(
  recipe: Recipe,
  catalogMap: Map<string, IngredientCatalogItem>,
  targetServings = recipe.servings,
  portionMultiplier = 1,
  omittedIngredientIds: ReadonlySet<string> = new Set(),
  prefs?: Pick<UserPreferences, 'dailyCalorieTarget' | 'dailyProteinTarget'>,
): NutritionAnalysis {
  const safeServings = Math.max(1, targetServings);
  const servingRatio = safeServings / Math.max(1, recipe.servings);
  const scaleFactor = servingRatio * Math.max(0.25, portionMultiplier);

  const total = emptyNutrients();
  let totalGrams = 0;
  const rows: Omit<IngredientNutritionRow, 'calorieSharePct'>[] = [];

  for (const ing of recipe.ingredients) {
    if (omittedIngredientIds.has(ing.ingredientId)) continue;
    const item = catalogMap.get(ing.ingredientId);
    const n = computeIngredientNutrients(ing, item, scaleFactor);
    const scaledGrams = round1(ing.grams * scaleFactor);
    totalGrams += scaledGrams;

    total.calories += n.calories;
    total.protein += n.protein;
    total.carbs += n.carbs;
    total.fat += n.fat;
    total.fiber += n.fiber;
    total.sugar += n.sugar;
    total.sodium += n.sodium;
    total.iron += n.iron;
    total.calcium += n.calcium;
    total.vitaminC += n.vitaminC;

    rows.push({
      ingredientId: ing.ingredientId,
      name: ing.name,
      grams: scaledGrams,
      nutrients: n,
    });
  }

  const roundedTotal: NutrientProfile = {
    calories: Math.round(total.calories),
    protein: round1(total.protein),
    carbs: round1(total.carbs),
    fat: round1(total.fat),
    fiber: round1(total.fiber),
    sugar: round1(total.sugar),
    sodium: Math.round(total.sodium),
    iron: round1(total.iron),
    calcium: Math.round(total.calcium),
    vitaminC: round1(total.vitaminC),
  };

  const perServing: NutrientProfile = {
    calories: Math.round(total.calories / safeServings),
    protein: round1(total.protein / safeServings),
    carbs: round1(total.carbs / safeServings),
    fat: round1(total.fat / safeServings),
    fiber: round1(total.fiber / safeServings),
    sugar: round1(total.sugar / safeServings),
    sodium: Math.round(total.sodium / safeServings),
    iron: round1(total.iron / safeServings),
    calcium: Math.round(total.calcium / safeServings),
    vitaminC: round1(total.vitaminC / safeServings),
  };

  const macroKcal =
    perServing.protein * 4 + perServing.carbs * 4 + perServing.fat * 9 || 1;

  const macroSplitPct = {
    protein: Math.round(((perServing.protein * 4) / macroKcal) * 100),
    carbs: Math.round(((perServing.carbs * 4) / macroKcal) * 100),
    fat: Math.round(((perServing.fat * 9) / macroKcal) * 100),
  };

  const calTarget = prefs?.dailyCalorieTarget || 2000;
  const protTarget = prefs?.dailyProteinTarget || 75;

  const perIngredient: IngredientNutritionRow[] = rows
    .map((r) => ({
      ...r,
      calorieSharePct:
        roundedTotal.calories > 0
          ? Math.round((r.nutrients.calories / roundedTotal.calories) * 100)
          : 0,
    }))
    .sort((a, b) => b.nutrients.calories - a.nutrients.calories);

  return {
    total: roundedTotal,
    perServing,
    totalGrams: Math.round(totalGrams),
    gramsPerServing: Math.round(totalGrams / safeServings),
    macroSplitPct,
    dailyGoalPct: {
      calories: Math.round((perServing.calories / calTarget) * 100),
      protein: Math.round((perServing.protein / protTarget) * 100),
    },
    perIngredient,
  };
}

export function scaleAmount(
  amount: number,
  baseServings: number,
  targetServings: number,
  portionMultiplier = 1,
): string {
  const scaled = (amount * (targetServings / Math.max(1, baseServings))) * portionMultiplier;
  if (scaled === 0) return '0';
  if (scaled < 1) {
    const rounded = Math.round(scaled * 4) / 4;
    if (rounded === 0.25) return '1/4';
    if (rounded === 0.5) return '1/2';
    if (rounded === 0.75) return '3/4';
    return round1(scaled).toString();
  }
  return Number.isInteger(scaled) ? String(scaled) : round1(scaled).toString();
}

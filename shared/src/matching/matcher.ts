import type {
  DietaryClass,
  DietaryTag,
  IngredientCatalogItem,
  MatchResult,
  MealType,
  OccasionTag,
  Recipe,
  RecipeIngredient,
  SubstitutableMissing,
  UserPreferences,
} from '../types/index.ts';
import { analyzeRecipeNutrition } from '../nutrition/calculator.ts';

const NON_VEG_INGREDIENT_IDS = new Set([
  'chicken_breast',
  'salmon',
  'shrimp',
  'egg',
]);

export function getRecipeDietaryClass(recipe: Recipe): DietaryClass {
  if (recipe.dietaryClass) return recipe.dietaryClass;
  return recipe.ingredients.some((ing) => NON_VEG_INGREDIENT_IDS.has(ing.ingredientId))
    ? 'non-veg'
    : 'veg';
}

export interface MatchOptions {
  availableIds: string[];
  includeStaples?: boolean;
  mealType?: MealType | 'all';
  dietaryClass?: DietaryClass | 'all';
  occasion?: OccasionTag | 'all';
  dietary?: DietaryTag[];
  maxMinutes?: number;
  searchQuery?: string;
  recentlyCookedIds?: string[];
  preferences?: Pick<UserPreferences, 'excludedIngredients' | 'dailyCalorieTarget' | 'dailyProteinTarget'>;
}

/**
 * Builds an inverted index from ingredientId -> Set<recipeIndex> once,
 * allowing sub-millisecond matching on Android devices even with large recipe datasets.
 */
export class IngredientIndex {
  private recipes: Recipe[];
  private catalogMap: Map<string, IngredientCatalogItem>;
  private aliasMap: Map<string, string>;
  private inverted: Map<string, number[]>;
  private stapleIds: Set<string>;
  private nutritionCache: Map<string, ReturnType<typeof analyzeRecipeNutrition>['perServing']>;

  constructor(recipes: Recipe[], catalog: IngredientCatalogItem[]) {
    this.recipes = recipes;
    this.catalogMap = new Map(catalog.map((c) => [c.id, c]));
    this.aliasMap = new Map();
    this.inverted = new Map();
    this.stapleIds = new Set();
    this.nutritionCache = new Map();

    for (const item of catalog) {
      this.aliasMap.set(item.id.toLowerCase(), item.id);
      this.aliasMap.set(item.name.toLowerCase(), item.id);
      for (const alias of item.aliases) {
        this.aliasMap.set(alias.toLowerCase(), item.id);
      }
      if (item.isStaple) {
        this.stapleIds.add(item.id);
      }
    }

    recipes.forEach((recipe, idx) => {
      for (const ing of recipe.ingredients) {
        const list = this.inverted.get(ing.ingredientId);
        if (list) {
          if (!list.includes(idx)) list.push(idx);
        } else {
          this.inverted.set(ing.ingredientId, [idx]);
        }
      }
      const nutrition = analyzeRecipeNutrition(recipe, this.catalogMap);
      this.nutritionCache.set(recipe.id, nutrition.perServing);
    });
  }

  public getCatalog(): IngredientCatalogItem[] {
    return Array.from(this.catalogMap.values());
  }

  public getCatalogMap(): Map<string, IngredientCatalogItem> {
    return this.catalogMap;
  }

  public resolveIngredientName(input: string): string | undefined {
    const cleaned = input.trim().toLowerCase();
    if (!cleaned) return undefined;
    const direct = this.aliasMap.get(cleaned);
    if (direct) return direct;
    // Basic singularization fallback
    if (cleaned.endsWith('es') && this.aliasMap.has(cleaned.slice(0, -2))) {
      return this.aliasMap.get(cleaned.slice(0, -2));
    }
    if (cleaned.endsWith('s') && this.aliasMap.has(cleaned.slice(0, -1))) {
      return this.aliasMap.get(cleaned.slice(0, -1));
    }
    return undefined;
  }

  public match(options: MatchOptions): MatchResult[] {
    const available = new Set(options.availableIds);
    if (options.includeStaples ?? true) {
      for (const s of this.stapleIds) available.add(s);
    }

    const excluded = new Set(options.preferences?.excludedIngredients ?? []);
    const recentSet = new Set(options.recentlyCookedIds ?? []);
    const query = options.searchQuery?.trim().toLowerCase() ?? '';
    const hour = new Date().getHours();
    const currentSlot: MealType =
      hour < 11 ? 'breakfast' : hour < 16 ? 'lunch' : hour < 19 ? 'snack' : 'dinner';

    // Candidate hit counts via inverted index when user selected ingredients
    const hitCounts = new Map<number, number>();
    const hasFilterIngredients = options.availableIds.length > 0;

    if (hasFilterIngredients) {
      for (const id of available) {
        const indices = this.inverted.get(id);
        if (!indices) continue;
        for (const idx of indices) {
          hitCounts.set(idx, (hitCounts.get(idx) ?? 0) + 1);
        }
      }
    }

    const results: MatchResult[] = [];

    for (let i = 0; i < this.recipes.length; i++) {
      const recipe = this.recipes[i];

      // Filter by excluded allergen/ingredients
      if (excluded.size > 0 && recipe.ingredients.some((ing) => excluded.has(ing.ingredientId))) {
        continue;
      }

      // Filter by mealType
      if (options.mealType && options.mealType !== 'all') {
        if (!recipe.mealType.includes(options.mealType)) continue;
      }

      // Filter by Veg / Non-Veg class
      if (options.dietaryClass && options.dietaryClass !== 'all') {
        if (getRecipeDietaryClass(recipe) !== options.dietaryClass) continue;
      }

      // Filter by Special Occasion category
      if (options.occasion && options.occasion !== 'all') {
        if (!recipe.occasionTags?.includes(options.occasion)) continue;
      }

      // Filter by dietary tags
      if (options.dietary && options.dietary.length > 0) {
        const hasAll = options.dietary.every((tag) => recipe.dietaryTags.includes(tag));
        if (!hasAll) continue;
      }

      // Filter by max cook + prep time
      const totalMinutes = recipe.prepMinutes + recipe.cookMinutes;
      if (options.maxMinutes && totalMinutes > options.maxMinutes) {
        continue;
      }

      // Filter by text search
      if (query) {
        const haystack = `${recipe.title} ${recipe.cuisine} ${recipe.description} ${recipe.ingredients
          .map((x) => x.name)
          .join(' ')}`.toLowerCase();
        if (!haystack.includes(query)) continue;
      }

      const required = recipe.ingredients.filter((ing) => !ing.optional);
      const totalRequired = Math.max(1, required.length);
      const matchedIds: string[] = [];
      const missingIngredients: RecipeIngredient[] = [];
      const substitutableMissing: SubstitutableMissing[] = [];

      for (const ing of required) {
        if (available.has(ing.ingredientId)) {
          matchedIds.push(ing.ingredientId);
        } else {
          missingIngredients.push(ing);
          const catalogItem = this.catalogMap.get(ing.ingredientId);
          if (catalogItem) {
            const foundSub = catalogItem.substitutes.find((subId) => available.has(subId));
            if (foundSub) {
              const subItem = this.catalogMap.get(foundSub);
              if (subItem) {
                substitutableMissing.push({
                  missing: ing,
                  substituteId: subItem.id,
                  substituteName: subItem.name,
                });
              }
            }
          }
        }
      }

      // Non-staple matches matter most so "salt + oil" alone doesn't artificially push 0-match dishes high
      const userOnlyMatches = matchedIds.filter((id) => options.availableIds.includes(id)).length;
      if (hasFilterIngredients && userOnlyMatches === 0 && !query) {
        continue;
      }

      const effectiveMissing = missingIngredients.length - substitutableMissing.length * 0.5;
      const rawScore = Math.round(((totalRequired - effectiveMissing) / totalRequired) * 100);
      const score = Math.max(0, Math.min(100, rawScore));

      const status: MatchResult['status'] =
        missingIngredients.length === 0
          ? 'ready'
          : missingIngredients.length <= 2
            ? 'almost'
            : 'partial';

      const nutritionPerServing = this.nutritionCache.get(recipe.id)!;

      // Daily recommendation score: favors ready-to-cook, time-of-day match, quick prep, variety
      let dailyScore = score * 1.2;
      if (status === 'ready') dailyScore += 25;
      if (recipe.mealType.includes(currentSlot)) dailyScore += 14;
      if (totalMinutes <= 25) dailyScore += 8;
      if (recentSet.has(recipe.id)) dailyScore -= 30;
      if (userOnlyMatches > 0) dailyScore += userOnlyMatches * 5;

      results.push({
        recipe,
        score,
        matchedCount: matchedIds.length,
        totalRequired,
        matchedIds,
        missingIngredients,
        substitutableMissing,
        status,
        nutritionPerServing,
        dailyScore,
      });
    }

    results.sort((a, b) => {
      if (hasFilterIngredients) {
        if (b.score !== a.score) return b.score - a.score;
        return a.missingIngredients.length - b.missingIngredients.length;
      }
      return b.dailyScore - a.dailyScore;
    });

    return results;
  }

  public pickTodaysBest(options: MatchOptions): MatchResult | null {
    const matches = this.match(options);
    if (matches.length === 0) return null;
    const sorted = [...matches].sort((a, b) => b.dailyScore - a.dailyScore);
    return sorted[0];
  }
}

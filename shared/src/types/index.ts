export type IngredientCategory =
  | 'produce'
  | 'protein'
  | 'dairy'
  | 'grains'
  | 'spices'
  | 'pantry';

export type DietaryTag =
  | 'vegetarian'
  | 'vegan'
  | 'high-protein'
  | 'gluten-free'
  | 'dairy-free'
  | 'quick'
  | 'low-carb';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'dessert';

export type DietaryClass = 'veg' | 'non-veg';

export type OccasionTag =
  | 'everyday'
  | 'birthday'
  | 'festival'
  | 'dinner-party'
  | 'family-feast';

export type CalendarEventType =
  | 'birthday'
  | 'anniversary'
  | 'festival'
  | 'dinner-party'
  | 'custom';

export interface NutrientProfile {
  calories: number; // kcal
  protein: number; // g
  carbs: number; // g
  fat: number; // g
  fiber: number; // g
  sugar: number; // g
  sodium: number; // mg
  iron: number; // mg
  calcium: number; // mg
  vitaminC: number; // mg
}

export interface IngredientCatalogItem {
  id: string;
  name: string;
  aliases: string[];
  category: IngredientCategory;
  isStaple?: boolean;
  defaultUnit: string;
  gramsPerUnit: number;
  nutrientsPer100g: NutrientProfile;
  substitutes: string[];
}

export interface RecipeIngredient {
  ingredientId: string;
  name: string;
  amount: number;
  unit: string;
  grams: number;
  optional?: boolean;
}

export interface RecipeStep {
  order: number;
  instruction: string;
  timerSeconds?: number;
  ingredientIds?: string[];
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  cuisine: string;
  mealType: MealType[];
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  difficulty: 'easy' | 'medium' | 'hard';
  dietaryClass?: DietaryClass;
  occasionTags?: OccasionTag[];
  dietaryTags: DietaryTag[];
  image: string;
  thumbnail: string;
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
  isCustom?: boolean;
}

export interface SubstitutableMissing {
  missing: RecipeIngredient;
  substituteId: string;
  substituteName: string;
}

export interface MatchResult {
  recipe: Recipe;
  score: number;
  matchedCount: number;
  totalRequired: number;
  matchedIds: string[];
  missingIngredients: RecipeIngredient[];
  substitutableMissing: SubstitutableMissing[];
  status: 'ready' | 'almost' | 'partial';
  nutritionPerServing: NutrientProfile;
  dailyScore: number;
}

export type AppLanguage = 'en' | 'hinglish' | 'hi' | 'gu' | 'mr';

export interface UserPreferences {
  language: AppLanguage;
  dietary: DietaryTag[];
  excludedIngredients: string[];
  dailyCalorieTarget: number;
  dailyProteinTarget: number;
  includeStaplesByDefault: boolean;
  motionLevel: 'full' | 'reduced';
  voiceEnabled: boolean;
}

export interface ShoppingItem {
  id: string;
  ingredientId: string;
  name: string;
  amount: number;
  unit: string;
  checked: boolean;
  fromRecipeTitle?: string;
}

export interface CookLogEntry {
  id: string;
  recipeId: string;
  recipeTitle: string;
  servingsEaten: number;
  caloriesEaten: number;
  proteinEaten: number;
  carbsEaten: number;
  fatEaten: number;
  cookedAt: string; // ISO date string
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  eventType: CalendarEventType;
  dietaryPreference: 'veg' | 'non-veg' | 'both';
  specialRecipeIds: string[];
  notes?: string;
  repeatYearly?: boolean;
}

export type VoiceAction =
  | { type: 'SET_PANTRY_FROM_SPEECH'; ingredientIds: string[]; unrecognized: string[] }
  | { type: 'PICK_MEAL'; mealType?: MealType; maxMinutes?: number; dietaryClass?: DietaryClass }
  | { type: 'ANALYZE_NUTRITION'; recipeId?: string; servings?: number }
  | { type: 'COOK_COMMAND'; command: 'next' | 'prev' | 'repeat' | 'timer'; timerSeconds?: number }
  | { type: 'NAVIGATE'; tab: 'cook' | 'explore' | 'calendar' | 'nutrition' | 'pantry' | 'shopping' }
  | { type: 'SET_LANGUAGE'; language: AppLanguage }
  | { type: 'TRANSLATE'; sourceText: string; translatedText: string; targetLanguage: AppLanguage }
  | { type: 'GUIDE'; topic: 'onboarding' | 'pantry' | 'cook' | 'nutrition' | 'calendar' | 'substitute' }
  | { type: 'UNKNOWN' };

export interface VoiceResponse {
  spokenText: string;
  action: VoiceAction;
  suggestedRecipes?: MatchResult[];
  language?: AppLanguage;
  spokenLang?: string;
  translatedText?: string;
  targetLanguage?: AppLanguage;
  suggestions?: string[];
}

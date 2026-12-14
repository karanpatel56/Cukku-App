import type {
  IngredientCatalogItem,
  MealType,
  Recipe,
  VoiceResponse,
} from '../types/index.ts';
import { IngredientIndex } from '../matching/matcher.ts';
import { analyzeRecipeNutrition } from '../nutrition/calculator.ts';

export interface VoiceContext {
  index: IngredientIndex;
  recipes: Recipe[];
  catalog: IngredientCatalogItem[];
  pantryIds: string[];
  activeRecipe?: Recipe | null;
  activeServings?: number;
}

const MEAL_KEYWORDS: Record<MealType, string[]> = {
  breakfast: ['breakfast', 'morning', 'brunch'],
  lunch: ['lunch', 'afternoon', 'midday'],
  dinner: ['dinner', 'tonight', 'supper', 'night'],
  snack: ['snack', 'evening', 'tea time', 'quick bite'],
  dessert: ['dessert', 'sweet', 'treat'],
};

function parseTimerSeconds(text: string): number | undefined {
  const minMatch = text.match(/(\d+)\s*(minute|min|minutes|mins)/i);
  if (minMatch) return Number(minMatch[1]) * 60;
  const secMatch = text.match(/(\d+)\s*(second|sec|seconds|secs)/i);
  if (secMatch) return Number(secMatch[1]);
  return undefined;
}

function parseServings(text: string): number | undefined {
  const match = text.match(/(\d+)\s*(serving|servings|portion|portions|people|person)/i);
  return match ? Math.max(1, Number(match[1])) : undefined;
}

function parseMaxMinutes(text: string): number | undefined {
  const match = text.match(/(?:under|in|less than|max)\s*(\d+)\s*(?:min|mins|minutes)/i);
  return match ? Number(match[1]) : undefined;
}

function detectMealType(text: string): MealType | undefined {
  const lower = text.toLowerCase();
  for (const [meal, words] of Object.entries(MEAL_KEYWORDS) as [MealType, string[]][]) {
    if (words.some((w) => lower.includes(w))) return meal;
  }
  return undefined;
}

function extractIngredientsFromSpeech(
  text: string,
  index: IngredientIndex,
  catalog: IngredientCatalogItem[],
): string[] {
  const lower = text.toLowerCase();
  const found = new Set<string>();

  // Multi-word and single-word matching against catalog & aliases
  for (const item of catalog) {
    const terms = [item.name.toLowerCase(), item.id.toLowerCase(), ...item.aliases.map((a) => a.toLowerCase())];
    for (const term of terms) {
      if (term.length < 3) continue;
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\b${escaped}s?\\b`, 'i');
      if (regex.test(lower)) {
        found.add(item.id);
        break;
      }
    }
  }

  // Fallback token check via index alias resolver
  const tokens = lower.split(/[,&]+|\band\b|\bwith\b/).map((t) => t.trim());
  for (const token of tokens) {
    const resolved = index.resolveIngredientName(token);
    if (resolved) found.add(resolved);
  }

  return Array.from(found);
}

/**
 * Lightweight, zero-network offline voice agent (<50ms response) for kitchen hands-free usage.
 * Designed with a clean interface so an optional LLM backend can be plugged in later.
 */
export function runOfflineVoiceAgent(transcript: string, ctx: VoiceContext): VoiceResponse {
  const text = transcript.trim();
  const lower = text.toLowerCase();

  if (!text) {
    return {
      spokenText: 'Say what ingredients you have, ask for calories, or tell me to pick a meal.',
      action: { type: 'UNKNOWN' },
    };
  }

  // 1. Cook mode hands-free controls
  if (/\b(next step|next|continue|forward)\b/i.test(lower)) {
    return {
      spokenText: 'Moving to the next cooking step.',
      action: { type: 'COOK_COMMAND', command: 'next' },
    };
  }
  if (/\b(previous step|prev|go back|back step)\b/i.test(lower)) {
    return {
      spokenText: 'Going back to the previous step.',
      action: { type: 'COOK_COMMAND', command: 'prev' },
    };
  }
  if (/\b(repeat|read again|say again)\b/i.test(lower)) {
    return {
      spokenText: 'Repeating the current step.',
      action: { type: 'COOK_COMMAND', command: 'repeat' },
    };
  }
  if (/\b(timer|countdown|alarm)\b/i.test(lower)) {
    const seconds = parseTimerSeconds(lower) ?? 300;
    const mins = Math.round(seconds / 60);
    return {
      spokenText:
        seconds >= 60
          ? `Starting a ${mins} minute timer.`
          : `Starting a ${seconds} second timer.`,
      action: { type: 'COOK_COMMAND', command: 'timer', timerSeconds: seconds },
    };
  }

  // 2. Navigation commands
  if (/\b(open|show|go to)\s+(pantry|fridge)\b/i.test(lower)) {
    return {
      spokenText: 'Opening your pantry.',
      action: { type: 'NAVIGATE', tab: 'pantry' },
    };
  }
  if (/\b(open|show|go to)\s+(shopping|grocery)\b/i.test(lower)) {
    return {
      spokenText: 'Opening your shopping list.',
      action: { type: 'NAVIGATE', tab: 'shopping' },
    };
  }
  if (/\b(open|show|go to)\s+(calendar|events|birthday|birthdays)\b/i.test(lower)) {
    return {
      spokenText: 'Opening your family calendar and special occasion dishes.',
      action: { type: 'NAVIGATE', tab: 'calendar' },
    };
  }
  if (/\b(open|show|go to)\s+(nutrition|calories|macros)\b/i.test(lower)) {
    return {
      spokenText: 'Opening your nutrition dashboard.',
      action: { type: 'NAVIGATE', tab: 'nutrition' },
    };
  }

  // 3. Nutrition & calorie inquiry
  if (/\b(calorie|calories|kcal|protein|carb|carbs|fat|nutrition|macro|macros|nutrient)\b/i.test(lower)) {
    const requestedServings = parseServings(lower) ?? ctx.activeServings;
    const matchedRecipe =
      ctx.recipes.find((r) => lower.includes(r.title.toLowerCase())) ?? ctx.activeRecipe ?? null;

    if (matchedRecipe) {
      const servings = requestedServings ?? matchedRecipe.servings;
      const analysis = analyzeRecipeNutrition(
        matchedRecipe,
        ctx.index.getCatalogMap(),
        servings,
      );
      const p = analysis.perServing;
      return {
        spokenText: `${matchedRecipe.title} has ${p.calories} calories per serving (${analysis.total.calories} kcal total for ${servings} servings), with ${p.protein} grams protein, ${p.carbs} grams carbs, and ${p.fat} grams fat.`,
        action: { type: 'ANALYZE_NUTRITION', recipeId: matchedRecipe.id, servings },
      };
    }

    return {
      spokenText: 'Open any recipe or name a dish, and I will break down its calories, protein, carbs, and nutrients.',
      action: { type: 'NAVIGATE', tab: 'nutrition' },
    };
  }

  // 4. Ingredient extraction ("I have eggs, tomatoes, spinach" / "cook with paneer")
  const mentionedIds = extractIngredientsFromSpeech(lower, ctx.index, ctx.catalog);
  if (
    mentionedIds.length > 0 &&
    (/\b(i have|got|with|using|available|in my fridge|in pantry|cook with|make with)\b/i.test(lower) ||
      mentionedIds.length >= 2)
  ) {
    const mealType = detectMealType(lower);
    const maxMinutes = parseMaxMinutes(lower);
    const matches = ctx.index.match({
      availableIds: mentionedIds,
      includeStaples: true,
      mealType: mealType ?? 'all',
      maxMinutes,
    });

    const names = mentionedIds
      .map((id) => ctx.index.getCatalogMap().get(id)?.name ?? id)
      .slice(0, 5)
      .join(', ');

    if (matches.length > 0) {
      const top = matches[0];
      const readyCount = matches.filter((m) => m.status === 'ready').length;
      const summary =
        readyCount > 0
          ? `With ${names}, you can cook ${readyCount} dish${readyCount > 1 ? 'es' : ''} right now. Top pick: ${top.recipe.title} (${top.nutritionPerServing.calories} calories, ${top.recipe.prepMinutes + top.recipe.cookMinutes} minutes).`
          : `With ${names}, your closest match is ${top.recipe.title} at ${top.score}% match (${top.nutritionPerServing.calories} calories).`;

      return {
        spokenText: summary,
        action: { type: 'SET_PANTRY_FROM_SPEECH', ingredientIds: mentionedIds, unrecognized: [] },
        suggestedRecipes: matches.slice(0, 3),
      };
    }

    return {
      spokenText: `I added ${names} to your ingredients, but no exact recipe matched yet.`,
      action: { type: 'SET_PANTRY_FROM_SPEECH', ingredientIds: mentionedIds, unrecognized: [] },
    };
  }

  // 5. Meal picker ("What should I cook today?", "Pick dinner", "Surprise me")
  if (
    /\b(pick|suggest|recommend|surprise|what should i cook|what to cook|cook today|hungry|meal)\b/i.test(
      lower,
    ) ||
    detectMealType(lower) !== undefined
  ) {
    const mealType = detectMealType(lower);
    const maxMinutes = parseMaxMinutes(lower) ?? (/\b(quick|fast)\b/i.test(lower) ? 20 : undefined);
    const matches = ctx.index.match({
      availableIds: ctx.pantryIds,
      includeStaples: true,
      mealType: mealType ?? 'all',
      maxMinutes,
    });
    const best = matches[0];
    if (best) {
      return {
        spokenText: `I recommend ${best.recipe.title}. It is a ${best.score}% match with your pantry, takes ${best.recipe.prepMinutes + best.recipe.cookMinutes} minutes, and has ${best.nutritionPerServing.calories} calories per serving.`,
        action: { type: 'PICK_MEAL', mealType, maxMinutes },
        suggestedRecipes: matches.slice(0, 3),
      };
    }
  }

  return {
    spokenText:
      'Try saying "I have eggs, tomato, and spinach", "Pick a quick dinner", or "How many calories in Masala Omelette?"',
    action: { type: 'UNKNOWN' },
  };
}

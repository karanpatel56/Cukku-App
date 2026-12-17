import { describe, expect, test } from 'bun:test';
import {
  INGREDIENT_CATALOG,
  SEED_RECIPES,
  SUPPORTED_LANGUAGES,
  UI_TRANSLATIONS,
  IngredientIndex,
  getIngredientName,
  getLocalizedRecipe,
  getRecipeDietaryClass,
  analyzeRecipeNutrition,
  scaleAmount,
  runOfflineVoiceAgent,
  t,
  type AppLanguage,
} from './index.ts';

describe('Cukku Core Engines', () => {
  const index = new IngredientIndex(SEED_RECIPES, INGREDIENT_CATALOG);
  const catalogMap = index.getCatalogMap();

  test('all seed recipes reference valid catalog ingredients', () => {
    for (const recipe of SEED_RECIPES) {
      for (const ing of recipe.ingredients) {
        expect(catalogMap.has(ing.ingredientId)).toBe(true);
      }
    }
  });

  test('matches ready-to-cook and substitutable recipes accurately', () => {
    const partial = index.match({
      availableIds: ['egg', 'onion', 'tomato'],
      includeStaples: true,
    });
    const omelettePartial = partial.find((m) => m.recipe.id === 'masala-omelette');
    expect(omelettePartial).toBeDefined();
    expect(omelettePartial!.substitutableMissing.some((s) => s.missing.ingredientId === 'butter')).toBe(true);

    const ready = index.match({
      availableIds: ['egg', 'onion', 'tomato', 'turmeric', 'butter'],
      includeStaples: true,
    });
    const omeletteReady = ready.find((m) => m.recipe.id === 'masala-omelette');
    expect(omeletteReady).toBeDefined();
    expect(omeletteReady!.score).toBe(100);
    expect(omeletteReady!.status).toBe('ready');
  });

  test('computes nutrition and scales servings accurately', () => {
    const omelette = SEED_RECIPES.find((r) => r.id === 'masala-omelette')!;
    const one = analyzeRecipeNutrition(omelette, catalogMap, 1, 1);
    const two = analyzeRecipeNutrition(omelette, catalogMap, 2, 1);

    expect(one.perServing.calories).toBeGreaterThan(200);
    expect(one.perServing.protein).toBeGreaterThan(15);
    expect(two.total.calories).toBeCloseTo(one.total.calories * 2, -1);
    expect(scaleAmount(0.5, 1, 1)).toBe('1/2');
    expect(scaleAmount(3, 1, 2)).toBe('6');
  });

  test('voice agent extracts ingredients and nutrition queries offline', () => {
    const res1 = runOfflineVoiceAgent('I have eggs, onion and tomato', {
      index,
      recipes: SEED_RECIPES,
      catalog: INGREDIENT_CATALOG,
      pantryIds: [],
    });
    expect(res1.action.type).toBe('SET_PANTRY_FROM_SPEECH');
    if (res1.action.type === 'SET_PANTRY_FROM_SPEECH') {
      expect(res1.action.ingredientIds).toContain('egg');
      expect(res1.action.ingredientIds).toContain('tomato');
    }

    const res2 = runOfflineVoiceAgent('How many calories in Spiced Masala Omelette for 2 servings?', {
      index,
      recipes: SEED_RECIPES,
      catalog: INGREDIENT_CATALOG,
      pantryIds: [],
    });
    expect(res2.action.type).toBe('ANALYZE_NUTRITION');
    expect(res2.spokenText).toContain('Spiced Masala Omelette');
  });

  test('filters Veg vs Non-Veg and Special Occasion recipes accurately', () => {
    const vegOnly = index.match({ availableIds: [], dietaryClass: 'veg' });
    const nonVegOnly = index.match({ availableIds: [], dietaryClass: 'non-veg' });
    expect(vegOnly.length).toBeGreaterThan(10);
    expect(nonVegOnly.length).toBeGreaterThan(5);
    expect(vegOnly.every((m) => getRecipeDietaryClass(m.recipe) === 'veg')).toBe(true);
    expect(nonVegOnly.every((m) => getRecipeDietaryClass(m.recipe) === 'non-veg')).toBe(true);

    const birthdayDishes = index.match({ availableIds: [], occasion: 'birthday' });
    expect(birthdayDishes.some((m) => m.recipe.id === 'royal-paneer-makhani')).toBe(true);
    expect(birthdayDishes.some((m) => m.recipe.id === 'herb-garlic-roast-chicken')).toBe(true);
  });

  test('provides complete translations across all 5 languages (EN, Hinglish, HI, GU, MR)', () => {
    const langs: AppLanguage[] = ['en', 'hinglish', 'hi', 'gu', 'mr'];
    expect(SUPPORTED_LANGUAGES.map((l) => l.id)).toEqual(langs);

    for (const lang of langs) {
      expect(t(lang, 'navCook').length).toBeGreaterThan(0);
      expect(Object.keys(UI_TRANSLATIONS[lang]).length).toBe(Object.keys(UI_TRANSLATIONS.en).length);

      for (const item of INGREDIENT_CATALOG) {
        expect(getIngredientName(item, lang).length).toBeGreaterThan(0);
      }

      for (const recipe of SEED_RECIPES) {
        const loc = getLocalizedRecipe(recipe, lang);
        expect(loc.title.length).toBeGreaterThan(0);
        expect(loc.description.length).toBeGreaterThan(0);
        expect(loc.steps.length).toBe(recipe.steps.length);
      }
    }
  });

  test('AI agent supports multilingual ingredients, customer guide, language switch, and voice translation', () => {
    // Hindi ingredient extraction
    const hiRes = runOfflineVoiceAgent('मेरे पास अंडे, प्याज और टमाटर हैं', {
      index,
      recipes: SEED_RECIPES,
      catalog: INGREDIENT_CATALOG,
      pantryIds: [],
      language: 'hi',
    });
    expect(hiRes.action.type).toBe('SET_PANTRY_FROM_SPEECH');
    expect(hiRes.spokenLang).toBe('hi-IN');
    if (hiRes.action.type === 'SET_PANTRY_FROM_SPEECH') {
      expect(hiRes.action.ingredientIds).toContain('egg');
      expect(hiRes.action.ingredientIds).toContain('onion');
      expect(hiRes.action.ingredientIds).toContain('tomato');
    }

    // Gujarati ingredient extraction
    const guRes = runOfflineVoiceAgent('મારી પાસે પનીર અને પાલક છે', {
      index,
      recipes: SEED_RECIPES,
      catalog: INGREDIENT_CATALOG,
      pantryIds: [],
      language: 'gu',
    });
    expect(guRes.action.type).toBe('SET_PANTRY_FROM_SPEECH');
    expect(guRes.spokenLang).toBe('gu-IN');
    if (guRes.action.type === 'SET_PANTRY_FROM_SPEECH') {
      expect(guRes.action.ingredientIds).toContain('paneer');
      expect(guRes.action.ingredientIds).toContain('spinach');
    }

    // Voice language switch
    const switchRes = runOfflineVoiceAgent('Switch to Marathi', {
      index,
      recipes: SEED_RECIPES,
      catalog: INGREDIENT_CATALOG,
      pantryIds: [],
      language: 'en',
    });
    expect(switchRes.action).toEqual({ type: 'SET_LANGUAGE', language: 'mr' });
    expect(switchRes.spokenLang).toBe('mr-IN');

    // Customer AI Guide & Substitution help
    const guideRes = runOfflineVoiceAgent('Cukku kaise use karein?', {
      index,
      recipes: SEED_RECIPES,
      catalog: INGREDIENT_CATALOG,
      pantryIds: [],
      language: 'hinglish',
    });
    expect(guideRes.action).toEqual({ type: 'GUIDE', topic: 'onboarding' });
    expect(guideRes.suggestions?.length).toBeGreaterThan(0);

    const subRes = runOfflineVoiceAgent('Substitute for butter', {
      index,
      recipes: SEED_RECIPES,
      catalog: INGREDIENT_CATALOG,
      pantryIds: [],
      language: 'mr',
    });
    expect(subRes.action).toEqual({ type: 'GUIDE', topic: 'substitute' });
    expect(subRes.spokenLang).toBe('mr-IN');

    // Live Voice Translation mode
    const translateRes = runOfflineVoiceAgent('I have eggs and tomato', {
      index,
      recipes: SEED_RECIPES,
      catalog: INGREDIENT_CATALOG,
      pantryIds: [],
      language: 'en',
      mode: 'translate',
      translateTargetLanguage: 'gu',
    });
    expect(translateRes.action.type).toBe('TRANSLATE');
    expect(translateRes.targetLanguage).toBe('gu');
    expect(translateRes.spokenLang).toBe('gu-IN');
    expect(translateRes.spokenText).toContain('ઈંડા');
  });
});

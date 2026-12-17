import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  INGREDIENT_CATALOG,
  SEED_RECIPES,
  IngredientIndex,
  isSupportedLanguage,
  type CalendarEvent,
  type CookLogEntry,
  type DietaryClass,
  type DietaryTag,
  type MealType,
  type OccasionTag,
  type Recipe,
  type ShoppingItem,
  type UserPreferences,
} from '@shared/index.ts';

const STORAGE_KEY = 'cukku_app_state_v1';

function offsetIsoDate(daysFromToday: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

interface PersistedState {
  pantryIds: string[];
  customRecipes: Recipe[];
  favorites: string[];
  shoppingList: ShoppingItem[];
  cookLog: CookLogEntry[];
  calendarEvents: CalendarEvent[];
  preferences: UserPreferences;
}

const DEFAULT_EVENTS: CalendarEvent[] = [
  {
    id: 'evt-family-birthday',
    title: 'Family Birthday Dinner',
    date: offsetIsoDate(2),
    eventType: 'birthday',
    dietaryPreference: 'both',
    specialRecipeIds: ['royal-paneer-makhani', 'herb-garlic-roast-chicken', 'celebration-berry-oat-bake'],
    notes: 'Special celebratory dinner + eggless berry oat cake!',
    repeatYearly: true,
  },
  {
    id: 'evt-sunday-feast',
    title: 'Weekend Family Feast',
    date: offsetIsoDate(5),
    eventType: 'dinner-party',
    dietaryPreference: 'veg',
    specialRecipeIds: ['festive-veg-biryani', 'palak-paneer'],
    notes: 'Pure veg aromatic dinner menu',
    repeatYearly: false,
  },
];

const DEFAULT_STATE: PersistedState = {
  pantryIds: ['egg', 'onion', 'tomato', 'garlic', 'spinach', 'butter', 'rice', 'paneer'],
  customRecipes: [],
  favorites: ['masala-omelette', 'palak-paneer', 'royal-paneer-makhani'],
  shoppingList: [],
  cookLog: [],
  calendarEvents: DEFAULT_EVENTS,
  preferences: {
    language: 'en',
    dietary: [],
    excludedIngredients: [],
    dailyCalorieTarget: 2000,
    dailyProteinTarget: 90,
    includeStaplesByDefault: true,
    motionLevel: 'full',
    voiceEnabled: true,
  },
};

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const mergedPrefs = { ...DEFAULT_STATE.preferences, ...(parsed.preferences ?? {}) };
    if (!isSupportedLanguage(mergedPrefs.language)) {
      mergedPrefs.language = 'en';
    }
    return {
      pantryIds: Array.isArray(parsed.pantryIds) ? parsed.pantryIds : DEFAULT_STATE.pantryIds,
      customRecipes: Array.isArray(parsed.customRecipes) ? parsed.customRecipes : [],
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : DEFAULT_STATE.favorites,
      shoppingList: Array.isArray(parsed.shoppingList) ? parsed.shoppingList : [],
      cookLog: Array.isArray(parsed.cookLog) ? parsed.cookLog : [],
      calendarEvents: Array.isArray(parsed.calendarEvents) ? parsed.calendarEvents : DEFAULT_EVENTS,
      preferences: mergedPrefs,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useCukkuStore() {
  const [state, setState] = useState<PersistedState>(() => loadState());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors on private/full storage
    }
  }, [state]);

  const recipes = useMemo(
    () => [...state.customRecipes, ...SEED_RECIPES],
    [state.customRecipes],
  );

  // Built once per recipe list change -> <2ms matching on every ingredient tap
  const index = useMemo(
    () => new IngredientIndex(recipes, INGREDIENT_CATALOG),
    [recipes],
  );

  const catalogMap = useMemo(() => index.getCatalogMap(), [index]);

  const togglePantryItem = useCallback((id: string) => {
    setState((prev) => {
      const exists = prev.pantryIds.includes(id);
      return {
        ...prev,
        pantryIds: exists
          ? prev.pantryIds.filter((x) => x !== id)
          : [...prev.pantryIds, id],
      };
    });
  }, []);

  const setPantryItems = useCallback((ids: string[], mode: 'replace' | 'merge' = 'merge') => {
    setState((prev) => ({
      ...prev,
      pantryIds:
        mode === 'replace'
          ? Array.from(new Set(ids))
          : Array.from(new Set([...prev.pantryIds, ...ids])),
    }));
  }, []);

  const clearPantry = useCallback(() => {
    setState((prev) => ({ ...prev, pantryIds: [] }));
  }, []);

  const toggleFavorite = useCallback((recipeId: string) => {
    setState((prev) => ({
      ...prev,
      favorites: prev.favorites.includes(recipeId)
        ? prev.favorites.filter((id) => id !== recipeId)
        : [...prev.favorites, recipeId],
    }));
  }, []);

  const addCustomRecipe = useCallback((recipe: Recipe) => {
    setState((prev) => ({
      ...prev,
      customRecipes: [{ ...recipe, isCustom: true }, ...prev.customRecipes],
    }));
  }, []);

  const importRecipesBulk = useCallback((incoming: Recipe[]) => {
    setState((prev) => {
      const existingIds = new Set([...prev.customRecipes, ...SEED_RECIPES].map((r) => r.id));
      const fresh = incoming
        .filter((r) => r.id && r.title && !existingIds.has(r.id))
        .map((r) => ({ ...r, isCustom: true }));
      return {
        ...prev,
        customRecipes: [...fresh, ...prev.customRecipes],
      };
    });
  }, []);

  const deleteCustomRecipe = useCallback((recipeId: string) => {
    setState((prev) => ({
      ...prev,
      customRecipes: prev.customRecipes.filter((r) => r.id !== recipeId),
    }));
  }, []);

  const addToShoppingList = useCallback(
    (items: Array<{ ingredientId: string; name: string; amount: number; unit: string }>, fromRecipeTitle?: string) => {
      setState((prev) => {
        const next = [...prev.shoppingList];
        for (const item of items) {
          const existing = next.find((s) => s.ingredientId === item.ingredientId && !s.checked);
          if (existing) {
            existing.amount = Math.round((existing.amount + item.amount) * 10) / 10;
          } else {
            next.push({
              id: `${item.ingredientId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              ingredientId: item.ingredientId,
              name: item.name,
              amount: item.amount,
              unit: item.unit,
              checked: false,
              fromRecipeTitle,
            });
          }
        }
        return { ...prev, shoppingList: next };
      });
    },
    [],
  );

  const toggleShoppingItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      shoppingList: prev.shoppingList.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item,
      ),
    }));
  }, []);

  const moveCheckedShoppingToPantry = useCallback(() => {
    setState((prev) => {
      const bought = prev.shoppingList.filter((s) => s.checked).map((s) => s.ingredientId);
      return {
        ...prev,
        pantryIds: Array.from(new Set([...prev.pantryIds, ...bought])),
        shoppingList: prev.shoppingList.filter((s) => !s.checked),
      };
    });
  }, []);

  const removeShoppingItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      shoppingList: prev.shoppingList.filter((s) => s.id !== id),
    }));
  }, []);

  const logCookedMeal = useCallback((entry: Omit<CookLogEntry, 'id' | 'cookedAt'>) => {
    setState((prev) => ({
      ...prev,
      cookLog: [
        {
          ...entry,
          id: `log-${Date.now()}`,
          cookedAt: new Date().toISOString(),
        },
        ...prev.cookLog,
      ].slice(0, 60),
    }));
  }, []);

  const addCalendarEvent = useCallback((event: Omit<CalendarEvent, 'id'>) => {
    setState((prev) => ({
      ...prev,
      calendarEvents: [
        ...prev.calendarEvents,
        { ...event, id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` },
      ].sort((a, b) => a.date.localeCompare(b.date)),
    }));
  }, []);

  const deleteCalendarEvent = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      calendarEvents: prev.calendarEvents.filter((e) => e.id !== id),
    }));
  }, []);

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }));
  }, []);

  const toggleDietaryPref = useCallback((tag: DietaryTag) => {
    setState((prev) => {
      const has = prev.preferences.dietary.includes(tag);
      return {
        ...prev,
        preferences: {
          ...prev.preferences,
          dietary: has
            ? prev.preferences.dietary.filter((t) => t !== tag)
            : [...prev.preferences.dietary, tag],
        },
      };
    });
  }, []);

  const todaySummary = useMemo(() => {
    const today = offsetIsoDate(0);
    const todayEntries = state.cookLog.filter((e) => e.cookedAt.startsWith(today));
    return todayEntries.reduce(
      (acc, e) => ({
        calories: acc.calories + e.caloriesEaten,
        protein: Math.round((acc.protein + e.proteinEaten) * 10) / 10,
        carbs: Math.round((acc.carbs + e.carbsEaten) * 10) / 10,
        fat: Math.round((acc.fat + e.fatEaten) * 10) / 10,
        mealsCount: acc.mealsCount + 1,
        entries: todayEntries,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0, mealsCount: 0, entries: todayEntries },
    );
  }, [state.cookLog]);

  const upcomingEvents = useMemo(() => {
    const today = new Date();
    const todayKey = offsetIsoDate(0);
    const limitKey = offsetIsoDate(7);
    const currentYear = today.getFullYear();

    return state.calendarEvents
      .map((ev) => {
        const effectiveDate = ev.repeatYearly
          ? `${currentYear}-${ev.date.slice(5)}`
          : ev.date;
        return { ...ev, effectiveDate };
      })
      .filter((ev) => ev.effectiveDate >= todayKey && ev.effectiveDate <= limitKey)
      .sort((a, b) => a.effectiveDate.localeCompare(b.effectiveDate));
  }, [state.calendarEvents]);

  const recentlyCookedIds = useMemo(
    () => state.cookLog.slice(0, 4).map((e) => e.recipeId),
    [state.cookLog],
  );

  const matchRecipes = useCallback(
    (opts?: {
      mealType?: MealType | 'all';
      dietaryClass?: DietaryClass | 'all';
      occasion?: OccasionTag | 'all';
      dietary?: DietaryTag[];
      maxMinutes?: number;
      searchQuery?: string;
    }) => {
      return index.match({
        availableIds: state.pantryIds,
        includeStaples: state.preferences.includeStaplesByDefault,
        mealType: opts?.mealType ?? 'all',
        dietaryClass: opts?.dietaryClass ?? 'all',
        occasion: opts?.occasion ?? 'all',
        dietary: opts?.dietary ?? state.preferences.dietary,
        maxMinutes: opts?.maxMinutes,
        searchQuery: opts?.searchQuery,
        recentlyCookedIds,
        preferences: state.preferences,
      });
    },
    [index, state.pantryIds, state.preferences, recentlyCookedIds],
  );

  return {
    state,
    recipes,
    catalog: INGREDIENT_CATALOG,
    catalogMap,
    index,
    todaySummary,
    upcomingEvents,
    recentlyCookedIds,
    matchRecipes,
    togglePantryItem,
    setPantryItems,
    clearPantry,
    toggleFavorite,
    addCustomRecipe,
    importRecipesBulk,
    deleteCustomRecipe,
    addToShoppingList,
    toggleShoppingItem,
    moveCheckedShoppingToPantry,
    removeShoppingItem,
    logCookedMeal,
    addCalendarEvent,
    deleteCalendarEvent,
    updatePreferences,
    toggleDietaryPref,
  };
}

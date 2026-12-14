import { useState, type ChangeEvent } from 'react';
import { m } from 'motion/react';
import { ImagePlus, Plus, Trash2, Upload, X } from 'lucide-react';
import type {
  DietaryClass,
  DietaryTag,
  IngredientCatalogItem,
  MealType,
  OccasionTag,
  Recipe,
  RecipeIngredient,
} from '@shared/index.ts';

interface AddRecipeModalProps {
  catalog: IngredientCatalogItem[];
  onClose: () => void;
  onAddRecipe: (recipe: Recipe) => void;
  onImportBulk: (recipes: Recipe[]) => void;
}

const MEAL_OPTIONS: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack', 'dessert'];
const DIET_OPTIONS: DietaryTag[] = ['vegetarian', 'vegan', 'high-protein', 'gluten-free', 'quick'];
const OCCASION_OPTIONS: Array<{ id: OccasionTag; label: string }> = [
  { id: 'birthday', label: '🎂 Birthday' },
  { id: 'festival', label: '🪔 Festival' },
  { id: 'dinner-party', label: '🥂 Dinner Party' },
  { id: 'family-feast', label: '🍽️ Family Feast' },
];

/**
 * Compresses user-uploaded food photos client-side into lightweight WebP/JPEG data URLs
 * so custom recipes stay tiny in local storage and scroll smoothly on Android.
 */
async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 720;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/webp', 0.82));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function AddRecipeModal({
  catalog,
  onClose,
  onAddRecipe,
  onImportBulk,
}: AddRecipeModalProps) {
  const [tab, setTab] = useState<'single' | 'import'>('single');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [cuisine, setCuisine] = useState('Home Kitchen');
  const [prepMinutes, setPrepMinutes] = useState(10);
  const [cookMinutes, setCookMinutes] = useState(15);
  const [servings, setServings] = useState(2);
  const [dietaryClass, setDietaryClass] = useState<DietaryClass>('veg');
  const [occasionTags, setOccasionTags] = useState<OccasionTag[]>([]);
  const [mealType, setMealType] = useState<MealType[]>(['dinner']);
  const [dietaryTags, setDietaryTags] = useState<DietaryTag[]>([]);
  const [imageData, setImageData] = useState('/images/recipes/masala-omelette.jpg');

  const [selectedIngId, setSelectedIngId] = useState(catalog[0]?.id ?? 'egg');
  const [ingAmount, setIngAmount] = useState(1);
  const [ingredients, setIngredients] = useState<RecipeIngredient[]>([]);
  const [stepsText, setStepsText] = useState('');
  const [jsonInput, setJsonInput] = useState('');
  const [importStatus, setImportStatus] = useState('');

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImageToDataUrl(file);
    setImageData(compressed);
  };

  const addIngredientRow = () => {
    const item = catalog.find((c) => c.id === selectedIngId);
    if (!item) return;
    const grams = Math.round(ingAmount * item.gramsPerUnit);
    setIngredients((prev) => [
      ...prev,
      {
        ingredientId: item.id,
        name: item.name,
        amount: ingAmount,
        unit: item.defaultUnit,
        grams: Math.max(1, grams),
      },
    ]);
  };

  const handleSave = () => {
    if (!title.trim() || ingredients.length === 0) return;
    const steps = stepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((instruction, idx) => ({ order: idx + 1, instruction }));

    const recipe: Recipe = {
      id: `custom-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
      title: title.trim(),
      description: description.trim() || `Homemade ${title.trim()} recipe.`,
      cuisine: cuisine.trim() || 'Home Kitchen',
      mealType: mealType.length > 0 ? mealType : ['dinner'],
      prepMinutes,
      cookMinutes,
      servings: Math.max(1, servings),
      difficulty: 'easy',
      dietaryClass,
      occasionTags: occasionTags.length > 0 ? occasionTags : undefined,
      dietaryTags,
      image: imageData,
      thumbnail: imageData,
      ingredients,
      steps: steps.length > 0 ? steps : [{ order: 1, instruction: 'Combine all ingredients and cook until done.' }],
      isCustom: true,
    };

    onAddRecipe(recipe);
    onClose();
  };

  const handleBulkImport = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      const list = Array.isArray(parsed) ? parsed : [parsed];
      onImportBulk(list);
      setImportStatus(`Imported ${list.length} recipe(s) into your local dataset!`);
      setTimeout(onClose, 900);
    } catch {
      setImportStatus('Invalid JSON format. Paste an array of Recipe objects.');
    }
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
        aria-label="Add or Import Recipe"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-xl max-h-[90vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab('single')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                tab === 'single' ? 'bg-orange-600 text-white' : 'bg-stone-100 text-stone-700'
              }`}
            >
              Create Recipe
            </button>
            <button
              type="button"
              onClick={() => setTab('import')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                tab === 'import' ? 'bg-orange-600 text-white' : 'bg-stone-100 text-stone-700'
              }`}
            >
              Bulk Dataset Import
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-stone-500 hover:bg-stone-100"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {tab === 'single' ? (
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {/* Image Picker */}
            <label className="flex items-center gap-4 rounded-2xl border border-dashed border-stone-300 p-3 cursor-pointer hover:bg-stone-50">
              <img
                src={imageData}
                alt="Food preview"
                className="h-16 w-20 rounded-xl object-cover bg-stone-100"
              />
              <div className="flex-1">
                <div className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
                  <ImagePlus className="h-4 w-4 text-orange-600" /> Upload Food Photo (Auto-WebP)
                </div>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  Compressed automatically for fast Android scrolling
                </p>
              </div>
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Dish name (e.g. Garlic Butter Paneer)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <input
                type="text"
                placeholder="Cuisine (e.g. Indian, Italian)"
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                className="rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <textarea
              rows={2}
              placeholder="Short appetizing description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />

            <div className="grid grid-cols-3 gap-2">
              <label className="text-xs font-medium text-stone-600">
                Prep (min)
                <input
                  type="number"
                  min={0}
                  value={prepMinutes}
                  onChange={(e) => setPrepMinutes(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-medium text-stone-600">
                Cook (min)
                <input
                  type="number"
                  min={0}
                  value={cookMinutes}
                  onChange={(e) => setCookMinutes(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-medium text-stone-600">
                Servings
                <input
                  type="number"
                  min={1}
                  value={servings}
                  onChange={(e) => setServings(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                />
              </label>
            </div>

            {/* Veg / Non-Veg + Special Occasion Selector */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-stone-600">Type:</span>
                {(['veg', 'non-veg'] as DietaryClass[]).map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => setDietaryClass(cls)}
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      dietaryClass === cls
                        ? cls === 'veg'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-rose-600 text-white'
                        : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    {cls === 'veg' ? '🟢 Pure Veg' : '🔴 Non-Veg'}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {OCCASION_OPTIONS.map((occ) => (
                  <button
                    key={occ.id}
                    type="button"
                    onClick={() =>
                      setOccasionTags((prev) =>
                        prev.includes(occ.id) ? prev.filter((x) => x !== occ.id) : [...prev, occ.id],
                      )
                    }
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      occasionTags.includes(occ.id)
                        ? 'bg-purple-600 text-white'
                        : 'bg-purple-50 text-purple-800'
                    }`}
                  >
                    {occ.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Meal & Diet tags */}
            <div className="flex flex-wrap gap-1.5">
              {MEAL_OPTIONS.map((mType) => (
                <button
                  key={mType}
                  type="button"
                  onClick={() =>
                    setMealType((prev) =>
                      prev.includes(mType) ? prev.filter((x) => x !== mType) : [...prev, mType],
                    )
                  }
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                    mealType.includes(mType)
                      ? 'bg-stone-900 text-white'
                      : 'bg-stone-100 text-stone-600'
                  }`}
                >
                  {mType}
                </button>
              ))}
              {DIET_OPTIONS.map((dTag) => (
                <button
                  key={dTag}
                  type="button"
                  onClick={() =>
                    setDietaryTags((prev) =>
                      prev.includes(dTag) ? prev.filter((x) => x !== dTag) : [...prev, dTag],
                    )
                  }
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    dietaryTags.includes(dTag)
                      ? 'bg-emerald-600 text-white'
                      : 'bg-emerald-50 text-emerald-700'
                  }`}
                >
                  {dTag}
                </button>
              ))}
            </div>

            {/* Add Ingredients */}
            <div className="rounded-2xl bg-stone-50 p-3.5 space-y-2.5">
              <div className="text-xs font-bold text-stone-800">
                Add Ingredients (Auto-calculates Nutrition &amp; Calories)
              </div>
              <div className="flex gap-2">
                <select
                  value={selectedIngId}
                  onChange={(e) => setSelectedIngId(e.target.value)}
                  className="flex-1 rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm"
                >
                  {catalog.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.defaultUnit})
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={0.25}
                  step={0.25}
                  value={ingAmount}
                  onChange={(e) => setIngAmount(Number(e.target.value))}
                  className="w-20 rounded-xl border border-stone-200 bg-white px-2.5 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={addIngredientRow}
                  className="rounded-xl bg-stone-900 px-3 py-2 text-xs font-bold text-white"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              {ingredients.length > 0 && (
                <ul className="space-y-1 text-xs">
                  {ingredients.map((ing, idx) => (
                    <li
                      key={`${ing.ingredientId}-${idx}`}
                      className="flex items-center justify-between rounded-lg bg-white px-3 py-1.5"
                    >
                      <span>
                        {ing.name} — {ing.amount} {ing.unit} ({ing.grams}g)
                      </span>
                      <button
                        type="button"
                        onClick={() => setIngredients((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-rose-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <textarea
              rows={3}
              placeholder="Cooking steps (one step per line)..."
              value={stepsText}
              onChange={(e) => setStepsText(e.target.value)}
              className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-5 space-y-3">
            <p className="text-xs text-stone-600">
              Paste a JSON array of recipes (matching Cukku&apos;s Recipe schema) to bulk-load your
              food dataset locally.
            </p>
            <textarea
              rows={10}
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              placeholder='[{"id":"custom-dish","title":"...","cuisine":"Indian","mealType":["dinner"],"prepMinutes":10,"cookMinutes":15,"servings":2,"difficulty":"easy","dietaryTags":[],"image":"/images/recipes/dal-tadka.jpg","thumbnail":"/images/recipes/dal-tadka.jpg","ingredients":[{"ingredientId":"lentils","name":"Lentils","amount":1,"unit":"cup","grams":190}],"steps":[{"order":1,"instruction":"Simmer until soft."}]}]'
              className="w-full rounded-xl border border-stone-200 p-3 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            {importStatus && <p className="text-xs font-semibold text-emerald-700">{importStatus}</p>}
          </div>
        )}

        <div className="p-4 border-t border-stone-200 bg-stone-50 pb-safe">
          {tab === 'single' ? (
            <button
              type="button"
              disabled={!title.trim() || ingredients.length === 0}
              onClick={handleSave}
              className="w-full rounded-2xl bg-orange-600 py-3 text-sm font-bold text-white disabled:opacity-40 hover:bg-orange-700"
            >
              Save Recipe to Cukku Dataset
            </button>
          ) : (
            <button
              type="button"
              onClick={handleBulkImport}
              className="w-full flex items-center justify-center gap-2 rounded-2xl bg-orange-600 py-3 text-sm font-bold text-white hover:bg-orange-700"
            >
              <Upload className="h-4 w-4" /> Import JSON Recipes
            </button>
          )}
        </div>
      </m.div>
    </m.div>
  );
}

import { useState } from 'react';
import { ArrowRight, Check, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import {
  getIngredientName,
  getUnitLabel,
  t,
  type AppLanguage,
  type IngredientCatalogItem,
  type ShoppingItem,
} from '@shared/index.ts';

interface ShoppingListViewProps {
  language: AppLanguage;
  items: ShoppingItem[];
  catalog: IngredientCatalogItem[];
  onToggleItem: (id: string) => void;
  onRemoveItem: (id: string) => void;
  onMoveCheckedToPantry: () => void;
  onAddManual: (item: { ingredientId: string; name: string; amount: number; unit: string }) => void;
}

export function ShoppingListView({
  language,
  items,
  catalog,
  onToggleItem,
  onRemoveItem,
  onMoveCheckedToPantry,
  onAddManual,
}: ShoppingListViewProps) {
  const [selectedId, setSelectedId] = useState(catalog[0]?.id ?? 'tomato');
  const checkedCount = items.filter((i) => i.checked).length;

  return (
    <div className="space-y-5">
      <section className="rounded-3xl bg-white p-5 border border-stone-200/80 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-orange-600" />
            <div>
              <h2 className="text-base font-extrabold text-stone-900">
                {t(language, 'shoppingListTitle')}
              </h2>
              <p className="text-xs text-stone-500">
                {t(language, 'shoppingListSubtitle')}
              </p>
            </div>
          </div>

          {checkedCount > 0 && (
            <button
              type="button"
              onClick={onMoveCheckedToPantry}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              {t(language, 'moveToPantry', { count: checkedCount })} <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Quick Manual Add */}
        <div className="flex gap-2">
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="flex-1 rounded-2xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-sm"
          >
            {catalog.map((c) => (
              <option key={c.id} value={c.id}>
                {getIngredientName(c, language)}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              const found = catalog.find((c) => c.id === selectedId);
              if (!found) return;
              onAddManual({
                ingredientId: found.id,
                name: found.name,
                amount: 1,
                unit: found.defaultUnit,
              });
            }}
            className="inline-flex items-center gap-1 rounded-2xl bg-stone-900 px-4 py-2 text-xs font-bold text-white"
          >
            <Plus className="h-4 w-4" /> {t(language, 'addBtn')}
          </button>
        </div>

        {items.length === 0 ? (
          <div className="py-10 text-center text-sm text-stone-500">
            {t(language, 'shoppingEmpty')}
          </div>
        ) : (
          <ul className="divide-y divide-stone-100">
            {items.map((item) => (
              <li key={item.id} className="flex items-center justify-between py-3">
                <button
                  type="button"
                  onClick={() => onToggleItem(item.id)}
                  className="flex items-center gap-3 text-left flex-1"
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                      item.checked
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-stone-300'
                    }`}
                  >
                    {item.checked && <Check className="h-3 w-3" />}
                  </span>
                  <div className={item.checked ? 'line-through opacity-50' : ''}>
                    <div className="text-sm font-semibold text-stone-800">
                      {getIngredientName(item.ingredientId, language, item.name)}{' '}
                      <span className="text-xs font-normal text-stone-500">
                        ({item.amount} {getUnitLabel(item.unit, language)})
                      </span>
                    </div>
                    {item.fromRecipeTitle && (
                      <div className="text-[11px] text-stone-400">
                        {t(language, 'forRecipe', { title: item.fromRecipeTitle })}
                      </div>
                    )}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveItem(item.id)}
                  className="p-1.5 text-stone-400 hover:text-rose-600"
                  aria-label="Remove item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

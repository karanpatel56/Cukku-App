import { Languages } from 'lucide-react';
import { SUPPORTED_LANGUAGES, type AppLanguage } from '@shared/index.ts';

interface LanguageSwitcherProps {
  language: AppLanguage;
  onChange: (lang: AppLanguage) => void;
  compact?: boolean;
}

export function LanguageSwitcher({ language, onChange, compact = false }: LanguageSwitcherProps) {
  if (compact) {
    return (
      <label className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-bold text-stone-700 shadow-2xs hover:border-orange-300">
        <Languages className="h-3.5 w-3.5 text-orange-600 shrink-0" />
        <select
          aria-label="App Language"
          value={language}
          onChange={(e) => onChange(e.target.value as AppLanguage)}
          className="bg-transparent text-xs font-bold text-stone-800 focus:outline-none cursor-pointer"
        >
          {SUPPORTED_LANGUAGES.map((l) => (
            <option key={l.id} value={l.id}>
              {l.nativeName}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
      {SUPPORTED_LANGUAGES.map((l) => {
        const active = l.id === language;
        return (
          <button
            key={l.id}
            type="button"
            onClick={() => onChange(l.id)}
            className={`flex flex-col items-start rounded-2xl border p-3 text-left transition-all ${
              active
                ? 'border-orange-600 bg-orange-50/90 text-orange-950 shadow-xs'
                : 'border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
            }`}
          >
            <div className="flex w-full items-center justify-between gap-1">
              <span className="text-sm font-extrabold">{l.nativeName}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  active ? 'bg-orange-600 text-white' : 'bg-stone-200/80 text-stone-600'
                }`}
              >
                {l.shortLabel}
              </span>
            </div>
            <span className="mt-1 text-[11px] text-stone-500 leading-tight">{l.description}</span>
          </button>
        );
      })}
    </div>
  );
}

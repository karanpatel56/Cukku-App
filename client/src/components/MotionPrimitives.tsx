import type { ReactNode } from 'react';
import { LazyMotion, domAnimation, m, MotionConfig } from 'motion/react';
import { Clock, Flame, Heart, PartyPopper, Sparkles } from 'lucide-react';
import {
  getIngredientName,
  getLocalizedRecipe,
  getRecipeDietaryClass,
  t,
  type AppLanguage,
  type DietaryClass,
  type MatchResult,
} from '@shared/index.ts';

export function VegMark({
  type,
  showLabel = false,
  language = 'en',
}: {
  type: DietaryClass;
  showLabel?: boolean;
  language?: AppLanguage;
}) {
  const isVeg = type === 'veg';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold ${
        isVeg
          ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
          : 'bg-rose-50 text-rose-800 border border-rose-300'
      }`}
      title={isVeg ? t(language, 'pureVegetarianTitle') : t(language, 'nonVegTitle')}
    >
      <span
        className={`flex h-3 w-3 items-center justify-center rounded-[3px] border ${
          isVeg ? 'border-emerald-600' : 'border-rose-600'
        }`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${isVeg ? 'bg-emerald-600' : 'bg-rose-600'}`}
        />
      </span>
      {showLabel && <span>{isVeg ? t(language, 'vegLabel') : t(language, 'nonVegLabel')}</span>}
    </span>
  );
}

export function MotionShell({
  children,
  reducedMotion,
}: {
  children: ReactNode;
  reducedMotion?: boolean;
}) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}

interface MacroRingProps {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  size?: number;
}

export function MacroRing({ calories, protein, carbs, fat, size = 104 }: MacroRingProps) {
  const totalKcal = protein * 4 + carbs * 4 + fat * 9 || 1;
  const pFrac = (protein * 4) / totalKcal;
  const cFrac = (carbs * 4) / totalKcal;
  const fFrac = (fat * 9) / totalKcal;

  const strokeWidth = 9;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const pLen = circumference * pFrac;
  const cLen = circumference * cFrac;
  const fLen = circumference * fFrac;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#f5f5f4"
          strokeWidth={strokeWidth}
        />
        {/* Protein - Emerald */}
        <m.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#10b981"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${pLen} ${circumference}`}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: 0 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
        />
        {/* Carbs - Amber */}
        <m.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#f59e0b"
          strokeWidth={strokeWidth}
          strokeDasharray={`${cLen} ${circumference}`}
          strokeDashoffset={-pLen}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        />
        {/* Fat - Rose */}
        <m.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#f43f5e"
          strokeWidth={strokeWidth}
          strokeDasharray={`${fLen} ${circumference}`}
          strokeDashoffset={-(pLen + cLen)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-lg font-bold tracking-tight text-stone-900 leading-none">
          {calories}
        </span>
        <span className="text-[10px] font-medium uppercase tracking-wider text-stone-500 mt-0.5">
          kcal
        </span>
      </div>
    </div>
  );
}

interface RecipeCardProps {
  match: MatchResult;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onSelect: (match: MatchResult) => void;
  index?: number;
  language?: AppLanguage;
}

export function RecipeCard({
  match,
  isFavorite,
  onToggleFavorite,
  onSelect,
  index = 0,
  language = 'en',
}: RecipeCardProps) {
  const { recipe, score, status, missingIngredients, nutritionPerServing, substitutableMissing } = match;
  const localized = getLocalizedRecipe(recipe, language);
  const totalMins = recipe.prepMinutes + recipe.cookMinutes;
  const dietaryClass = getRecipeDietaryClass(recipe);
  const isSpecial = (recipe.occasionTags?.length ?? 0) > 0;

  const badgeStyle =
    status === 'ready'
      ? 'bg-emerald-600/95 text-white'
      : status === 'almost'
        ? 'bg-amber-500/95 text-stone-950'
        : 'bg-stone-900/85 text-white';

  return (
    <m.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: Math.min(index * 0.035, 0.25), ease: 'easeOut' }}
      whileTap={{ scale: 0.985 }}
      onClick={() => onSelect(match)}
      className="group relative flex flex-col overflow-hidden rounded-2xl bg-white border border-stone-200/80 shadow-xs hover:shadow-md transition-shadow cursor-pointer will-change-transform"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100">
        <img
          src={recipe.thumbnail || recipe.image}
          alt={localized.title}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />

        {/* Match Badge & Special Tag */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap items-center gap-1.5 max-w-[75%]">
          <div className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold backdrop-blur-sm ${badgeStyle}`}>
            {status === 'ready' && <Sparkles className="h-3 w-3" />}
            <span>{t(language, 'matchBadge', { score })}</span>
          </div>
          {isSpecial && (
            <div className="inline-flex items-center gap-1 rounded-full bg-purple-600/90 px-2 py-1 text-[10px] font-bold text-white backdrop-blur-sm">
              <PartyPopper className="h-3 w-3" />
              <span>{t(language, 'specialBadge')}</span>
            </div>
          )}
        </div>

        {/* Favorite Button */}
        <button
          type="button"
          aria-label={isFavorite ? 'Remove from favorites' : 'Save recipe'}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(recipe.id);
          }}
          className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-stone-700 backdrop-blur-sm transition-transform active:scale-90"
        >
          <Heart className={`h-4 w-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
        </button>

        {/* Bottom image metadata */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-xs font-medium text-white">
          <span className="inline-flex items-center gap-1 rounded-full bg-black/45 px-2 py-0.5 backdrop-blur-xs">
            <Clock className="h-3 w-3" /> {totalMins}m
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-black/45 px-2 py-0.5 backdrop-blur-xs">
            <Flame className="h-3 w-3 text-orange-300" /> {nutritionPerServing.calories} kcal
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-3.5">
        <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-stone-500">
          <div className="flex items-center gap-1.5">
            <VegMark type={dietaryClass} showLabel language={language} />
            <span className="uppercase tracking-wider">{localized.cuisine}</span>
          </div>
          <span>{t(language, 'proteinGrams', { g: nutritionPerServing.protein })}</span>
        </div>
        <h3 className="mt-1 text-base font-bold text-stone-900 leading-snug line-clamp-1">
          {localized.title}
        </h3>
        <p className="mt-1 text-xs text-stone-600 line-clamp-2 flex-1">
          {localized.description}
        </p>

        <div className="mt-3 pt-2.5 border-t border-stone-100 flex items-center justify-between text-xs">
          {missingIngredients.length === 0 ? (
            <span className="font-semibold text-emerald-700">{t(language, 'readyToCookCard')}</span>
          ) : (
            <span className="text-amber-700 font-medium truncate">
              {t(language, 'needIngredients', {
                count: missingIngredients.length,
                items: missingIngredients
                  .slice(0, 2)
                  .map((m) => getIngredientName(m.ingredientId, language, m.name.split('(')[0].trim()))
                  .join(', '),
              })}
              {missingIngredients.length > 2 ? '…' : ''}
            </span>
          )}
          {substitutableMissing.length > 0 && (
            <span className="shrink-0 rounded bg-orange-50 px-1.5 py-0.5 text-[10px] font-semibold text-orange-700">
              {t(language, 'subReady')}
            </span>
          )}
        </div>
      </div>
    </m.article>
  );
}

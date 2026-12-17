import { useMemo, useState } from 'react';
import {
  Cake,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  PartyPopper,
  Plus,
  Sparkles,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import {
  getEventTypeLabel,
  getLocalizedRecipe,
  getRecipeDietaryClass,
  t,
  type AppLanguage,
  type CalendarEvent,
  type CalendarEventType,
  type MatchResult,
  type Recipe,
} from '@shared/index.ts';
import { RecipeCard, VegMark } from '../components/MotionPrimitives.tsx';

interface CalendarViewProps {
  language: AppLanguage;
  events: CalendarEvent[];
  recipes: Recipe[];
  allMatches: MatchResult[];
  favorites: string[];
  onAddEvent: (ev: Omit<CalendarEvent, 'id'>) => void;
  onDeleteEvent: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onSelectRecipe: (match: MatchResult) => void;
}

const EVENT_TYPES: Array<{ id: CalendarEventType; emoji: string }> = [
  { id: 'birthday', emoji: '🎂' },
  { id: 'dinner-party', emoji: '🍽️' },
  { id: 'festival', emoji: '🪔' },
  { id: 'anniversary', emoji: '💛' },
  { id: 'custom', emoji: '✨' },
];

const WEEKDAYS_BY_LANG: Record<AppLanguage, string[]> = {
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  hinglish: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  hi: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'],
  gu: ['રવિ', 'સોમ', 'મંગળ', 'બુધ', 'ગુરુ', 'શુક્ર', 'શનિ'],
  mr: ['रवि', 'सोम', 'मंगळ', 'बुध', 'गुरु', 'शुक्र', 'शनि'],
};

function formatDateKey(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function CalendarView({
  language,
  events,
  recipes,
  allMatches,
  favorites,
  onAddEvent,
  onDeleteEvent,
  onToggleFavorite,
  onSelectRecipe,
}: CalendarViewProps) {
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState(
    formatDateKey(now.getFullYear(), now.getMonth(), now.getDate()),
  );

  // Add event form
  const [title, setTitle] = useState('');
  const [eventType, setEventType] = useState<CalendarEventType>('birthday');
  const [dietaryPreference, setDietaryPreference] = useState<'veg' | 'non-veg' | 'both'>('both');
  const [repeatYearly, setRepeatYearly] = useState(true);
  const [notes, setNotes] = useState('');
  const [selectedSpecialIds, setSelectedSpecialIds] = useState<string[]>([
    'royal-paneer-makhani',
    'celebration-berry-oat-bake',
  ]);
  const [specialVegTab, setSpecialVegTab] = useState<'all' | 'veg' | 'non-veg'>('all');

  const favSet = useMemo(() => new Set(favorites), [favorites]);
  const matchMap = useMemo(
    () => new Map(allMatches.map((m) => [m.recipe.id, m])),
    [allMatches],
  );

  const monthLocale =
    language === 'hi'
      ? 'hi-IN'
      : language === 'gu'
        ? 'gu-IN'
        : language === 'mr'
          ? 'mr-IN'
          : 'en-US';
  const monthName = new Date(viewYear, viewMonth, 1).toLocaleString(monthLocale, {
    month: 'long',
    year: 'numeric',
  });
  const weekdays = WEEKDAYS_BY_LANG[language] ?? WEEKDAYS_BY_LANG.en;

  const firstDayOffset = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const eventsByMonthDay = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const ev of events) {
      const key = ev.repeatYearly
        ? `${viewYear}-${ev.date.slice(5)}`
        : ev.date;
      const list = map.get(key) ?? [];
      list.push(ev);
      map.set(key, list);
    }
    return map;
  }, [events, viewYear]);

  const selectedDayEvents = useMemo(
    () => eventsByMonthDay.get(selectedDate) ?? [],
    [eventsByMonthDay, selectedDate],
  );

  const celebrationMatches = useMemo(() => {
    return allMatches.filter(({ recipe }) => {
      const isSpecial = (recipe.occasionTags?.length ?? 0) > 0;
      if (!isSpecial) return false;
      if (specialVegTab !== 'all' && getRecipeDietaryClass(recipe) !== specialVegTab) return false;
      return true;
    });
  }, [allMatches, specialVegTab]);

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddEvent({
      title: title.trim(),
      date: selectedDate,
      eventType,
      dietaryPreference,
      specialRecipeIds: selectedSpecialIds,
      notes: notes.trim() || undefined,
      repeatYearly,
    });
    setTitle('');
    setNotes('');
  };

  const toggleSpecialDish = (id: string) => {
    setSelectedSpecialIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-purple-900 via-rose-800 to-orange-700 p-5 sm:p-6 text-white shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
              <Cake className="h-3.5 w-3.5" /> {t(language, 'calendarBadge')}
            </div>
            <h2 className="mt-2 text-xl sm:text-2xl font-extrabold">
              {t(language, 'calendarHeading')}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-orange-100">
              {t(language, 'calendarSubheading')}
            </p>
          </div>
          <div className="rounded-2xl bg-white/15 px-4 py-2.5 text-center backdrop-blur-xs">
            <div className="text-2xl font-black">{events.length}</div>
            <div className="text-[11px] font-semibold text-orange-100">{t(language, 'savedEvents')}</div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Monthly Calendar Grid */}
        <section className="lg:col-span-7 rounded-3xl bg-white p-4 sm:p-5 border border-stone-200/80 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-stone-900 flex items-center gap-2">
              <CalendarIcon className="h-4 w-4 text-orange-600" />
              {monthName}
            </h3>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-100 hover:bg-stone-200"
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-100 hover:bg-stone-200"
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-stone-400">
            {weekdays.map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: firstDayOffset }).map((_, i) => (
              <div key={`empty-${i}`} className="h-12" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const dateKey = formatDateKey(viewYear, viewMonth, day);
              const dayEvents = eventsByMonthDay.get(dateKey) ?? [];
              const isSelected = selectedDate === dateKey;
              const isToday =
                dateKey === formatDateKey(now.getFullYear(), now.getMonth(), now.getDate());

              return (
                <button
                  key={dateKey}
                  type="button"
                  onClick={() => setSelectedDate(dateKey)}
                  className={`relative h-12 rounded-2xl flex flex-col items-center justify-center text-xs font-bold transition-colors ${
                    isSelected
                      ? 'bg-orange-600 text-white shadow-sm'
                      : isToday
                        ? 'bg-orange-50 text-orange-700 border border-orange-300'
                        : 'bg-stone-50 text-stone-800 hover:bg-stone-100'
                  }`}
                >
                  <span>{day}</span>
                  {dayEvents.length > 0 && (
                    <span className="mt-0.5 flex gap-0.5">
                      {dayEvents.slice(0, 3).map((ev) => (
                        <span
                          key={ev.id}
                          className={`h-1.5 w-1.5 rounded-full ${
                            isSelected
                              ? 'bg-white'
                              : ev.eventType === 'birthday'
                                ? 'bg-rose-500'
                                : 'bg-purple-600'
                          }`}
                        />
                      ))}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Selected Day Events */}
          <div className="pt-3 border-t border-stone-100 space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400">
              {t(language, 'eventsOnDate', { date: selectedDate })}
            </h4>
            {selectedDayEvents.length === 0 ? (
              <p className="text-xs text-stone-500">
                {t(language, 'noEventsOnDate')}
              </p>
            ) : (
              selectedDayEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-2xl bg-purple-50/70 border border-purple-200 p-3.5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold text-stone-900">{ev.title}</span>
                        <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-purple-700 border border-purple-200">
                          {ev.dietaryPreference === 'both'
                            ? t(language, 'vegAndNonVeg')
                            : ev.dietaryPreference === 'veg'
                              ? t(language, 'vegLabel')
                              : t(language, 'nonVegLabel')}
                        </span>
                      </div>
                      {ev.notes && <p className="text-xs text-stone-600 mt-0.5">{ev.notes}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteEvent(ev.id)}
                      className="p-1.5 text-stone-400 hover:text-rose-600"
                      aria-label="Delete event"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {ev.specialRecipeIds.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {ev.specialRecipeIds.map((rid) => {
                        const match = matchMap.get(rid);
                        if (!match) return null;
                        const loc = getLocalizedRecipe(match.recipe, language);
                        return (
                          <button
                            key={rid}
                            type="button"
                            onClick={() => onSelectRecipe(match)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-white border border-purple-200 px-3 py-1 text-xs font-semibold text-stone-800 hover:border-orange-400"
                          >
                            <VegMark type={getRecipeDietaryClass(match.recipe)} language={language} />
                            <span>{loc.title}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </section>

        {/* Add Event / Birthday Form */}
        <section className="lg:col-span-5 rounded-3xl bg-white p-4 sm:p-5 border border-stone-200/80 shadow-2xs">
          <form onSubmit={handleCreateEvent} className="space-y-3.5">
            <div className="flex items-center gap-2">
              <PartyPopper className="h-4 w-4 text-orange-600" />
              <h3 className="text-base font-extrabold text-stone-900">
                {t(language, 'addCelebrationFor', { date: selectedDate })}
              </h3>
            </div>

            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t(language, 'eventTitlePlaceholder')}
              className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />

            <div className="flex flex-wrap gap-1.5">
              {EVENT_TYPES.map((evt) => (
                <button
                  key={evt.id}
                  type="button"
                  onClick={() => setEventType(evt.id)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    eventType === evt.id
                      ? 'bg-stone-900 text-white'
                      : 'bg-stone-100 text-stone-700'
                  }`}
                >
                  {evt.emoji} {getEventTypeLabel(language, evt.id)}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 text-xs flex-wrap">
              <span className="font-bold text-stone-600">{t(language, 'menuStyle')}</span>
              {(['veg', 'non-veg', 'both'] as const).map((pref) => (
                <button
                  key={pref}
                  type="button"
                  onClick={() => setDietaryPreference(pref)}
                  className={`rounded-full px-3 py-1 font-bold ${
                    dietaryPreference === pref
                      ? 'bg-orange-600 text-white'
                      : 'bg-stone-100 text-stone-700'
                  }`}
                >
                  {pref === 'both'
                    ? t(language, 'vegPlusNonVeg')
                    : pref === 'veg'
                      ? t(language, 'vegLabel')
                      : t(language, 'nonVegLabel')}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={repeatYearly}
                onChange={(e) => setRepeatYearly(e.target.checked)}
                className="h-4 w-4 accent-orange-600"
              />
              {t(language, 'repeatYearly')}
            </label>

            <div>
              <div className="text-xs font-bold text-stone-700 mb-1.5">
                {t(language, 'pickSpecialDishes', { count: selectedSpecialIds.length })}
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
                {recipes.map((r) => {
                  const chosen = selectedSpecialIds.includes(r.id);
                  const loc = getLocalizedRecipe(r, language);
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => toggleSpecialDish(r.id)}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        chosen
                          ? 'bg-purple-600 text-white'
                          : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                      }`}
                    >
                      <span>{loc.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t(language, 'optionalNotePlaceholder')}
              className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
            />

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-1.5 rounded-2xl bg-orange-600 py-3 text-sm font-bold text-white hover:bg-orange-700"
            >
              <Plus className="h-4 w-4" /> {t(language, 'saveEventBtn')}
            </button>
          </form>
        </section>
      </div>

      {/* Special Occasion & Celebration Dishes Showcase */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-stone-900 flex items-center gap-2">
              <UtensilsCrossed className="h-5 w-5 text-purple-600" />
              {t(language, 'specialDishesHeading', { count: celebrationMatches.length })}
            </h3>
            <p className="text-xs text-stone-500">
              {t(language, 'specialDishesSubtitle')}
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-full bg-white border border-stone-200 p-1">
            {(['all', 'veg', 'non-veg'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setSpecialVegTab(tab)}
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  specialVegTab === tab
                    ? tab === 'veg'
                      ? 'bg-emerald-600 text-white'
                      : tab === 'non-veg'
                        ? 'bg-rose-600 text-white'
                        : 'bg-stone-900 text-white'
                    : 'text-stone-600'
                }`}
              >
                {tab === 'all'
                  ? t(language, 'allSpecials')
                  : tab === 'veg'
                    ? t(language, 'vegSpecials')
                    : t(language, 'nonVegSpecials')}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {celebrationMatches.map((match, idx) => (
            <RecipeCard
              key={match.recipe.id}
              language={language}
              match={match}
              index={idx}
              isFavorite={favSet.has(match.recipe.id)}
              onToggleFavorite={onToggleFavorite}
              onSelect={onSelectRecipe}
            />
          ))}
        </div>

        {events.length > 0 && (
          <div className="rounded-2xl bg-white p-4 border border-stone-200/80 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-orange-600" /> {t(language, 'allScheduledEvents')}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {events.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setSelectedDate(ev.date)}
                  className="flex items-center justify-between rounded-xl bg-stone-50 px-3.5 py-2.5 text-left text-xs hover:bg-stone-100"
                >
                  <div>
                    <div className="font-bold text-stone-900">{ev.title}</div>
                    <div className="text-stone-500">
                      {ev.date} • {t(language, 'specialDishesCount', { count: ev.specialRecipeIds.length })}
                    </div>
                  </div>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-stone-700 border border-stone-200">
                    {ev.dietaryPreference === 'both'
                      ? t(language, 'vegAndNonVeg')
                      : ev.dietaryPreference === 'veg'
                        ? t(language, 'vegLabel')
                        : t(language, 'nonVegLabel')}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

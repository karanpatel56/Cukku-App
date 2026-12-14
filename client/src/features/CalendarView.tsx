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
  getRecipeDietaryClass,
  type CalendarEvent,
  type CalendarEventType,
  type MatchResult,
  type Recipe,
} from '@shared/index.ts';
import { RecipeCard, VegMark } from '../components/MotionPrimitives.tsx';

interface CalendarViewProps {
  events: CalendarEvent[];
  recipes: Recipe[];
  allMatches: MatchResult[];
  favorites: string[];
  onAddEvent: (ev: Omit<CalendarEvent, 'id'>) => void;
  onDeleteEvent: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onSelectRecipe: (match: MatchResult) => void;
}

const EVENT_TYPES: Array<{ id: CalendarEventType; label: string; emoji: string }> = [
  { id: 'birthday', label: 'Family Birthday', emoji: '🎂' },
  { id: 'dinner-party', label: 'Dinner Party', emoji: '🍽️' },
  { id: 'festival', label: 'Festival Feast', emoji: '🪔' },
  { id: 'anniversary', label: 'Anniversary', emoji: '💛' },
  { id: 'custom', label: 'Special Event', emoji: '✨' },
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function formatDateKey(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function CalendarView({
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

  const monthName = new Date(viewYear, viewMonth, 1).toLocaleString('en-US', {
    month: 'long',
    year: 'numeric',
  });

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
              <Cake className="h-3.5 w-3.5" /> Family Calendar &amp; Special Dinners
            </div>
            <h2 className="mt-2 text-xl sm:text-2xl font-extrabold">
              Plan Birthdays, Festivals &amp; Feast Menus
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-orange-100">
              Mark family birthdays &amp; dinner events, choose Veg or Non-Veg preferences, and attach special celebration dishes.
            </p>
          </div>
          <div className="rounded-2xl bg-white/15 px-4 py-2.5 text-center backdrop-blur-xs">
            <div className="text-2xl font-black">{events.length}</div>
            <div className="text-[11px] font-semibold text-orange-100">Saved Events</div>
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
            {WEEKDAYS.map((d) => (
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
              Events on {selectedDate}
            </h4>
            {selectedDayEvents.length === 0 ? (
              <p className="text-xs text-stone-500">
                No celebrations scheduled on this date yet. Add a family birthday or dinner on the right!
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
                          {ev.dietaryPreference === 'both' ? 'Veg & Non-Veg' : ev.dietaryPreference}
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
                        return (
                          <button
                            key={rid}
                            type="button"
                            onClick={() => onSelectRecipe(match)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-white border border-purple-200 px-3 py-1 text-xs font-semibold text-stone-800 hover:border-orange-400"
                          >
                            <VegMark type={getRecipeDietaryClass(match.recipe)} />
                            <span>{match.recipe.title}</span>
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
                Add Celebration for {selectedDate}
              </h3>
            </div>

            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Mom's Birthday, Anniversary Dinner"
              className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />

            <div className="flex flex-wrap gap-1.5">
              {EVENT_TYPES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setEventType(t.id)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    eventType === t.id
                      ? 'bg-stone-900 text-white'
                      : 'bg-stone-100 text-stone-700'
                  }`}
                >
                  {t.emoji} {t.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <span className="font-bold text-stone-600">Menu Style:</span>
              {(['veg', 'non-veg', 'both'] as const).map((pref) => (
                <button
                  key={pref}
                  type="button"
                  onClick={() => setDietaryPreference(pref)}
                  className={`rounded-full px-3 py-1 font-bold capitalize ${
                    dietaryPreference === pref
                      ? 'bg-orange-600 text-white'
                      : 'bg-stone-100 text-stone-700'
                  }`}
                >
                  {pref === 'both' ? 'Veg + Non-Veg' : pref}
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
              Repeat every year (great for family birthdays!)
            </label>

            <div>
              <div className="text-xs font-bold text-stone-700 mb-1.5">
                Pick Special Dishes for This Event ({selectedSpecialIds.length})
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
                {recipes.map((r) => {
                  const chosen = selectedSpecialIds.includes(r.id);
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
                      <span>{r.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional note (e.g. 6 guests, bake eggless cake)"
              className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
            />

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-1.5 rounded-2xl bg-orange-600 py-3 text-sm font-bold text-white hover:bg-orange-700"
            >
              <Plus className="h-4 w-4" /> Save Event to Calendar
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
              Special Event &amp; Celebration Dishes ({celebrationMatches.length})
            </h3>
            <p className="text-xs text-stone-500">
              Curated birthday, festive, and family dinner specials split by Veg &amp; Non-Veg
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-full bg-white border border-stone-200 p-1">
            {(['all', 'veg', 'non-veg'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setSpecialVegTab(tab)}
                className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                  specialVegTab === tab
                    ? tab === 'veg'
                      ? 'bg-emerald-600 text-white'
                      : tab === 'non-veg'
                        ? 'bg-rose-600 text-white'
                        : 'bg-stone-900 text-white'
                    : 'text-stone-600'
                }`}
              >
                {tab === 'all' ? 'All Specials' : tab === 'veg' ? '🟢 Veg Specials' : '🔴 Non-Veg Specials'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {celebrationMatches.map((match, idx) => (
            <RecipeCard
              key={match.recipe.id}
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
              <Sparkles className="h-3.5 w-3.5 text-orange-600" /> All Scheduled Family Events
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
                      {ev.date} • {ev.specialRecipeIds.length} special dishes
                    </div>
                  </div>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-stone-700 border border-stone-200">
                    {ev.dietaryPreference}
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

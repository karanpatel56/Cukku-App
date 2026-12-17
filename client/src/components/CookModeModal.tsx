import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Languages,
  Pause,
  Play,
  RotateCcw,
  Timer,
  Volume2,
  X,
} from 'lucide-react';
import {
  analyzeRecipeNutrition,
  getIngredientName,
  getLanguageOption,
  getLocalizedRecipe,
  SUPPORTED_LANGUAGES,
  t,
  type AppLanguage,
  type IngredientCatalogItem,
  type Recipe,
} from '@shared/index.ts';
import { speakWithLanguage } from '../utils/speech.ts';

interface CookModeModalProps {
  language: AppLanguage;
  recipe: Recipe;
  servings: number;
  portionMultiplier: number;
  omittedIds: string[];
  catalogMap: Map<string, IngredientCatalogItem>;
  externalCommand?: { command: 'next' | 'prev' | 'repeat' | 'timer'; timerSeconds?: number; seq: number } | null;
  onClose: () => void;
  onFinishAndLog: (servingsEaten: number, calories: number, protein: number, carbs: number, fat: number) => void;
}

function playBeep() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch {
    // AudioContext may be blocked if unactivated
  }
}

export function CookModeModal({
  language,
  recipe,
  servings,
  portionMultiplier,
  omittedIds,
  catalogMap,
  externalCommand,
  onClose,
  onFinishAndLog,
}: CookModeModalProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [voiceLang, setVoiceLang] = useState<AppLanguage>(language);
  const [secondsLeft, setSecondsLeft] = useState<number>(recipe.steps[0]?.timerSeconds ?? 0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [servingsEaten, setServingsEaten] = useState(1);

  useEffect(() => {
    setVoiceLang(language);
  }, [language]);

  const localized = useMemo(() => getLocalizedRecipe(recipe, language), [recipe, language]);
  const voiceLocalized = useMemo(() => getLocalizedRecipe(recipe, voiceLang), [recipe, voiceLang]);
  const step = localized.steps[stepIdx];
  const voiceStep = voiceLocalized.steps[stepIdx];
  const progressPct = Math.round(((stepIdx + 1) / localized.steps.length) * 100);

  const analysis = useMemo(
    () =>
      analyzeRecipeNutrition(
        recipe,
        catalogMap,
        servings,
        portionMultiplier,
        new Set(omittedIds),
      ),
    [recipe, catalogMap, servings, portionMultiplier, omittedIds],
  );

  // Sync default timer when step changes
  useEffect(() => {
    setTimerRunning(false);
    setSecondsLeft(recipe.steps[stepIdx]?.timerSeconds ?? 0);
  }, [stepIdx, recipe.steps]);

  // Countdown tick
  useEffect(() => {
    if (!timerRunning || secondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          playBeep();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, secondsLeft]);

  // Handle voice commands forwarded from Cukku Voice
  useEffect(() => {
    if (!externalCommand) return;
    if (externalCommand.command === 'next') {
      setStepIdx((i) => Math.min(recipe.steps.length - 1, i + 1));
    } else if (externalCommand.command === 'prev') {
      setStepIdx((i) => Math.max(0, i - 1));
    } else if (externalCommand.command === 'repeat') {
      speakWithLanguage(voiceLocalized.steps[stepIdx]?.instruction ?? '', voiceLang);
    } else if (externalCommand.command === 'timer' && externalCommand.timerSeconds) {
      setSecondsLeft(externalCommand.timerSeconds);
      setTimerRunning(true);
    }
  }, [externalCommand, recipe.steps.length, voiceLocalized.steps, stepIdx, voiceLang]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <m.div
      role="dialog"
      aria-modal="true"
      aria-label={`Cook Mode: ${localized.title}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex flex-col bg-stone-950 text-white"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-stone-800 gap-2">
        <div className="min-w-0">
          <span className="text-[11px] font-bold uppercase tracking-widest text-orange-400">
            {t(language, 'cookModeStep', { current: stepIdx + 1, total: localized.steps.length })}
          </span>
          <h2 className="text-base sm:text-lg font-bold truncate max-w-[200px] sm:max-w-md">
            {localized.title}
          </h2>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <label className="flex items-center gap-1 rounded-full bg-stone-800 px-2.5 py-2 text-xs font-semibold text-stone-200">
            <Languages className="h-3.5 w-3.5 text-orange-400" />
            <select
              aria-label="Cook mode voice language"
              value={voiceLang}
              onChange={(e) => {
                const next = e.target.value as AppLanguage;
                setVoiceLang(next);
                const translated = getLocalizedRecipe(recipe, next).steps[stepIdx]?.instruction ?? '';
                if (translated) speakWithLanguage(translated, next);
              }}
              className="bg-transparent text-xs font-bold text-white focus:outline-none cursor-pointer"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.id} value={l.id} className="bg-stone-900 text-white">
                  {l.nativeName}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => speakWithLanguage(voiceStep.instruction, voiceLang)}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-stone-800 hover:bg-stone-700"
            aria-label="Read step aloud"
          >
            <Volume2 className="h-4 w-4 text-orange-400" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-stone-800 hover:bg-stone-700"
            aria-label="Exit cook mode"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 w-full bg-stone-800 overflow-hidden">
        <m.div
          className="h-full bg-gradient-to-r from-orange-500 to-amber-400 origin-left"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: progressPct / 100 }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Center Step Content */}
      <div className="flex-1 flex flex-col justify-center px-6 py-8 max-w-2xl mx-auto w-full">
        <AnimatePresence mode="wait">
          <m.div
            key={step.order}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.22 }}
            className="space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-orange-500/15 border border-orange-500/30 px-3.5 py-1 text-xs font-bold text-orange-300">
              {t(language, 'stepBadge', { order: step.order })}
            </div>

            <p className="text-2xl sm:text-3xl font-semibold leading-snug text-stone-50">
              {step.instruction}
            </p>

            {voiceLang !== language && (
              <div className="rounded-2xl bg-stone-900 border border-stone-700 px-4 py-3 text-sm text-orange-200 flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-orange-400 block mb-0.5">
                    {getLanguageOption(voiceLang).nativeName}
                  </span>
                  <p className="leading-relaxed">{voiceStep.instruction}</p>
                </div>
                <button
                  type="button"
                  onClick={() => speakWithLanguage(voiceStep.instruction, voiceLang)}
                  className="shrink-0 rounded-full bg-orange-600/20 p-2 text-orange-300 hover:bg-orange-600/30"
                  aria-label="Speak translated step"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
            )}

            {step.ingredientIds && step.ingredientIds.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {step.ingredientIds.map((id) => (
                  <span
                    key={id}
                    className="rounded-full bg-stone-800 px-3 py-1 text-xs font-medium text-stone-300"
                  >
                    {getIngredientName(id, language, catalogMap.get(id)?.name ?? id)}
                  </span>
                ))}
              </div>
            )}
          </m.div>
        </AnimatePresence>

        {/* Built-in Timer Widget */}
        {(step.timerSeconds || secondsLeft > 0) && (
          <div className="mt-10 rounded-3xl bg-stone-900 border border-stone-800 p-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500/20 text-orange-400">
                <Timer className="h-6 w-6" />
              </div>
              <div>
                <div className="text-xs text-stone-400">{t(language, 'stepTimer')}</div>
                <div className="text-3xl font-mono font-bold tracking-wider text-white">
                  {formattedTime}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="flex h-11 px-4 items-center gap-1.5 rounded-2xl bg-orange-600 font-bold text-sm hover:bg-orange-700"
              >
                {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {timerRunning ? t(language, 'pauseBtn') : t(language, 'startBtn')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setSecondsLeft(step.timerSeconds ?? 60);
                }}
                className="flex h-11 w-11 items-center justify-center rounded-2xl bg-stone-800 hover:bg-stone-700"
                aria-label="Reset timer"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="p-4 sm:p-6 border-t border-stone-800 bg-stone-950 pb-safe max-w-2xl mx-auto w-full space-y-3">
        {stepIdx === recipe.steps.length - 1 && (
          <div className="flex items-center justify-between rounded-2xl bg-stone-900 px-4 py-2.5 text-xs">
            <span className="text-stone-300">{t(language, 'logPortionsToday')}</span>
            <div className="flex items-center gap-2">
              {[0.5, 1, 1.5, 2].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setServingsEaten(val)}
                  className={`rounded-lg px-2.5 py-1 font-bold ${
                    servingsEaten === val ? 'bg-emerald-600 text-white' : 'bg-stone-800 text-stone-300'
                  }`}
                >
                  {val}x
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            className="flex items-center justify-center gap-1 rounded-2xl bg-stone-800 px-5 py-3.5 text-sm font-bold disabled:opacity-40 hover:bg-stone-700"
          >
            <ChevronLeft className="h-4 w-4" /> {t(language, 'prevBtn')}
          </button>

          {stepIdx < recipe.steps.length - 1 ? (
            <button
              type="button"
              onClick={() => setStepIdx((i) => Math.min(recipe.steps.length - 1, i + 1))}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-2xl bg-orange-600 py-3.5 text-sm font-bold hover:bg-orange-700"
            >
              {t(language, 'nextStepBtn')} <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() =>
                onFinishAndLog(
                  servingsEaten,
                  Math.round(analysis.perServing.calories * servingsEaten),
                  Math.round(analysis.perServing.protein * servingsEaten * 10) / 10,
                  Math.round(analysis.perServing.carbs * servingsEaten * 10) / 10,
                  Math.round(analysis.perServing.fat * servingsEaten * 10) / 10,
                )
              }
              className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3.5 text-sm font-bold hover:bg-emerald-700"
            >
              <CheckCircle2 className="h-4 w-4" />
              {t(language, 'finishAndLog', {
                cal: Math.round(analysis.perServing.calories * servingsEaten),
              })}
            </button>
          )}
        </div>
      </div>
    </m.div>
  );
}

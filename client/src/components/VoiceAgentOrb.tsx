import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import {
  HelpCircle,
  Languages,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  getLanguageOption,
  getQuickPromptsForLanguage,
  runOfflineVoiceAgent,
  SUPPORTED_LANGUAGES,
  t,
  type AppLanguage,
  type IngredientCatalogItem,
  type MatchResult,
  type Recipe,
  type VoiceAction,
} from '@shared/index.ts';
import type { IngredientIndex } from '@shared/index.ts';
import { speakWithLanguage } from '../utils/speech.ts';

interface VoiceAgentOrbProps {
  language: AppLanguage;
  onLanguageChange: (lang: AppLanguage) => void;
  index: IngredientIndex;
  recipes: Recipe[];
  catalog: IngredientCatalogItem[];
  pantryIds: string[];
  activeRecipe: Recipe | null;
  activeServings: number;
  onAction: (action: VoiceAction, suggested?: MatchResult[]) => void;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface ChatMessage {
  role: 'user' | 'cukku';
  text: string;
  lang: AppLanguage;
  isTranslation?: boolean;
}

export function VoiceAgentOrb({
  language,
  onLanguageChange,
  index,
  recipes,
  catalog,
  pantryIds,
  activeRecipe,
  activeServings,
  onAction,
}: VoiceAgentOrbProps) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'assistant' | 'translate'>('assistant');
  const [translateTargetLang, setTranslateTargetLang] = useState<AppLanguage>(
    language === 'en' ? 'hi' : 'en',
  );
  const [listening, setListening] = useState(false);
  const [speakReplies, setSpeakReplies] = useState(true);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      role: 'cukku',
      text: t(language, 'voiceWelcome'),
      lang: language,
    },
  ]);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const hasSpeechApi =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].role === 'cukku') {
        return [{ role: 'cukku', text: t(language, 'voiceWelcome'), lang: language }];
      }
      return prev;
    });
  }, [language]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const speakText = (text: string, targetLang: AppLanguage) => {
    if (!speakReplies) return;
    speakWithLanguage(text, targetLang);
  };

  const handleQuery = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    setMessages((prev) => [...prev, { role: 'user', text: trimmed, lang: language }]);
    setInput('');

    const response = runOfflineVoiceAgent(trimmed, {
      index,
      recipes,
      catalog,
      pantryIds,
      activeRecipe,
      activeServings,
      language,
      translateTargetLanguage: translateTargetLang,
      mode,
    });

    const replyLang = response.targetLanguage ?? response.language ?? language;
    setMessages((prev) => [
      ...prev,
      {
        role: 'cukku',
        text: response.spokenText,
        lang: replyLang,
        isTranslation: response.action.type === 'TRANSLATE',
      },
    ]);
    speakText(response.spokenText, replyLang);
    onAction(response.action, response.suggestedRecipes);
  };

  const toggleMic = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    if (!hasSpeechApi) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'cukku',
          text: t(language, 'micUnavailable'),
          lang: language,
        },
      ]);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Ctor) return;

    const rec = new Ctor();
    rec.lang = getLanguageOption(language).speechRecognitionLang;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (ev) => {
      const transcript = ev.results?.[0]?.[0]?.transcript ?? '';
      setListening(false);
      if (transcript) handleQuery(transcript);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);

    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const quickPrompts = getQuickPromptsForLanguage(language);

  return (
    <>
      {/* Floating Orb */}
      <m.button
        type="button"
        onClick={() => setOpen(true)}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.92 }}
        aria-label="Open Cukku Voice Assistant"
        className="fixed right-4 bottom-20 md:bottom-6 z-40 flex items-center gap-2 rounded-full bg-gradient-to-tr from-orange-600 to-amber-500 px-4 py-3 text-white shadow-lg shadow-orange-600/30 will-change-transform"
      >
        <Sparkles className="h-5 w-5" />
        <span className="text-sm font-semibold hidden sm:inline">
          {t(language, 'cukkuVoiceBtn')}
        </span>
      </m.button>

      {/* Voice Drawer */}
      <AnimatePresence>
        {open && (
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-xs p-0 sm:p-4"
            onClick={() => setOpen(false)}
          >
            <m.div
              role="dialog"
              aria-modal="true"
              aria-label={t(language, 'voiceAgentTitle')}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl overflow-hidden flex flex-col max-h-[86vh]"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-orange-600 to-amber-500 text-white">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20">
                    {mode === 'translate' ? (
                      <Languages className="h-4 w-4" />
                    ) : (
                      <Mic className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold leading-tight truncate">
                      {t(language, 'voiceAgentTitle')}
                    </h3>
                    <p className="text-[11px] text-orange-100 truncate">
                      {t(language, 'voiceAgentSubtitle')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('assistant');
                      handleQuery('Help me use Cukku');
                    }}
                    title={t(language, 'guideBtn')}
                    aria-label={t(language, 'guideBtn')}
                    className="rounded-full p-2 hover:bg-white/15"
                  >
                    <HelpCircle className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpeakReplies((v) => !v)}
                    aria-label={speakReplies ? 'Mute voice replies' : 'Enable voice replies'}
                    className="rounded-full p-2 hover:bg-white/15"
                  >
                    {speakReplies ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close voice assistant"
                    className="rounded-full p-2 hover:bg-white/15"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Mode Switcher + Language Bar */}
              <div className="px-4 py-2.5 bg-orange-50/70 border-b border-orange-100 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex rounded-full bg-white p-0.5 border border-orange-200/80">
                    <button
                      type="button"
                      onClick={() => setMode('assistant')}
                      className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                        mode === 'assistant'
                          ? 'bg-orange-600 text-white'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      ✨ {t(language, 'modeAssistant')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode('translate')}
                      className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                        mode === 'translate'
                          ? 'bg-orange-600 text-white'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      🌐 {t(language, 'modeTranslate')}
                    </button>
                  </div>

                  <label className="flex items-center gap-1 text-[11px] font-bold text-stone-700">
                    <span className="text-stone-500 hidden sm:inline">
                      {t(language, 'speakInLabel')}
                    </span>
                    <select
                      aria-label="Assistant Language"
                      value={language}
                      onChange={(e) => onLanguageChange(e.target.value as AppLanguage)}
                      className="rounded-full border border-orange-200 bg-white px-2.5 py-1 text-[11px] font-bold text-stone-800 focus:outline-none"
                    >
                      {SUPPORTED_LANGUAGES.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.nativeName}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {mode === 'translate' && (
                  <div className="flex items-center justify-between gap-2 rounded-2xl bg-white border border-orange-200 px-3 py-1.5 text-[11px]">
                    <span className="font-bold text-orange-800 flex items-center gap-1">
                      <Languages className="h-3.5 w-3.5" />
                      {t(language, 'translateToLabel')}
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {SUPPORTED_LANGUAGES.map((l) => (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => setTranslateTargetLang(l.id)}
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold transition-colors ${
                            translateTargetLang === l.id
                              ? 'bg-orange-600 text-white'
                              : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                          }`}
                        >
                          {l.nativeName}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Conversation */}
              <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-stone-50">
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-orange-600 text-white rounded-br-sm'
                          : 'bg-white text-stone-800 border border-stone-200 rounded-bl-sm shadow-2xs'
                      }`}
                    >
                      {msg.role === 'cukku' && (
                        <div className="mb-1 flex items-center justify-between gap-2 text-[10px] font-bold text-stone-400">
                          <span>
                            {msg.isTranslation ? '🌐 ' : ''}
                            {getLanguageOption(msg.lang).nativeName}
                          </span>
                          <button
                            type="button"
                            onClick={() => speakWithLanguage(msg.text, msg.lang)}
                            className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-bold text-orange-700 hover:bg-orange-100"
                          >
                            <Volume2 className="h-3 w-3" /> {t(language, 'speakMessage')}
                          </button>
                        </div>
                      )}
                      <div>{msg.text}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Guided Prompts */}
              <div className="px-3 py-2 bg-white border-t border-stone-100 flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                {quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleQuery(prompt)}
                    className="rounded-full border border-orange-200 bg-orange-50 px-2.5 py-1 text-[11px] font-medium text-orange-800 hover:bg-orange-100 text-left"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {/* Mic + Text Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleQuery(input);
                }}
                className="flex items-center gap-2 p-3 bg-white border-t border-stone-200 pb-safe"
              >
                <button
                  type="button"
                  onClick={toggleMic}
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${
                    listening
                      ? 'bg-rose-600 text-white animate-pulse'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                  aria-label={listening ? 'Stop listening' : 'Speak command'}
                >
                  {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    mode === 'translate'
                      ? t(language, 'translateInputPlaceholder')
                      : t(language, 'voiceInputPlaceholder')
                  }
                  className="flex-1 rounded-full bg-stone-100 px-4 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <button
                  type="submit"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-600 text-white hover:bg-orange-700"
                  aria-label="Send voice command"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}

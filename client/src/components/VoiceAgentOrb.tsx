import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { Mic, MicOff, Send, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import {
  runOfflineVoiceAgent,
  type IngredientCatalogItem,
  type MatchResult,
  type Recipe,
  type VoiceAction,
} from '@shared/index.ts';
import type { IngredientIndex } from '@shared/index.ts';

interface VoiceAgentOrbProps {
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

const QUICK_PROMPTS = [
  'I have eggs, onion and tomato',
  'Pick a quick dinner',
  'How many calories in Spiced Masala Omelette for 2 servings?',
  'Open nutrition',
];

export function VoiceAgentOrb({
  index,
  recipes,
  catalog,
  pantryIds,
  activeRecipe,
  activeServings,
  onAction,
}: VoiceAgentOrbProps) {
  const [open, setOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [speakReplies, setSpeakReplies] = useState(true);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'cukku'; text: string }>>([
    {
      role: 'cukku',
      text: 'Hi! Tell me what ingredients you have, ask for calories & protein, or say "Pick a quick dinner".',
    },
  ]);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const hasSpeechApi =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const speakText = (text: string) => {
    if (!speakReplies || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1.04;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore TTS failures on restricted environments
    }
  };

  const handleQuery = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setInput('');

    const response = runOfflineVoiceAgent(trimmed, {
      index,
      recipes,
      catalog,
      pantryIds,
      activeRecipe,
      activeServings,
    });

    setMessages((prev) => [...prev, { role: 'cukku', text: response.spokenText }]);
    speakText(response.spokenText);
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
        { role: 'cukku', text: 'Microphone speech API is not available in this browser — type or tap a quick command below!' },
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
    rec.lang = 'en-US';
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
        <span className="text-sm font-semibold hidden sm:inline">Cukku Voice</span>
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
              aria-label="Cukku Voice Agent"
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl overflow-hidden flex flex-col max-h-[82vh]"
            >
              <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-orange-600 to-amber-500 text-white">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20">
                    <Mic className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold leading-tight">Cukku Voice Agent</h3>
                    <p className="text-[11px] text-orange-100">Instant offline kitchen &amp; nutrition helper</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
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

              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-stone-50">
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
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>

              <div className="px-3 py-2 bg-white border-t border-stone-100 flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((prompt) => (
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
                  placeholder="Say or type e.g. 'I have eggs and spinach'..."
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

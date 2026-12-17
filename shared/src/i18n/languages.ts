import type { AppLanguage } from '../types/index.ts';

export interface LanguageOption {
  id: AppLanguage;
  name: string;
  nativeName: string;
  shortLabel: string;
  badge: string;
  speechRecognitionLang: string;
  speechSynthesisLang: string;
  voiceCandidates: string[];
  description: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  {
    id: 'en',
    name: 'English',
    nativeName: 'English',
    shortLabel: 'EN',
    badge: 'Default',
    speechRecognitionLang: 'en-IN',
    speechSynthesisLang: 'en-IN',
    voiceCandidates: ['en-IN', 'en-US', 'en-GB', 'en'],
    description: 'Standard English interface & voice',
  },
  {
    id: 'hinglish',
    name: 'Hinglish',
    nativeName: 'Hinglish',
    shortLabel: 'HI-EN',
    badge: 'Mix',
    speechRecognitionLang: 'en-IN',
    speechSynthesisLang: 'en-IN',
    voiceCandidates: ['en-IN', 'hi-IN', 'en-US', 'en'],
    description: 'Friendly Hindi + English in Roman script',
  },
  {
    id: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    shortLabel: 'हिं',
    badge: 'हिन्दी',
    speechRecognitionLang: 'hi-IN',
    speechSynthesisLang: 'hi-IN',
    voiceCandidates: ['hi-IN', 'hi'],
    description: 'Pure Hindi Devanagari UI & voice',
  },
  {
    id: 'gu',
    name: 'Gujarati',
    nativeName: 'ગુજરાતી',
    shortLabel: 'ગુજ',
    badge: 'ગુજરાતી',
    speechRecognitionLang: 'gu-IN',
    speechSynthesisLang: 'gu-IN',
    voiceCandidates: ['gu-IN', 'gu', 'hi-IN'],
    description: 'Gujarati UI, recipes & voice guide',
  },
  {
    id: 'mr',
    name: 'Marathi',
    nativeName: 'मराठी',
    shortLabel: 'मरा',
    badge: 'मराठी',
    speechRecognitionLang: 'mr-IN',
    speechSynthesisLang: 'mr-IN',
    voiceCandidates: ['mr-IN', 'mr', 'hi-IN'],
    description: 'Marathi UI, recipes & voice guide',
  },
];

export const LANGUAGE_MAP: Record<AppLanguage, LanguageOption> = Object.fromEntries(
  SUPPORTED_LANGUAGES.map((l) => [l.id, l]),
) as Record<AppLanguage, LanguageOption>;

export function getLanguageOption(lang?: AppLanguage): LanguageOption {
  return LANGUAGE_MAP[lang ?? 'en'] ?? LANGUAGE_MAP.en;
}

export function isSupportedLanguage(value: string | undefined): value is AppLanguage {
  return value === 'en' || value === 'hinglish' || value === 'hi' || value === 'gu' || value === 'mr';
}

const LANGUAGE_PATTERNS: Array<{ lang: AppLanguage; patterns: RegExp[] }> = [
  {
    lang: 'hinglish',
    patterns: [/\bhinglish\b/i, /\broman hindi\b/i, /हिंग्लिश/],
  },
  {
    lang: 'hi',
    patterns: [/\bhindi\b/i, /हिन्दी/, /हिंदी/, /હિન્દી/],
  },
  {
    lang: 'gu',
    patterns: [/\bgujarati\b/i, /\bgujrati\b/i, /ગુજરાતી/, /गुजराती/],
  },
  {
    lang: 'mr',
    patterns: [/\bmarathi\b/i, /मराठी/, /મરાઠી/],
  },
  {
    lang: 'en',
    patterns: [/\benglish\b/i, /अंग्रेजी/, /इंग्रजी/, /ઇંગ્લિશ/],
  },
];

export function detectLanguageMention(text: string): AppLanguage | undefined {
  for (const entry of LANGUAGE_PATTERNS) {
    if (entry.patterns.some((re) => re.test(text))) {
      return entry.lang;
    }
  }
  return undefined;
}

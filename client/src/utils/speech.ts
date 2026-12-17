import { getLanguageOption, type AppLanguage } from '@shared/index.ts';

export function speakWithLanguage(text: string, lang: AppLanguage = 'en', rate = 1.02): void {
  if (!text.trim() || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const opt = getLanguageOption(lang);
    utter.lang = opt.speechSynthesisLang;
    utter.rate = rate;

    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      let matched: SpeechSynthesisVoice | undefined;
      for (const candidate of opt.voiceCandidates) {
        matched =
          voices.find((v) => v.lang.toLowerCase() === candidate.toLowerCase()) ??
          voices.find((v) => v.lang.toLowerCase().startsWith(candidate.split('-')[0].toLowerCase()));
        if (matched) break;
      }
      if (matched) {
        utter.voice = matched;
      }
    }

    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore TTS failures on restricted or headless environments
  }
}

export function stopSpeaking(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }
}

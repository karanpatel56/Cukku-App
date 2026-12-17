import type {
  AppLanguage,
  DietaryClass,
  IngredientCatalogItem,
  MealType,
  Recipe,
  VoiceResponse,
} from '../types/index.ts';
import { IngredientIndex } from '../matching/matcher.ts';
import { analyzeRecipeNutrition } from '../nutrition/calculator.ts';
import { getAllIngredientAliases, getIngredientName } from '../i18n/catalogTranslations.ts';
import { detectLanguageMention, getLanguageOption } from '../i18n/languages.ts';
import { getLocalizedRecipe } from '../i18n/recipeTranslations.ts';
import { translateKitchenText } from '../i18n/voiceTranslator.ts';

export interface VoiceContext {
  index: IngredientIndex;
  recipes: Recipe[];
  catalog: IngredientCatalogItem[];
  pantryIds: string[];
  activeRecipe?: Recipe | null;
  activeServings?: number;
  language?: AppLanguage;
  translateTargetLanguage?: AppLanguage;
  mode?: 'assistant' | 'translate';
}

const MEAL_KEYWORDS: Record<MealType, string[]> = {
  breakfast: ['breakfast', 'morning', 'brunch', 'nashta', 'nashto', 'subah', 'नाश्ता', 'सकाळचा नाश्ता', 'નાસ્તો'],
  lunch: ['lunch', 'afternoon', 'midday', 'dopahar', 'bapor', 'दोपहर', 'दुपारचे जेवण', 'બપોરનું'],
  dinner: ['dinner', 'tonight', 'supper', 'night', 'raat', 'रात्रि', 'रात', 'रात्रीचे', 'રાતનું'],
  snack: ['snack', 'snacks', 'evening', 'tea time', 'quick bite', 'sham', 'शाम', 'स्नैक्स', 'સાંજનો'],
  dessert: ['dessert', 'sweet', 'treat', 'meetha', 'mithai', 'मीठा', 'गोड', 'મીઠાઈ'],
};

const QUICK_PROMPTS_BY_LANG: Record<AppLanguage, string[]> = {
  en: [
    'Help me use Cukku',
    'I have eggs, onion and tomato',
    'Pick a quick dinner',
    'Substitute for butter',
    'Translate this recipe to Hindi',
  ],
  hinglish: [
    'Cukku kaise use karein?',
    'Mere paas anda, pyaaz aur tamatar hai',
    'Jhatpat dinner batao',
    'Makkhan nahi hai toh kya daalein?',
    'Is recipe ko Gujarati mein translate karo',
  ],
  hi: [
    'कुक्कू कैसे इस्तेमाल करें?',
    'मेरे पास अंडे, प्याज और टमाटर हैं',
    'झटपट डिनर बताइए',
    'मक्खन की जगह क्या डालें?',
    'इसे मराठी में अनुवाद करें',
  ],
  gu: [
    'કુક્કુ કેવી રીતે વાપરવું?',
    'મારી પાસે ઈંડા, ડુંગળી અને ટામેટા છે',
    'ઝટપટ ડિનર બતાવો',
    'માખણની જગ્યાએ શું વાપરવું?',
    'આ રેસીપી હિન્દીમાં અનુવાદ કરો',
  ],
  mr: [
    'कुक्कू कसे वापरायचे?',
    'माझ्याकडे अंडी, कांदा आणि टोमॅटो आहे',
    'झटपट डिनर सुचवा',
    'लोण्याऐवजी काय वापरू?',
    'ही रेसिपी गुजरातीमध्ये भाषांतरित करा',
  ],
};

export function getQuickPromptsForLanguage(lang: AppLanguage | undefined): string[] {
  return QUICK_PROMPTS_BY_LANG[lang ?? 'en'] ?? QUICK_PROMPTS_BY_LANG.en;
}

function parseTimerSeconds(text: string): number | undefined {
  const minMatch = text.match(/(\d+)\s*(minute|min|minutes|mins|minit|मिनट|મિનિટ|मिनिटे)/i);
  if (minMatch) return Number(minMatch[1]) * 60;
  const secMatch = text.match(/(\d+)\s*(second|sec|seconds|secs|सेकंड|સેકન્ડ|सेकंद)/i);
  if (secMatch) return Number(secMatch[1]);
  return undefined;
}

function parseServings(text: string): number | undefined {
  const match = text.match(/(\d+)\s*(serving|servings|portion|portions|people|person|log|plate|प्लेट|सर्विंग|લોકો|जण)/i);
  return match ? Math.max(1, Number(match[1])) : undefined;
}

function parseMaxMinutes(text: string): number | undefined {
  const match = text.match(/(?:under|in|less than|max|ke andar|अंदर|માં|आत)\s*(\d+)\s*(?:min|mins|minutes|मिनट|મિનિટ|मिनिटे)/i);
  return match ? Number(match[1]) : undefined;
}

function detectMealType(text: string): MealType | undefined {
  const lower = text.toLowerCase();
  for (const [meal, words] of Object.entries(MEAL_KEYWORDS) as [MealType, string[]][]) {
    if (words.some((w) => lower.includes(w))) return meal;
  }
  return undefined;
}

function detectDietaryClass(text: string): DietaryClass | undefined {
  const lower = text.toLowerCase();
  if (/(non-veg|non veg|chicken|fish|egg|shrimp|मटन|चिकन|अंडा|માંસાહારી|मांसाहारी)/i.test(lower)) {
    return 'non-veg';
  }
  if (/(pure veg|only veg|vegetarian|shakahari|शाकाहारी|શાકાહારી)/i.test(lower)) {
    return 'veg';
  }
  return undefined;
}

function isAsciiTerm(term: string): boolean {
  return /^[\x20-\x7F]+$/.test(term);
}

export function extractIngredientsFromSpeech(
  text: string,
  index: IngredientIndex,
  catalog: IngredientCatalogItem[],
): string[] {
  const lower = text.toLowerCase();
  const found = new Set<string>();

  for (const item of catalog) {
    const terms = getAllIngredientAliases(item).map((a) => a.toLowerCase());
    for (const term of terms) {
      if (term.length < 2) continue;
      if (isAsciiTerm(term)) {
        if (term.length < 3) continue;
        const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`\\b${escaped}(?:s|es)?\\b`, 'i');
        if (regex.test(lower)) {
          found.add(item.id);
          break;
        }
      } else if (lower.includes(term)) {
        found.add(item.id);
        break;
      }
    }
  }

  const tokens = lower.split(/[,&]+|\band\b|\bwith\b|\baur\b|और|અને|आणि/).map((t) => t.trim());
  for (const token of tokens) {
    const resolved = index.resolveIngredientName(token);
    if (resolved) found.add(resolved);
  }

  return Array.from(found);
}

function findMatchedRecipe(text: string, recipes: Recipe[], lang: AppLanguage): Recipe | null {
  const lower = text.toLowerCase();
  return (
    recipes.find((r) => {
      if (lower.includes(r.title.toLowerCase())) return true;
      const localized = getLocalizedRecipe(r, lang);
      return lower.includes(localized.title.toLowerCase());
    }) ?? null
  );
}

function buildCustomerGuideText(lang: AppLanguage, topic: 'onboarding' | 'pantry' | 'cook' | 'nutrition' | 'calendar' | 'substitute'): string {
  const guides: Record<typeof topic, Record<AppLanguage, string>> = {
    onboarding: {
      en: 'Here is how I can help you: 1) Tell me what ingredients are in your kitchen and I will find matching dishes instantly. 2) Filter Pure Veg, Non-Veg, or Birthday/Festival specials. 3) Check calories & protein per serving. 4) Use Cook Mode with hands-free timers, or switch to Voice Translator to hear anything in English, Hinglish, Hindi, Gujarati, or Marathi!',
      hinglish: 'Main aapki aise madad kar sakta hoon: 1) Kitchen mein jo saman hai batayein, main turant recipes dhoondh dunga. 2) Pure Veg, Non-Veg ya Birthday/Tyohar specials chunein. 3) Har dish ki calories aur protein dekhein. 4) Cook Mode mein timer ke saath banayein, ya Voice Translator se 5 bhashaon mein anuvad sunein!',
      hi: 'मैं आपकी इस तरह मदद कर सकता हूँ: 1) अपनी रसोई की सामग्री बताएं, मैं तुरंत मैच होने वाली रेसिपी दिखाऊँगा। 2) शुद्ध शाकाहारी, नॉन-वेज या जन्मदिन/त्योहार के व्यंजन चुनें। 3) प्रति सर्विंग कैलोरी और प्रोटीन देखें। 4) कुक मोड में टाइमर चलाएं या वॉइस अनुवाद से 5 भाषाओं में सुनें!',
      gu: 'હું તમને આ રીતે મદદ કરી શકું છું: 1) તમારા રસોડાની સામગ્રી જણાવો, હું તરત વાનગીઓ શોધી આપીશ. 2) શુદ્ધ શાકાહારી, નોન-વેજ કે જન્મદિવસ/તહેવારની વાનગીઓ પસંદ કરો. 3) કેલરી અને પ્રોટીન તપાસો. 4) કુક મોડમાં ટાઈમર વાપરો અથવા વૉઇસ ટ્રાન્સલેટરથી 5 ભાષાઓમાં સાંભળો!',
      mr: 'मी तुम्हाला अशी मदत करू शकतो: 1) तुमच्या स्वयंपाकघरातील साहित्य सांगा, मी लगेच जुळणाऱ्या रेसिपी दाखवेन. 2) शुद्ध शाकाहारी, नॉन-व्हेज किंवा वाढदिवस/सणाचे पदार्थ निवडा. 3) कॅलरी आणि प्रोटीन तपासा. 4) कुक मोडमध्ये टाइमर वापरा किंवा व्हॉइस भाषांतराने 5 भाषांमध्ये ऐका!',
    },
    pantry: {
      en: 'Go to Cook Today or Pantry and tap the ingredients you have, or simply tell me: "I have paneer, spinach and garlic". Matching recipes update in under 2ms!',
      hinglish: 'Cook Today ya Pantry mein jaakar apna saman select karein, ya mujhe bolein: "Mere paas paneer, palak aur lehsun hai". Recipes turant update ho jayengi!',
      hi: 'आज पकाएं या पैंट्री में जाकर अपनी सामग्री चुनें, या मुझे बोलें: "मेरे पास पनीर, पालक और लहसुन है"। रेसिपी तुरंत मिल जाएँगी!',
      gu: 'આજે બનાવો કે પેન્ટ્રીમાં જઈ સામગ્રી પસંદ કરો, અથવા મને કહો: "મારી પાસે પનીર, પાલક અને લસણ છે". રેસીપી તરત મળી જશે!',
      mr: 'आज बनवा किंवा पॅन्ट्रीमध्ये जाऊन साहित्य निवडा, किंवा मला सांगा: "माझ्याकडे पनीर, पालक आणि लसूण आहे". रेसिपी लगेच मिळतील!',
    },
    cook: {
      en: 'Open any recipe and tap "Start Cook Mode" for step-by-step full-screen instructions, built-in timers, and voice read-aloud in your chosen language.',
      hinglish: 'Koi bhi recipe khol kar "Start Cook Mode" dabayein — aapko step-by-step guidance, timer aur aapki bhasha mein awaaz milegi.',
      hi: 'कोई भी रेसिपी खोलकर "कुक मोड शुरू करें" दबाएं — आपको हर चरण का मार्गदर्शन, टाइमर और आपकी भाषा में आवाज़ मिलेगी।',
      gu: 'કોઈપણ રેસીપી ખોલીને "કુક મોડ શરૂ કરો" દબાવો — તમને દરેક પગલાંનું માર્ગદર્શન, ટાઈમર અને તમારી ભાષામાં અવાજ મળશે.',
      mr: 'कोणतीही रेसिपी उघडून "कुक मोड सुरू करा" दाबा — तुम्हाला पायरी-पायरीने मार्गदर्शन, टाइमर आणि तुमच्या भाषेत आवाज मिळेल.',
    },
    nutrition: {
      en: 'Open any dish to adjust servings and portion size, or open the Nutrition tab to track today’s calories, protein, carbs, fat, fiber, iron, and vitamin C.',
      hinglish: 'Kisi bhi dish mein servings aur portion badal kar calories dekhein, ya Nutrition tab mein aaj ka protein aur calorie target track karein.',
      hi: 'किसी भी डिश में सर्विंग्स बदलकर कैलोरी देखें, या पोषण टैब में आज की कैलोरी, प्रोटीन, कार्ब्स और विटामिन ट्रैक करें।',
      gu: 'કોઈપણ વાનગીમાં સર્વિંગ્સ બદલીને કેલરી જુઓ, અથવા પોષણ ટૅબમાં આજની કેલરી, પ્રોટીન અને વિટામિન ટ્રૅક કરો.',
      mr: 'कोणत्याही पदार्थात सर्व्हिंग्ज बदलून कॅलरी पहा, किंवा पोषण टॅबमध्ये आजच्या कॅलरी, प्रोटीन आणि जीवनसत्त्वे ट्रॅक करा.',
    },
    calendar: {
      en: 'Use the Calendar tab to save family birthdays, festivals, and dinner parties with Pure Veg or Non-Veg preferences and special feast recipes.',
      hinglish: 'Calendar tab mein family birthdays, tyohar aur dinner party save karein — Veg ya Non-Veg menu ke saath.',
      hi: 'कैलेंडर टैब में परिवार के जन्मदिन, त्योहार और डिनर पार्टी वेज या नॉन-वेज मेनू के साथ सेव करें।',
      gu: 'કેલેન્ડર ટૅબમાં પરિવારના જન્મદિવસ, તહેવાર અને ડિનર પાર્ટી વેજ કે નોન-વેજ મેનુ સાથે સાચવો.',
      mr: 'कॅलेंडर टॅबमध्ये कुटुंबातील वाढदिवस, सण आणि डिनर पार्टी व्हेज किंवा नॉन-व्हेज मेनूसह जतन करा.',
    },
    substitute: {
      en: 'Ask me "Substitute for butter" or "What can I use instead of paneer?" and I will check smart pantry swaps for you.',
      hinglish: 'Mujhse poochein "Makkhan ki jagah kya daalein?" ya "Substitute for cream" — main sahi option bataunga.',
      hi: 'मुझसे पूछें "मक्खन की जगह क्या डालें?" या "क्रीम का विकल्प" — मैं सही विकल्प बताऊँगा।',
      gu: 'મને પૂછો "માખણની જગ્યાએ શું વાપરવું?" — હું તમને તરત સ્માર્ટ વિકલ્પ જણાવીશ.',
      mr: 'मला विचारा "लोण्याऐवजी काय वापरू?" — मी तुम्हाला योग्य पर्याय सांगेन.',
    },
  };
  return guides[topic][lang];
}

/**
 * Lightweight, zero-network multilingual voice, translation & AI customer guide (<50ms response).
 */
export function runOfflineVoiceAgent(transcript: string, ctx: VoiceContext): VoiceResponse {
  const lang: AppLanguage = ctx.language ?? 'en';
  const spokenLang = getLanguageOption(lang).speechSynthesisLang;
  const text = transcript.trim();
  const lower = text.toLowerCase();
  const suggestions = getQuickPromptsForLanguage(lang);

  if (!text) {
    const emptyMsg: Record<AppLanguage, string> = {
      en: 'Say what ingredients you have, ask for help, or tell me to translate a phrase.',
      hinglish: 'Batayein aapke paas kya saman hai, madad maangein, ya kuch translate karne ko kahein.',
      hi: 'बताएं आपके पास क्या सामग्री है, मदद मांगें, या कोई वाक्य अनुवाद करने को कहें।',
      gu: 'જણાવો તમારી પાસે કઈ સામગ્રી છે, મદદ માંગો, અથવા કંઈ અનુવાદ કરવા કહો.',
      mr: 'तुमच्याकडे कोणते साहित्य आहे ते सांगा, मदत मागा किंवा भाषांतर करायला सांगा.',
    };
    return {
      spokenText: emptyMsg[lang],
      action: { type: 'UNKNOWN' },
      language: lang,
      spokenLang,
      suggestions,
    };
  }

  // 0A. Explicit Translate Mode in Voice Drawer
  const mentionedIds = extractIngredientsFromSpeech(lower, ctx.index, ctx.catalog);
  if (ctx.mode === 'translate') {
    const targetLang = detectLanguageMention(text) ?? ctx.translateTargetLanguage ?? lang;
    const translated = translateKitchenText(text, targetLang, {
      catalog: ctx.catalog,
      recipes: ctx.recipes,
      matchedIngredientIds: mentionedIds,
      activeRecipe: ctx.activeRecipe,
    });
    return {
      spokenText: translated.translatedText,
      translatedText: translated.translatedText,
      targetLanguage: targetLang,
      language: targetLang,
      spokenLang: translated.spokenLang,
      action: {
        type: 'TRANSLATE',
        sourceText: text,
        translatedText: translated.translatedText,
        targetLanguage: targetLang,
      },
      suggestions: getQuickPromptsForLanguage(targetLang),
    };
  }

  // 0B. Explicit Translation request inside normal AI Guide mode
  const requestedLang = detectLanguageMention(text);
  if (
    requestedLang &&
    (/\b(translate|translation|meaning|in hindi|in gujarati|in marathi|in hinglish|in english|anuvad|bhashantar|mein bolo|ma bolo|madhe sang)\b/i.test(lower) ||
      /(अनुवाद|અનુવાદ|भाषांतर|में बोलो|માં બોલો|मध्ये सांगा)/.test(text))
  ) {
    const translated = translateKitchenText(text, requestedLang, {
      catalog: ctx.catalog,
      recipes: ctx.recipes,
      matchedIngredientIds: mentionedIds,
      activeRecipe: ctx.activeRecipe,
    });
    return {
      spokenText: translated.translatedText,
      translatedText: translated.translatedText,
      targetLanguage: requestedLang,
      language: requestedLang,
      spokenLang: translated.spokenLang,
      action: {
        type: 'TRANSLATE',
        sourceText: text,
        translatedText: translated.translatedText,
        targetLanguage: requestedLang,
      },
      suggestions: getQuickPromptsForLanguage(requestedLang),
    };
  }

  // 0C. Switch App Language via Voice ("Switch to Hindi", "Marathi mein baat karo", "Use Gujarati")
  if (
    requestedLang &&
    (/\b(switch|change|set|use|speak|talk|baat|bolo|badal|karo|mode|language|bhasha)\b/i.test(lower) ||
      /(बदलो|बदल|बोलो|बोला|બદલો|બોલો|भाषा|ભાષા)/.test(text))
  ) {
    const switchedMsg: Record<AppLanguage, string> = {
      en: 'Switched Cukku to English! How can I help you cook today?',
      hinglish: 'Cukku ab Hinglish mein hai! Batayein aaj kya banayein?',
      hi: 'कुक्कू अब हिन्दी में है! बताइए आज क्या पकाएँ?',
      gu: 'કુક્કુ હવે ગુજરાતીમાં છે! જણાવો આજે શું બનાવીએ?',
      mr: 'कुक्कू आता मराठीत आहे! सांगा आज काय बनवूया?',
    };
    return {
      spokenText: switchedMsg[requestedLang],
      action: { type: 'SET_LANGUAGE', language: requestedLang },
      language: requestedLang,
      spokenLang: getLanguageOption(requestedLang).speechSynthesisLang,
      suggestions: getQuickPromptsForLanguage(requestedLang),
    };
  }

  // 1. Cook mode hands-free controls
  if (/\b(next step|next|continue|forward|agla|pudhe)\b/i.test(lower) || /(अगला|आगળ|पुढची|पुढे)/.test(text)) {
    const msg: Record<AppLanguage, string> = {
      en: 'Moving to the next cooking step.',
      hinglish: 'Agle cooking step par ja rahe hain.',
      hi: 'अगले कुकिंग चरण पर जा रहे हैं।',
      gu: 'આગળના પગલાં પર જઈ રહ્યા છીએ.',
      mr: 'पुढच्या पायरीवर जात आहोत.',
    };
    return {
      spokenText: msg[lang],
      action: { type: 'COOK_COMMAND', command: 'next' },
      language: lang,
      spokenLang,
    };
  }
  if (/\b(previous step|prev|go back|back step|pichla)\b/i.test(lower) || /(पिछला|પાછળ|मागील)/.test(text)) {
    const msg: Record<AppLanguage, string> = {
      en: 'Going back to the previous step.',
      hinglish: 'Pichle step par wapas ja rahe hain.',
      hi: 'पिछले चरण पर वापस जा रहे हैं।',
      gu: 'પાછલા પગલાં પર જઈ રહ્યા છીએ.',
      mr: 'मागील पायरीवर जात आहोत.',
    };
    return {
      spokenText: msg[lang],
      action: { type: 'COOK_COMMAND', command: 'prev' },
      language: lang,
      spokenLang,
    };
  }
  if (/\b(repeat|read again|say again|phir se|dobara)\b/i.test(lower) || /(दोबारा|फिर से|ફરીથી|पुन्हा)/.test(text)) {
    const msg: Record<AppLanguage, string> = {
      en: 'Repeating the current step.',
      hinglish: 'Yeh step phir se padh raha hoon.',
      hi: 'यह चरण फिर से पढ़ रहा हूँ।',
      gu: 'આ પગલું ફરીથી વાંચું છું.',
      mr: 'ही पायरी पुन्हा वाचत आहे.',
    };
    return {
      spokenText: msg[lang],
      action: { type: 'COOK_COMMAND', command: 'repeat' },
      language: lang,
      spokenLang,
    };
  }
  if (/\b(timer|countdown|alarm)\b/i.test(lower) || /(टाइमर|ટાઈમર|टाइमर)/.test(text)) {
    const seconds = parseTimerSeconds(lower) ?? 300;
    const mins = Math.round(seconds / 60);
    const msg: Record<AppLanguage, string> = {
      en: seconds >= 60 ? `Starting a ${mins} minute timer.` : `Starting a ${seconds} second timer.`,
      hinglish: seconds >= 60 ? `${mins} minute ka timer shuru kar raha hoon.` : `${seconds} second ka timer shuru kar raha hoon.`,
      hi: seconds >= 60 ? `${mins} मिनट का टाइमर शुरू कर रहा हूँ।` : `${seconds} सेकंड का टाइमर शुरू कर रहा हूँ।`,
      gu: seconds >= 60 ? `${mins} મિનિટનો ટાઈમર શરૂ કરું છું.` : `${seconds} સેકન્ડનો ટાઈમર શરૂ કરું છું.`,
      mr: seconds >= 60 ? `${mins} मिनिटांचा टाइमर सुरू करत आहे.` : `${seconds} सेकंदांचा टाइमर सुरू करत आहे.`,
    };
    return {
      spokenText: msg[lang],
      action: { type: 'COOK_COMMAND', command: 'timer', timerSeconds: seconds },
      language: lang,
      spokenLang,
    };
  }

  // 2. Navigation commands
  if (
    (/\b(open|show|go to|kholo|dikhao|ugado|ughda)\b/i.test(lower) || /(खोलो|दिखाओ|ખોલો|उघडा)/.test(text)) &&
    (/\b(pantry|fridge|stock)\b/i.test(lower) || /(पैंट्री|પેન્ટ્રી|पॅन्ट्री)/.test(text))
  ) {
    const msg: Record<AppLanguage, string> = {
      en: 'Opening your pantry.',
      hinglish: 'Aapki pantry khol raha hoon.',
      hi: 'आपकी पैंट्री खोल रहा हूँ।',
      gu: 'તમારી પેન્ટ્રી ખોલું છું.',
      mr: 'तुमची पॅन्ट्री उघडत आहे.',
    };
    return { spokenText: msg[lang], action: { type: 'NAVIGATE', tab: 'pantry' }, language: lang, spokenLang };
  }
  if (
    (/\b(open|show|go to|kholo|dikhao|ugado|ughda)\b/i.test(lower) || /(खोलो|दिखाओ|ખોલો|उघडा)/.test(text)) &&
    (/\b(shopping|grocery|kharidari|kharedi)\b/i.test(lower) || /(खरीदारी|ખરીદી|खरेदी)/.test(text))
  ) {
    const msg: Record<AppLanguage, string> = {
      en: 'Opening your shopping list.',
      hinglish: 'Aapki shopping list khol raha hoon.',
      hi: 'आपकी खरीदारी सूची खोल रहा हूँ।',
      gu: 'તમારી ખરીદીની યાદી ખોલું છું.',
      mr: 'तुमची खरेदीची यादी उघडत आहे.',
    };
    return { spokenText: msg[lang], action: { type: 'NAVIGATE', tab: 'shopping' }, language: lang, spokenLang };
  }
  if (
    (/\b(open|show|go to|kholo|dikhao|ugado|ughda)\b/i.test(lower) || /(खोलो|दिखाओ|ખોલો|उघडा)/.test(text)) &&
    (/\b(calendar|events|birthday|birthdays|tyohar)\b/i.test(lower) || /(कैलेंडर|जन्मदिन|કેલેન્ડર|कॅलेंडर)/.test(text))
  ) {
    const msg: Record<AppLanguage, string> = {
      en: 'Opening your family calendar and special occasion dishes.',
      hinglish: 'Family calendar aur special celebration dishes khol raha hoon.',
      hi: 'पारिवारिक कैलेंडर और विशेष अवसर व्यंजन खोल रहा हूँ।',
      gu: 'પરિવારનું કેલેન્ડર અને ખાસ ઉજવણી વાનગીઓ ખોલું છું.',
      mr: 'कौटुंबिक कॅलेंडर आणि खास सोहळ्याचे पदार्थ उघडत आहे.',
    };
    return { spokenText: msg[lang], action: { type: 'NAVIGATE', tab: 'calendar' }, language: lang, spokenLang };
  }
  if (
    (/\b(open|show|go to|kholo|dikhao|ugado|ughda)\b/i.test(lower) || /(खोलो|दिखाओ|ખોલો|उघडा)/.test(text)) &&
    (/\b(nutrition|calories|macros|poshan)\b/i.test(lower) || /(पोषण|कैलोरी|પોષણ|पोषण)/.test(text))
  ) {
    const msg: Record<AppLanguage, string> = {
      en: 'Opening your nutrition dashboard.',
      hinglish: 'Aapka nutrition dashboard khol raha hoon.',
      hi: 'आपका पोषण डैशबोर्ड खोल रहा हूँ।',
      gu: 'તમારું પોષણ ડૅશબોર્ડ ખોલું છું.',
      mr: 'तुमचा पोषण डॅशबोर्ड उघडत आहे.',
    };
    return { spokenText: msg[lang], action: { type: 'NAVIGATE', tab: 'nutrition' }, language: lang, spokenLang };
  }
  if (
    (/\b(open|show|go to|kholo|dikhao|ugado|ughda)\b/i.test(lower) || /(खोलो|दिखाओ|ખોલો|उघडा)/.test(text)) &&
    (/\b(recipes|explore)\b/i.test(lower) || /(रेसिपी|રેસીપી)/.test(text))
  ) {
    const msg: Record<AppLanguage, string> = {
      en: 'Opening all recipes.',
      hinglish: 'Sabhi recipes khol raha hoon.',
      hi: 'सभी रेसिपी खोल रहा हूँ।',
      gu: 'બધી રેસીપી ખોલું છું.',
      mr: 'सर्व रेसिपी उघडत आहे.',
    };
    return { spokenText: msg[lang], action: { type: 'NAVIGATE', tab: 'explore' }, language: lang, spokenLang };
  }

  // 3. Ingredient substitution AI guide ("Substitute for butter", "Makkhan nahi hai toh kya daalein?")
  if (
    (/\b(substitute|swap|replace|instead of|alternative|nahi hai|ki jagah|ke badle|jagyae|aivaji)\b/i.test(lower) ||
      /(विकल्प|जगह|बदले|જગ્યાએ|ऐवजी|पर्याय)/.test(text)) &&
    mentionedIds.length > 0
  ) {
    const targetId = mentionedIds[0];
    const item = ctx.index.getCatalogMap().get(targetId);
    const targetName = getIngredientName(targetId, lang);
    if (item && item.substitutes.length > 0) {
      const subNames = item.substitutes.map((s) => getIngredientName(s, lang)).join(', ');
      const msg: Record<AppLanguage, string> = {
        en: `Instead of ${targetName}, you can use ${subNames}!`,
        hinglish: `${targetName} ki jagah aap ${subNames} use kar sakte hain!`,
        hi: `${targetName} की जगह आप ${subNames} इस्तेमाल कर सकते हैं!`,
        gu: `${targetName} ની જગ્યાએ તમે ${subNames} વાપરી શકો છો!`,
        mr: `${targetName} ऐवजी तुम्ही ${subNames} वापरू शकता!`,
      };
      return {
        spokenText: msg[lang],
        action: { type: 'GUIDE', topic: 'substitute' },
        language: lang,
        spokenLang,
        suggestions,
      };
    }
    const noSubMsg: Record<AppLanguage, string> = {
      en: `${targetName} is unique in flavor, though you can adjust spices or skip it if optional.`,
      hinglish: `${targetName} ka taste khaas hai, agar optional hai toh aap skip kar sakte hain.`,
      hi: `${targetName} का स्वाद विशेष है, यदि वैकल्पिक हो तो आप इसे छोड़ भी सकते हैं।`,
      gu: `${targetName} નો સ્વાદ ખાસ છે, જો વૈકલ્પિક હોય તો તમે તેને છોડી શકો છો.`,
      mr: `${targetName} ची चव खास आहे, ऐच्छिक असल्यास तुम्ही ते वगळू शकता.`,
    };
    return {
      spokenText: noSubMsg[lang],
      action: { type: 'GUIDE', topic: 'substitute' },
      language: lang,
      spokenLang,
    };
  }

  // 4. Customer Help & App Guide ("Help", "How to use", "Guide me", "Kaise use karein?")
  if (
    /\b(help|guide|how to use|what can you do|onboarding|kaise use|kya kar sakte|madad|sahay)\b/i.test(lower) ||
    /(मदद|कैसे इस्तेमाल|गाइड|મદદ|કેવી રીતે|मदत|कसे वापरायचे)/.test(text)
  ) {
    return {
      spokenText: buildCustomerGuideText(lang, 'onboarding'),
      action: { type: 'GUIDE', topic: 'onboarding' },
      language: lang,
      spokenLang,
      suggestions,
    };
  }

  // 5. Nutrition & calorie inquiry
  if (
    /\b(calorie|calories|kcal|protein|carb|carbs|fat|nutrition|macro|macros|nutrient|kitni calorie|poshan)\b/i.test(lower) ||
    /(कैलोरी|प्रोटीन|पोषण|કેલરી|પ્રોટીન|कॅलरी|प्रोटीन)/.test(text)
  ) {
    const requestedServings = parseServings(lower) ?? ctx.activeServings;
    const matchedRecipe = findMatchedRecipe(text, ctx.recipes, lang) ?? ctx.activeRecipe ?? null;

    if (matchedRecipe) {
      const servings = requestedServings ?? matchedRecipe.servings;
      const analysis = analyzeRecipeNutrition(matchedRecipe, ctx.index.getCatalogMap(), servings);
      const p = analysis.perServing;
      const localized = getLocalizedRecipe(matchedRecipe, lang);
      const msg: Record<AppLanguage, string> = {
        en: `${localized.title} has ${p.calories} calories per serving (${analysis.total.calories} kcal total for ${servings} servings), with ${p.protein} grams protein, ${p.carbs} grams carbs, and ${p.fat} grams fat.`,
        hinglish: `${localized.title} mein har serving mein ${p.calories} calories hain (${servings} servings ka total ${analysis.total.calories} kcal), aur ${p.protein}g protein, ${p.carbs}g carbs, ${p.fat}g fat hai.`,
        hi: `${localized.title} में प्रति सर्विंग ${p.calories} कैलोरी हैं (${servings} सर्विंग्स के लिए कुल ${analysis.total.calories} kcal), साथ ही ${p.protein} ग्राम प्रोटीन, ${p.carbs} ग्राम कार्ब्स और ${p.fat} ग्राम फैट है।`,
        gu: `${localized.title} માં પ્રતિ સર્વિંગ ${p.calories} કેલરી છે (${servings} સર્વિંગ્સ માટે કુલ ${analysis.total.calories} kcal), અને ${p.protein} ગ્રામ પ્રોટીન, ${p.carbs} ગ્રામ કાર્બ્સ તથા ${p.fat} ગ્રામ ફેટ છે.`,
        mr: `${localized.title} मध्ये प्रति सर्व्हिंग ${p.calories} कॅलरी आहेत (${servings} सर्व्हिंग्जसाठी एकूण ${analysis.total.calories} kcal), तसेच ${p.protein} ग्रॅम प्रोटीन, ${p.carbs} ग्रॅम कार्ब्स आणि ${p.fat} ग्रॅम फॅट आहे.`,
      };
      return {
        spokenText: msg[lang],
        action: { type: 'ANALYZE_NUTRITION', recipeId: matchedRecipe.id, servings },
        language: lang,
        spokenLang,
        suggestions,
      };
    }

    const fallbackNut: Record<AppLanguage, string> = {
      en: 'Open any recipe or name a dish, and I will break down its calories, protein, carbs, and nutrients.',
      hinglish: 'Koi bhi recipe kholein ya dish ka naam bolein — main uski calories, protein aur carbs bataunga.',
      hi: 'कोई भी रेसिपी खोलें या व्यंजन का नाम बोलें, मैं उसकी कैलोरी, प्रोटीन और पोषक तत्व बताऊँगा।',
      gu: 'કોઈપણ રેસીપી ખોલો કે વાનગીનું નામ બોલો — હું તેની કેલરી, પ્રોટીન અને પોષક તત્વો જણાવીશ.',
      mr: 'कोणतीही रेसिपी उघडा किंवा पदार्थाचे नाव सांगा — मी त्याच्या कॅलरी, प्रोटीन आणि पोषक तत्त्वे सांगेन.',
    };
    return {
      spokenText: fallbackNut[lang],
      action: { type: 'NAVIGATE', tab: 'nutrition' },
      language: lang,
      spokenLang,
      suggestions,
    };
  }

  // 6. Ingredient extraction across all 5 languages
  if (
    mentionedIds.length > 0 &&
    (/\b(i have|got|with|using|available|in my fridge|in pantry|cook with|make with|mere paas|paas hai|pase chhe|majhyakade)\b/i.test(lower) ||
      /(मेरे पास|माझ्याकडे|મારી પાસે|પાસે છે|कड़े आहे)/.test(text) ||
      mentionedIds.length >= 2)
  ) {
    const mealType = detectMealType(lower);
    const dietaryClass = detectDietaryClass(lower);
    const maxMinutes = parseMaxMinutes(lower);
    const matches = ctx.index.match({
      availableIds: mentionedIds,
      includeStaples: true,
      mealType: mealType ?? 'all',
      dietaryClass: dietaryClass ?? 'all',
      maxMinutes,
    });

    const names = mentionedIds
      .map((id) => getIngredientName(id, lang))
      .slice(0, 5)
      .join(', ');

    if (matches.length > 0) {
      const top = matches[0];
      const topLoc = getLocalizedRecipe(top.recipe, lang);
      const totalMins = top.recipe.prepMinutes + top.recipe.cookMinutes;
      const readyCount = matches.filter((m) => m.status === 'ready').length;

      const summary: Record<AppLanguage, string> = {
        en:
          readyCount > 0
            ? `With ${names}, you can cook ${readyCount} dish${readyCount > 1 ? 'es' : ''} right now. Top pick: ${topLoc.title} (${top.nutritionPerServing.calories} calories, ${totalMins} minutes).`
            : `With ${names}, your closest match is ${topLoc.title} at ${top.score}% match (${top.nutritionPerServing.calories} calories).`,
        hinglish:
          readyCount > 0
            ? `${names} se aap abhi ${readyCount} dish bana sakte hain. Best choice: ${topLoc.title} (${top.nutritionPerServing.calories} kcal, ${totalMins} min).`
            : `${names} ke saath sabse kareeb recipe hai ${topLoc.title} (${top.score}% match, ${top.nutritionPerServing.calories} kcal).`,
        hi:
          readyCount > 0
            ? `${names} से आप अभी ${readyCount} व्यंजन बना सकते हैं। सबसे बढ़िया विकल्प: ${topLoc.title} (${top.nutritionPerServing.calories} कैलोरी, ${totalMins} मिनट)।`
            : `${names} के साथ सबसे नज़दीकी रेसिपी ${topLoc.title} है (${top.score}% मिलान, ${top.nutritionPerServing.calories} कैलोरी)।`,
        gu:
          readyCount > 0
            ? `${names} થી તમે અત્યારે ${readyCount} વાનગી બનાવી શકો છો. શ્રેષ્ઠ પસંદગી: ${topLoc.title} (${top.nutritionPerServing.calories} કેલરી, ${totalMins} મિનિટ).`
            : `${names} સાથે સૌથી નજીકની રેસીપી ${topLoc.title} છે (${top.score}% મેળ, ${top.nutritionPerServing.calories} કેલરી).`,
        mr:
          readyCount > 0
            ? `${names} पासून तुम्ही आता ${readyCount} पदार्थ बनवू शकता. सर्वोत्तम निवड: ${topLoc.title} (${top.nutritionPerServing.calories} कॅलरी, ${totalMins} मिनिटे).`
            : `${names} सोबत सर्वात जवळची रेसिपी ${topLoc.title} आहे (${top.score}% जुळणी, ${top.nutritionPerServing.calories} कॅलरी).`,
      };

      return {
        spokenText: summary[lang],
        action: { type: 'SET_PANTRY_FROM_SPEECH', ingredientIds: mentionedIds, unrecognized: [] },
        suggestedRecipes: matches.slice(0, 3),
        language: lang,
        spokenLang,
        suggestions,
      };
    }

    const addedOnly: Record<AppLanguage, string> = {
      en: `I added ${names} to your ingredients, but no exact recipe matched yet.`,
      hinglish: `Maine ${names} aapke saman mein jod diya hai, par abhi koi exact recipe match nahi hui.`,
      hi: `मैंने ${names} को आपकी सामग्री में जोड़ दिया है, लेकिन अभी कोई सटीक रेसिपी नहीं मिली।`,
      gu: `મેં ${names} તમારી સામગ્રીમાં ઉમેર્યું છે, પરંતુ હજુ કોઈ ચોક્કસ રેસીપી મળી નથી.`,
      mr: `मी ${names} तुमच्या साहित्यात जोडले आहे, पण अजून अचूक रेसिपी जुळली नाही.`,
    };
    return {
      spokenText: addedOnly[lang],
      action: { type: 'SET_PANTRY_FROM_SPEECH', ingredientIds: mentionedIds, unrecognized: [] },
      language: lang,
      spokenLang,
    };
  }

  // 7. Meal picker across all 5 languages
  const mealType = detectMealType(lower);
  const dietaryClass = detectDietaryClass(lower);
  if (
    /\b(pick|suggest|recommend|surprise|what should i cook|what to cook|cook today|hungry|meal|batao|sujhao|kya banau|su banavu|kay banvu)\b/i.test(
      lower,
    ) ||
    /(सुझाव|बताओ|बनाऊँ|શું બનાવું|બતાવો|सुचवा|काय बनवू)/.test(text) ||
    mealType !== undefined ||
    dietaryClass !== undefined
  ) {
    const maxMinutes =
      parseMaxMinutes(lower) ??
      (/\b(quick|fast|jhatpat|jaldi)\b/i.test(lower) || /(झटपट|जल्दी|ઝટપટ)/.test(text) ? 20 : undefined);
    const matches = ctx.index.match({
      availableIds: ctx.pantryIds,
      includeStaples: true,
      mealType: mealType ?? 'all',
      dietaryClass: dietaryClass ?? 'all',
      maxMinutes,
    });
    const best = matches[0];
    if (best) {
      const bestLoc = getLocalizedRecipe(best.recipe, lang);
      const mins = best.recipe.prepMinutes + best.recipe.cookMinutes;
      const msg: Record<AppLanguage, string> = {
        en: `I recommend ${bestLoc.title}. It is a ${best.score}% match with your pantry, takes ${mins} minutes, and has ${best.nutritionPerServing.calories} calories per serving.`,
        hinglish: `Mera sujhav hai ${bestLoc.title}. Yeh aapki pantry se ${best.score}% match karta hai, ${mins} minute mein banega aur ${best.nutritionPerServing.calories} calories hain.`,
        hi: `मेरा सुझाव है ${bestLoc.title}। यह आपकी पैंट्री से ${best.score}% मेल खाता है, ${mins} मिनट में बनता है और इसमें ${best.nutritionPerServing.calories} कैलोरी हैं।`,
        gu: `મારી ભલામણ છે ${bestLoc.title}. તે તમારી પેન્ટ્રી સાથે ${best.score}% મેળ ખાય છે, ${mins} મિનિટમાં બને છે અને ${best.nutritionPerServing.calories} કેલરી ધરાવે છે.`,
        mr: `माझी शिफारस आहे ${bestLoc.title}. हे तुमच्या पॅन्ट्रीशी ${best.score}% जुळते, ${mins} मिनिटांत बनते आणि त्यात ${best.nutritionPerServing.calories} कॅलरी आहेत.`,
      };
      return {
        spokenText: msg[lang],
        action: { type: 'PICK_MEAL', mealType, maxMinutes, dietaryClass },
        suggestedRecipes: matches.slice(0, 3),
        language: lang,
        spokenLang,
        suggestions,
      };
    }
  }

  // 8. Conversational fallback guide
  const fallback: Record<AppLanguage, string> = {
    en: 'Try saying "I have eggs, tomato, and spinach", "Pick a quick dinner", "Help me use Cukku", or switch to Voice Translator!',
    hinglish: 'Koshish karein: "Mere paas anda aur pyaaz hai", "Jhatpat dinner batao", "Cukku kaise use karein?", ya Voice Translator chunein!',
    hi: 'यह बोलकर देखें: "मेरे पास अंडे, प्याज और टमाटर हैं", "झटपट डिनर बताइए", "कुक्कू कैसे इस्तेमाल करें?", या वॉइस अनुवाद चुनें!',
    gu: 'આ બોલી જુઓ: "મારી પાસે ઈંડા, ડુંગળી અને ટામેટા છે", "ઝટપટ ડિનર બતાવો", "કુક્કુ કેવી રીતે વાપરવું?", અથવા વૉઇસ અનુવાદ પસંદ કરો!',
    mr: 'हे बोलून पहा: "माझ्याकडे अंडी, कांदा आणि टोमॅटो आहे", "झटपट डिनर सुचवा", "कुक्कू कसे वापरायचे?", किंवा व्हॉइस भाषांतर निवडा!',
  };
  return {
    spokenText: fallback[lang],
    action: { type: 'UNKNOWN' },
    language: lang,
    spokenLang,
    suggestions,
  };
}

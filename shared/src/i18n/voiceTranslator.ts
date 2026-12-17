import type { AppLanguage, IngredientCatalogItem, Recipe } from '../types/index.ts';
import { getIngredientName } from './catalogTranslations.ts';
import { getLanguageOption } from './languages.ts';
import { getLocalizedRecipe } from './recipeTranslations.ts';

interface PhrasePattern {
  patterns: RegExp[];
  translations: Record<AppLanguage, string>;
}

const KITCHEN_PHRASEBOOK: PhrasePattern[] = [
  {
    patterns: [/\b(hello|hi|hey|namaste|namaskar|kem cho)\b/i, /नमस्ते/, /નમસ્તે/, /नमस्कार/],
    translations: {
      en: 'Hello! Welcome to Cukku Kitchen. How can I help you cook today?',
      hinglish: 'Namaste! Cukku Kitchen mein aapka swagat hai. Aaj kya pakane mein madad karun?',
      hi: 'नमस्ते! कुक्कू किचन में आपका स्वागत है। आज खाना बनाने में मैं आपकी क्या मदद करूँ?',
      gu: 'નમસ્તે! કુક્કુ કિચનમાં તમારું સ્વાગત છે. આજે રસોઈ બનાવવામાં હું તમને શું મદદ કરूँ?'.replace('करूँ', 'કરું'),
      mr: 'नमस्कार! कुक्कू किचनमध्ये तुमचे स्वागत आहे. आज स्वयंपाकात मी तुम्हाला काय मदत करू?',
    },
  },
  {
    patterns: [/\b(thank you|thanks|shukriya|dhanyawad|aabhar)\b/i, /धन्यवाद/, /આભાર/, /आभार/],
    translations: {
      en: 'You are welcome! Happy cooking!',
      hinglish: 'Aapka swagat hai! Khush hokar pakayein!',
      hi: 'आपका स्वागत है! खुशी से खाना पकाएँ!',
      gu: 'તમારું સ્વાગત છે! આનંદથી રસોઈ બનાવો!',
      mr: 'तुमचे स्वागत आहे! आनंदाने स्वयंपाक करा!',
    },
  },
  {
    patterns: [
      /\b(what should i cook|what to cook|kya banau|kya pakau|su banavu|kay banvu)\b/i,
      /क्या बनाऊँ/,
      /શું બનાવું/,
      /काय बनवू/,
    ],
    translations: {
      en: 'What should I cook today?',
      hinglish: 'Aaj mujhe kya banana chahiye?',
      hi: 'आज मुझे क्या बनाना चाहिए?',
      gu: 'આજે મારે શું બનાવવું જોઈએ?',
      mr: 'आज मी काय बनवावे?',
    },
  },
  {
    patterns: [/\b(i am hungry|hungry|bhookh|bhukh)\b/i, /भूख/, /ભૂખ/, /भूक/],
    translations: {
      en: 'I am hungry, suggest a quick dish.',
      hinglish: 'Mujhe bhookh lagi hai, koi jhatpat dish batayein.',
      hi: 'मुझे भूख लगी है, कोई झटपट बनने वाली डिश बताइए।',
      gu: 'મને ભૂખ લાગી છે, કોઈ ઝટપટ બનતી વાનગી બતાવો.',
      mr: 'मला भूक लागली आहे, झटपट बनणारा पदार्थ सुचवा.',
    },
  },
  {
    patterns: [/\b(how many calories|calories|kitni calorie|ketli calorie|kiti calorie)\b/i, /कैलोरी/, /કેલરી/, /कॅलरी/],
    translations: {
      en: 'How many calories and protein are in this dish?',
      hinglish: 'Is dish mein kitni calories aur protein hai?',
      hi: 'इस व्यंजन में कितनी कैलोरी और प्रोटीन है?',
      gu: 'આ વાનગીમાં કેટલી કેલરી અને પ્રોટીન છે?',
      mr: 'या पदार्थामध्ये किती कॅलरी आणि प्रोटीन आहे?',
    },
  },
  {
    patterns: [/\b(next step|agla step|pachinu paglu|pudchi payri)\b/i, /अगला चरण/, /આગળનું પગલું/, /पुढची पायरी/],
    translations: {
      en: 'Please show the next cooking step.',
      hinglish: 'Kripya agla cooking step dikhayein.',
      hi: 'कृपया अगला कुकिंग चरण दिखाएँ।',
      gu: 'કૃપા કરીને આગળનું પગલું બતાવો.',
      mr: 'कृपया पुढची पायरी दाखवा.',
    },
  },
  {
    patterns: [/\b(pure veg|shakahari|only veg|veg dishes)\b/i, /शाकाहारी/, /શાકાહારી/, /शाकाहारी/],
    translations: {
      en: 'Show me pure vegetarian recipes.',
      hinglish: 'Mujhe pure veg recipes dikhayein.',
      hi: 'मुझे शुद्ध शाकाहारी रेसिपी दिखाएँ।',
      gu: 'મને શુદ્ધ શાકાહારી રેસીપી બતાવો.',
      mr: 'मला शुद्ध शाकाहारी रेसिपी दाखवा.',
    },
  },
  {
    patterns: [/\b(shopping list|grocery|kharidari|kharedi)\b/i, /खरीदारी/, /ખરીદી/, /खरेदी/],
    translations: {
      en: 'Add the missing ingredients to my shopping list.',
      hinglish: 'Kam saman ko meri shopping list mein jodein.',
      hi: 'कमी वाली सामग्री को मेरी खरीदारी सूची में जोड़ें।',
      gu: 'ખૂટતી સામગ્રી મારી ખરીદીની યાદીમાં ઉમેરો.',
      mr: 'कमी असलेले साहित्य माझ्या खरेदीच्या यादीत जोडा.',
    },
  },
  {
    patterns: [/\b(where is|kahan hai|kya chhe|kuthe aahe)\b/i, /कहाँ है/, /ક્યાં છે/, /कुठे आहे/],
    translations: {
      en: 'Where are the spices and salt kept?',
      hinglish: 'Masale aur namak kahan rakha hai?',
      hi: 'मसाले और नमक कहाँ रखा है?',
      gu: 'મસાલા અને મીઠું ક્યાં મૂક્યું છે?',
      mr: 'मसाले आणि मीठ कुठे ठेवले आहे?',
    },
  },
  {
    patterns: [/\b(help me|guide me|how to use|madad|sahay)\b/i, /मदद/, /મદદ/, /मदत/],
    translations: {
      en: 'Please help and guide me through the app.',
      hinglish: 'Kripya mujhe app chalane mein madad karein.',
      hi: 'कृपया ऐप इस्तेमाल करने में मेरी मदद करें।',
      gu: 'કૃપા કરીને એપ વાપરવામાં મને મદદ કરો.',
      mr: 'कृपया ॲप वापरण्यात मला मदत करा.',
    },
  },
];

function joinLocalizedList(items: string[], targetLang: AppLanguage): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  const conj: Record<AppLanguage, string> = {
    en: 'and',
    hinglish: 'aur',
    hi: 'और',
    gu: 'અને',
    mr: 'आणि',
  };
  return `${items.slice(0, -1).join(', ')} ${conj[targetLang]} ${items[items.length - 1]}`;
}

export interface TranslationResult {
  translatedText: string;
  targetLanguage: AppLanguage;
  spokenLang: string;
  matchedKind: 'recipe' | 'ingredients' | 'timer' | 'phrase' | 'fallback';
}

export function translateKitchenText(
  sourceText: string,
  targetLanguage: AppLanguage,
  options: {
    catalog: IngredientCatalogItem[];
    recipes: Recipe[];
    matchedIngredientIds?: string[];
    activeRecipe?: Recipe | null;
  },
): TranslationResult {
  const trimmed = sourceText.trim();
  const lower = trimmed.toLowerCase();
  const spokenLang = getLanguageOption(targetLanguage).speechSynthesisLang;

  // 1. Check if user asked to translate an active or named recipe
  const namedRecipe =
    options.recipes.find((r) => lower.includes(r.title.toLowerCase())) ??
    (/\b(this recipe|active recipe|current recipe|recipe|steps?|vidhi|reet|kruti|रेसिपी|રેસીપી|कृती)\b/i.test(lower)
      ? options.activeRecipe ?? null
      : null);

  if (namedRecipe && /\b(recipe|step|steps|translate|anuvad|bolo|vidhi|reet|kruti|mein|madhe|ma)\b/i.test(lower)) {
    const localized = getLocalizedRecipe(namedRecipe, targetLanguage);
    const stepText = localized.steps.map((s) => `${s.order}. ${s.instruction}`).join(' ');
    const summaryByLang: Record<AppLanguage, string> = {
      en: `${localized.title}: ${localized.description} Steps: ${stepText}`,
      hinglish: `${localized.title}: ${localized.description} Banane ki vidhi: ${stepText}`,
      hi: `${localized.title}: ${localized.description} विधि: ${stepText}`,
      gu: `${localized.title}: ${localized.description} રીત: ${stepText}`,
      mr: `${localized.title}: ${localized.description} कृती: ${stepText}`,
    };
    return {
      translatedText: summaryByLang[targetLanguage],
      targetLanguage,
      spokenLang,
      matchedKind: 'recipe',
    };
  }

  // 2. Timer / minutes translation
  const minMatch = lower.match(/(\d+)\s*(?:minute|minutes|min|mins|minit|मिनट|મિનિટ|मिनिटे)/i);
  if (minMatch && /\b(timer|cook|boil|simmer|pakao|paka|ujado|shijva|टाइमर|ટાઈમર|टाइमर)\b/i.test(lower)) {
    const mins = minMatch[1];
    const timerPhrases: Record<AppLanguage, string> = {
      en: `Cook for ${mins} minutes.`,
      hinglish: `${mins} minute tak pakayein.`,
      hi: `${mins} मिनट तक पकाएँ।`,
      gu: `${mins} મિનિટ સુધી પકાવો.`,
      mr: `${mins} मिनिटे शिजवा.`,
    };
    return {
      translatedText: timerPhrases[targetLanguage],
      targetLanguage,
      spokenLang,
      matchedKind: 'timer',
    };
  }

  // 3. Phrasebook match
  for (const entry of KITCHEN_PHRASEBOOK) {
    if (entry.patterns.some((re) => re.test(trimmed))) {
      return {
        translatedText: entry.translations[targetLanguage],
        targetLanguage,
        spokenLang,
        matchedKind: 'phrase',
      };
    }
  }

  // 4. Ingredient-rich sentence translation ("I have eggs, onion and tomato" / "Need paneer and spinach")
  const ingIds = options.matchedIngredientIds ?? [];
  if (ingIds.length > 0) {
    const localizedNames = ingIds.map((id) => getIngredientName(id, targetLanguage));
    const listText = joinLocalizedList(localizedNames, targetLanguage);

    if (/\b(need|want|buy|missing|chahiye|joiye|have|paas|pase|kade|मंगवा|खरीद|હવે|पाहिजे)\b/i.test(lower)) {
      if (/\b(need|want|buy|missing|chahiye|joiye|pahije|हवे|જોઈએ|चाहिए)\b/i.test(lower)) {
        const needTemplates: Record<AppLanguage, string> = {
          en: `We need ${listText}.`,
          hinglish: `Humein ${listText} chahiye.`,
          hi: `हमें ${listText} चाहिए।`,
          gu: `અમારે ${listText} જોઈએ છે.`,
          mr: `आपल्याला ${listText} हवे आहे.`,
        };
        return {
          translatedText: needTemplates[targetLanguage],
          targetLanguage,
          spokenLang,
          matchedKind: 'ingredients',
        };
      }

      const haveTemplates: Record<AppLanguage, string> = {
        en: `I have ${listText} in my kitchen.`,
        hinglish: `Mere kitchen mein ${listText} hai.`,
        hi: `मेरे पास रसोई में ${listText} है।`,
        gu: `મારી પાસે રસોડામાં ${listText} છે.`,
        mr: `माझ्या स्वयंपाकघरात ${listText} आहे.`,
      };
      return {
        translatedText: haveTemplates[targetLanguage],
        targetLanguage,
        spokenLang,
        matchedKind: 'ingredients',
      };
    }

    return {
      translatedText: listText,
      targetLanguage,
      spokenLang,
      matchedKind: 'ingredients',
    };
  }

  // 5. Helpful multilingual fallback preserving original text with language prefix
  const langName = getLanguageOption(targetLanguage).nativeName;
  const fallbackByLang: Record<AppLanguage, string> = {
    en: `"${trimmed}" — Ready in English. Try naming ingredients, a dish, or a cooking phrase to translate!`,
    hinglish: `"${trimmed}" (${langName} Voice): Saman, dish ya kitchen sawal bolein — main turant translate aur guide karunga!`,
    hi: `"${trimmed}" (${langName} आवाज़): कोई सामग्री, व्यंजन या रसोई का वाक्य बोलें — मैं तुरंत अनुवाद और मार्गदर्शन करूँगा!`,
    gu: `"${trimmed}" (${langName} અવાજ): કોઈ સામગ્રી, વાનગી કે રસોઈનું વાક્ય બોલો — હું તરત અનુવાદ અને મદદ કરીશ!`,
    mr: `"${trimmed}" (${langName} आवाज): कोणतेही साहित्य, पदार्थ किंवा स्वयंपाकाचे वाक्य बोला — मी लगेच भाषांतर आणि मदत करेन!`,
  };
  return {
    translatedText: fallbackByLang[targetLanguage],
    targetLanguage,
    spokenLang,
    matchedKind: 'fallback',
  };
}

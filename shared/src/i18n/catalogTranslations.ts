import type { AppLanguage, IngredientCatalogItem } from '../types/index.ts';

export interface LocalizedIngredientEntry {
  hinglish: string;
  hi: string;
  gu: string;
  mr: string;
  extraAliases: string[];
}

export const INGREDIENT_TRANSLATIONS: Record<string, LocalizedIngredientEntry> = {
  tomato: {
    hinglish: 'Tamatar (Tomato)',
    hi: 'टमाटर',
    gu: 'ટામેટા',
    mr: 'टोमॅटो',
    extraAliases: ['tamatar', 'टमाटर', 'ટામેટા', 'ટામેટું', 'tameta', 'टोमॅटो'],
  },
  onion: {
    hinglish: 'Pyaaz (Onion)',
    hi: 'प्याज',
    gu: 'ડુંગળી',
    mr: 'कांदा',
    extraAliases: ['pyaaz', 'pyaz', 'kanda', 'प्याज', 'कांदा', 'ડુંગળી', 'dungri', 'કાંદા'],
  },
  garlic: {
    hinglish: 'Lehsun (Garlic)',
    hi: 'लहसुन',
    gu: 'લસણ',
    mr: 'लसूण',
    extraAliases: ['lehsun', 'lahsun', 'lasan', 'lasun', 'लहसुन', 'लसूण', 'લસણ'],
  },
  ginger: {
    hinglish: 'Adrak (Ginger)',
    hi: 'अदरक',
    gu: 'આદુ',
    mr: 'आलं',
    extraAliases: ['adrak', 'adu', 'aale', 'अदरक', 'આદુ', 'आलं', 'आले'],
  },
  spinach: {
    hinglish: 'Palak (Spinach)',
    hi: 'पालक',
    gu: 'પાલક',
    mr: 'पालक',
    extraAliases: ['पालक', 'પાલક', 'palak bhaji'],
  },
  potato: {
    hinglish: 'Aloo (Potato)',
    hi: 'आलू',
    gu: 'બટાકા',
    mr: 'बटाटा',
    extraAliases: ['bataka', 'batata', 'आलू', 'બટાકા', 'બટાટા', 'बटाटा', 'बटाटे'],
  },
  sweet_potato: {
    hinglish: 'Shakarkand (Sweet Potato)',
    hi: 'शकरकंद',
    gu: 'શક્કરિયા',
    mr: 'रताळे',
    extraAliases: ['shakarkand', 'shakkariya', 'ratale', 'शकरकंद', 'શક્કરિયા', 'रताळे'],
  },
  bell_pepper: {
    hinglish: 'Shimla Mirch (Capsicum)',
    hi: 'शिमला मिर्च',
    gu: 'કેપ્સિકમ (શિમલા મરચા)',
    mr: 'ढोबळी मिरची',
    extraAliases: ['shimla mirch', 'dhobli mirchi', 'शिमला मिर्च', 'કેપ્સિકમ', 'ढोबळी मिरची'],
  },
  carrot: {
    hinglish: 'Gajar (Carrot)',
    hi: 'गाजर',
    gu: 'ગાજર',
    mr: 'गाजर',
    extraAliases: ['gajar', 'गाजर', 'ગાજર'],
  },
  broccoli: {
    hinglish: 'Broccoli',
    hi: 'ब्रोकली',
    gu: 'બ્રોકોલી',
    mr: 'ब्रोकोली',
    extraAliases: ['ब्रोकली', 'બ્રોકોલી', 'ब्रोकोली'],
  },
  mushroom: {
    hinglish: 'Mushroom',
    hi: 'मशरूम',
    gu: 'મશરૂમ',
    mr: 'मशरूम',
    extraAliases: ['मशरूम', 'મશરૂમ'],
  },
  zucchini: {
    hinglish: 'Zucchini (Tori)',
    hi: 'ज़ुकीनी',
    gu: 'ઝુકીની',
    mr: 'झुकिनी',
    extraAliases: ['ज़ुकीनी', 'ઝુકીની', 'झुकिनी'],
  },
  avocado: {
    hinglish: 'Avocado',
    hi: 'एवोकाडो',
    gu: 'એવોકાડો',
    mr: 'अ‍ॅव्होकॅडो',
    extraAliases: ['एवोकाडो', 'એવોકાડો', 'अ‍ॅव्होकॅडो'],
  },
  lemon: {
    hinglish: 'Nimbu (Lemon)',
    hi: 'नींबू',
    gu: 'લીંબુ',
    mr: 'लिंबू',
    extraAliases: ['nimbu', 'limbu', 'नींबू', 'લીંબુ', 'लिंबू'],
  },
  banana: {
    hinglish: 'Kela (Banana)',
    hi: 'केला',
    gu: 'કેળા',
    mr: 'केळी',
    extraAliases: ['kela', 'kelaa', 'keli', 'केला', 'केले', 'કેળા', 'કેળું', 'केळी'],
  },
  cucumber: {
    hinglish: 'Kheera / Kakdi (Cucumber)',
    hi: 'खीरा / ककड़ी',
    gu: 'કાકડી',
    mr: 'काकडी',
    extraAliases: ['kheera', 'kakdi', 'खीरा', 'ककड़ी', 'કાકડી', 'काकडी'],
  },
  green_chili: {
    hinglish: 'Hari Mirch (Green Chili)',
    hi: 'हरी मिर्च',
    gu: 'લીલા મરચા',
    mr: 'हिरवी मिरची',
    extraAliases: ['hari mirch', 'mirchi', 'marcha', 'हरी मिर्च', 'લીલા મરચા', 'हिरवी मिरची'],
  },
  cilantro: {
    hinglish: 'Hara Dhaniya (Coriander)',
    hi: 'हरा धनिया',
    gu: 'કોથમીર',
    mr: 'कोथिंबीर',
    extraAliases: ['dhaniya', 'hara dhaniya', 'kothmir', 'kothimbir', 'धनिया', 'हरा धनिया', 'કોથમીર', 'कोथिंबीर'],
  },
  parsley: {
    hinglish: 'Parsley / Basil',
    hi: 'पार्सले / तुलसी',
    gu: 'પાર્સલે / બેસિલ',
    mr: 'पार्सले / तुळस',
    extraAliases: ['पार्सले', 'तुलसी', 'પાર્સલે', 'पार्सले'],
  },
  peas: {
    hinglish: 'Matar (Green Peas)',
    hi: 'हरी मटर',
    gu: 'લીલા વટાણા',
    mr: 'हिरवे वाटाणे',
    extraAliases: ['vatana', 'watane', 'मटर', 'हरी मटर', 'વટાણા', 'वाटाणे'],
  },
  corn: {
    hinglish: 'Sweet Corn (Makka)',
    hi: 'स्वीट कॉर्न / मक्का',
    gu: 'મકાઈના દાણા',
    mr: 'मका / स्वीट कॉर्न',
    extraAliases: ['makka', 'makai', 'bhutta', 'मक्का', 'कॉर्न', 'મકાઈ', 'मका'],
  },
  blueberry: {
    hinglish: 'Berries',
    hi: 'बेरीज़ (ब्लूबेरी/स्ट्रॉबेरी)',
    gu: 'બેરીઝ',
    mr: 'बेरी फळे',
    extraAliases: ['berries', 'बेरी', 'બેરી', 'बेरी'],
  },
  egg: {
    hinglish: 'Anda (Eggs)',
    hi: 'अंडे',
    gu: 'ઈંડા',
    mr: 'अंडी',
    extraAliases: ['anda', 'ande', 'inda', 'andi', 'अंडा', 'अंडे', 'ઈંડા', 'अंडी'],
  },
  chicken_breast: {
    hinglish: 'Chicken Breast',
    hi: 'चिकन ब्रेस्ट',
    gu: 'ચિકન બ્રેસ્ટ',
    mr: 'चिकन ब्रेस्ट',
    extraAliases: ['murga', 'murg', 'चिकन', 'ચिकन'],
  },
  paneer: {
    hinglish: 'Paneer',
    hi: 'पनीर',
    gu: 'પનીર',
    mr: 'पनीर',
    extraAliases: ['पनीर', 'પનીર'],
  },
  tofu: {
    hinglish: 'Tofu',
    hi: 'टोफू',
    gu: 'ટોફુ',
    mr: 'टोफू',
    extraAliases: ['टोफू', 'ટોફુ'],
  },
  chickpeas: {
    hinglish: 'Chole / Chana (Chickpeas)',
    hi: 'काबुली चना / छोले',
    gu: 'કાબુલી ચણા',
    mr: 'काबुली चणे / छोले',
    extraAliases: ['chole', 'छोले', 'चना', 'ચણા', 'चणे'],
  },
  lentils: {
    hinglish: 'Peeli Dal (Lentils)',
    hi: 'पीली दाल',
    gu: 'તુવેર / મગની દાળ',
    mr: 'तूर / मूग डाळ',
    extraAliases: ['tuvar dal', 'दाल', 'पीली दाल', 'દાળ', 'डाळ'],
  },
  black_beans: {
    hinglish: 'Rajma / Black Beans',
    hi: 'राजमा / ब्लैक बीन्स',
    gu: 'રાજમા / બ્લેક બીન્સ',
    mr: 'राजमा / ब्लॅक बीन्स',
    extraAliases: ['राजमा', 'રાજમા'],
  },
  salmon: {
    hinglish: 'Salmon Fish',
    hi: 'सैल्मन मछली',
    gu: 'સૅલ્મન માછલી',
    mr: 'सॅल्मन मासा',
    extraAliases: ['machli', 'machi', 'masa', 'मछली', 'માછલી', 'मासा'],
  },
  shrimp: {
    hinglish: 'Jhinga (Prawns / Shrimp)',
    hi: 'झींगा / प्रॉन्स',
    gu: 'ઝીંગા',
    mr: 'कोळंबी',
    extraAliases: ['jhinga', 'kolambi', 'झींगा', 'ઝીંગા', 'कोळंबी'],
  },
  milk: {
    hinglish: 'Doodh (Milk)',
    hi: 'दूध',
    gu: 'દૂધ',
    mr: 'दूध',
    extraAliases: ['doodh', 'dudh', 'दूध', 'દૂધ'],
  },
  yogurt: {
    hinglish: 'Dahi / Greek Yogurt',
    hi: 'दही / ग्रीक योगर्ट',
    gu: 'દહીં',
    mr: 'दही',
    extraAliases: ['दही', 'દહીં'],
  },
  butter: {
    hinglish: 'Makkhan / Butter',
    hi: 'मक्खन / घी',
    gu: 'માખણ / ઘી',
    mr: 'लोणी / बटर',
    extraAliases: ['makkhan', 'makhan', 'loni', 'toop', 'मक्खन', 'घी', 'માખણ', 'ઘી', 'लोणी', 'तूप'],
  },
  cheese: {
    hinglish: 'Cheese',
    hi: 'चीज़',
    gu: 'ચીઝ',
    mr: 'चीझ',
    extraAliases: ['चीज़', 'ચીઝ', 'चीझ'],
  },
  feta: {
    hinglish: 'Feta Cheese',
    hi: 'फेटा चीज़',
    gu: 'ફેટા ચીઝ',
    mr: 'फेटा चीझ',
    extraAliases: ['फेटा चीज़', 'ફેટા ચીઝ', 'फेटा चीझ'],
  },
  cream: {
    hinglish: 'Malai / Fresh Cream',
    hi: 'फ्रेश क्रीम / मलाई',
    gu: 'ફ્રેશ ક્રીમ / મલાઈ',
    mr: 'फ्रेश क्रीम / मलई',
    extraAliases: ['मलाई', 'क्रीम', 'મલાઈ', 'ક્રીમ', 'मलई'],
  },
  rice: {
    hinglish: 'Chawal (Basmati Rice)',
    hi: 'बासमती चावल',
    gu: 'બાસમતી ચોખા / ભાત',
    mr: 'बासमती तांदूळ / भात',
    extraAliases: ['chawal', 'bhat', 'chokha', 'tandul', 'चावल', 'भात', 'ચોખા', 'ભાત', 'तांदूळ'],
  },
  pasta: {
    hinglish: 'Pasta / Noodles',
    hi: 'पास्ता / स्पेगेटी',
    gu: 'પાસ્તા / નૂડલ્સ',
    mr: 'पास्ता / नूडल्स',
    extraAliases: ['पास्ता', 'नूडल्स', 'પાસ્તા', 'નૂડલ્સ'],
  },
  oats: {
    hinglish: 'Rolled Oats',
    hi: 'ओट्स',
    gu: 'ઓટ્સ',
    mr: 'ओट्स',
    extraAliases: ['ओट्स', 'ઓટ્સ'],
  },
  bread: {
    hinglish: 'Bread / Toast',
    hi: 'ब्रेड / टोस्ट',
    gu: 'બ્રેડ',
    mr: 'ब्रेड / पाव',
    extraAliases: ['pav', 'ब्रेड', 'બ્રેડ', 'पाव'],
  },
  tortilla: {
    hinglish: 'Roti / Tortilla Wrap',
    hi: 'रोटी / टॉर्टिला',
    gu: 'રોટલી / ટોર્ટિલા',
    mr: 'चपाती / टॉर्टिला',
    extraAliases: ['rotli', 'chapati', 'रोटी', 'चपाती', 'રોટલી', 'चपाती'],
  },
  quinoa: {
    hinglish: 'Quinoa',
    hi: 'क्विनोआ',
    gu: 'ક્વિનોઆ',
    mr: 'क्विनोआ',
    extraAliases: ['क्विनोआ', 'ક્વિનોઆ'],
  },
  olive_oil: {
    hinglish: 'Tel / Olive Oil',
    hi: 'तेल / ऑलिव ऑयल',
    gu: 'તેલ / ઓલિવ ઓઇલ',
    mr: 'तेल / ऑलिव्ह ऑइल',
    extraAliases: ['tel', 'तेल', 'તેલ'],
  },
  soy_sauce: {
    hinglish: 'Soy Sauce',
    hi: 'सोया सॉस',
    gu: 'સોયા સોસ',
    mr: 'सोया सॉस',
    extraAliases: ['सोया सॉस', 'સોયા સોસ'],
  },
  tomato_paste: {
    hinglish: 'Tomato Puree / Sauce',
    hi: 'टमाटर प्यूरी / सॉस',
    gu: 'ટામેટા પ્યુરી / સોસ',
    mr: 'टोमॅटो प्युरी / सॉस',
    extraAliases: ['टमाटर प्यूरी', 'ટામેટા પ્યુરી', 'टोमॅटो प्युरी'],
  },
  coconut_milk: {
    hinglish: 'Nariyal Doodh (Coconut Milk)',
    hi: 'नारियल का दूध',
    gu: 'નાળિયેરનું દૂધ',
    mr: 'नारळाचे दूध',
    extraAliases: ['nariyal doodh', 'नारियल दूध', 'નાળિયેર દૂધ', 'नारळाचे दूध'],
  },
  honey: {
    hinglish: 'Shahad (Honey)',
    hi: 'शहद',
    gu: 'મધ',
    mr: 'मध',
    extraAliases: ['shahad', 'madh', 'शहद', 'મધ', 'मध'],
  },
  peanut_butter: {
    hinglish: 'Peanut Butter',
    hi: 'पीनट बटर',
    gu: 'પીનટ બટર',
    mr: 'पीनट बटर',
    extraAliases: ['पीनट बटर', 'પીનટ બટર'],
  },
  vinegar: {
    hinglish: 'Sirka (Vinegar)',
    hi: 'सिरका (विनेगर)',
    gu: 'વિનેગર',
    mr: 'व्हिनेगर',
    extraAliases: ['sirka', 'सिरका', 'વિનેગર', 'व्हिनेगर'],
  },
  chia_seeds: {
    hinglish: 'Chia / Til Seeds',
    hi: 'चिया / तिल के बीज',
    gu: 'ચિયા / તલના બીજ',
    mr: 'चिया / तीळ',
    extraAliases: ['til', 'चिया', 'तिल', 'તલ', 'तीळ'],
  },
  salt: {
    hinglish: 'Namak (Salt)',
    hi: 'नमक',
    gu: 'મીઠું',
    mr: 'मीठ',
    extraAliases: ['namak', 'mithu', 'meeth', 'नमक', 'મીઠું', 'मीठ'],
  },
  black_pepper: {
    hinglish: 'Kali Mirch (Black Pepper)',
    hi: 'काली मिर्च',
    gu: 'કાળા મરી',
    mr: 'काळी मिरी',
    extraAliases: ['kali mirch', 'mari', 'miri', 'काली मिर्च', 'કાળા મરી', 'काळी मिरी'],
  },
  turmeric: {
    hinglish: 'Haldi (Turmeric)',
    hi: 'हल्दी',
    gu: 'હળદર',
    mr: 'हळद',
    extraAliases: ['haldar', 'halad', 'हल्दी', 'હળદર', 'हळद'],
  },
  cumin: {
    hinglish: 'Jeera (Cumin)',
    hi: 'जीरा',
    gu: 'જીરું',
    mr: 'जिरे',
    extraAliases: ['jiru', 'jire', 'जीरा', 'જીરું', 'जिरे'],
  },
  garam_masala: {
    hinglish: 'Garam Masala',
    hi: 'गरम मसाला',
    gu: 'ગરમ મસાલો',
    mr: 'गरम मसाला',
    extraAliases: ['गरम मसाला', 'ગરમ મસાલો'],
  },
  chili_flakes: {
    hinglish: 'Lal Mirch / Chili Flakes',
    hi: 'लाल मिर्च पाउडर / फ्लेक्स',
    gu: 'લાલ મરચું / ચિલી ફ્લેક્સ',
    mr: 'लाल तिखट / चिली फ्लेक्स',
    extraAliases: ['lal mirch', 'tikhat', 'लाल मिर्च', 'લાલ મરચું', 'लाल तिखट'],
  },
  oregano: {
    hinglish: 'Oregano / Herbs',
    hi: 'ओरेगैनो / हर्ब्स',
    gu: 'ઓરેગાનો / હર્બ્સ',
    mr: 'ऑरेगॅनो / हर्ब्स',
    extraAliases: ['ओरेगैनो', 'ઓરેગાનો', 'ऑरेगॅनो'],
  },
};

export function getIngredientName(
  itemOrId: IngredientCatalogItem | string,
  lang: AppLanguage | undefined,
  fallbackName?: string,
): string {
  const id = typeof itemOrId === 'string' ? itemOrId : itemOrId.id;
  const englishName = typeof itemOrId === 'string' ? (fallbackName ?? itemOrId) : itemOrId.name;
  if (!lang || lang === 'en') return englishName;
  const entry = INGREDIENT_TRANSLATIONS[id];
  if (!entry) return englishName;
  return entry[lang] ?? englishName;
}

export function getAllIngredientAliases(item: IngredientCatalogItem): string[] {
  const extra = INGREDIENT_TRANSLATIONS[item.id]?.extraAliases ?? [];
  return Array.from(new Set([item.name, item.id, ...item.aliases, ...extra]));
}

const UNIT_TRANSLATIONS: Record<string, Record<AppLanguage, string>> = {
  medium: { en: 'medium', hinglish: 'medium', hi: 'मध्यम', gu: 'મધ્યમ', mr: 'मध्यम' },
  large: { en: 'large', hinglish: 'bada', hi: 'बड़े', gu: 'મોટા', mr: 'मोठे' },
  cloves: { en: 'cloves', hinglish: 'kali', hi: 'कलियाँ', gu: 'કળી', mr: 'पाकळ्या' },
  tbsp: { en: 'tbsp', hinglish: 'bada chammach', hi: 'बड़ा चम्मच', gu: 'મોટી ચમચી', mr: 'मोठा चमचा' },
  tsp: { en: 'tsp', hinglish: 'chhota chammach', hi: 'छोटा चम्मच', gu: 'નાની ચમચી', mr: 'लहान चमचा' },
  cup: { en: 'cup', hinglish: 'cup', hi: 'कप', gu: 'કપ', mr: 'कप' },
  piece: { en: 'piece', hinglish: 'piece', hi: 'पीस', gu: 'નંગ', mr: 'नग' },
  slice: { en: 'slice', hinglish: 'slice', hi: 'स्लाइस', gu: 'સ્લાઇસ', mr: 'स्लाइस' },
  g: { en: 'g', hinglish: 'g', hi: 'ग्राम', gu: 'ગ્રામ', mr: 'ग्रॅम' },
};

export function getUnitLabel(unit: string, lang: AppLanguage | undefined): string {
  if (!lang || lang === 'en') return unit;
  return UNIT_TRANSLATIONS[unit]?.[lang] ?? unit;
}

import type { AppLanguage, Recipe } from '../types/index.ts';
import { getIngredientName, getUnitLabel } from './catalogTranslations.ts';

export interface LocalizedRecipeContent {
  title: string;
  description: string;
  cuisine?: string;
  steps: string[];
}

export const CUISINE_TRANSLATIONS: Record<string, Record<AppLanguage, string>> = {
  Indian: { en: 'Indian', hinglish: 'Indian', hi: 'भारतीय', gu: 'ભારતીય', mr: 'भारतीय' },
  Asian: { en: 'Asian', hinglish: 'Asian', hi: 'एशियन', gu: 'એશિયન', mr: 'एशियन' },
  Italian: { en: 'Italian', hinglish: 'Italian', hi: 'इटैलियन', gu: 'ઇટાલિયન', mr: 'इटालियन' },
  Continental: { en: 'Continental', hinglish: 'Continental', hi: 'कॉन्टिनेंटल', gu: 'કોન્ટિનેન્ટલ', mr: 'कॉन्टिनेंटल' },
  Fusion: { en: 'Fusion', hinglish: 'Fusion', hi: 'फ्यूज़न', gu: 'ફ્યુઝન', mr: 'फ्यूजन' },
  Mediterranean: { en: 'Mediterranean', hinglish: 'Mediterranean', hi: 'मेडिटेरेनियन', gu: 'મેડિટેરેનિયન', mr: 'मेडिटेरेनियन' },
  Mexican: { en: 'Mexican', hinglish: 'Mexican', hi: 'मैक्सिकन', gu: 'મેક્સિકન', mr: 'मेक्सिकन' },
  'Home Kitchen': { en: 'Home Kitchen', hinglish: 'Ghar Ka Kitchen', hi: 'घर की रसोई', gu: 'ઘરનું રસોડું', mr: 'घरची रसोई' },
};

export function getCuisineLabel(cuisine: string, lang: AppLanguage | undefined): string {
  if (!lang || lang === 'en') return cuisine;
  return CUISINE_TRANSLATIONS[cuisine]?.[lang] ?? cuisine;
}

export const RECIPE_TRANSLATIONS: Record<string, Record<Exclude<AppLanguage, 'en'>, LocalizedRecipeContent>> = {
  'masala-omelette': {
    hinglish: {
      title: 'Masala Omelette',
      description: 'Protein se bharpoor fluffy Indian omelette — pyaaz, tamatar, haldi aur hari mirch ke saath.',
      steps: [
        'Andon ko haldi, namak, kate hue pyaaz, tamatar, hari mirch aur dhaniya ke saath jhaag aane tak phent lein.',
        'Ek non-stick pan mein medium aanch par makkhan pighlayein.',
        'Ande ka ghol daalein, halka ghumayein aur kinare set hone aur neeche se sunehra hone tak pakayein.',
        'Aadha mod kar 45 second aur pakayein aur garam-garam parosein.',
      ],
    },
    hi: {
      title: 'मसाला ऑमलेट',
      description: 'प्याज, टमाटर, हल्दी और हरी मिर्च के साथ प्रोटीन से भरपूर फूला हुआ भारतीय ऑमलेट।',
      steps: [
        'अंडों को हल्दी, नमक, कटे प्याज, टमाटर, हरी मिर्च और हरे धनिये के साथ झाग आने तक फेंटें।',
        'मध्यम आँच पर नॉन-स्टिक तवे में मक्खन पिघलाएँ।',
        'अंडे का मिश्रण डालें, हल्का घुमाएँ और किनारे सेट व नीचे से सुनहरा होने तक पकाएँ।',
        'आधा मोड़कर 45 सेकंड और पकाएँ और गरमागरम परोसें।',
      ],
    },
    gu: {
      title: 'મસાલા ઓમલેટ',
      description: 'ડુંગળી, ટામેટા, હળદર અને લીલા મરચા સાથે પ્રોટીનથી ભરપૂર ફૂલેલું ભારતીય ઓમલેટ.',
      steps: [
        'ઈંડાને હળદર, મીઠું, સમારેલી ડુંગળી, ટામેટા, લીલા મરચા અને કોથમીર સાથે ફીણ આવે ત્યાં સુધી ફેંટો.',
        'મધ્યમ તાપે નોન-સ્ટિક તવીમાં માખણ ઓગાળો.',
        'ઈંડાનું મિશ્રણ રેડો, હળવેથી ફેરવો અને કિનારી સેટ થાય અને નીચેથી સોનેરી થાય ત્યાં સુધી પકાવો.',
        'અડધું વાળીને 45 સેકન્ડ વધુ પકાવો અને ગરમાગરમ પીરસો.',
      ],
    },
    mr: {
      title: 'मसाला ऑम्लेट',
      description: 'कांदा, टोमॅटो, हळद आणि हिरव्या मिरचीसह प्रोटीनयुक्त मऊ भारतीय ऑम्लेट.',
      steps: [
        'अंडी हळद, मीठ, बारीक चिरलेला कांदा, टोमॅटो, हिरवी मिरची आणि कोथिंबीर घालून फेस येईपर्यंत फेटा.',
        'मध्यम आचेवर नॉन-स्टिक पॅनमध्ये लोणी वितळवा.',
        'अंड्याचे मिश्रण ओता, हलके पसरवा आणि कडा सेट होऊन खालून सोनेरी होईपर्यंत शिजवा.',
        'अर्धे दुमडून 45 सेकंद आणखी शिजवा आणि गरम सर्व्ह करा.',
      ],
    },
  },
  'palak-paneer': {
    hinglish: {
      title: 'Creamy Palak Paneer',
      description: 'Lehsun, adrak aur masalon mein paki makhmali palak puree aur sunehre paneer ke tukde.',
      steps: [
        'Palak ko ubalte paani mein 2 minute blanch karein, thanda karke smooth puree pees lein.',
        'Tel mein jeera, kata pyaaz, lehsun aur adrak sunehra hone tak bhunein.',
        'Tamatar, namak aur garam masala daal kar naram hone tak pakayein.',
        'Palak puree aur paneer milayein, 5 minute dheemi aanch par pakayein aur cream se sajayein.',
      ],
    },
    hi: {
      title: 'क्रीमी पालक पनीर',
      description: 'लहसुन, अदरक और मसालों में पकी मखमली पालक प्यूरी के साथ सुनहरे पनीर के टुकड़े।',
      steps: [
        'पालक को उबलते पानी में 2 मिनट उबालें, ठंडा करके चिकनी हरी प्यूरी पीस लें।',
        'तेल में जीरा, कटा प्याज, लहसुन और अदरक सुनहरा होने तक भूनें।',
        'टमाटर, नमक और गरम मसाला डालकर नरम होने तक पकाएँ।',
        'पालक प्यूरी और पनीर मिलाएँ, 5 मिनट धीमी आँच पर पकाएँ और क्रीम डालें।',
      ],
    },
    gu: {
      title: 'ક્રીમી પાલક પનીર',
      description: 'લસણ, આદુ અને મસાલામાં પકવેલી મુલાયમ પાલક પ્યુરી અને સોનેરી પનીરના ટુકડા.',
      steps: [
        'પાલકને ઉકળતા પાણીમાં 2 મિનિટ બાફી, ઠંડુ કરીને મુલાયમ લીલી પ્યુરી બનાવો.',
        'તેલમાં જીરું, ડુંગળી, લસણ અને આદુ સોનેરી થાય ત્યાં સુધી સાંતળો.',
        'ટામેટા, મીઠું અને ગરમ મસાલો ઉમેરી નરમ થાય ત્યાં સુધી પકાવો.',
        'પાલક પ્યુરી અને પનીર ઉમેરી 5 મિનિટ ધીમા તાપે ઉકાળો અને ક્રીમથી સજાવો.',
      ],
    },
    mr: {
      title: 'क्रीमी पालक पनीर',
      description: 'लसूण, आलं आणि मसाल्यांत शिजवलेली मऊ पालक प्युरी आणि सोनेरी पनीरचे तुकडे.',
      steps: [
        'पालक उकळत्या पाण्यात 2 मिनिटे वाफवून थंड करा आणि गुळगुळीत प्युरी वाटून घ्या.',
        'तेलात जिरे, कांदा, लसूण आणि आलं सोनेरी होईपर्यंत परतून घ्या.',
        'टोमॅटो, मीठ आणि गरम मसाला घालून मऊ होईपर्यंत शिजवा.',
        'पालक प्युरी व पनीर घालून 5 मिनिटे मंद आचेवर शिजवा आणि क्रीमने सजवा.',
      ],
    },
  },
  'dal-tadka': {
    hinglish: {
      title: 'Golden Dal Tadka',
      description: 'Lehsun, jeera, haldi aur tamatar ke tadke wali swadisht peeli dal.',
      steps: [
        'Dal ko haldi, namak aur paani ke saath naram hone tak ubaal lein.',
        'Chhote pan mein makkhan ya ghee garam karke jeera, lehsun aur adrak chatkayein.',
        'Pyaaz aur tamatar daal kar naram aur khushboodar hone tak bhunein.',
        'Garam tadka dal par daalein, 3 minute ubaalein aur hara dhaniya daalein.',
      ],
    },
    hi: {
      title: 'गोल्डन दाल तड़का',
      description: 'लहसुन, जीरा, हल्दी और पके टमाटर के तड़के वाली आरामदायक पीली दाल।',
      steps: [
        'दाल को हल्दी, नमक और पानी के साथ गाढ़ी और नरम होने तक पकाएँ।',
        'छोटे पैन में मक्खन या घी गरम करें और जीरा, लहसुन व अदरक चटकाएँ।',
        'प्याज और टमाटर डालकर नरम और खुशबूदार होने तक भूनें।',
        'तड़के को दाल में डालें, 3 मिनट उबालें और हरे धनिये से सजाएँ।',
      ],
    },
    gu: {
      title: 'ગોલ્ડન દાળ તડકા',
      description: 'લસણ, જીરું, હળદર અને ટામેટાના વઘાર સાથે સ્વાદિષ્ટ પીળી દાળ.',
      steps: [
        'દાળને હળદર, મીઠું અને પાણી સાથે નરમ અને ઘટ્ટ થાય ત્યાં સુધી બાફો.',
        'નાની કડાઈમાં માખણ કે ઘી ગરમ કરી જીરું, લસણ અને આદુ વઘારો.',
        'ડુંગળી અને ટામેટા ઉમેરી નરમ અને સુગંધિત થાય ત્યાં સુધી સાંતળો.',
        'ગરમ વઘાર દાળમાં રેડી 3 મિનિટ ઉકાળો અને કોથમીરથી સજાવો.',
      ],
    },
    mr: {
      title: 'गोल्डन डाळ तडका',
      description: 'लसूण, जिरे, हळद आणि टोमॅटोचा खमंग तडका दिलेली चविष्ट पिवळी डाळ.',
      steps: [
        'डाळ हळद, मीठ आणि पाण्यासोबत मऊ व दाटसर होईपर्यंत शिजवून घ्या.',
        'छोट्या पॅनमध्ये लोणी किंवा तूप गरम करून जिरे, लसूण आणि आलं तडतडवा.',
        'कांदा आणि टोमॅटो घालून मऊ व सुवासिक होईपर्यंत परतून घ्या.',
        'गरम तडका डाळीवर ओता, 3 मिनिटे उकळा आणि कोथिंबीर घाला.',
      ],
    },
  },
  'chicken-stir-fry': {
    hinglish: {
      title: 'Garlic Ginger Chicken Stir-Fry',
      description: 'High-protein chicken, broccoli, shimla mirch aur soy sauce ke saath chawal par.',
      steps: [
        'Tez garam wok ya pan mein tel daal kar chicken strips brown aur pakne tak bhunein.',
        'Lehsun, adrak, broccoli, shimla mirch aur gajar daal kar tez aanch par stir-fry karein.',
        'Soy sauce daal kar ache se milayein aur garam chawal ke saath parosein.',
      ],
    },
    hi: {
      title: 'गार्लिक जिंजर चिकन स्टिर-फ्राई',
      description: 'ब्रोकली, शिमला मिर्च और सोया सॉस के साथ हाई-प्रोटीन भुना चिकन चावल पर।',
      steps: [
        'तेज़ गरम पैन में तेल गरम करें और चिकन के टुकड़े सुनहरे व पकने तक भूनें।',
        'लहसुन, अदरक, ब्रोकली, शिमला मिर्च और गाजर डालकर तेज़ आँच पर भूनें।',
        'सोया सॉस डालकर चमकदार कोट होने तक मिलाएँ और गरम चावल के साथ परोसें।',
      ],
    },
    gu: {
      title: 'ગાર્લિક જિંજર ચિકન સ્ટિર-ફ્રાય',
      description: 'બ્રોકોલી, કેપ્સિકમ અને સોયા સોસ સાથે હાઈ-પ્રોટીન ચિકન ભાત સાથે.',
      steps: [
        'ગરમ કડાઈમાં તેલ ગરમ કરી ચિકનના ટુકડા બ્રાઉન અને બરાબર પાકે ત્યાં સુધી સાંતળો.',
        'લસણ, આદુ, બ્રોકોલી, કેપ્સિકમ અને ગાજર ઉમેરી તેજ તાપે સ્ટિર-ફ્રાય કરો.',
        'સોયા સોસ ઉમેરી બરાબર મિક્સ કરો અને ગરમ ભાત સાથે પીરસો.',
      ],
    },
    mr: {
      title: 'गार्लिक जिंजर चिकन स्टिर-फ्राय',
      description: 'ब्रोकोली, ढोबळी मिरची आणि सोया सॉससोबत हाय-प्रोटीन चिकन भातावर.',
      steps: [
        'गरम पॅनमध्ये तेल तापवून चिकनचे तुकडे सोनेरी व शिजेपर्यंत परतून घ्या.',
        'लसूण, आलं, ब्रोकोली, ढोबळी मिरची आणि गाजर घालून मोठ्या आचेवर परता.',
        'सोया सॉस घालून एकजीव करा आणि गरम भातासोबत सर्व्ह करा.',
      ],
    },
  },
  'aglio-e-olio': {
    hinglish: {
      title: 'Spaghetti Aglio e Olio',
      description: '15 minute wala Italian pasta — sunehre lehsun, olive oil aur chili flakes ke saath.',
      steps: [
        'Namak wale paani mein spaghetti al dente pakayein aur aadha cup pasta paani bacha lein.',
        'Dheemi aanch par olive oil mein lehsun aur chili flakes halka sunehra bhunein.',
        'Spaghetti ko lehsun tel, pasta paani, herbs aur cheese ke saath toss karein.',
      ],
    },
    hi: {
      title: 'स्पेगेटी एग्लियो ई ओलियो',
      description: 'सुनहरे लहसुन, ऑलिव ऑयल और चिली फ्लेक्स के साथ 15 मिनट में बनने वाला इटैलियन पास्ता।',
      steps: [
        'नमक वाले पानी में स्पेगेटी पकाएँ और आधा कप पास्ता पानी बचाकर रखें।',
        'धीमी आँच पर ऑलिव ऑयल में कटा लहसुन और चिली फ्लेक्स हल्का सुनहरा भूनें।',
        'स्पेगेटी को लहसुन के तेल, थोड़े पास्ता पानी, पार्सले और चीज़ के साथ मिलाएँ।',
      ],
    },
    gu: {
      title: 'સ્પેગેટી એગ્લિયો ઈ ઓલિયો',
      description: 'સોનેરી લસણ, ઓલિવ ઓઇલ અને ચિલી ફ્લેક્સ સાથે 15 મિનિટમાં બનતો ઇટાલિયન પાસ્તા.',
      steps: [
        'મીઠાવાળા પાણીમાં સ્પેગેટી પકાવો અને અડધો કપ પાસ્તાનું પાણી બચાવી રાખો.',
        'ધીમા તાપે ઓલિવ ઓઇલમાં લસણ અને ચિલી ફ્લેક્સ હળવા સોનેરી થાય ત્યાં સુધી સાંતળો.',
        'સ્પેગેટીને લસણ તેલ, પાસ્તાનું પાણી, હર્બ્સ અને ચીઝ સાથે મિક્સ કરો.',
      ],
    },
    mr: {
      title: 'स्पॅगेटी अग्लिओ ई ओलिओ',
      description: 'सोनेरी लसूण, ऑलिव्ह ऑइल आणि चिली फ्लेक्ससह 15 मिनिटांत तयार इटालियन पास्ता.',
      steps: [
        'मीठ घातलेल्या पाण्यात स्पॅगेटी शिजवा आणि अर्धा कप पास्ता पाणी बाजूला ठेवा.',
        'मंद आचेवर ऑलिव्ह ऑइलमध्ये लसूण आणि चिली फ्लेक्स हलके सोनेरी परता.',
        'स्पॅगेटी लसूण तेल, थोडे पास्ता पाणी, पार्सले आणि चीझसोबत टॉस करा.',
      ],
    },
  },
  'chickpea-spinach-curry': {
    hinglish: {
      title: 'Coconut Chickpea & Spinach Curry',
      description: 'Fiber aur iron se bharpoor nariyal doodh, chana aur palak ki creamy vegan curry.',
      steps: [
        'Tel mein pyaaz, lehsun aur adrak naram hone tak bhunein.',
        'Tamatar, jeera, haldi aur namak daal kar masala pakayein.',
        'Chole aur nariyal ka doodh daal kar 8 minute ubaalein.',
        'Taza palak milayein aur naram hone tak pakayein.',
      ],
    },
    hi: {
      title: 'नारियल छोले और पालक करी',
      description: 'फाइबर और आयरन से भरपूर, क्रीमी नारियल दूध, छोले और पालक की पौष्टिक करी।',
      steps: [
        'तेल में प्याज, लहसुन और अदरक नरम और खुशबूदार होने तक भूनें।',
        'टमाटर, जीरा, हल्दी और नमक डालकर टमाटर गलने तक पकाएँ।',
        'उबले छोले और नारियल का दूध मिलाकर 8 मिनट धीमी आँच पर पकाएँ।',
        'ताज़ा पालक डालकर नरम होने तक मिलाएँ और गरम परोसें।',
      ],
    },
    gu: {
      title: 'નાળિયેર ચણા અને પાલક કરી',
      description: 'ફાઇબર અને આયર્નથી ભરપૂર નાળિયેરનું દૂધ, ચણા અને પાલકની ક્રીમી કરી.',
      steps: [
        'તેલમાં ડુંગળી, લસણ અને આદુ નરમ થાય ત્યાં સુધી સાંતળો.',
        'ટામેટા, જીરું, હળદર અને મીઠું ઉમેરી મસાલો પકાવો.',
        'બાફેલા કાબુલી ચણા અને નાળિયેરનું દૂધ ઉમેરી 8 મિનિટ ઉકાળો.',
        'તાજી પાલક ઉમેરી નરમ થાય ત્યાં સુધી મિક્સ કરો.',
      ],
    },
    mr: {
      title: 'नारळ चणे आणि पालक करी',
      description: 'फायबर आणि लोहयुक्त नारळाचे दूध, काबुली चणे आणि पालकची चविष्ट करी.',
      steps: [
        'तेलात कांदा, लसूण आणि आलं मऊ होईपर्यंत परतून घ्या.',
        'टोमॅटो, जिरे, हळद आणि मीठ घालून मसाला शिजवा.',
        'शिजवलेले चणे आणि नारळाचे दूध घालून 8 मिनिटे उकळा.',
        'ताजा पालक घालून मऊ होईपर्यंत मिसळा.',
      ],
    },
  },
  'avocado-egg-toast': {
    hinglish: {
      title: 'High-Protein Avocado Egg Toast',
      description: 'Crispy bread par nimbu wala smashed avocado, ande aur chili flakes.',
      steps: [
        'Bread slices ko crispy aur sunehra toast karein.',
        'Avocado ko nimbu ras, namak aur kali mirch ke saath mash karein.',
        'Andon ko 3 minute fry ya poach karein.',
        'Toast par avocado lagayein, upar anda aur chili flakes daalein.',
      ],
    },
    hi: {
      title: 'हाई-प्रोटीन एवोकाडो एग टोस्ट',
      description: 'कुरकुरी ब्रेड पर नींबू-मसालेदार एवोकाडो, अंडे और चिली फ्लेक्स।',
      steps: [
        'ब्रेड के स्लाइस को कुरकुरा और सुनहरा होने तक सेकें।',
        'एवोकाडो को नींबू के रस, नमक और काली मिर्च के साथ मसल लें।',
        'अंडों को 3 मिनट तक फ्राई या पोच करें।',
        'टोस्ट पर एवोकाडो फैलाएँ, ऊपर अंडा रखें और चिली फ्लेक्स छिड़कें।',
      ],
    },
    gu: {
      title: 'હાઈ-પ્રોટીન એવોકાડો એગ ટોસ્ટ',
      description: 'ક્રિસ્પી બ્રેડ પર લીંબુવાળું મેશ એવોકાડો, ઈંડા અને ચિલી ફ્લેક્સ.',
      steps: [
        'બ્રેડની સ્લાઇસને ક્રિસ્પી અને સોનેરી શેકી લો.',
        'એવોકાडोને લીંબુનો રસ, મીઠું અને કાળા મરી સાથે મેશ કરો.',
        'ઈંડાને 3 મિનિટ ફ્રાય કે પોચ કરો.',
        'ટોસ્ટ પર એવોકાડો લગાવી ઉપર ઈંડા અને ચિલી ફ્લેક્સ મૂકો.',
      ],
    },
    mr: {
      title: 'हाय-प्रोटीन अ‍ॅव्होकॅडो एग टोस्ट',
      description: 'कुरकुरीत ब्रेडवर लिंबू-मिश्रित अ‍ॅव्होकॅडो, अंडी आणि चिली फ्लेक्स.',
      steps: [
        'ब्रेडचे स्लाइस कुरकुरीत आणि सोनेरी भाजून घ्या.',
        'अ‍ॅव्होकॅडो लिंबाचा रस, मीठ आणि काळ्या मिरीसोबत कुस्करून घ्या.',
        'अंडी 3 मिनिटे फ्राय किंवा पोच करा.',
        'टोस्टवर अ‍ॅव्होकॅडो लावून वर अंडी आणि चिली फ्लेक्स घाला.',
      ],
    },
  },
  'paneer-tikka-bowl': {
    hinglish: {
      title: 'Roasted Paneer & Quinoa Power Bowl',
      description: 'Masaledar dahi marinated paneer, quinoa, kakdi, shimla mirch aur nimbu ke saath.',
      steps: [
        'Paneer aur shimla mirch ko dahi, garam masala, jeera aur namak mein milayein.',
        'Olive oil mein halka char aur sunehra hone tak sek lein.',
        'Quinoa, kakdi, bhuna paneer aur nimbu ras ke saath bowl sajayein.',
      ],
    },
    hi: {
      title: 'रोस्टेड पनीर और क्विनोआ बाउल',
      description: 'दही-मसाले में भुना पनीर, क्विनोआ, खीरा, शिमला मिर्च और ताज़ा नींबू।',
      steps: [
        'पनीर और शिमला मिर्च को दही, गरम मसाला, जीरा और नमक में मिलाएँ।',
        'ऑलिव ऑयल में किनारों से सुनहरा व हल्का सिंकने तक पकाएँ।',
        'गरम क्विनोआ, कटी ककड़ी, भुना पनीर और नींबू के रस के साथ परोसें।',
      ],
    },
    gu: {
      title: 'રોસ્ટેડ પનીર અને ક્વિનોઆ બાઉલ',
      description: 'દહીં-મસાલામાં શેકેલું પનીર, ક્વિનોઆ, કાકડી, કેપ્સિકમ અને લીંબુ.',
      steps: [
        'પનીર અને કેપ્સિકમને દહીં, ગરમ મસાલો, જીરું અને મીઠા સાથે મિક્સ કરો.',
        'ઓલિવ ઓઇલમાં હળવા સોનેરી થાય ત્યાં સુધી શેકો.',
        'ગરમ ક્વિનોઆ, સમારેલી કાકડી, શેકેલું પનીર અને લીંબુના રસ સાથે પીરસો.',
      ],
    },
    mr: {
      title: 'रोस्टेड पनीर आणि क्विनोआ बाउल',
      description: 'दही-मसाल्यात भाजलेले पनीर, क्विनोआ, काकडी, ढोबळी मिरची आणि लिंबू.',
      steps: [
        'पनीर आणि ढोबळी मिरची दही, गरम मसाला, जिरे आणि मीठात घोळून घ्या.',
        'ऑलिव्ह ऑइलमध्ये कडा सोनेरी होईपर्यंत खरपूस भाजून घ्या.',
        'गरम क्विनोआ, काकडी, भाजलेले पनीर आणि लिंबाच्या रसासह सर्व्ह करा.',
      ],
    },
  },
  'banana-oat-pancakes': {
    hinglish: {
      title: 'Fluffy Banana Oat Pancakes',
      description: 'Oats, pakke kele aur andon se bane healthy aur naturally meethe pancakes.',
      steps: [
        'Oats, kela, ande aur doodh ko 30 second blend karke smooth ghol banayein.',
        'Tave par makkhan pighlayein aur chhote pancakes daalein.',
        'Har taraf 2 minute sunehra pakayein aur shahad ke saath parosein.',
      ],
    },
    hi: {
      title: 'फ्लफी बनाना ओट पैनकेक',
      description: 'ओट्स, पके केले और अंडों से बने पौष्टिक और प्राकृतिक रूप से मीठे पैनकेक।',
      steps: [
        'ओट्स, केला, अंडे और दूध को 30 सेकंड ब्लेंड करके चिकना घोल बनाएँ।',
        'तवे पर मक्खन पिघलाएँ और छोटे गोल पैनकेक डालें।',
        'दोनों ओर 2-2 मिनट सुनहरा पकाएँ और ऊपर शहद डालकर परोसें।',
      ],
    },
    gu: {
      title: 'ફ્લફી બનાના ઓટ પેનકેક',
      description: 'ઓટ્સ, પાકા કેળા અને ઈંડામાંથી બનેલા હેલ્ધી અને મીઠા પેનકેક.',
      steps: [
        'ઓટ્સ, કેળા, ઈંડા અને દૂધને 30 સેકન્ડ બ્લેન્ડ કરી મુલાયમ ખીરું બનાવો.',
        'તવી પર માખણ ઓગાળી નાના ગોળ પેનકેક રેડો.',
        'બંને બાજુ 2-2 મિનિટ સોનેરી શેકો અને મધ સાથે પીરસો.',
      ],
    },
    mr: {
      title: 'फ्लफी बनाना ओट पॅनकेक्स',
      description: 'ओट्स, पिकलेली केळी आणि अंड्यांपासून बनवलेले पौष्टिक गोड पॅनकेक्स.',
      steps: [
        'ओट्स, केळी, अंडी आणि दूध 30 सेकंद ब्लेंड करून गुळगुळीत बॅटर बनवा.',
        'तव्यावर लोणी वितळवून छोटे पॅनकेक ओता.',
        'दोन्ही बाजूंनी 2 मिनिटे सोनेरी भाजा आणि मधासोबत सर्व्ह करा.',
      ],
    },
  },
  'garlic-butter-shrimp': {
    hinglish: {
      title: 'Lemon Garlic Butter Shrimp',
      description: '12 minute mein taiyar makkhan, lehsun aur nimbu sauce wale juicy prawns.',
      steps: [
        'Prawns ko sukha kar namak aur chili flakes lagayein.',
        'Makkhan mein dono taraf 2 minute gulabi hone tak sek lein.',
        'Lehsun, nimbu ras aur herbs daal kar 1 minute pakayein.',
      ],
    },
    hi: {
      title: 'लेमन गार्लिक बटर झींगा',
      description: '12 मिनट में तैयार मक्खन, लहसुन और नींबू सॉस में बने स्वादिष्ट झींगे।',
      steps: [
        'झींगों को सुखाकर हल्का नमक और चिली फ्लेक्स लगाएँ।',
        'पैन में मक्खन पिघलाकर दोनों ओर 2-2 मिनट गुलाबी होने तक पकाएँ।',
        'लहसुन, नींबू का रस और पार्सले डालकर 1 मिनट खुशबूदार होने तक मिलाएँ।',
      ],
    },
    gu: {
      title: 'લેમન ગાર્લિક બટર ઝીંગા',
      description: '12 મિનિટમાં તૈયાર માખણ, લસણ અને લીંબુના સોસમાં જ્યુસી ઝીંગા.',
      steps: [
        'ઝીંગાને લૂછી મીઠું અને ચિલી ફ્લેક્સ લગાવો.',
        'માખણમાં બંને બાજુ 2 મિનિટ ગુલાબી થાય ત્યાં સુધી શેકો.',
        'લસણ, લીંબુનો રસ અને હર્બ્સ ઉમેરી 1 મિનિટ સાંતળો.',
      ],
    },
    mr: {
      title: 'लेमन गार्लिक बटर कोळंबी',
      description: '12 मिनिटांत तयार लोणी, लसूण आणि लिंबाच्या सॉसमधील चविष्ट कोळंबी.',
      steps: [
        'कोळंबी कोरडी करून मीठ आणि चिली फ्लेक्स लावा.',
        'लोण्यात दोन्ही बाजूंनी 2 मिनिटे गुलाबी होईपर्यंत परतून घ्या.',
        'लसूण, लिंबाचा रस आणि पार्सले घालून 1 मिनिट सुवास सुटेपर्यंत परता.',
      ],
    },
  },
  'mexican-black-bean-tacos': {
    hinglish: {
      title: 'Zesty Black Bean & Corn Tacos',
      description: 'Jeera wale rajma/beans, sweet corn, avocado aur salsa se bhare garam tacos.',
      steps: [
        'Beans aur sweet corn ko jeere ke saath pan mein 4 minute garam karein.',
        'Roti ya tortilla ko sukhe tave par dono taraf 30 second sek lein.',
        'Beans, tamatar, pyaaz, avocado, dhaniya aur nimbu ras bhar kar parosein.',
      ],
    },
    hi: {
      title: 'ब्लैक बीन और कॉर्न टैकोस',
      description: 'जीरा-मसाले वाले बीन्स, स्वीट कॉर्न, एवोकाडो और ताज़ा साल्सा से भरे गरम टैकोस।',
      steps: [
        'पैन में ब्लैक बीन्स और स्वीट कॉर्न को जीरे के साथ 4 मिनट गरम करें।',
        'सूखे तवे पर टॉर्टिला को दोनों तरफ से 30-30 सेकंड सेकें।',
        'बीन्स, टमाटर, प्याज, एवोकाडो, धनिया और नींबू का रस डालकर परोसें।',
      ],
    },
    gu: {
      title: 'બ્લેક બીન અને કોર્ન ટાકોઝ',
      description: 'જીરાવાળા બીન્સ, મકાઈના દાણા, એવોકાડો અને સાલસાથી ભરેલા ગરમ ટાકોઝ.',
      steps: [
        'બીન્સ અને મકાઈના દાણાને જીરા સાથે 4 મિનિટ ગરમ કરો.',
        'સૂકી તવી પર ટોર્ટિલાને બંને બાજુ 30 સેકન્ડ શેકો.',
        'બીન્સ, ટામેટા, ડુંગળી, એવોકાડો, કોથમીર અને લીંબુ ભરી પીરસો.',
      ],
    },
    mr: {
      title: 'ब्लॅक बीन आणि कॉर्न टाकोज',
      description: 'जिरे लावलेले बीन्स, स्वीट कॉर्न, अ‍ॅव्होकॅडो आणि साल्सा भरलेले गरम टाकोज.',
      steps: [
        'पॅनमध्ये ब्लॅक बीन्स आणि स्वीट कॉर्न जिऱ्यासोबत 4 मिनिटे गरम करा.',
        'कोरड्या तव्यावर टॉर्टिला दोन्ही बाजूंनी 30 सेकंद शेका.',
        'बीन्स, टोमॅटो, कांदा, अ‍ॅव्होकॅडो, कोथिंबीर आणि लिंबू घालून सर्व्ह करा.',
      ],
    },
  },
  'teriyaki-salmon-rice': {
    hinglish: {
      title: 'Honey Soy Glazed Salmon Bowl',
      description: 'Omega-3 se bharpoor salmon, shahad-soy sauce glaze, broccoli aur chawal.',
      steps: [
        'Soy sauce, shahad, lehsun aur adrak ko ek bowl mein milayein.',
        'Salmon ko 4 minute sek kar paltein, glaze daalein aur 3 minute aur pakayein.',
        'Steamed broccoli aur garam chawal par salmon rakh kar til chhidkein.',
      ],
    },
    hi: {
      title: 'हनी सोया सैल्मन बाउल',
      description: 'शहद-सोया-अदरक ग्लेज़ में पकी ओमेगा-3 भरपूर सैल्मन, ब्रोकली और चावल के साथ।',
      steps: [
        'एक कटोरी में सोया सॉस, शहद, लहसुन और अदरक मिलाएँ।',
        'सैल्मन को 4 मिनट सेकें, पलटें, ग्लेज़ डालें और 3 मिनट और पकाएँ।',
        'भाप में पकी ब्रोकली और चावल के साथ परोसें, ऊपर तिल छिड़कें।',
      ],
    },
    gu: {
      title: 'હની સોયા સેલ્મન બાઉલ',
      description: 'મધ-સોયા-આદુના ગ્લેઝમાં પકવેલી ઓમેગા-3 યુક્ત સેલ્મન, બ્રોકોલી અને ભાત.',
      steps: [
        'નાના બાઉલમાં સોયા સોસ, મધ, લસણ અને આદુ મિક્સ કરો.',
        'સેલ્મનને 4 મિનિટ શેકી ફેરવો, ગ્લેઝ રેડો અને 3 મિનિટ વધુ પકાવો.',
        'બાફેલી બ્રોકોલી અને ગરમ ભાત સાથે પીરસી તલ ભભરાવો.',
      ],
    },
    mr: {
      title: 'हनी सोया सॅल्मन बाउल',
      description: 'मध-सोया-आलं ग्लेझमध्ये भाजलेला ओमेगा-3 युक्त सॅल्मन, ब्रोकोली आणि भात.',
      steps: [
        'एका वाटीत सोया सॉस, मध, लसूण आणि आलं एकत्र करा.',
        'सॅल्मन 4 मिनिटे भाजा, पलटा, ग्लेझ ओता आणि 3 मिनिटे आणखी शिजवा.',
        'वाफवलेली ब्रोकोली आणि गरम भातासोबत तीळ घालून सर्व्ह करा.',
      ],
    },
  },
  'mushroom-garlic-pasta': {
    hinglish: {
      title: 'Creamy Mushroom Garlic Pasta',
      description: 'Makhmali lehsun cream sauce aur bhune mushrooms ke saath swadisht pasta.',
      steps: [
        'Namak wale paani mein pasta pakayein.',
        'Makkhan mein kate mushrooms sunehre hone tak tez aanch par bhunein.',
        'Lehsun, cream, cheese aur kali mirch daal kar 2 minute pakayein aur pasta milayein.',
      ],
    },
    hi: {
      title: 'क्रीमी मशरूम गार्लिक पास्ता',
      description: 'मखमली लहसुन क्रीम सॉस में भुने मशरूम और हर्ब्स के साथ स्वादिष्ट पास्ता।',
      steps: [
        'नमक वाले पानी में पास्ता नरम होने तक उबालें।',
        'मक्खन में कटे मशरूम सुनहरे होने तक तेज़ आँच पर भूनें।',
        'लहसुन, क्रीम, चीज़ और काली मिर्च डालकर 2 मिनट पकाएँ और पास्ता व पार्सले मिलाएँ।',
      ],
    },
    gu: {
      title: 'ક્રીમી મશરૂમ ગાર્લિક પાસ્તા',
      description: 'મુલાયમ લસણ ક્રીમ સોસમાં સાંતળેલા મશરૂમ અને હર્બ્સ સાથે સ્વાદિષ્ટ પાસ્તા.',
      steps: [
        'મીઠાવાળા પાણીમાં પાસ્તા બરાબર બાફી લો.',
        'માખણમાં સમારેલા મશરૂમ સોનેરી થાય ત્યાં સુધી સાંતળો.',
        'લસણ, ક્રીમ, ચીઝ અને કાળા મરી ઉમેરી 2 મિનિટ પકાવો અને પાસ્તા મિક્સ કરો.',
      ],
    },
    mr: {
      title: 'क्रीमी मशरूम गार्लिक पास्ता',
      description: 'मऊ लसूण क्रीम सॉसमध्ये परतलेले मशरूम आणि हर्ब्ससह चविष्ट पास्ता.',
      steps: [
        'मीठ घातलेल्या पाण्यात पास्ता शिजवून घ्या.',
        'लोण्यात चिरलेले मशरूम सोनेरी होईपर्यंत मोठ्या आचेवर परतून घ्या.',
        'लसूण, क्रीम, चीझ आणि काळी मिरी घालून 2 मिनिटे शिजवा आणि पास्ता मिसळा.',
      ],
    },
  },
  'mediterranean-chickpea-salad': {
    hinglish: {
      title: 'Mediterranean Feta & Chickpea Salad',
      description: 'Bina pakaye banne wala taaza kakdi, tamatar, chole aur feta cheese salad.',
      steps: [
        'Ek bade bowl mein chole, kati kakdi, tamatar aur pyaaz milayein.',
        'Olive oil, nimbu ras, oregano aur namak phent kar salad par daalein.',
        'Upar feta cheese crumble karke thanda parosein.',
      ],
    },
    hi: {
      title: 'मेडिटेरेनियन फ़ेटा और छोले सलाद',
      description: 'बिना पकाए बनने वाला ताज़ा ककड़ी, टमाटर, काबुली चना और फ़ेटा चीज़ सलाद।',
      steps: [
        'बड़े बाउल में उबले चने, कटी ककड़ी, टमाटर और प्याज मिलाएँ।',
        'ऑलिव ऑयल, नींबू का रस, ओरेगैनो और नमक फेंटकर सलाद में डालें।',
        'ऊपर फ़ेटा चीज़ बुरकें और ठंडा या सामान्य तापमान पर परोसें।',
      ],
    },
    gu: {
      title: 'મેડિટેરેનિયન ફેટા અને ચણા સલાડ',
      description: 'રાંધ્યા વગર બનતું તાજી કાકડી, ટામેટા, કાબુલી ચણા અને ફેટા ચીઝનું સલાડ.',
      steps: [
        'મોટા બાઉલમાં કાબુલી ચણા, કાકડી, ટામેટા અને ડુંગળી મિક્સ કરો.',
        'ઓલિવ ઓઇલ, લીંબુનો રસ, ઓરેગાનો અને મીઠું મિક્સ કરી સલાડ પર રેડો.',
        'ઉપર ફેટા ચીઝ ભભરાવી ઠંડુ પીરસો.',
      ],
    },
    mr: {
      title: 'मेडिटेरेनियन फेटा आणि चणे सॅलड',
      description: 'न शिजवता बनणारे ताजी काकडी, टोमॅटो, चणे आणि फेटा चीझचे सॅलड.',
      steps: [
        'मोठ्या बाऊलमध्ये चणे, चिरलेली काकडी, टोमॅटो आणि कांदा एकत्र करा.',
        'ऑलिव्ह ऑइल, लिंबाचा रस, ऑरेगॅनो आणि मीठ फेटून सॅलडवर ओता.',
        'वर फेटा चीझ कुस्करून थंडगार सर्व्ह करा.',
      ],
    },
  },
  'aloo-matar': {
    hinglish: {
      title: 'Homestyle Aloo Matar',
      description: 'Ghar jaisi swadisht aloo aur hari matar ki sabzi tamatar-pyaaz masala mein.',
      steps: [
        'Tel garam karke jeera chatkayein aur pyaaz, lehsun, adrak sunehra bhunein.',
        'Tamatar, haldi, namak aur garam masala daal kar gaadha masala banayein.',
        'Kate aloo, matar aur aadha cup paani daal kar dhak kar naram hone tak pakayein.',
      ],
    },
    hi: {
      title: 'घर जैसा आलू मटर',
      description: 'टमाटर-प्याज के खुशबूदार मसाले में बनी स्वादिष्ट आलू और हरी मटर की सब्ज़ी।',
      steps: [
        'तेल गरम कर जीरा चटकाएँ और प्याज, लहसुन, अदरक सुनहरा भूनें।',
        'कटे टमाटर, हल्दी, नमक और गरम मसाला डालकर गाढ़ा मसाला भूनें।',
        'आलू और हरी मटर में आधा कप पानी डालकर ढकें और आलू गलने तक पकाएँ।',
      ],
    },
    gu: {
      title: 'ઘર જેવું બટાકા વટાણાનું શાક',
      description: 'ટામેટા-ડુંગળીના સુગંધિત મસાલામાં બનેલું બટાકા અને લીલા વટાણાનું શાક.',
      steps: [
        'તેલ ગરમ કરી જીરું વઘારો અને ડુંગળી, લસણ, આદુ સોનેરી સાંતળો.',
        'ટામેટા, હળદર, મીઠું અને ગરમ મસાલો ઉમેરી ઘટ્ટ ગ્રેવી બનાવો.',
        'સમારેલા બટાકા, વટાણા અને અડધો કપ પાણી ઉમેરી ઢાંકીને નરમ થાય ત્યાં સુધી પકાવો.',
      ],
    },
    mr: {
      title: 'घरगुती बटाटा वाटाणा भाजी',
      description: 'टोमॅटो-कांद्याच्या खमंग मसाल्यात शिजवलेली बटाटा आणि हिरव्या वाटाण्याची भाजी.',
      steps: [
        'तेल गरम करून जिरे तडतडवा आणि कांदा, लसूण, आलं सोनेरी परता.',
        'टोमॅटो, हळद, मीठ आणि गरम मसाला घालून दाटसर मसाला तयार करा.',
        'बटाटे, वाटाणे आणि अर्धा कप पाणी घालून झाकण ठेवून बटाटे मऊ होईपर्यंत शिजवा.',
      ],
    },
  },
  'peanut-tofu-noodles': {
    hinglish: {
      title: 'Crispy Tofu Peanut Noodles',
      description: 'Kurkura bhuna tofu, noodles, sabziyan aur creamy peanut-soy sauce.',
      steps: [
        'Noodles ubaal kar chhaan lein aur 3 chammach paani bacha lein.',
        'Tel mein tofu ko sab taraf se sunehra kurkura bhunein, phir shimla mirch aur gajar daalein.',
        'Peanut butter, soy sauce, lehsun aur adrak milakar noodles aur tofu ke saath toss karein.',
      ],
    },
    hi: {
      title: 'क्रिस्पी टोफू पीनट नूडल्स',
      description: 'सुनहरे भुने टोफू, रंगीन सब्ज़ियों और क्रीमी पीनट-सोया सॉस वाले नूडल्स।',
      steps: [
        'नूडल्स उबालकर छान लें और 3 चम्मच उबला पानी बचा लें।',
        'तेल में टोफू के टुकड़े सुनहरे कुरकुरे होने तक भूनें, फिर शिमला मिर्च और गाजर डालें।',
        'पीनट बटर, सोया सॉस, लहसुन और अदरक मिलाकर सॉस बनाएँ और सब कुछ टॉस करें।',
      ],
    },
    gu: {
      title: 'ક્રિસ્પી ટોફુ પીનટ નૂડલ્સ',
      description: 'સોનેરી શેકેલા ટોફુ, શાકભાજી અને ક્રીમી પીનટ-સોયા સોસ સાથે નૂડલ્સ.',
      steps: [
        'નૂડલ્સ બાફીને ગાળી લો અને 3 ચમચી પાણી બચાવી રાખો.',
        'તેલમાં ટોફુને બધી બાજુથી સોનેરી ક્રિસ્પી શેકો, પછી કેપ્સિકમ અને ગાજર ઉમેરો.',
        'પીનટ બટર, સોયા સોસ, લસણ અને આદુ મિક્સ કરી બધું એકસાથે ટોસ કરો.',
      ],
    },
    mr: {
      title: 'क्रिस्पी टोफू पीनट नूडल्स',
      description: 'सोनेरी भाजलेले टोफू, भाज्या आणि क्रीमी पीनट-सोया सॉससह नूडल्स.',
      steps: [
        'नूडल्स शिजवून गाळून घ्या आणि 3 चमचे पाणी बाजूला ठेवा.',
        'तेलात टोफू सर्व बाजूंनी कुरकुरीत सोनेरी भाजा, मग ढोबळी मिरची आणि गाजर घाला.',
        'पीनट बटर, सोया सॉस, लसूण आणि आलं फेटून सॉस बनवा आणि सर्व एकत्र करा.',
      ],
    },
  },
  'berry-yogurt-parfait': {
    hinglish: {
      title: 'High-Protein Berry Oat Parfait',
      description: 'Greek yogurt, berries, rolled oats, chia seeds aur kele ki healthy bowl.',
      steps: [
        'Dahi/yogurt mein chia seeds milakar 2 minute rakhein.',
        'Glass ya bowl mein dahi, oats, kela aur berries ki layers banayein.',
        'Upar halka shahad daal kar turant khayein.',
      ],
    },
    hi: {
      title: 'हाई-प्रोटीन बेरी ओट पारफ़े',
      description: 'बेरीज़, ओट्स, चिया सीड्स और केले की परतों वाला मलाईदार दही बाउल।',
      steps: [
        'दही या ग्रीक योगर्ट में चिया सीड्स मिलाकर 2 मिनट रखें।',
        'बाउल में दही, ओट्स, कटा केला और बेरीज़ की परतें लगाएँ।',
        'ऊपर थोड़ा शहद डालें और ताज़ा आनंद लें।',
      ],
    },
    gu: {
      title: 'હાઈ-પ્રોટીન બેરી ઓટ પાર્ફે',
      description: 'દહીં, બેરીઝ, ઓટ્સ, ચિયા સીડ્સ અને કેળાનું પૌષ્ટિક બાઉલ.',
      steps: [
        'દહીંમાં ચિયા સીડ્સ મિક્સ કરી 2 મિનિટ રહેવા દો.',
        'બાઉલમાં દહીં, ઓટ્સ, સમારેલા કેળા અને બેરીઝના થર ગોઠવો.',
        'ઉપર થોડું મધ રેડી તરત માણો.',
      ],
    },
    mr: {
      title: 'हाय-प्रोटीन बेरी ओट पार्फे',
      description: 'दही, बेरी फळे, ओट्स, चिया बिया आणि केळीचा पौष्टिक बाउल.',
      steps: [
        'दह्यात चिया बिया मिसळून 2 मिनिटे ठेवा.',
        'बाऊलमध्ये दही, ओट्स, केळीचे काप आणि बेरी फळांचे थर लावा.',
        'वर थोडे मध घालून लगेच आस्वाद घ्या.',
      ],
    },
  },
  shakshuka: {
    hinglish: {
      title: 'Spiced Tomato Shakshuka',
      description: 'Jeera aur masaledar tamatar-shimla mirch gravy mein poach kiye ande.',
      steps: [
        'Olive oil mein pyaaz, shimla mirch aur lehsun naram hone tak bhunein.',
        'Tamatar, tomato puree, jeera, chili flakes aur namak daal kar gaadha pakayein.',
        'Gravy mein 4 jagah bana kar ande todein, dhak kar safedi set hone tak pakayein.',
        'Taaza dhaniya daal kar pan se hi parosein.',
      ],
    },
    hi: {
      title: 'मसालेदार टमाटर शकशूका',
      description: 'जीरा और शिमला मिर्च वाले टमाटर सॉस में धीमी आँच पर पके हुए अंडे।',
      steps: [
        'ऑलिव ऑयल में प्याज, शिमला मिर्च और लहसुन नरम होने तक भूनें।',
        'टमाटर, टमाटर प्यूरी, जीरा, चिली फ्लेक्स और नमक डालकर गाढ़ा पकाएँ।',
        'सॉस में 4 गड्ढे बनाकर अंडे फोड़ें, ढक दें और अंडों के पकने तक सिंकने दें।',
        'हरे धनिये या पार्सले से सजाकर गरम परोसें।',
      ],
    },
    gu: {
      title: 'મસાલેદાર ટામેટા શકશૂકા',
      description: 'જીરું અને કેપ્સિકમવાળા ટામેટાના સોસમાં પોચ કરેલા ઈંડા.',
      steps: [
        'ઓલિવ ઓઇલમાં ડુંગળી, કેપ્સિકમ અને લસણ નરમ થાય ત્યાં સુધી સાંતળો.',
        'ટામેટા, ટામેટા પ્યુરી, જીરું, ચિલી ફ્લેક્સ અને મીઠું ઉમેરી ઘટ્ટ પકાવો.',
        'ગ્રેવીમાં 4 જગ્યા બનાવી ઈંડા ફોડો અને ઢાંકીને પાકવા દો.',
        'તાજી કોથમીરથી સજાવી ગરમાગરમ પીરસો.',
      ],
    },
    mr: {
      title: 'मसालेदार टोमॅटो शकशूका',
      description: 'जिरे आणि ढोबळी मिरचीच्या टोमॅटो सॉसमध्ये शिजवलेली अंडी.',
      steps: [
        'ऑलिव्ह ऑइलमध्ये कांदा, ढोबळी मिरची आणि लसूण मऊ होईपर्यंत परता.',
        'टोमॅटो, टोमॅटो प्युरी, जिरे, चिली फ्लेक्स आणि मीठ घालून दाट शिजवा.',
        'सॉसमध्ये 4 खाचा करून अंडी फोडा, झाकण ठेवून शिजू द्या.',
        'ताज्या कोथिंबीरीने सजवून गरम सर्व्ह करा.',
      ],
    },
  },
  'sweet-potato-bean-bowl': {
    hinglish: {
      title: 'Roasted Sweet Potato & Black Bean Bowl',
      description: 'Jeera-bhune shakarkand, black beans, palak, avocado aur nimbu ka bowl.',
      steps: [
        'Shakarkand ko olive oil, jeera aur namak ke saath sunehra naram hone tak bhunein.',
        'Pan mein beans garam karein aur palak ko halka naram karein.',
        'Bowl mein shakarkand, beans, palak, avocado aur nimbu ras sajayein.',
      ],
    },
    hi: {
      title: 'रोस्टेड शकरकंद और बीन बाउल',
      description: 'जीरा-भुने शकरकंद, ब्लैक बीन्स, बेबी पालक, एवोकाडो और ताज़ा नींबू बाउल।',
      steps: [
        'शकरकंद के टुकड़ों को ऑलिव ऑयल, जीरा और नमक के साथ सुनहरा व नरम भूनें।',
        'पैन में बीन्स गरम करें और पालक को हल्का नरम कर लें।',
        'बाउल में शकरकंद, बीन्स, पालक, एवोकाडो और नींबू का रस डालकर सजाएँ।',
      ],
    },
    gu: {
      title: 'રોસ્ટેડ શક્કરિયા અને બીન બાઉલ',
      description: 'જીરામાં શેકેલા શક્કરિયા, બ્લેક બીન્સ, પાલક, એવોકાડો અને લીંબુનો બાઉલ.',
      steps: [
        'શક્કરિયાને ઓલિવ ઓઇલ, જીરું અને મીઠા સાથે સોનેરી અને નરમ શેકો.',
        'પેનમાં બીન્સ ગરમ કરો અને પાલકને હળવી નરમ કરો.',
        'બાઉલમાં શક્કરિયા, બીન્સ, પાલક, એવોકાડો અને લીંબુનો રસ ગોઠવો.',
      ],
    },
    mr: {
      title: 'रोस्टेड रताळे आणि बीन बाउल',
      description: 'जिऱ्यात भाजलेली रताळी, ब्लॅक बीन्स, पालक, अ‍ॅव्होकॅडो आणि लिंबाचा बाउल.',
      steps: [
        'रताळ्याचे तुकडे ऑलिव्ह ऑइल, जिरे आणि मीठासोबत सोनेरी व मऊ भाजा.',
        'पॅनमध्ये बीन्स गरम करा आणि पालक हलका वाफवून घ्या.',
        'बाउलमध्ये रताळी, बीन्स, पालक, अ‍ॅव्होकॅडो आणि लिंबाचा रस घालून सर्व्ह करा.',
      ],
    },
  },
  'egg-fried-rice': {
    hinglish: {
      title: 'Quick 15-Minute Egg Fried Rice',
      description: 'Tez aanch par ande, matar, gajar, lehsun aur soy sauce wale fried rice.',
      steps: [
        'Garam wok mein andon ko halka scramble karke alag nikal lein.',
        'Tez aanch par lehsun, pyaaz, gajar aur matar 3 minute bhunein.',
        'Thanda chawal, soy sauce, kali mirch aur ande milakar 3 minute tez toss karein.',
      ],
    },
    hi: {
      title: 'झटपट 15-मिनट एग फ्राइड राइस',
      description: 'अंडे, मटर, गाजर, लहसुन और सोया सॉस के साथ तेज़ आँच पर बने फ्राइड राइस।',
      steps: [
        'गरम कड़ाही में अंडों को हल्का भूनकर अलग निकाल लें।',
        'तेज़ आँच पर लहसुन, प्याज, गाजर और मटर 3 मिनट तक भूनें।',
        'चावल, सोया सॉस, काली मिर्च और भुने अंडे डालकर 3 मिनट तेज़ी से मिलाएँ।',
      ],
    },
    gu: {
      title: 'ઝટપટ 15-મિનિટ એગ ફ્રાઇડ રાઇસ',
      description: 'ઈંડા, વટાણા, ગાજર, લસણ અને સોયા સોસ સાથે તેજ તાપે બનેલા ફ્રાઇડ રાઇસ.',
      steps: [
        'ગરમ કડાઈમાં ઈંડાની ભુર્જી બનાવી અલગ કાઢી લો.',
        'તેજ તાપે લસણ, ડુંગળી, ગાજર અને વટાણા 3 મિનિટ સાંતળો.',
        'ભાત, સોયા સોસ, કાળા મરી અને ઈંડા ઉમેરી 3 મિનિટ ઝડપથી ટોસ કરો.',
      ],
    },
    mr: {
      title: 'झटपट 15-मिनिट एग फ्राइड राईस',
      description: 'अंडी, वाटाणे, गाजर, लसूण आणि सोया सॉससह मोठ्या आचेवर बनवलेला फ्राइड राईस.',
      steps: [
        'गरम कढईत अंडी हलकी परतून बाजूला काढा.',
        'मोठ्या आचेवर लसूण, कांदा, गाजर आणि वाटाणे 3 मिनिटे परता.',
        'भात, सोया सॉस, काळी मिरी आणि अंडी घालून 3 मिनिटे झटपट टॉस करा.',
      ],
    },
  },
  'royal-paneer-makhani': {
    hinglish: {
      title: 'Royal Paneer Makhani Feast',
      description: 'Birthday aur family dinner ke liye khas — makhmali tamatar-makkhan gravy aur paneer.',
      steps: [
        'Tamatar, pyaaz, lehsun aur adrak ko aadhe makkhan mein naram pakakar smooth pees lein.',
        'Puree ko baaki makkhan, garam masala, namak aur shahad ke saath 6 minute pakayein.',
        'Paneer aur cream milayein, hara dhaniya daal kar roti ya chawal ke saath parosein.',
      ],
    },
    hi: {
      title: 'रॉयल पनीर मखनी दावत',
      description: 'जन्मदिन और खास पारिवारिक डिनर के लिए मखमली टमाटर-मक्खन ग्रेवी और पनीर।',
      steps: [
        'टमाटर, प्याज, लहसुन और अदरक को आधे मक्खन में नरम पकाकर चिकना पीस लें।',
        'प्यूरी को बचे मक्खन, गरम मसाला, नमक और थोड़े शहद के साथ 6 मिनट पकाएँ।',
        'पनीर और क्रीम मिलाएँ, हरे धनिये से सजाकर रोटी या चावल के साथ परोसें।',
      ],
    },
    gu: {
      title: 'રોયલ પનીર મખની મિજબાની',
      description: 'જન્મદિવસ અને ખાસ પરિવારના ડિનર માટે મુલાયમ ટામેટા-માખણ ગ્રેવી અને પનીર.',
      steps: [
        'ટામેટા, ડુંગળી, લસણ અને આદુને અડધા માખણમાં નરમ પકાવી મુલાયમ પીસી લો.',
        'પ્યુરીને બાકીના માખણ, ગરમ મસાલો, મીઠું અને મધ સાથે 6 મિનિટ પકાવો.',
        'પનીર અને ક્રીમ ઉમેરી કોથમીરથી સજાવી રોટલી કે ભાત સાથે પીરસો.',
      ],
    },
    mr: {
      title: 'रॉयल पनीर मखनी मेजवानी',
      description: 'वाढदिवस आणि खास कौटुंबिक जेवणासाठी मऊ टोमॅटो-लोणी ग्रेव्ही आणि पनीर.',
      steps: [
        'टोमॅटो, कांदा, लसूण आणि आलं अर्ध्या लोण्यात मऊ शिजवून गुळगुळीत वाटून घ्या.',
        'प्युरी उरलेले लोणी, गरम मसाला, मीठ आणि मधासोबत 6 मिनिटे शिजवा.',
        'पनीर आणि क्रीम मिसळा, कोथिंबीरीने सजवून रोटी किंवा भातासोबत सर्व्ह करा.',
      ],
    },
  },
  'festive-veg-biryani': {
    hinglish: {
      title: 'Festive Vegetable Dum Biryani',
      description: 'Tyohar aur dawat ke liye khushboodar basmati chawal, sabziyan, dahi aur birista biryani.',
      steps: [
        'Pyaaz ko makkhan/ghee mein sunehra kurkura bhunein aur aadha garnish ke liye alag rakhein.',
        'Jeera, lehsun, adrak, aloo, gajar, matar, dahi, garam masala aur namak 6 minute pakayein.',
        'Upar basmati chawal, bhuna pyaaz aur dhaniya lagakar dhak kar 10 minute dum dein.',
      ],
    },
    hi: {
      title: 'उत्सव वेजिटेबल दम बिरयानी',
      description: 'त्योहार और दावत के लिए खुशबूदार बासमती चावल, मसालेदार सब्ज़ियों और दही की बिरयानी।',
      steps: [
        'कटे प्याज को घी/मक्खन में सुनहरा कुरकुरा भूनें और आधा सजावट के लिए निकाल लें।',
        'जीरा, लहसुन, अदरक, आलू, गाजर, मटर, दही, गरम मसाला और नमक 6 मिनट पकाएँ।',
        'ऊपर बासमती चावल, भुने प्याज और धनिया की परत लगाकर ढकें और 10 मिनट दम पर पकाएँ।',
      ],
    },
    gu: {
      title: 'ઉત્સવ વેજિટેબલ દમ બિરયાની',
      description: 'તહેવાર અને મિજબાની માટે સુગંધિત બાસમતી ભાત, શાકભાજી અને દહીંની દમ બિરયાની.',
      steps: [
        'સમારેલી ડુંગળીને ઘી કે માખણમાં સોનેરી ક્રિસ્પી તળી અડધી સજાવટ માટે કાઢી લો.',
        'જીરું, લસણ, આદુ, બટાકા, ગાજર, વટાણા, દહીં, ગરમ મસાલો અને મીઠું 6 મિનિટ પકાવો.',
        'ઉપર બાસમતી ભાત, તળેલી ડુંગળી અને કોથમીર પાથરી ઢાંકીને 10 મિનિટ દમ આપો.',
      ],
    },
    mr: {
      title: 'सणासुदीची व्हेज दम बिर्याणी',
      description: 'सण आणि मेजवानीसाठी सुवासिक बासमती तांदूळ, मसालेदार भाज्या आणि दह्याची दम बिर्याणी.',
      steps: [
        'चिरलेला कांदा तूप किंवा लोण्यात सोनेरी कुरकुरीत तळून अर्धा सजावटीसाठी बाजूला ठेवा.',
        'जिरे, लसूण, आलं, बटाटा, गाजर, वाटाणे, दही, गरम मसाला आणि मीठ 6 मिनिटे शिजवा.',
        'वर बासमती भात, तळलेला कांदा आणि कोथिंबीर लावून घट्ट झाकून 10 मिनिटे दम द्या.',
      ],
    },
  },
  'herb-garlic-roast-chicken': {
    hinglish: {
      title: 'Herb Garlic Skillet Chicken Feast',
      description: 'Special dinner ke liye makkhan-lehsun-herbs mein bhuna chicken, aloo aur gajar.',
      steps: [
        'Chicken par namak, kali mirch, oregano aur olive oil lagakar dono taraf sunehra sek lein.',
        'Aloo, gajar aur lehsun daal kar dhak kar naram hone tak pakayein.',
        'Makkhan, nimbu ras aur parsley milakar 3 minute rest karke parosein.',
      ],
    },
    hi: {
      title: 'हर्ब गार्लिक रोस्ट चिकन दावत',
      description: 'विशेष डिनर के लिए मक्खन-लहसुन-हर्ब्स और आलू-गाजर के साथ भुना हुआ चिकन।',
      steps: [
        'चिकन पर नमक, काली मिर्च, ओरेगैनो और तेल लगाकर दोनों तरफ से सुनहरा भूनें।',
        'आलू, गाजर और लहसुन चारों ओर डालकर ढकें और नरम होने तक पकाएँ।',
        'मक्खन, नींबू का रस और पार्सले डालकर ग्लेज़ करें और 3 मिनट रखकर परोसें।',
      ],
    },
    gu: {
      title: 'હર્બ ગાર્લિક રોસ્ટ ચિકન મિજબાની',
      description: 'ખાસ ડિનર માટે માખણ-લસણ-હર્બ્સ અને બટાકા-ગાજર સાથે શેકેલું ચિકન.',
      steps: [
        'ચિકન પર મીઠું, કાળા મરી, ઓરેગાનો અને તેલ લગાવી બંને બાજુ સોનેરી શેકો.',
        'બટાકા, ગાજર અને લસણ ઉમેરી ઢાંકીને નરમ થાય ત્યાં સુધી પકાવો.',
        'માખણ, લીંબુનો રસ અને પાર્સલે ઉમેરી 3 મિનિટ પછી પીરસો.',
      ],
    },
    mr: {
      title: 'हर्ब गार्लिक रोस्ट चिकन मेजवानी',
      description: 'खास जेवणासाठी लोणी-लसूण-हर्ब्स आणि बटाटा-गाजरासोबत भाजलेले चिकन.',
      steps: [
        'चिकनला मीठ, काळी मिरी, ऑरेगॅनो आणि तेल लावून दोन्ही बाजूंनी सोनेरी भाजा.',
        'बटाटे, गाजर आणि लसूण घालून झाकण ठेवून मऊ होईपर्यंत शिजवा.',
        'लोणी, लिंबाचा रस आणि पार्सले घालून 3 मिनिटे मुरवून सर्व्ह करा.',
      ],
    },
  },
  'celebration-berry-oat-bake': {
    hinglish: {
      title: 'Celebration Berry Banana Skillet Cake',
      description: 'Bina ande ka pure veg birthday cake — oats, kela, berries aur shahad ke saath.',
      steps: [
        'Pakke kele mash karke doodh, shahad aur oats ke saath phent lein.',
        'Zyadatar berries milakar makkhan lage pan ya dish mein daalein.',
        'Dheemi aanch par sunehra aur set hone tak pakayein; upar baaki berries sajayein.',
      ],
    },
    hi: {
      title: 'सेलिब्रेशन बेरी बनाना केक',
      description: 'बिना अंडे का शुद्ध शाकाहारी जन्मदिन केक — ओट्स, केला, बेरीज़ और शहद के साथ।',
      steps: [
        'पके केलों को मसलकर दूध, शहद और ओट्स के साथ अच्छी तरह मिलाएँ।',
        'अधिकांश बेरीज़ मिलाकर मक्खन लगे पैन या बेकिंग डिश में डालें।',
        'धीमी आँच पर या ओवन में सुनहरा व सेट होने तक पकाएँ; ऊपर बची बेरीज़ सजाएँ।',
      ],
    },
    gu: {
      title: 'સેલિબ્રેશન બેરી બનાના કેક',
      description: 'ઈંડા વગરની શુદ્ધ શાકાહારી જન્મદિવસ કેક — ઓટ્સ, કેળા, બેરીઝ અને મધ સાથે.',
      steps: [
        'પાકા કેળા મેશ કરી દૂધ, મધ અને ઓટ્સ સાથે મિક્સ કરો.',
        'મોટાભાગની બેરીઝ ઉમેરી માખણ લગાવેલા પેનમાં રેડો.',
        'ધીમા તાપે સોનેરી અને સેટ થાય ત્યાં સુધી પકાવો; ઉપર બાકીની બેરીઝ સજાવો.',
      ],
    },
    mr: {
      title: 'सेलिब्रेशन बेरी बनाना केक',
      description: 'अंड्याशिवाय शुद्ध शाकाहारी वाढदिवसाचा केक — ओट्स, केळी, बेरी आणि मधासह.',
      steps: [
        'पिकलेली केळी कुस्करून दूध, मध आणि ओट्ससोबत फेटा.',
        'बहुतांश बेरी फळे घालून लोणी लावलेल्या पॅनमध्ये ओता.',
        'मंद आचेवर सोनेरी व सेट होईपर्यंत भाजा; वर उरलेल्या बेरी सजवा.',
      ],
    },
  },
};

export function getLocalizedRecipe(recipe: Recipe, lang: AppLanguage | undefined): Recipe {
  if (!lang || lang === 'en') {
    return recipe;
  }
  const translated = RECIPE_TRANSLATIONS[recipe.id]?.[lang];
  const localizedIngredients = recipe.ingredients.map((ing) => ({
    ...ing,
    name: getIngredientName(ing.ingredientId, lang, ing.name),
    unit: getUnitLabel(ing.unit, lang),
  }));

  if (!translated) {
    return {
      ...recipe,
      cuisine: getCuisineLabel(recipe.cuisine, lang),
      ingredients: localizedIngredients,
    };
  }

  return {
    ...recipe,
    title: translated.title,
    description: translated.description,
    cuisine: getCuisineLabel(recipe.cuisine, lang),
    ingredients: localizedIngredients,
    steps: recipe.steps.map((step, idx) => ({
      ...step,
      instruction: translated.steps[idx] ?? step.instruction,
    })),
  };
}

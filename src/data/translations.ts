import { LanguageCode, SchemeCategory, EligibilityStatus } from './schemes';

export const UI_TEXT: Record<
  LanguageCode,
  {
    brand: string;
    navSchemes: string;
    navEligibility: string;
    navDocuments: string;
    navCenters: string;
    navAction: string;
    helpline: string;
    audioReady: string;
    heroSeal: string;
    heroTitle: string;
    heroSubtitle: string;
    heroCta: string;
    heroListen: string;
    heroListenScript: string;
    searchPlaceholder: string;
    voiceSearchBtn: string;
    voiceListening: string;
    categories: Record<SchemeCategory, string>;
    statusLabels: Record<EligibilityStatus, string>;
    listenBtn: string;
    stopBtn: string;
    viewDetailsBtn: string;
    noResults: string;
    clearFilters: string;
    eligibilityTitle: string;
    eligibilitySubtitle: string;
    stepOf: string;
    backBtn: string;
    nextBtn: string;
    finishBtn: string;
    restartBtn: string;
    liveLedgerTitle: string;
    estimatedAnnual: string;
    perYear: string;
    qualifiesLabel: string;
    needsActionLabel: string;
    documentsTitle: string;
    documentsReady: string;
    whereToObtain: string;
    printSummary: string;
    downloadChecklist: string;
    trackerTitle: string;
    trackerPlaceholder: string;
    trackBtn: string;
    sampleIdsLabel: string;
    centersTitle: string;
    allDistricts: string;
    voiceDrawerTitle: string;
    voiceDrawerSubtitle: string;
    speakPrompt: string;
    quickQueriesLabel: string;
  }
> = {
  en: {
    brand: 'Scheme Saathi',
    navSchemes: 'Schemes',
    navEligibility: 'Eligibility',
    navDocuments: 'Documents',
    navCenters: 'Help Centers',
    navAction: 'Check Eligibility',
    helpline: 'Helpline numbers: see each scheme’s official website',
    audioReady: 'Audio Guide in 3 Languages',
    heroSeal: 'Independent guide to public scheme information',
    heroTitle: 'Public welfare entitlements, explained clearly in your language.',
    heroSubtitle:
      'Discover schemes your household qualifies for, listen to plain-spoken breakdowns in English, Hindi, or Marathi, and prepare exact documents without middlemen.',
    heroCta: 'Start Guided Eligibility Check',
    heroListen: 'Listen to Overview',
    heroListenScript:
      'Welcome to Scheme Saathi, your public welfare navigator. Browse farmer, housing, women, and senior citizen schemes, or tap Start Guided Eligibility Check to see benefits your family qualifies for.',
    searchPlaceholder: 'Search by scheme, crop, home, pension, or speak...',
    voiceSearchBtn: 'Speak Query',
    voiceListening: 'Listening...',
    categories: {
      all: 'All Schemes',
      farmers: 'Farmers',
      housing: 'Housing & Water',
      women: 'Women & Family',
      seniors: 'Senior Citizens',
    },
    statusLabels: {
      eligible: 'Eligible',
      review: 'Under Review',
      action: 'Action Needed',
    },
    listenBtn: 'Listen',
    stopBtn: 'Stop Audio',
    viewDetailsBtn: 'Criteria & Documents',
    noResults: 'No matching schemes found for your current search.',
    clearFilters: 'Show All Schemes',
    eligibilityTitle: 'Guided Household Eligibility Check',
    eligibilitySubtitle:
      'Answer five simple questions to see every scheme your family qualifies for, with clear reasons for each decision.',
    stepOf: 'Question',
    backBtn: 'Previous',
    nextBtn: 'Next Question',
    finishBtn: 'View Full Eligibility Report',
    restartBtn: 'Start Over',
    liveLedgerTitle: 'Live Matched Entitlements',
    estimatedAnnual: 'Estimated Yearly Household Support',
    perYear: '/ year',
    qualifiesLabel: 'Matches household profile',
    needsActionLabel: 'Check extra requirement',
    documentsTitle: 'Required Documents & Criteria',
    documentsReady: 'Documents Ready',
    whereToObtain: 'Where to obtain locally',
    printSummary: 'Print Checklist',
    downloadChecklist: 'Save Text Guide',
    trackerTitle: 'Application Status Tracker',
    trackerPlaceholder: 'Enter Reference ID (e.g. MH-2026-8419)',
    trackBtn: 'Check Status',
    sampleIdsLabel: 'Try sample reference IDs:',
    centersTitle: 'Local Gram Seva & Facilitation Centers',
    allDistricts: 'All Districts',
    voiceDrawerTitle: 'Voice Assistant & Audio Reader',
    voiceDrawerSubtitle: 'Tap the microphone to search by voice, or choose a spoken sample below.',
    speakPrompt: 'Tap to Speak',
    quickQueriesLabel: 'Common spoken requests',
  },
  hi: {
    brand: 'Scheme Saathi',
    navSchemes: 'योजनाएं',
    navEligibility: 'पात्रता जांच',
    navDocuments: 'दस्तावेज़',
    navCenters: 'सहायता केंद्र',
    navAction: 'पात्रता जांचें',
    helpline: 'हेल्पलाइन नंबर: हर योजना की आधिकारिक वेबसाइट देखें',
    audioReady: '3 भाषाओं में ऑडियो सहायता',
    heroSeal: 'सार्वजनिक योजना जानकारी का स्वतंत्र मार्गदर्शक',
    heroTitle: 'सरकारी कल्याण योजनाएं, आपकी अपनी भाषा में सरल और स्पष्ट।',
    heroSubtitle:
      'जानें कि आपका परिवार किन योजनाओं के लिए पात्र है, हिंदी या मराठी में ऑडियो सुनें, और बिना किसी बिचौलिये के सही दस्तावेज़ तैयार करें।',
    heroCta: 'पात्रता जांच शुरू करें',
    heroListen: 'परिचय सुनें',
    heroListenScript:
      'स्कीम साथी कल्याण मार्गदर्शक में आपका स्वागत है। यहां आप किसान, आवास, महिला और वरिष्ठ नागरिक योजनाओं की जानकारी सुन सकते हैं और अपने परिवार की पात्रता जांच सकते हैं।',
    searchPlaceholder: 'योजना, किसान, घर, पेंशन खोजें या बोलकर पूछें...',
    voiceSearchBtn: 'बोलकर खोजें',
    voiceListening: 'सुन रहे हैं...',
    categories: {
      all: 'सभी योजनाएं',
      farmers: 'किसान',
      housing: 'आवास और जल',
      women: 'महिला एवं परिवार',
      seniors: 'वरिष्ठ नागरिक',
    },
    statusLabels: {
      eligible: 'पात्र',
      review: 'समीक्षाधीन',
      action: 'दस्तावेज़ आवश्यक',
    },
    listenBtn: 'सुनें',
    stopBtn: 'रोकें',
    viewDetailsBtn: 'नियम व दस्तावेज़ देखें',
    noResults: 'आपकी खोज के अनुसार कोई योजना नहीं मिली।',
    clearFilters: 'सभी योजनाएं दिखाएं',
    eligibilityTitle: 'सरल पारिवारिक पात्रता जांच',
    eligibilitySubtitle:
      'पांच आसान सवालों के जवाब दें और स्पष्ट कारणों के साथ जानें कि आपका परिवार किन योजनाओं का लाभ ले सकता है।',
    stepOf: 'प्रश्न',
    backBtn: 'पिछला',
    nextBtn: 'अगला प्रश्न',
    finishBtn: 'पूरा पात्रता परिणाम देखें',
    restartBtn: 'फिर से शुरू करें',
    liveLedgerTitle: 'आपके परिवार के लिए संभावित लाभ',
    estimatedAnnual: 'अनुमानित वार्षिक पारिवारिक सहायता',
    perYear: '/ वर्ष',
    qualifiesLabel: 'परिवार की जानकारी से मेल खाता है',
    needsActionLabel: 'अतिरिक्त शर्त जांचें',
    documentsTitle: 'आवश्यक दस्तावेज़ एवं पात्रता नियम',
    documentsReady: 'दस्तावेज़ तैयार',
    whereToObtain: 'स्थानीय रूप से कहां बनवाएं',
    printSummary: 'सूची प्रिंट करें',
    downloadChecklist: 'दस्तावेज़ सूची सेव करें',
    trackerTitle: 'आवेदन स्थिति जांचें',
    trackerPlaceholder: 'आवेदन संख्या दर्ज करें (जैसे MH-2026-8419)',
    trackBtn: 'स्थिति देखें',
    sampleIdsLabel: 'उदाहरण आवेदन संख्या चुनें:',
    centersTitle: 'नजदीकी ग्राम सेवा एवं सहायता केंद्र',
    allDistricts: 'सभी जिले',
    voiceDrawerTitle: 'आवाज़ एवं ऑडियो सहायक',
    voiceDrawerSubtitle: 'बोलकर योजना खोजने के लिए माइक दबाएं या नीचे दिए विकल्प चुनें।',
    speakPrompt: 'बोलने के लिए दबाएं',
    quickQueriesLabel: 'सामान्य बोलचाल के प्रश्न',
  },
  mr: {
    brand: 'Scheme Saathi',
    navSchemes: 'योजना',
    navEligibility: 'पात्रता तपासणी',
    navDocuments: 'कागदपत्रे',
    navCenters: 'मदत केंद्रे',
    navAction: 'पात्रता तपासा',
    helpline: 'हेल्पलाइन क्रमांक: प्रत्येक योजनेची अधिकृत वेबसाइट पाहा',
    audioReady: '३ भाषांमध्ये ऑडिओ मदत',
    heroSeal: 'सार्वजनिक योजना माहितीचा स्वतंत्र मार्गदर्शक',
    heroTitle: 'शासकीय कल्याण योजना, तुमच्या स्वतःच्या भाषेत सोप्या शब्दांत.',
    heroSubtitle:
      'तुमचे कुटुंब कोणत्या योजनांसाठी पात्र आहे ते तपासा, मराठी किंवा हिंदीत ऑडिओ स्पष्टीकरण ऐका आणि मध्यस्थांशिवाय आवश्यक कागदपत्रे तयार ठेवा.',
    heroCta: 'पात्रता तपासणी सुरू करा',
    heroListen: 'माहिती ऐका',
    heroListenScript:
      'स्कीम साथी कल्याण मार्गदर्शकामध्ये आपले स्वागत आहे. येथे तुम्ही शेतकरी, घरकुल, महिला आणि ज्येष्ठ नागरिक योजनांची माहिती ऐकू शकता आणि आपल्या कुटुंबाची पात्रता तपासू शकता.',
    searchPlaceholder: 'योजना, शेती, घरकुल, पेन्शन शोधा किंवा बोलून विचारा...',
    voiceSearchBtn: 'बोलून शोधा',
    voiceListening: 'ऐकत आहोत...',
    categories: {
      all: 'सर्व योजना',
      farmers: 'शेतकरी',
      housing: 'घरकुल व पाणी',
      women: 'महिला व कुटुंब',
      seniors: 'ज्येष्ठ नागरिक',
    },
    statusLabels: {
      eligible: 'पात्र',
      review: 'तपासणी सुरू',
      action: 'कृती आवश्यक',
    },
    listenBtn: 'ऐका',
    stopBtn: 'थांबवा',
    viewDetailsBtn: 'निकष व कागदपत्रे',
    noResults: 'तुमच्या शोधानुसार कोणतीही योजना आढळली नाही.',
    clearFilters: 'सर्व योजना दाखवा',
    eligibilityTitle: 'मार्गदर्शित कुटुंब पात्रता तपासणी',
    eligibilitySubtitle:
      'पाच सोप्या प्रश्नांची उत्तरे द्या आणि प्रत्येक योजनेच्या स्पष्ट कारणासह तुमची पात्रता जाणून घ्या.',
    stepOf: 'प्रश्न',
    backBtn: 'मागे',
    nextBtn: 'पुढील प्रश्न',
    finishBtn: 'संपूर्ण पात्रता अहवाल पहा',
    restartBtn: 'पुन्हा सुरू करा',
    liveLedgerTitle: 'जुळणाऱ्या शासकीय योजना',
    estimatedAnnual: 'अंदाजे वार्षिक कौटुंबिक लाभ',
    perYear: '/ वर्ष',
    qualifiesLabel: 'तुमच्या माहितीशी जुळते',
    needsActionLabel: 'अतिरिक्त अट तपासा',
    documentsTitle: 'आवश्यक कागदपत्रे व पात्रता निकष',
    documentsReady: 'कागदपत्रे तयार',
    whereToObtain: 'स्थानिक कार्यालयातून कुठे मिळेल',
    printSummary: 'यादी प्रिंट करा',
    downloadChecklist: 'कागदपत्र यादी सेव्ह करा',
    trackerTitle: 'अर्ज स्थिती तपासा',
    trackerPlaceholder: 'अर्ज क्रमांक टाका (उदा. MH-2026-8419)',
    trackBtn: 'स्थिती पहा',
    sampleIdsLabel: 'नमुना अर्ज क्रमांक निवडा:',
    centersTitle: 'जवळची ग्रामसेवा व नागरी सुविधा केंद्रे',
    allDistricts: 'सर्व जिल्हे',
    voiceDrawerTitle: 'आवाज व ऑडिओ सहाय्यक',
    voiceDrawerSubtitle: 'बोलून योजना शोधण्यासाठी माईक दाबा किंवा खालील पर्याय निवडा.',
    speakPrompt: 'बोलण्यासाठी दाबा',
    quickQueriesLabel: 'नेहमीचे बोलले जाणारे प्रश्न',
  },
};

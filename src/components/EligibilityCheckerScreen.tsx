import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
  MessageSquareText,
  RotateCcw,
} from 'lucide-react';
import { Mic, MicOff } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import {
  LanguageCode,
  WELFARE_SCHEMES,
  WelfareScheme,
} from '../data/schemes';
import {
  DEFAULT_ANSWERS,
  evaluateHouseholdEligibility,
  type EligibilityAnswers,
} from '../../shared/eligibility';
import { UI_TEXT } from '../data/translations';
import type { VoiceState } from '../hooks/useSpeechAudio';
import { ListenButton } from './ListenButton';
import { TrustSeal } from './TrustSeal';

interface EligibilityCheckerScreenProps {
  language: LanguageCode;
  activeAudioId: string | null;
  onToggleAudio: (id: string, text: string) => void;
  onSelectScheme: (schemeId: string) => void;
  onStartVoiceCapture: (onResult: (spokenText: string) => void) => void;
  voiceState: VoiceState;
  interimTranscript: string;
  voiceNote: string | null;
}

interface QuestionStep {
  key: keyof EligibilityAnswers;
  question: Record<LanguageCode, string>;
  audioPrompt: Record<LanguageCode, string>;
  options: {
    value: string;
    label: Record<LanguageCode, string>;
    helper: Record<LanguageCode, string>;
  }[];
}

const QUESTIONS: QuestionStep[] = [
  {
    key: 'gender',
    question: {
      en: 'Who is applying?',
      hi: 'आवेदन कौन कर रहा है?',
      mr: 'अर्ज कोण करत आहे?',
    },
    audioPrompt: {
      en: 'Who is applying? A woman, a man, or other.',
      hi: 'आवेदन कौन कर रहा है? महिला, पुरुष, या अन्य।',
      mr: 'अर्ज कोण करत आहे? महिला, पुरुष किंवा इतर.',
    },
    options: [
      {
        value: 'woman',
        label: { en: 'Woman', hi: 'महिला', mr: 'महिला' },
        helper: {
          en: 'Some schemes, like the monthly women’s support, are for women applicants',
          hi: 'कुछ योजनाएं, जैसे मासिक महिला सहायता, केवल महिलाओं के लिए हैं',
          mr: 'काही योजना, जसे मासिक महिला मदत, फक्त महिलांसाठी आहेत',
        },
      },
      {
        value: 'man',
        label: { en: 'Man', hi: 'पुरुष', mr: 'पुरुष' },
        helper: {
          en: 'Farmer, housing, pension and water schemes are open to men too',
          hi: 'किसान, आवास, पेंशन और जल योजनाएं पुरुषों के लिए भी हैं',
          mr: 'शेतकरी, घरकुल, पेन्शन व पाणी योजना पुरुषांसाठीही आहेत',
        },
      },
      {
        value: 'other',
        label: {
          en: 'Other / prefer not to say',
          hi: 'अन्य / बताना नहीं चाहते',
          mr: 'इतर / सांगू इच्छित नाही',
        },
        helper: {
          en: 'You can still check every scheme that is not women-only',
          hi: 'महिला-विशेष के अलावा सभी योजनाएं जांची जा सकती हैं',
          mr: 'फक्त महिलांसाठीच्या वगळता सर्व योजना तपासता येतील',
        },
      },
    ],
  },
  {
    key: 'ageGroup',
    question: {
      en: 'What is the applicant’s age?',
      hi: 'आवेदक की आयु कितनी है?',
      mr: 'अर्जदाराचे वय किती आहे?',
    },
    audioPrompt: {
      en: 'What is the applicant’s age? Under twenty-one, twenty-one to sixty-four, or sixty-five and above.',
      hi: 'आवेदक की आयु कितनी है? 21 से कम, 21 से 64 वर्ष, या 65 वर्ष और उससे अधिक।',
      mr: 'अर्जदाराचे वय किती आहे? २१ पेक्षा कमी, २१ ते ६४ वर्षे, किंवा ६५ वर्षे आणि त्यावर.',
    },
    options: [
      {
        value: 'under21',
        label: { en: 'Under 21 years', hi: '21 वर्ष से कम', mr: '२१ वर्षांपेक्षा कमी' },
        helper: {
          en: 'Most monthly support schemes start at age 21',
          hi: 'अधिकांश मासिक सहायता योजनाएं 21 वर्ष से शुरू होती हैं',
          mr: 'बहुतांश मासिक मदत योजना २१ वर्षांपासून सुरू होतात',
        },
      },
      {
        value: '21to64',
        label: { en: '21 to 64 years', hi: '21 से 64 वर्ष', mr: '२१ ते ६४ वर्षे' },
        helper: {
          en: 'Working-age adult',
          hi: 'कामकाजी आयु का वयस्क',
          mr: 'कामकरी वयाचा प्रौढ',
        },
      },
      {
        value: '65plus',
        label: { en: '65 years or above', hi: '65 वर्ष या अधिक', mr: '६५ वर्षे किंवा अधिक' },
        helper: {
          en: 'Senior pension schemes apply from 65',
          hi: 'वरिष्ठ पेंशन योजनाएं 65 वर्ष से लागू',
          mr: 'ज्येष्ठ पेन्शन योजना ६५ वर्षांपासून लागू',
        },
      },
    ],
  },
  {
    key: 'occupation',
    question: {
      en: 'What is the main livelihood of the household?',
      hi: 'परिवार की मुख्य आजीविका क्या है?',
      mr: 'कुटुंबाची मुख्य उपजीविका कोणती आहे?',
    },
    audioPrompt: {
      en: 'What is the main livelihood of your household? Farming, rural wage or artisan work, or something else.',
      hi: 'आपके परिवार की मुख्य आजीविका क्या है? खेती, ग्रामीण मजदूरी या कारीगरी, या कुछ और।',
      mr: 'तुमच्या कुटुंबाची मुख्य उपजीविका काय आहे? शेती, ग्रामीण मजुरी किंवा कारागिरी, किंवा इतर.',
    },
    options: [
      {
        value: 'farmer',
        label: { en: 'Cultivator / Farmer', hi: 'किसान / खेतीहर', mr: 'शेतकरी / भूधारक' },
        helper: {
          en: 'Primary livelihood comes from agricultural land or tenancy',
          hi: 'मुख्य आजीविका कृषि भूमि या खेती से जुड़ी है',
          mr: 'मुख्य उपजीविका शेतीवर अवलंबून आहे',
        },
      },
      {
        value: 'wage',
        label: {
          en: 'Rural Labour / Artisan Family',
          hi: 'ग्रामीण श्रमिक / कारीगर परिवार',
          mr: 'ग्रामीण कामगार / कारागीर कुटुंब',
        },
        helper: {
          en: 'Daily wage or non-farm rural household seeking housing & water',
          hi: 'दैनिक मजदूरी या ग्रामीण आवास व नल जल योजना के लिए',
          mr: 'रोजंदारी कामगार किंवा घरकुल व नळ जोडणीसाठी',
        },
      },
      {
        value: 'other',
        label: {
          en: 'Other (job, business, homemaker, retired)',
          hi: 'अन्य (नौकरी, व्यवसाय, गृहिणी, सेवानिवृत्त)',
          mr: 'इतर (नोकरी, व्यवसाय, गृहिणी, निवृत्त)',
        },
        helper: {
          en: 'Pick this if none of the above fits',
          hi: 'यदि ऊपर कोई विकल्प न बैठे तो चुनें',
          mr: 'वरीलपैकी काही लागू नसल्यास निवडा',
        },
      },
    ],
  },
  {
    key: 'landSize',
    question: {
      en: 'Does your household hold cultivable agricultural land?',
      hi: 'क्या आपके परिवार के पास कृषि योग्य भूमि है?',
      mr: 'तुमच्या कुटुंबाच्या नावे लागवडीयोग्य शेतजमीन आहे का?',
    },
    audioPrompt: {
      en: 'Does your household hold cultivable agricultural land? Choose no land, up to two hectares, or more than two hectares.',
      hi: 'क्या आपके परिवार के पास कृषि योग्य भूमि है? कोई भूमि नहीं, दो हेक्टेयर तक, या दो हेक्टेयर से अधिक चुनें।',
      mr: 'तुमच्या कुटुंबाकडे शेतजमीन आहे का? जमीन नाही, दोन हेक्टरपर्यंत, किंवा दोन हेक्टरपेक्षा जास्त यापैकी एक निवडा.',
    },
    options: [
      {
        value: 'small',
        label: {
          en: 'Yes, up to 2 Hectares (approx. 5 acres)',
          hi: 'हाँ, 2 हेक्टेयर (लगभग 5 एकड़) तक',
          mr: 'होय, २ हेक्टर (सुमारे ५ एकर) पर्यंत',
        },
        helper: {
          en: 'Recorded on 7/12 (Satbara) or Khatauni extract',
          hi: '7/12 या खतौनी अभिलेख में दर्ज',
          mr: '७/१२ उतारा किंवा ८-अ खात्यावर नोंदलेली',
        },
      },
      {
        value: 'large',
        label: {
          en: 'Yes, above 2 Hectares',
          hi: 'हाँ, 2 हेक्टेयर से अधिक',
          mr: 'होय, २ हेक्टरपेक्षा जास्त',
        },
        helper: {
          en: 'Eligible for PM-KISAN (no land-size limit) and crop insurance',
          hi: 'पीएम-किसान (भूमि सीमा नहीं) और फसल बीमा के लिए पात्र',
          mr: 'पीएम-किसान (जमिनीची मर्यादा नाही) व पीक विम्यासाठी पात्र',
        },
      },
      {
        value: 'none',
        label: {
          en: 'No agricultural land (Landless)',
          hi: 'कोई कृषि भूमि नहीं (भूमिहीन)',
          mr: 'शेतजमीन नाही (भूमिहीन कुटुंब)',
        },
        helper: {
          en: 'Qualifies for housing, water, women & pension schemes',
          hi: 'आवास, जल जीवन, महिला व पेंशन योजनाओं के लिए उपयुक्त',
          mr: 'घरकुल, पाणीपुरवठा, महिला व पेन्शन योजनांसाठी उपयुक्त',
        },
      },
    ],
  },
  {
    key: 'incomeBracket',
    question: {
      en: 'What is your household annual income or Ration Card category?',
      hi: 'आपके परिवार की वार्षिक आय या राशन कार्ड श्रेणी क्या है?',
      mr: 'तुमच्या कुटुंबाचे वार्षिक उत्पन्न किंवा रेशन कार्ड प्रकार कोणता?',
    },
    audioPrompt: {
      en: 'Select your household annual income tier or ration card color.',
      hi: 'अपने परिवार की वार्षिक आय या राशन कार्ड का रंग चुनें।',
      mr: 'तुमच्या कुटुंबाचे वार्षिक उत्पन्न किंवा रेशन कार्डचा रंग निवडा.',
    },
    options: [
      {
        value: 'low',
        label: {
          en: 'Under ₹1,00,000 / Yellow BPL Card',
          hi: '₹1,00,000 से कम / पीला बीपीएल कार्ड',
          mr: '₹1,00,000 पेक्षा कमी / पिवळे BPL कार्ड',
        },
        helper: {
          en: 'Priority eligibility across all state and central social schemes',
          hi: 'सभी राज्य और केंद्रीय योजनाओं में प्राथमिकता पात्रता',
          mr: 'सर्व राज्य व केंद्र योजनांमध्ये प्राधान्य पात्रता',
        },
      },
      {
        value: 'mid',
        label: {
          en: '₹1,00,000 to ₹2,50,000 / Orange Card',
          hi: '₹1,00,000 से ₹2,50,000 / केसरिया कार्ड',
          mr: '₹1,00,000 ते ₹2,50,000 / केशरी कार्ड',
        },
        helper: {
          en: 'Qualifies for women monthly support, water, and farmer grants',
          hi: 'महिला सहायता, नल जल और किसान अनुदान के लिए पात्र',
          mr: 'लाडकी बहीण, जल जीवन व शेतकरी अनुदानासाठी पात्र',
        },
      },
      {
        value: 'high',
        label: {
          en: 'Above ₹2,50,000 / White Card',
          hi: '₹2,50,000 से अधिक / सफेद कार्ड',
          mr: '₹2,50,000 पेक्षा जास्त / पांढरे कार्ड',
        },
        helper: {
          en: 'Eligible for crop insurance and universal rural tap water',
          hi: 'फसल बीमा और हर घर नल जल योजना के लिए पात्र',
          mr: 'पीक विमा आणि जल जीवन नळ जोडणीसाठी पात्र',
        },
      },
    ],
  },
  {
    key: 'housingType',
    question: {
      en: 'What is your current family dwelling condition?',
      hi: 'आपके वर्तमान घर की स्थिति कैसी है?',
      mr: 'तुमच्या सध्याच्या घराची स्थिती कशी आहे?',
    },
    audioPrompt: {
      en: 'Do you currently live in a kutcha house with mud or tin walls, or a pucca concrete house?',
      hi: 'क्या आप अभी कच्चे या टिन की छत वाले मकान में रहते हैं, या पक्के घर में?',
      mr: 'तुम्ही सध्या कच्च्या घरात राहता की पक्क्या काँक्रीटच्या घरात?',
    },
    options: [
      {
        value: 'kutcha',
        label: {
          en: 'Kutcha / Mud / Tin-roof House',
          hi: 'कच्चा मकान / टिन या खपरैल छत',
          mr: 'कच्चे घर / मातीचे किंवा पत्र्याचे घर',
        },
        helper: {
          en: 'Qualifies for PMAY-G / Gharkul ₹1,20,000 housing grant',
          hi: 'ग्रामीण आवास ₹1,20,000 अनुदान के लिए पात्र',
          mr: 'घरकुल आवास ₹1,20,000 अनुदानासाठी पात्र',
        },
      },
      {
        value: 'pucca',
        label: {
          en: 'Pucca House (Brick & Concrete)',
          hi: 'पक्का मकान (ईंट व कंक्रीट)',
          mr: 'पक्के घर (विट व स्लॅबचे घर)',
        },
        helper: {
          en: 'Still eligible for free household tap water under Jal Jeevan',
          hi: 'जल जीवन मिशन नल कनेक्शन के लिए फिर भी पात्र',
          mr: 'जल जीवन मिशन मोफत नळ जोडणीसाठी पात्र',
        },
      },
    ],
  },
  {
    key: 'hasAadhaarBank',
    question: {
      en: 'Is your bank account linked with Aadhaar for Direct Benefit Transfer (DBT)?',
      hi: 'क्या आपका बैंक खाता डीबीटी (DBT) के लिए आधार से जुड़ा है?',
      mr: 'तुमचे बँक खाते थेट लाभासाठी (DBT) आधारशी जोडलेले आहे का?',
    },
    audioPrompt: {
      en: 'Is your bank account linked with Aadhaar for direct benefit transfer?',
      hi: 'क्या आपका बैंक खाता सीधे लाभ हस्तांतरण के लिए आधार से जुड़ा है?',
      mr: 'तुमचे बँक खाते थेट लाभासाठी आधार क्रमांकाशी जोडलेले आहे का?',
    },
    options: [
      {
        value: 'yes',
        label: {
          en: 'Yes, Aadhaar & Bank Account are linked',
          hi: 'हाँ, आधार और बैंक खाता जुड़ा हुआ है',
          mr: 'होय, आधार व बँक खाते जोडलेले आहे',
        },
        helper: {
          en: 'Ready for direct installment transfer without delays',
          hi: 'बिना देरी के सीधे भुगतान के लिए तैयार',
          mr: 'विनाविलंब थेट रक्कम जमा होण्यासाठी सज्ज',
        },
      },
      {
        value: 'no',
        label: {
          en: 'Not yet / Unsure about DBT link',
          hi: 'अभी नहीं / जानकारी नहीं है',
          mr: 'अद्याप नाही / खात्री नाही',
        },
        helper: {
          en: 'We will flag NPCI bank linking in your document checklist',
          hi: 'हम आपकी दस्तावेज़ सूची में बैंक लिंकिंग निर्देश जोड़ देंगे',
          mr: 'तुमच्या कागदपत्र यादीत बँक लिंकिंगची माहिती दिली जाईल',
        },
      },
    ],
  },
  {
    key: 'taxOrGovtJob',
    question: {
      en: 'Does anyone in the family pay income tax, or hold a regular government job or pension?',
      hi: 'क्या परिवार में कोई आयकर देता है, या नियमित सरकारी नौकरी/पेंशन पाता है?',
      mr: 'कुटुंबातील कोणी आयकर भरतो का, किंवा नियमित सरकारी नोकरी/पेन्शन आहे का?',
    },
    audioPrompt: {
      en: 'Does anyone in your family pay income tax, or have a regular government job or pension?',
      hi: 'क्या आपके परिवार में कोई आयकर देता है, या नियमित सरकारी नौकरी या पेंशन पाता है?',
      mr: 'तुमच्या कुटुंबात कोणी आयकर भरतो का, किंवा नियमित सरकारी नोकरी किंवा पेन्शन आहे का?',
    },
    options: [
      {
        value: 'no',
        label: { en: 'No', hi: 'नहीं', mr: 'नाही' },
        helper: {
          en: 'No income-tax payer and no government employee in the family',
          hi: 'परिवार में कोई आयकर दाता या सरकारी कर्मचारी नहीं',
          mr: 'कुटुंबात आयकर भरणारा किंवा सरकारी कर्मचारी नाही',
        },
      },
      {
        value: 'yes',
        label: { en: 'Yes', hi: 'हाँ', mr: 'होय' },
        helper: {
          en: 'Some schemes (PM-KISAN, Ladki Bahin) exclude such families',
          hi: 'कुछ योजनाएं (पीएम-किसान, लाडकी बहीण) ऐसे परिवारों को शामिल नहीं करतीं',
          mr: 'काही योजना (पीएम-किसान, लाडकी बहीण) अशा कुटुंबांना वगळतात',
        },
      },
    ],
  },
];

interface EvaluatedScheme {
  scheme: WelfareScheme;
  matched: boolean;
  reason: Record<LanguageCode, string>;
  note?: Record<LanguageCode, string>;
}

type VoiceFeedback =
  | { kind: 'matching'; heard: string }
  | { kind: 'ok'; heard: string; label: string }
  | { kind: 'nomatch'; heard: string }
  | { kind: 'error'; heard: string };

const VOICE_TEXT: Record<
  LanguageCode,
  { answer: string; listening: string; processing: string; heard: string; nomatch: string; error: string }
> = {
  en: {
    answer: 'Answer by voice',
    listening: 'Listening… tap to stop',
    processing: 'Understanding…',
    heard: 'Heard',
    nomatch: 'Sorry, I could not match that. Please try again, or tap an option.',
    error: 'Voice answers are unavailable right now. Please tap an option.',
  },
  hi: {
    answer: 'बोलकर उत्तर दें',
    listening: 'सुन रहा हूँ… रोकने के लिए टैप करें',
    processing: 'समझ रहा हूँ…',
    heard: 'सुना',
    nomatch: 'क्षमा करें, उत्तर समझ नहीं आया। कृपया फिर बोलें या कोई विकल्प चुनें।',
    error: 'अभी बोलकर उत्तर देना उपलब्ध नहीं है। कृपया कोई विकल्प चुनें।',
  },
  mr: {
    answer: 'बोलून उत्तर द्या',
    listening: 'ऐकत आहे… थांबवण्यासाठी टॅप करा',
    processing: 'समजून घेत आहे…',
    heard: 'ऐकले',
    nomatch: 'क्षमस्व, उत्तर समजले नाही. कृपया पुन्हा बोला किंवा पर्याय निवडा.',
    error: 'सध्या बोलून उत्तर देणे उपलब्ध नाही. कृपया पर्याय निवडा.',
  },
};

const BENEFIT_LABELS: Record<LanguageCode, { oneTime: string; coverage: string }> = {
  en: { oneTime: 'one-time housing / tap benefits', coverage: 'crop-insurance cover (not cash)' },
  hi: { oneTime: 'एकमुश्त आवास / नल लाभ', coverage: 'फसल बीमा कवर (नकद नहीं)' },
  mr: { oneTime: 'एकरकमी घरकुल / नळ लाभ', coverage: 'पीक विमा संरक्षण (रोख नव्हे)' },
};

export function EligibilityCheckerScreen({
  language,
  activeAudioId,
  onToggleAudio,
  onSelectScheme,
  onStartVoiceCapture,
  voiceState,
  interimTranscript,
  voiceNote,
}: EligibilityCheckerScreenProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [answers, setAnswers] = useState<EligibilityAnswers>(DEFAULT_ANSWERS);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [voiceFeedback, setVoiceFeedback] = useState<VoiceFeedback | null>(null);
  const stepRef = useRef(0);
  stepRef.current = stepIndex;

  const t = UI_TEXT[language];
  const vt = VOICE_TEXT[language];
  const currentQuestion = QUESTIONS[stepIndex];

  // One shared rules engine (same code runs on the server), so results are instant and
  // can never disagree with the API.
  const engine = useMemo(
    () => evaluateHouseholdEligibility(answers, WELFARE_SCHEMES),
    [answers]
  );

  const evaluation = useMemo<EvaluatedScheme[]>(
    () =>
      WELFARE_SCHEMES.map((scheme) => {
        const r = engine.results.find((x) => x.schemeId === scheme.id);
        return {
          scheme,
          matched: r?.matched ?? false,
          reason: r?.reason ?? scheme.summary,
          note: r?.note,
        };
      }),
    [engine]
  );

  const matchedSchemes = evaluation.filter((e) => e.matched);
  const { totalYearlyBenefit, totalOneTimeBenefit, totalCoverage } = engine;

  const handleSelectOption = (value: string) => {
    setAiExplanation(null);
    setAiError(null);
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.key]: value,
    }));
  };

  const handleNext = () => {
    if (stepIndex < QUESTIONS.length - 1) {
      setStepIndex((i) => i + 1);
    } else {
      setCompleted(true);
    }
  };


  const goToStep = (index: number) => {
    setStepIndex(index);
    const next = QUESTIONS[index];
    if (next) onToggleAudio(`q-${next.key}`, next.audioPrompt[language]);
  };

  const handleVoiceAnswer = () => {
    setVoiceFeedback(null);
    const askedAt = stepIndex;
    const question = QUESTIONS[askedAt];
    onStartVoiceCapture(async (spoken) => {
      setVoiceFeedback({ kind: 'matching', heard: spoken });
      try {
        const res = await fetch('/api/voice/match-option', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            transcript: spoken,
            question: question.question[language],
            language,
            options: question.options.map((o) => ({
              value: o.value,
              label: `${o.label[language]} (${o.helper[language]})`,
            })),
          }),
        });
        const data = (await res.json()) as { value?: string | null; error?: string };
        if (!res.ok) throw new Error(data.error || 'match failed');
        const chosen = question.options.find((o) => o.value === data.value);
        if (!chosen) {
          setVoiceFeedback({ kind: 'nomatch', heard: spoken });
          return;
        }
        setAnswers((prev) => ({ ...prev, [question.key]: chosen.value }));
        setAiExplanation(null);
        setVoiceFeedback({ kind: 'ok', heard: spoken, label: chosen.label[language] });
        // Move on hands-free, unless the user already navigated elsewhere.
        window.setTimeout(() => {
          if (stepRef.current !== askedAt) return;
          setVoiceFeedback(null);
          if (askedAt < QUESTIONS.length - 1) goToStep(askedAt + 1);
          else setCompleted(true);
        }, 1200);
      } catch {
        setVoiceFeedback({ kind: 'error', heard: spoken });
      }
    });
  };

  const handleRestart = () => {
    setVoiceFeedback(null);
    setCompleted(false);
    setStepIndex(0);
    setAiExplanation(null);
    setAiError(null);
  };

  const handleExplainWithAI = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch('/api/assistant/explain-eligibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers, language }),
      });
      const data = (await res.json()) as {
        explanation?: string;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate explanation.');
      }
      setAiExplanation(data.explanation || '');
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : 'Unable to reach assistant API.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  const formatINR = (amount: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      <div className="mb-8 max-w-3xl">
        <h1 className="font-serif text-[30px] leading-[38px] font-semibold text-[#182218] sm:text-[36px] sm:leading-[44px] [text-wrap:balance]">
          {t.eligibilityTitle}
        </h1>
        <p className="mt-2.5 text-[17px] leading-[26px] text-[#444842]">
          {t.eligibilitySubtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-8">
          {!completed ? (
            <div className="rounded-[2rem] border border-[#DDD1B8] bg-[#F7F3EA] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DDD1B8] pb-5">
                <div>
                  <span className="text-sm font-semibold text-[#2E4732] tabular-nums">
                    {t.stepOf} {stepIndex + 1} / {QUESTIONS.length}
                  </span>
                  <div className="mt-2 h-2 w-48 overflow-hidden rounded-full bg-[#EADFC9]">
                    <div
                      className="h-full rounded-full bg-[#2E4732] transition-all duration-200"
                      style={{
                        width: `${((stepIndex + 1) / QUESTIONS.length) * 100}%`,
                      }}
                    />
                  </div>
                </div>

                <ListenButton
                  isPlaying={activeAudioId === `q-${currentQuestion.key}`}
                  onToggle={() =>
                    onToggleAudio(
                      `q-${currentQuestion.key}`,
                      currentQuestion.audioPrompt[language]
                    )
                  }
                  listenLabel={t.listenBtn}
                  stopLabel={t.stopBtn}
                />
              </div>

              <h2 className="mt-6 font-serif text-2xl leading-[32px] font-semibold text-[#182218] sm:text-[28px] sm:leading-[36px]">
                {currentQuestion.question[language]}
              </h2>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleVoiceAnswer}
                  disabled={voiceState === 'processing' || voiceFeedback?.kind === 'matching'}
                  aria-pressed={voiceState === 'listening'}
                  className={`inline-flex min-h-[48px] items-center gap-2.5 rounded-full px-5 text-sm font-semibold transition-colors cursor-pointer disabled:cursor-wait disabled:opacity-60 ${
                    voiceState === 'listening' || voiceState === 'starting'
                      ? 'bg-[#3C6E47] text-[#F7F3EA]'
                      : 'bg-[#2E4732] text-[#F7F3EA] hover:bg-[#182218]'
                  }`}
                >
                  {voiceState === 'listening' || voiceState === 'starting' ? (
                    <MicOff className="h-4 w-4" />
                  ) : voiceState === 'processing' || voiceFeedback?.kind === 'matching' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Mic className="h-4 w-4" />
                  )}
                  <span>
                    {voiceState === 'listening' || voiceState === 'starting'
                      ? vt.listening
                      : voiceState === 'processing' || voiceFeedback?.kind === 'matching'
                      ? vt.processing
                      : vt.answer}
                  </span>
                </button>
                <div aria-live="polite" className="text-sm text-[#444842]">
                  {(voiceState === 'listening' || voiceState === 'starting') && interimTranscript && (
                    <span className="italic">“{interimTranscript}”</span>
                  )}
                  {voiceFeedback?.kind === 'ok' && (
                    <span className="font-semibold text-[#285238]">
                      {vt.heard}: “{voiceFeedback.heard}” → {voiceFeedback.label}
                    </span>
                  )}
                  {voiceFeedback?.kind === 'nomatch' && (
                    <span className="font-medium text-[#B86221]">
                      {vt.heard}: “{voiceFeedback.heard}”. {vt.nomatch}
                    </span>
                  )}
                  {voiceFeedback?.kind === 'error' && (
                    <span className="font-medium text-[#B86221]">{vt.error}</span>
                  )}
                  {!voiceFeedback && voiceNote && (
                    <span className="font-medium text-[#B86221]">{voiceNote}</span>
                  )}
                </div>
              </div>

              <div className="mt-6 space-y-3.5" role="radiogroup">
                {currentQuestion.options.map((opt) => {
                  const selected = answers[currentQuestion.key] === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => handleSelectOption(opt.value)}
                      className={`flex min-h-[68px] w-full items-start gap-4 rounded-2xl border p-4 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E4732] ${
                        selected
                          ? 'border-[#2E4732] bg-[#DAE6D6]/55'
                          : 'border-[#DDD1B8] bg-[#FFF8F0] hover:border-[#768652]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 transition-colors ${
                          selected
                            ? 'border-[#285238] bg-[#285238] text-[#F7F3EA]'
                            : 'border-[#747872] bg-[#F7F3EA]'
                        }`}
                      >
                        {selected && <Check className="h-4 w-4 stroke-[3]" />}
                      </span>
                      <div>
                        <span className="block text-[17px] font-semibold text-[#182218]">
                          {opt.label[language]}
                        </span>
                        <span className="mt-1 block text-sm text-[#444842]">
                          {opt.helper[language]}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#DDD1B8] pt-6">
                <button
                  type="button"
                  onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                  disabled={stepIndex === 0}
                  className="inline-flex min-h-[52px] items-center gap-2 rounded-full border border-[#DDD1B8] bg-[#EADFC9] px-6 text-base font-semibold text-[#182218] transition-colors disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:bg-[#E4D9C3]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>{t.backBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex min-h-[56px] items-center gap-2.5 rounded-full bg-[#182218] px-7 text-base font-semibold text-[#F7F3EA] transition-colors hover:bg-[#2E4732] cursor-pointer"
                >
                  <span>
                    {stepIndex === QUESTIONS.length - 1
                      ? t.finishBtn
                      : t.nextBtn}
                  </span>
                  <ArrowRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-[2rem] border border-[#DDD1B8] bg-[#F7F3EA] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <TrustSeal
                  label={
                    language === 'hi'
                      ? 'परिवार पात्रता अनुमान रिपोर्ट'
                      : language === 'mr'
                      ? 'कुटुंब पात्रता अंदाज अहवाल'
                      : 'Household Eligibility Estimate'
                  }
                />
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => void handleExplainWithAI()}
                    disabled={aiLoading}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#2E4732] px-4 text-sm font-semibold text-[#F7F3EA] hover:bg-[#182218] cursor-pointer disabled:opacity-60"
                  >
                    {aiLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <MessageSquareText className="h-4 w-4" />
                    )}
                    <span>
                      {language === 'hi'
                        ? 'सरल सारांश बनाएं'
                        : language === 'mr'
                        ? 'सोपा सारांश तयार करा'
                        : 'Personalized Summary'}
                    </span>
                  </button>

                  <ListenButton
                    isPlaying={activeAudioId === 'eligibility-summary'}
                    onToggle={() =>
                      onToggleAudio(
                        'eligibility-summary',
                        aiExplanation ||
                          (language === 'hi'
                            ? `आपका परिवार ${matchedSchemes.length} योजनाओं के लिए पात्र है, जिनका अनुमानित वार्षिक लाभ ${totalYearlyBenefit} रुपये है।`
                            : language === 'mr'
                            ? `तुमचे कुटुंब ${matchedSchemes.length} योजनांसाठी पात्र आहे, ज्याचा अंदाजे वार्षिक लाभ ${totalYearlyBenefit} रुपये आहे.`
                            : `Your household matches ${matchedSchemes.length} public welfare schemes worth an estimated ${totalYearlyBenefit} rupees per year. Tap any scheme below to prepare your documents.`)
                      )
                    }
                    listenLabel={t.listenBtn}
                    stopLabel={t.stopBtn}
                  />
                </div>
              </div>

              {aiError && (
                <div className="mt-4 rounded-2xl border border-[#B86221] bg-[#FFF8F0] p-3.5 text-sm text-[#B86221]">
                  {aiError}
                </div>
              )}

              {aiExplanation && (
                <div className="mt-4 rounded-2xl border border-[#285238]/35 bg-[#DAE6D6]/45 p-4">
                  <p className="text-[16px] leading-[25px] text-[#182218]">
                    {aiExplanation}
                  </p>
                </div>
              )}

              <div className="mt-6 border-b border-[#DDD1B8] pb-6">
                <p className="text-sm font-semibold text-[#285238]">
                  {matchedSchemes.length}{' '}
                  {language === 'hi'
                    ? 'योजनाएं आपके परिवार के लिए उपयुक्त हैं'
                    : language === 'mr'
                    ? 'शासकीय योजना तुमच्या कुटुंबासाठी पात्र आहेत'
                    : 'Schemes You May Qualify For'}
                </p>
                <h2 className="mt-2 font-serif text-3xl font-semibold text-[#182218] tabular-nums sm:text-4xl">
                  {formatINR(totalYearlyBenefit)}{' '}
                  <span className="text-lg font-normal text-[#444842]">
                    {t.perYear}
                  </span>
                </h2>
                {(totalOneTimeBenefit > 0 || totalCoverage > 0) && (
                  <p className="mt-2 text-sm text-[#444842] tabular-nums">
                    {totalOneTimeBenefit > 0 &&
                      `+ ${formatINR(totalOneTimeBenefit)} ${BENEFIT_LABELS[language].oneTime}`}
                    {totalOneTimeBenefit > 0 && totalCoverage > 0 && ' · '}
                    {totalCoverage > 0 &&
                      `+ ${formatINR(totalCoverage)} ${BENEFIT_LABELS[language].coverage}`}
                  </p>
                )}
                {answers.hasAadhaarBank === 'no' && (
                  <p className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-[#B86221]">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>
                      {language === 'hi'
                        ? 'ध्यान दें: सीधे भुगतान (DBT) के लिए बैंक शाखा में आधार लिंक करवाना आवश्यक होगा।'
                        : language === 'mr'
                        ? 'सूचना: थेट लाभासाठी (DBT) बँकेत आधार लिंकिंग करून घ्यावे लागेल.'
                        : 'Note: Link your Aadhaar to your bank account at your local branch to receive Direct Benefit Transfers.'}
                    </span>
                  </p>
                )}
              </div>

              <div className="mt-6 space-y-4">
                {evaluation.map(({ scheme, matched, reason, note }) => (
                  <div
                    key={scheme.id}
                    className={`flex flex-col justify-between gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center ${
                      matched
                        ? 'border-[#285238]/30 bg-[#FFF8F0]'
                        : 'border-[#DDD1B8] bg-[#EADFC9]/35 opacity-80'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs font-semibold">
                        {matched ? (
                          <span className="inline-flex items-center gap-1.5 text-[#285238]">
                            <CheckCircle2 className="h-4 w-4" />
                            {reason[language]}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-[#B86221]">
                            <AlertCircle className="h-4 w-4" />
                            {reason[language]}
                          </span>
                        )}
                      </div>
                      {matched && note && (
                        <p className="mt-1 max-w-xl text-xs text-[#444842]">{note[language]}</p>
                      )}
                      <h3 className="mt-1.5 font-serif text-xl font-semibold text-[#182218]">
                        {language === 'hi'
                          ? scheme.titleHindi
                          : language === 'mr'
                          ? scheme.titleMarathi
                          : scheme.titleEnglish}
                      </h3>
                      <p className="mt-0.5 text-sm font-semibold text-[#285238] tabular-nums">
                        {scheme.benefitDisplay[language]}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectScheme(scheme.id)}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#182218] px-5 text-sm font-semibold text-[#F7F3EA] whitespace-nowrap shrink-0 hover:bg-[#2E4732] cursor-pointer"
                    >
                      <span>{t.viewDetailsBtn}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex justify-end border-t border-[#DDD1B8] pt-5">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#DDD1B8] bg-[#EADFC9] px-5 text-sm font-semibold text-[#182218] hover:bg-[#E4D9C3] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>{t.restartBtn}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <aside className="rounded-[2rem] border border-[#DDD1B8] bg-[#F7F3EA] p-6 lg:col-span-4">
          <h3 className="font-serif text-xl font-semibold text-[#182218]">
            {t.liveLedgerTitle}
          </h3>
          <div className="mt-3 border-b border-[#DDD1B8] pb-4">
            <span className="text-xs font-medium text-[#444842]">
              {t.estimatedAnnual}
            </span>
            <p className="mt-1 font-serif text-3xl font-semibold text-[#285238] tabular-nums">
              {formatINR(totalYearlyBenefit)}
            </p>
            {(totalOneTimeBenefit > 0 || totalCoverage > 0) && (
              <p className="mt-1 text-xs text-[#444842] tabular-nums">
                {totalOneTimeBenefit > 0 &&
                  `+ ${formatINR(totalOneTimeBenefit)} ${BENEFIT_LABELS[language].oneTime}`}
                {totalOneTimeBenefit > 0 && totalCoverage > 0 && ' · '}
                {totalCoverage > 0 &&
                  `+ ${formatINR(totalCoverage)} ${BENEFIT_LABELS[language].coverage}`}
              </p>
            )}
          </div>

          <ul className="mt-4 divide-y divide-[#DDD1B8]/70">
            {evaluation.map(({ scheme, matched, reason, note }) => (
              <li key={scheme.id} className="py-3.5 first:pt-1 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-serif text-base font-semibold text-[#182218]">
                      {language === 'hi'
                        ? scheme.titleHindi
                        : language === 'mr'
                        ? scheme.titleMarathi
                        : scheme.titleEnglish}
                    </p>
                    <p
                      className={`mt-1 text-xs font-medium ${
                        matched ? 'text-[#285238]' : 'text-[#B86221]'
                      }`}
                    >
                      {reason[language]}
                    </p>
                    {matched && note && (
                      <p className="mt-1 text-xs text-[#444842]">{note[language]}</p>
                    )}
                  </div>
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                      matched
                        ? 'bg-[#DAE6D6] text-[#285238]'
                        : 'bg-[#F6E6D4] text-[#B86221]'
                    }`}
                  >
                    {matched ? (
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                    ) : (
                      <AlertCircle className="h-3.5 w-3.5" />
                    )}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}

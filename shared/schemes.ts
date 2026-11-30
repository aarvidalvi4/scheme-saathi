// Single source of truth for scheme data. Used by BOTH the Express server and the React client.
// Do not import images or browser/node APIs here.

export type LanguageCode = 'en' | 'hi' | 'mr';

export type SchemeCategory =
  | 'all'
  | 'farmers'
  | 'housing'
  | 'women'
  | 'seniors';

export type BenefitKind = 'yearly' | 'one-time' | 'coverage';

export type EligibilityStatus = 'eligible' | 'review' | 'action';

export interface DocumentRequirement {
  id: string;
  label: Record<LanguageCode, string>;
  whereToGet: Record<LanguageCode, string>;
  mandatory: boolean;
}

export interface SchemeCriterion {
  id: string;
  label: Record<LanguageCode, string>;
  explanation: Record<LanguageCode, string>;
}

export interface SchemeRecord {
  id: string;
  code: string;
  category: Exclude<SchemeCategory, 'all'>;
  titleLocal: string;
  titleEnglish: string;
  titleHindi: string;
  titleMarathi: string;
  department: Record<LanguageCode, string>;
  benefitAmount: number;
  /** yearly = recurring cash per year, one-time = single grant/asset, coverage = insurance cover (not cash in hand) */
  benefitKind: BenefitKind;
  benefitDisplay: Record<LanguageCode, string>;
  disbursementCadence: Record<LanguageCode, string>;
  defaultStatus: EligibilityStatus;
  summary: Record<LanguageCode, string>;
  audioScript: Record<LanguageCode, string>;
  sealAuthority: Record<LanguageCode, string>;
  /** Official portal / source for this scheme (shown to citizens). */
  officialUrl: string;
  imageAlt: string;
  criteria: SchemeCriterion[];
  documents: DocumentRequirement[];
  keywords: string[];
}


export const SCHEME_CATALOG: SchemeRecord[] = [
  {
    id: 'pm-kisan',
    code: 'PMK-DBT-01',
    category: 'farmers',
    titleLocal: 'पीएम-किसान सन्मान निधी',
    titleEnglish: 'PM-KISAN Farmer Income Support',
    titleHindi: 'प्रधानमंत्री किसान सम्मान निधि',
    titleMarathi: 'पीएम-किसान सन्मान निधी योजना',
    department: {
      en: 'Ministry of Agriculture & Farmers Welfare',
      hi: 'कृषि एवं किसान कल्याण मंत्रालय',
      mr: 'कृषी व शेतकरी कल्याण विभाग',
    },
    benefitAmount: 6000,
    benefitKind: 'yearly',
    officialUrl: 'https://www.myscheme.gov.in/schemes/pm-kisan',
    benefitDisplay: {
      en: '₹6,000 / year',
      hi: '₹6,000 / वर्ष',
      mr: '₹6,000 / वर्ष',
    },
    disbursementCadence: {
      en: '3 installments of ₹2,000 via Direct Bank Transfer',
      hi: 'सीधे बैंक खाते में ₹2,000 की 3 किस्तें',
      mr: 'थेट बँक खात्यात ₹2,000 चे 3 हप्ते',
    },
    defaultStatus: 'eligible',
    summary: {
      en: 'Annual direct income support for small and marginal landholding farming families to purchase seeds, fertilizer, and seasonal crop inputs.',
      hi: 'छोटे और सीमांत किसान परिवारों को बीज, खाद और कृषि सामग्री के लिए वार्षिक सीधी आर्थिक सहायता।',
      mr: 'लहान व अल्पभूधारक शेतकरी कुटुंबांना बियाणे, खते आणि शेतीच्या खर्चासाठी थेट वार्षिक आर्थिक मदत.',
    },
    audioScript: {
      en: 'PM-KISAN Farmer Income Support provides six thousand rupees every year in three installments of two thousand rupees directly into your Aadhaar-linked bank account. Farming families who hold cultivable land records and complete e-KYC are eligible.',
      hi: 'प्रधानमंत्री किसान सम्मान निधि योजना के तहत पात्र किसान परिवारों को हर साल छह हजार रुपये तीन किस्तों में सीधे बैंक खाते में दिए जाते हैं। इसके लिए भूमि अभिलेख और आधार ई-केवाईसी आवश्यक है।',
      mr: 'पीएम-किसान सन्मान निधी योजनेअंतर्गत पात्र शेतकरी कुटुंबांना दरवर्षी सहा हजार रुपये तीन हप्त्यांत थेट आधार-लिंक्ड बँक खात्यात जमा केले जातात. यासाठी सातबारा उतारा आणि ई-केवायसी आवश्यक आहे.',
    },
    sealAuthority: {
      en: 'Source: Central & State Land Records',
      hi: 'स्रोत: केंद्रीय व राज्य भूमि अभिलेख',
      mr: 'स्रोत: केंद्र व राज्य भूमी अभिलेख',
    },
    imageAlt: 'Terraced green agricultural crops and stone irrigation channels in morning daylight',
    criteria: [
      {
        id: 'land-record',
        label: {
          en: 'Cultivable agricultural land in family name',
          hi: 'परिवार के नाम कृषि योग्य भूमि',
          mr: 'कुटुंबाच्या नावे लागवडीयोग्य शेतजमीन',
        },
        explanation: {
          en: 'Verified through local 7/12 (Satbara) or state Khatauni land extract.',
          hi: 'स्थानीय खतौनी या 7/12 भूमि अभिलेख द्वारा सत्यापित।',
          mr: 'स्थानिक ७/१२ उतारा किंवा ८-अ खात्याद्वारे पडताळणी.',
        },
      },
      {
        id: 'aadhaar-dbt',
        label: {
          en: 'Aadhaar seeded with active bank account',
          hi: 'बैंक खाते से आधार लिंक (DBT सक्षम)',
          mr: 'बँक खात्याशी आधार क्रमांक संलग्न (DBT)',
        },
        explanation: {
          en: 'Ensures ₹2,000 installments arrive without middlemen.',
          hi: 'ताकि ₹2,000 की किस्त बिना किसी बिचौलिये के सीधे खाते में आए।',
          mr: 'जेणेकरून ₹2,000 चा हप्ता थेट बँक खात्यात जमा होईल.',
        },
      },
      {
        id: 'ekyc',
        label: {
          en: 'Annual Aadhaar e-KYC completed',
          hi: 'आधार ई-केवाईसी पूर्ण होना आवश्यक',
          mr: 'आधार ई-केवायसी पूर्ण असणे आवश्यक',
        },
        explanation: {
          en: 'Can be completed via OTP or fingerprint at any Gram Seva Kendra.',
          hi: 'ग्राम सेवा केंद्र पर अंगूठे के निशान या ओटीपी से पूरा किया जा सकता है।',
          mr: 'ग्राम सेवा केंद्रावर बोटाच्या ठशाने किंवा ओटीपीद्वारे पूर्ण करता येते.',
        },
      },
    ],
    documents: [
      {
        id: 'aadhaar',
        label: {
          en: 'Aadhaar Card of Applicant',
          hi: 'आवेदक का आधार कार्ड',
          mr: 'अर्जदाराचे आधार कार्ड',
        },
        whereToGet: {
          en: 'Already held by citizen; update mobile link at Aadhaar Seva Kendra if needed.',
          hi: 'यदि मोबाइल नंबर अपडेट नहीं है तो नजदीकी आधार सेवा केंद्र पर जाएं।',
          mr: 'मोबाईल नंबर जोडलेला नसल्यास जवळच्या आधार सेवा केंद्रात अपडेट करा.',
        },
        mandatory: true,
      },
      {
        id: 'satbara',
        label: {
          en: '7/12 Land Extract (Satbara) or Khatauni',
          hi: 'भूमि अभिलेख (खतौनी / 7/12 उतारा)',
          mr: 'जमिनीचा ७/१२ व ८-अ उतारा',
        },
        whereToGet: {
          en: 'Download free digital copy at Gram Panchayat Talathi / Patwari desk.',
          hi: 'ग्राम पंचायत पटवारी या महा ई-सेवा केंद्र से प्राप्त करें।',
          mr: 'ग्रामपंचायत तलाठी कार्यालय किंवा महा ई-सेवा केंद्रातून मिळेल.',
        },
        mandatory: true,
      },
      {
        id: 'bank-passbook',
        label: {
          en: 'Bank Passbook Front Page (IFSC Visible)',
          hi: 'बैंक पासबुक का प्रथम पृष्ठ',
          mr: 'बँक पासबुकचे पहिले पान (IFSC सह)',
        },
        whereToGet: {
          en: 'Request NPCI DBT mapper check at your rural bank branch.',
          hi: 'अपनी बैंक शाखा में जाकर एनपीसीआई मैपिंग की पुष्टि करें।',
          mr: 'तुमच्या बँक शाखेत आधार-डीबीटी मॅपिंग तपासून घ्या.',
        },
        mandatory: true,
      },
    ],
    keywords: ['farmer', 'kisan', 'agriculture', 'crop', 'land', 'किसान', 'शेती', 'शेतकरी'],
  },
  {
    id: 'ladki-bahin',
    code: 'WCD-MB-02',
    category: 'women',
    titleLocal: 'मुख्यमंत्री माझी लाडकी बहीण',
    titleEnglish: 'Women Monthly Financial Dignity Grant',
    titleHindi: 'मुख्यमंत्री महिला सम्मान सहायता योजना',
    titleMarathi: 'मुख्यमंत्री माझी लाडकी बहीण योजना',
    department: {
      en: 'Dept. of Women & Child Development',
      hi: 'महिला एवं बाल विकास विभाग',
      mr: 'महिला व बाल विकास विभाग',
    },
    benefitAmount: 18000,
    benefitKind: 'yearly',
    officialUrl: 'https://www.myscheme.gov.in/schemes/mmlby',
    benefitDisplay: {
      en: '₹1,500 / month',
      hi: '₹1,500 / माह',
      mr: '₹1,500 / महिना',
    },
    disbursementCadence: {
      en: 'Monthly DBT transfer (₹18,000 yearly total)',
      hi: 'मासिक डीबीटी हस्तांतरण (वार्षिक ₹18,000)',
      mr: 'दरमहा थेट बँक खात्यात (वार्षिक ₹18,000)',
    },
    defaultStatus: 'eligible',
    summary: {
      en: 'Monthly direct support for women aged 21–65 from low-income households to strengthen nutrition, health, and family financial independence.',
      hi: '21 से 65 वर्ष की महिलाओं के स्वास्थ्य, पोषण और आर्थिक आत्मनिर्भरता के लिए मासिक सीधा अनुदान।',
      mr: '२१ ते ६५ वयोगटातील महिलांचे आरोग्य, पोषण आणि आर्थिक स्वावलंबन बळकट करण्यासाठी दरमहा थेट अनुदान.',
    },
    audioScript: {
      en: 'The Women Monthly Financial Dignity Grant transfers one thousand five hundred rupees every month directly to eligible women aged twenty-one to sixty-five whose annual household income is below two lakh fifty thousand rupees.',
      hi: 'इस योजना के अंतर्गत 21 से 65 वर्ष आयु की पात्र महिलाओं को हर महीने पंद्रह सौ रुपये सीधे बैंक खाते में मिलते हैं। परिवार की वार्षिक आय ढाई लाख रुपये से कम होनी चाहिए।',
      mr: 'मुख्यमंत्री माझी लाडकी बहीण योजनेअंतर्गत २१ ते ६५ वयोगटातील पात्र महिलांना दरमहा पंधराशे रुपये थेट बँक खात्यात मिळतात. कुटुंबाचे वार्षिक उत्पन्न अडीच लाख रुपयांपेक्षा कमी असावे.',
    },
    sealAuthority: {
      en: 'State Women & Child Welfare Board',
      hi: 'राज्य महिला एवं बाल कल्याण बोर्ड',
      mr: 'राज्य महिला व बाल कल्याण मंडळ',
    },
    imageAlt: 'Rural courtyard home symbolizing family security and welfare',
    criteria: [
      {
        id: 'age-21-65',
        label: {
          en: 'Applicant woman aged between 21 and 65 years',
          hi: 'आवेदक महिला की आयु 21 से 65 वर्ष के बीच',
          mr: 'अर्जदार महिलेचे वय २१ ते ६५ वर्षांच्या दरम्यान',
        },
        explanation: {
          en: 'Verified using Aadhaar date of birth or birth certificate.',
          hi: 'आधार कार्ड जन्म तिथि या जन्म प्रमाण पत्र द्वारा सत्यापित।',
          mr: 'आधार कार्डवरील जन्मतारीख किंवा शाळा सोडल्याच्या दाखल्याद्वारे पडताळणी.',
        },
      },
      {
        id: 'income-250k',
        label: {
          en: 'Annual family income under ₹2,50,000',
          hi: 'परिवार की वार्षिक आय ₹2,50,000 से कम',
          mr: 'कुटुंबाचे वार्षिक उत्पन्न ₹2,50,000 पेक्षा कमी',
        },
        explanation: {
          en: 'Orange or Yellow Ration Card holders do not need a separate income certificate.',
          hi: 'पीला या केसरिया राशन कार्ड होने पर अलग आय प्रमाण पत्र आवश्यक नहीं।',
          mr: 'पिवळे किंवा केशरी रेशन कार्ड असल्यास स्वतंत्र उत्पन्नाचा दाखला लागत नाही.',
        },
      },
    ],
    documents: [
      {
        id: 'aadhaar-woman',
        label: {
          en: 'Aadhaar Card & Passport Photo',
          hi: 'आधार कार्ड और पासपोर्ट फोटो',
          mr: 'आधार कार्ड व पासपोर्ट आकाराचा फोटो',
        },
        whereToGet: {
          en: 'Anganwadi Sevika assists with live photo capture free of charge.',
          hi: 'आंगनवाड़ी सेविका निःशुल्क फोटो और फॉर्म भरने में मदद करती हैं।',
          mr: 'अंगणवाडी सेविका किंवा ग्रामसेवक कार्यालयात मोफत मदत उपलब्ध आहे.',
        },
        mandatory: true,
      },
      {
        id: 'ration-card',
        label: {
          en: 'Yellow or Orange Ration Card (or Income Certificate)',
          hi: 'पीला या केसरिया राशन कार्ड (या आय प्रमाण पत्र)',
          mr: 'पिवळे / केशरी रेशन कार्ड किंवा उत्पन्नाचा दाखला',
        },
        whereToGet: {
          en: 'Issued by Tehsil / Setu Kendra within 7 working days.',
          hi: 'तहसील कार्यालय या सेतु केंद्र से 7 कार्य दिवसों में प्राप्त करें।',
          mr: 'तहसील कार्यालय किंवा सेतू केंद्रातून ७ दिवसांत मिळतो.',
        },
        mandatory: true,
      },
      {
        id: 'bank-woman',
        label: {
          en: 'Personal Bank Account Linked to Aadhaar',
          hi: 'आधार से जुड़ा व्यक्तिगत बैंक खाता',
          mr: 'आधारशी जोडलेले स्वतःचे बँक खाते',
        },
        whereToGet: {
          en: 'India Post Payments Bank zero-balance account opens in 15 minutes at Post Office.',
          hi: 'नजदीकी डाकघर में 15 मिनट में इंडिया पोस्ट पेमेंट्स बैंक खाता खुलवाएं।',
          mr: 'जवळच्या पोस्ट ऑफिसमध्ये १५ मिनिटांत झिरो-बॅलन्स खाते उघडता येते.',
        },
        mandatory: true,
      },
    ],
    keywords: ['women', 'woman', 'bahin', 'monthly', 'महिला', 'बहीण', 'माझी लाडकी'],
  },
  {
    id: 'pmay-gharkul',
    code: 'RHD-GR-03',
    category: 'housing',
    titleLocal: 'ग्रामीण घरकुल आवास योजना',
    titleEnglish: 'PMAY-G Rural Pucca Housing Grant',
    titleHindi: 'प्रधानमंत्री आवास योजना (ग्रामीण)',
    titleMarathi: 'रमाई व पीएम आवास घरकुल योजना',
    department: {
      en: 'Ministry of Rural Development',
      hi: 'ग्रामीण विकास मंत्रालय',
      mr: 'ग्रामविकास व पंचायत राज विभाग',
    },
    benefitAmount: 120000,
    benefitKind: 'one-time',
    officialUrl: 'https://pmayg.nic.in',
    benefitDisplay: {
      en: '₹1,20,000 + 90-day wages',
      hi: '₹1,20,000 + 90 दिन मजदूरी',
      mr: '₹1,20,000 + ९० दिवस मजुरी',
    },
    disbursementCadence: {
      en: 'Released in 3 construction-stage milestones',
      hi: 'निर्माण के 3 चरणों में सीधे खाते में भुगतान',
      mr: 'बांधकामाच्या ३ टप्प्यांत थेट खात्यात जमा',
    },
    defaultStatus: 'review',
    summary: {
      en: 'Financial assistance for kutcha-house rural families to build a weather-safe pucca home with a clean kitchen, toilet, and solar/grid lighting.',
      hi: 'कच्चे मकान में रहने वाले ग्रामीण परिवारों को पक्का, सुरक्षित घर बनाने के लिए आर्थिक सहायता।',
      mr: 'कच्च्या घरात राहणाऱ्या ग्रामीण कुटुंबांना सुरक्षित व पक्के घरकुल बांधण्यासाठी आर्थिक अनुदान.',
    },
    audioScript: {
      en: 'The Rural Pucca Housing Grant provides one lakh twenty thousand rupees in plain regions, plus ninety days of MGNREGA labor wages, to families currently living in kutcha or zero-room dwellings.',
      hi: 'ग्रामीण आवास योजना में कच्चे मकान वाले परिवारों को पक्का घर बनाने के लिए एक लाख बीस हजार रुपये और मनरेगा के तहत नब्बे दिनों की मजदूरी दी जाती है।',
      mr: 'ग्रामीण घरकुल योजनेअंतर्गत कच्च्या घरात राहणाऱ्या कुटुंबांना पक्के घर बांधण्यासाठी एक लाख वीस हजार रुपये अनुदान आणि मनरेगा अंतर्गत नव्वद दिवसांची मजुरी दिली जाते.',
    },
    sealAuthority: {
      en: 'Gram Sabha Housing Priority Register',
      hi: 'ग्राम सभा आवास प्राथमिकता सूची',
      mr: 'ग्रामसभा घरकुल प्राधान्य यादी',
    },
    imageAlt: 'Clean sunlit limewashed stone and timber rural Indian courtyard home',
    criteria: [
      {
        id: 'kutcha-dwelling',
        label: {
          en: 'Currently living in kutcha house or without pucca roof',
          hi: 'वर्तमान में कच्चे मकान या बिना पक्की छत वाले घर में निवास',
          mr: 'सध्या कच्च्या घरात किंवा पक्के छत नसलेल्या घरात वास्तव्य',
        },
        explanation: {
          en: 'Verified during Gram Panchayat Awas+ survey and Gram Sabha resolution.',
          hi: 'ग्राम पंचायत आवास+ सर्वेक्षण और ग्राम सभा प्रस्ताव द्वारा सत्यापित।',
          mr: 'ग्रामपंचायत आवास+ सर्वेक्षण व ग्रामसभा ठरावाद्वारे पडताळणी.',
        },
      },
      {
        id: 'job-card',
        label: {
          en: 'MGNREGA Job Card for wage support',
          hi: 'मनरेगा जॉब कार्ड उपलब्ध होना',
          mr: 'मनरेगा जॉब कार्ड असणे आवश्यक',
        },
        explanation: {
          en: 'Unlocks an additional ₹25,000+ in self-construction wage support.',
          hi: 'स्वयं निर्माण के लिए ₹25,000 से अधिक की अतिरिक्त मजदूरी दिलाता है।',
          mr: 'घर बांधकामासाठी ₹25,000 पेक्षा जास्त अतिरिक्त मजुरी मिळते.',
        },
      },
    ],
    documents: [
      {
        id: 'gram-sabha-noc',
        label: {
          en: 'Gram Sabha Resolution & Awas+ Registration',
          hi: 'ग्राम सभा प्रमाण पत्र एवं आवास+ पंजीकरण',
          mr: 'ग्रामसभा ठराव व आवास+ नोंदणी क्रमांक',
        },
        whereToGet: {
          en: 'Contact your Gram Sevak / Panchayat Secretary on weekly Gram Sabha day.',
          hi: 'साप्ताहिक ग्राम सभा दिवस पर अपने ग्राम सेवक या पंचायत सचिव से संपर्क करें।',
          mr: 'ग्रामपंचायत कार्यालयात ग्रामसेवकांकडे नोंदणी तपासा.',
        },
        mandatory: true,
      },
      {
        id: 'mgnrega-card',
        label: {
          en: 'MGNREGA Job Card',
          hi: 'मनरेगा जॉब कार्ड',
          mr: 'मनरेगा जॉब कार्ड',
        },
        whereToGet: {
          en: 'Issued free within 15 days at Gram Panchayat Rozgar Sevak counter.',
          hi: 'ग्राम रोजगार सेवक के पास 15 दिनों में निःशुल्क बनता है।',
          mr: 'ग्राम रोजगार सेवकाकडे १५ दिवसांत मोफत मिळते.',
        },
        mandatory: false,
      },
      {
        id: 'plot-ownership',
        label: {
          en: 'House Site Patta / Namuna 8A Extract',
          hi: 'आवास भूखंड पट्टा / नमूना 8-अ',
          mr: 'ग्रामपंचायत नमुना ८-अ उतारा (जागेचा दाखला)',
        },
        whereToGet: {
          en: 'Available at Gram Panchayat office.',
          hi: 'ग्राम पंचायत कार्यालय में उपलब्ध है।',
          mr: 'ग्रामपंचायत कार्यालयातून प्राप्त करा.',
        },
        mandatory: true,
      },
    ],
    keywords: ['home', 'house', 'housing', 'gharkul', 'awas', 'घर', 'घरकुल', 'आवास'],
  },
  {
    id: 'shravan-bal',
    code: 'SJE-SB-04',
    category: 'seniors',
    titleLocal: 'श्रावणबाळ सेवा निवृत्तीवेतन',
    titleEnglish: 'Senior Citizen Dignity Pension',
    titleHindi: 'वृद्धावस्था सामाजिक सुरक्षा पेंशन',
    titleMarathi: 'श्रावणबाळ सेवा राज्य निवृत्तीवेतन',
    department: {
      en: 'Dept. of Social Justice & Special Assistance',
      hi: 'सामाजिक न्याय एवं अधिकारिता विभाग',
      mr: 'सामाजिक न्याय व विशेष साहाय्य विभाग',
    },
    benefitAmount: 18000,
    benefitKind: 'yearly',
    officialUrl: 'https://www.myscheme.gov.in',
    benefitDisplay: {
      en: '₹1,500 / month',
      hi: '₹1,500 / माह',
      mr: '₹1,500 / महिना',
    },
    disbursementCadence: {
      en: 'Monthly pension credited on the 5th of every month',
      hi: 'प्रत्येक माह की 5 तारीख को सीधे खाते में पेंशन',
      mr: 'दर महिन्याच्या ५ तारखेला थेट बँक खात्यात',
    },
    defaultStatus: 'action',
    summary: {
      en: 'Guaranteed monthly pension for destitute and low-income senior citizens aged 65 and above to cover medicines, food, and daily essentials.',
      hi: '65 वर्ष से अधिक आयु के वरिष्ठ नागरिकों को दवाइयों और दैनिक आवश्यकताओं के लिए मासिक पेंशन।',
      mr: '६५ वर्षांवरील ज्येष्ठ नागरिकांना औषधोपचार व दैनंदिन गरजांसाठी दरमहा खात्रीशीर निवृत्तीवेतन.',
    },
    audioScript: {
      en: 'The Senior Citizen Dignity Pension pays one thousand five hundred rupees on the fifth of every month to citizens aged sixty-five and older from BPL or low-income families. Age proof and annual life verification are required.',
      hi: 'वृद्धावस्था सामाजिक सुरक्षा पेंशन के अंतर्गत 65 वर्ष और उससे अधिक उम्र के बुजुर्गों को हर महीने की 5 तारीख को पंद्रह सौ रुपये की पेंशन दी जाती है।',
      mr: 'श्रावणबाळ सेवा निवृत्तीवेतन योजनेतून ६५ वर्षे किंवा त्यापेक्षा जास्त वयाच्या पात्र ज्येष्ठ नागरिकांना दर महिन्याच्या ५ तारखेला पंधराशे रुपये पेन्शन मिळते.',
    },
    sealAuthority: {
      en: 'District Social Welfare Authority',
      hi: 'जिला समाज कल्याण प्राधिकरण',
      mr: 'जिल्हा समाज कल्याण विभाग',
    },
    imageAlt: 'Rural courtyard shaded by neem and banyan trees',
    criteria: [
      {
        id: 'age-65',
        label: {
          en: 'Citizen aged 65 years or above',
          hi: 'नागरिक की आयु 65 वर्ष या अधिक',
          mr: 'नागरिकाचे वय ६५ वर्षे किंवा अधिक',
        },
        explanation: {
          en: 'Verified by Aadhaar, Voter ID, or Tehsil medical age certificate.',
          hi: 'आधार कार्ड, मतदाता पहचान पत्र या चिकित्सा आयु प्रमाण पत्र द्वारा मान्य।',
          mr: 'आधार कार्ड, मतदान कार्ड किंवा वैद्यकीय वयाच्या दाखल्याद्वारे प्रमाणित.',
        },
      },
      {
        id: 'bpl-income',
        label: {
          en: 'BPL Ration Card or income under ₹21,000 / year',
          hi: 'बीपीएल राशन कार्ड या वार्षिक आय सीमा के भीतर',
          mr: 'दारिद्र्यरेषेखालील (BPL) यादीत नाव किंवा उत्पन्न मर्यादेत',
        },
        explanation: {
          en: 'Priority processing for widows, persons with disabilities, and single elders.',
          hi: 'विधवाओं, दिव्यांगों और अकेले रहने वाले बुजुर्गों को प्राथमिकता।',
          mr: 'विधवा, दिव्यांग आणि एकट्या राहणाऱ्या ज्येष्ठांना प्राधान्य दिले जाते.',
        },
      },
    ],
    documents: [
      {
        id: 'age-proof',
        label: {
          en: 'Age Certificate / Aadhaar Card',
          hi: 'आयु प्रमाण पत्र / आधार कार्ड',
          mr: 'वयाचा दाखला किंवा आधार कार्ड',
        },
        whereToGet: {
          en: 'Primary Health Centre (PHC) issues free age certificates on Tuesday/Friday.',
          hi: 'प्राथमिक स्वास्थ्य केंद्र (PHC) में मंगलवार/शुक्रवार को निःशुल्क बनता है।',
          mr: 'प्राथमिक आरोग्य केंद्रात (PHC) मंगळवार व शुक्रवारी मोफत मिळतो.',
        },
        mandatory: true,
      },
      {
        id: 'bpl-proof',
        label: {
          en: 'BPL Card or Tehsil Income Certificate',
          hi: 'बीपीएल कार्ड या तहसील आय प्रमाण पत्र',
          mr: 'बीपीएल कार्ड किंवा तहसीलदार उत्पन्नाचा दाखला',
        },
        whereToGet: {
          en: 'Apply through Sanjay Gandhi Niradhar cell at Tehsil office.',
          hi: 'तहसील कार्यालय के निराधार पेंशन कक्ष में आवेदन करें।',
          mr: 'तहसील कार्यालयातील संजय गांधी निराधार शाखेतून घ्या.',
        },
        mandatory: true,
      },
    ],
    keywords: ['senior', 'elder', 'pension', 'old', 'shravan', 'पेंशन', 'वृद्ध', 'ज्येष्ठ', 'पेन्शन'],
  },
  {
    id: 'jal-jeevan',
    code: 'JJS-WT-05',
    category: 'housing',
    titleLocal: 'हर घर नळ जल जीवन मिशन',
    titleEnglish: 'Har Ghar Jal Functional Tap Connection',
    titleHindi: 'हर घर नल जल जीवन मिशन',
    titleMarathi: 'जल जीवन मिशन नळ जोडणी',
    department: {
      en: 'Dept. of Drinking Water & Sanitation',
      hi: 'पेयजल एवं स्वच्छता विभाग',
      mr: 'पाणी पुरवठा व स्वच्छता विभाग',
    },
    benefitAmount: 15000,
    benefitKind: 'one-time',
    officialUrl: 'https://jaljeevanmission.gov.in',
    benefitDisplay: {
      en: 'Free household tap + ₹0 connection fee',
      hi: 'निःशुल्क घरेलू नल कनेक्शन',
      mr: 'मोफत घरगुती नळ जोडणी',
    },
    disbursementCadence: {
      en: 'Installed within 30 days of Gram Pani Samiti approval',
      hi: 'ग्राम जल समिति की मंजूरी के 30 दिनों के भीतर नल कनेक्शन',
      mr: 'ग्राम पाणीपुरवठा समिती मंजुरीनंतर ३० दिवसांत जोडणी',
    },
    defaultStatus: 'eligible',
    summary: {
      en: 'Provides every rural household with a functional tap water connection supplying clean, tested drinking water at 55 liters per person daily.',
      hi: 'प्रत्येक ग्रामीण घर को प्रति व्यक्ति 55 लीटर स्वच्छ और जांचा हुआ पीने का पानी नल द्वारा उपलब्ध कराना।',
      mr: 'प्रत्येक ग्रामीण कुटुंबाला दररोज प्रति व्यक्ती ५५ लिटर शुद्ध व तपासलेले पिण्याचे पाणी घरगुती नळाद्वारे देणे.',
    },
    audioScript: {
      en: 'The Jal Jeevan Mission installs a functional drinking water tap right inside your household courtyard with zero connection fees for BPL and rural households.',
      hi: 'जल जीवन मिशन के तहत हर ग्रामीण घर में शुद्ध पीने के पानी का नल बिना किसी कनेक्शन शुल्क के लगाया जाता है।',
      mr: 'जल जीवन मिशन अंतर्गत प्रत्येक ग्रामीण घरात शुद्ध पिण्याच्या पाण्याची नळ जोडणी कोणतेही शुल्क न घेता केली जाते.',
    },
    sealAuthority: {
      en: 'Village Water & Sanitation Committee',
      hi: 'ग्राम पेयजल एवं स्वच्छता समिति',
      mr: 'ग्राम पाणीपुरवठा व स्वच्छता समिती',
    },
    imageAlt: 'Stone irrigation and water channel flowing through green rural terraces',
    criteria: [
      {
        id: 'rural-home',
        label: {
          en: 'Permanent residence in Gram Panchayat limits',
          hi: 'ग्राम पंचायत क्षेत्र में स्थायी निवास',
          mr: 'ग्रामपंचायत हद्दीत कायमचे वास्तव्य',
        },
        explanation: {
          en: 'All households without a piped tap connection are automatically covered.',
          hi: 'बिना नल कनेक्शन वाले सभी ग्रामीण घर स्वतः पात्र हैं।',
          mr: 'नळ जोडणी नसलेली सर्व ग्रामीण घरे आपोआप पात्र आहेत.',
        },
      },
    ],
    documents: [
      {
        id: 'house-tax-receipt',
        label: {
          en: 'Gram Panchayat House Tax Receipt or Ration Card',
          hi: 'ग्राम पंचायत गृह कर रसीद या राशन कार्ड',
          mr: 'ग्रामपंचायत घरपट्टी पावती किंवा रेशन कार्ड',
        },
        whereToGet: {
          en: 'Available from Panchayat Clerk; zero fee for BPL households.',
          hi: 'पंचायत क्लर्क से प्राप्त करें; बीपीएल परिवारों के लिए निःशुल्क।',
          mr: 'ग्रामपंचायत लिपिकाकडे उपलब्ध; बीपीएल कुटुंबांसाठी मोफत.',
        },
        mandatory: true,
      },
    ],
    keywords: ['water', 'tap', 'jal', 'drinking', 'पानी', 'जल', 'पाणी', 'नळ'],
  },
  {
    id: 'pik-vima',
    code: 'FBM-PV-06',
    category: 'farmers',
    titleLocal: '१ रुपया पीक विमा संरक्षण',
    titleEnglish: '₹1 Crop Loss & Monsoon Insurance',
    titleHindi: 'फसल बीमा सुरक्षा योजना',
    titleMarathi: 'एक रुपया पीक विमा योजना',
    department: {
      en: 'State Crop Insurance & Agriculture Dept.',
      hi: 'राज्य फसल बीमा एवं कृषि विभाग',
      mr: 'राज्य कृषी व पीक विमा विभाग',
    },
    benefitAmount: 45000,
    benefitKind: 'coverage',
    officialUrl: 'https://pmfby.gov.in',
    benefitDisplay: {
      en: 'Up to ₹45,000 / hectare cover',
      hi: '₹45,000 / हेक्टेयर तक सुरक्षा',
      mr: '₹45,000 / हेक्टरपर्यंत संरक्षण',
    },
    disbursementCadence: {
      en: 'Nominal ₹1 farmer fee; auto-claim within 21 days of loss',
      hi: 'केवल ₹1 पंजीकरण शुल्क; नुकसान के 21 दिनों में मुआवजा',
      mr: 'फक्त ₹१ विमा हप्ता; नुकसानीनंतर २१ दिवसांत भरपाई',
    },
    defaultStatus: 'eligible',
    summary: {
      en: 'Protects Kharif and Rabi crops against unseasonal rain, drought, hailstorms, and post-harvest loss with only a ₹1 citizen enrollment fee.',
      hi: 'खरीफ और रबी फसलों को बेमौसम बारिश, सूखे और ओलावृष्टि से बचाने के लिए मात्र ₹1 में फसल बीमा।',
      mr: 'खरीप व रब्बी पिकांचे अवकाळी पाऊस, दुष्काळ आणि गारपिटीपासून फक्त ₹१ मध्ये संपूर्ण विमा संरक्षण.',
    },
    audioScript: {
      en: 'The One Rupee Crop Insurance scheme covers your Kharif and Rabi crops up to forty-five thousand rupees per hectare against drought, hailstorms, and unseasonal rain for a token fee of just one rupee.',
      hi: 'फसल बीमा सुरक्षा योजना में किसान मात्र एक रुपये में अपनी खरीफ और रबी फसलों का प्रति हेक्टेयर पैंतालीस हजार रुपये तक का बीमा करवा सकते हैं।',
      mr: 'एक रुपया पीक विमा योजनेतून शेतकरी फक्त एक रुपयात आपल्या खरीप व रब्बी पिकांचा हेक्टरी पंचेचाळीस हजार रुपयांपर्यंत विमा उतरवू शकतात.',
    },
    sealAuthority: {
      en: 'State Agriculture Insurance Registry',
      hi: 'राज्य कृषि बीमा पंजीकरण',
      mr: 'राज्य कृषी पीक विमा नोंदणी',
    },
    imageAlt: 'Green irrigated crop terraces in morning light',
    criteria: [
      {
        id: 'sowing-declaration',
        label: {
          en: 'Crop sowing entry recorded on E-Pik Pahani',
          hi: 'ई-पीक पाहणी या गिरदावरी में बुवाई दर्ज',
          mr: 'ई-पीक पाहणी ॲपवर पेरणी नोंद केलेली असावी',
        },
        explanation: {
          en: 'Volunteers at Gram Panchayat help upload your crop photo before seasonal cut-off.',
          hi: 'ग्राम पंचायत स्वयंसेवक फसल फोटो अपलोड करने में मदद करते हैं।',
          mr: 'ग्रामपंचायत सहाय्यक ई-पीक पाहणी फोटो अपलोड करण्यास मदत करतात.',
        },
      },
    ],
    documents: [
      {
        id: 'satbara-pik',
        label: {
          en: '7/12 Land Extract & Sowing Self-Declaration',
          hi: '7/12 उतारा और बुवाई स्व-घोषणा पत्र',
          mr: '७/१२ उतारा व पीक पेरणी स्वयंघोषणापत्र',
        },
        whereToGet: {
          en: 'Available at CSC / Maha e-Seva Kendra for zero service fee.',
          hi: 'सीएससी या महा ई-सेवा केंद्र पर निःशुल्क पंजीकरण होता है।',
          mr: 'सीएससी / महा ई-सेवा केंद्रात मोफत नोंदणी केली जाते.',
        },
        mandatory: true,
      },
      {
        id: 'aadhaar-pik',
        label: {
          en: 'Aadhaar & Bank Passbook',
          hi: 'आधार कार्ड और बैंक पासबुक',
          mr: 'आधार कार्ड व बँक पासबुक',
        },
        whereToGet: {
          en: 'Ensure bank account matches name on 7/12 land record.',
          hi: 'सुनिश्चित करें कि बैंक खाते और भूमि अभिलेख में नाम समान हो।',
          mr: 'बँक खात्यावरील नाव व ७/१२ वरील नाव एकच असल्याची खात्री करा.',
        },
        mandatory: true,
      },
    ],
    keywords: ['crop', 'insurance', 'pik', 'vima', 'monsoon', 'फसल', 'बीमा', 'पीक', 'विमा'],
  },
];

export interface SevaCenter {
  id: string;
  name: Record<LanguageCode, string>;
  district: string;
  address: Record<LanguageCode, string>;
  hours: string;
  languages: string;
  services: Record<LanguageCode, string>;
  accessible: boolean;
}

export const SEVA_CENTERS: SevaCenter[] = [
  {
    id: 'sc-1',
    name: {
      en: 'Mulshi Gram Seva & Aaple Sarkar Kendra',
      hi: 'मुलशी ग्राम सेवा एवं आपले सरकार केंद्र',
      mr: 'मुळशी ग्रामसेवा व आपले सरकार केंद्र',
    },
    district: 'Pune',
    address: {
      en: 'Near Panchayat Bhavan Courtyard, Paud Main Road, Mulshi',
      hi: 'पंचायत भवन प्रांगण के पास, पौड मुख्य मार्ग, मुलशी',
      mr: 'पंचायत भवन आवार, पौड मुख्य रस्ता, मुळशी',
    },
    hours: 'Mon–Sat · 09:30 AM – 05:30 PM',
    languages: 'Marathi, Hindi, English',
    services: {
      en: 'e-KYC, 7/12 Extracts, Ladki Bahin & Pension Verification',
      hi: 'ई-केवाईसी, खतौनी, महिला सहायता व पेंशन सत्यापन',
      mr: 'ई-केवायसी, ७/१२ उतारा, लाडकी बहीण व पेन्शन पडताळणी',
    },
    accessible: true,
  },
  {
    id: 'sc-2',
    name: {
      en: 'Bhor Taluka Citizen Facilitation Desk',
      hi: 'भोर तालुका नागरिक सहायता केंद्र',
      mr: 'भोर तालुका नागरी सुविधा व सेतू केंद्र',
    },
    district: 'Pune',
    address: {
      en: 'Tehsil Office Ground Floor Pavilion, Bhor',
      hi: 'तहसील कार्यालय भूतल मंडप, भोर',
      mr: 'तहसील कार्यालय तळमजला मंडप, भोर',
    },
    hours: 'Mon–Fri · 10:00 AM – 05:00 PM',
    languages: 'Marathi, Hindi',
    services: {
      en: 'Income Certificates, BPL Ration Updates, Gharkul Grants',
      hi: 'आय प्रमाण पत्र, राशन कार्ड सुधार, आवास अनुदान',
      mr: 'उत्पन्नाचा दाखला, रेशन कार्ड दुरुस्ती, घरकुल अनुदान',
    },
    accessible: true,
  },
  {
    id: 'sc-3',
    name: {
      en: 'Sinnar Krishi & Setu Sahayata Kendra',
      hi: 'सिन्नर कृषि एवं सेतु सहायता केंद्र',
      mr: 'सिन्नर कृषी व सेतू साहाय्य केंद्र',
    },
    district: 'Nashik',
    address: {
      en: 'Krishi Utpanna Bazar Samiti Gate 2, Sinnar',
      hi: 'कृषि उपज मंडी समिति द्वार 2, सिन्नर',
      mr: 'कृषी उत्पन्न बाजार समिती गेट २, सिन्नर',
    },
    hours: 'Mon–Sat · 09:00 AM – 06:00 PM',
    languages: 'Marathi, Hindi',
    services: {
      en: 'PM-KISAN DBT Mapper, ₹1 Crop Insurance, Soil Health',
      hi: 'पीएम-किसान डीबीटी, फसल बीमा, मृदा स्वास्थ्य कार्ड',
      mr: 'पीएम-किसान डीबीटी, १ रुपया पीक विमा, ई-पीक पाहणी',
    },
    accessible: true,
  },
  {
    id: 'sc-4',
    name: {
      en: 'Wardha Gramin Mahila & Elder Helpdesk',
      hi: 'वर्धा ग्रामीण महिला एवं वरिष्ठ नागरिक डेस्क',
      mr: 'वर्धा ग्रामीण महिला व ज्येष्ठ नागरिक मदत कक्ष',
    },
    district: 'Wardha',
    address: {
      en: 'Zilla Parishad Library Annexe, Civil Lines, Wardha',
      hi: 'जिला परिषद पुस्तकालय भवन, सिविल लाइंस, वर्धा',
      mr: 'जिल्हा परिषद वाचनालय इमारत, सिव्हिल लाईन्स, वर्धा',
    },
    hours: 'Mon–Sat · 10:00 AM – 05:00 PM',
    languages: 'Marathi, Hindi, English',
    services: {
      en: 'Shravan Bal Senior Pension, Life Certificates, Tap Connections',
      hi: 'वरिष्ठ पेंशन, जीवन प्रमाण पत्र, जल जीवन नल आवेदन',
      mr: 'श्रावणबाळ पेन्शन, हयातीचा दाखला, जल जीवन नळ जोडणी',
    },
    accessible: true,
  },
];

export interface TrackedApplication {
  refId: string;
  applicantName: string;
  schemeTitle: Record<LanguageCode, string>;
  submittedDate: string;
  status: EligibilityStatus;
  stages: {
    label: Record<LanguageCode, string>;
    detail: Record<LanguageCode, string>;
    completed: boolean;
    current?: boolean;
  }[];
  audioSummary: Record<LanguageCode, string>;
}

export const SAMPLE_APPLICATIONS: TrackedApplication[] = [
  {
    refId: 'MH-2026-8419',
    applicantName: 'Sunita Ramesh Deshmukh',
    schemeTitle: {
      en: 'Women Monthly Financial Dignity Grant',
      hi: 'मुख्यमंत्री महिला सम्मान सहायता योजना',
      mr: 'मुख्यमंत्री माझी लाडकी बहीण योजना',
    },
    submittedDate: '14 Oct 2026',
    status: 'eligible',
    stages: [
      {
        label: {
          en: 'Gram Sevak Document Check',
          hi: 'ग्राम सेवक दस्तावेज़ जांच',
          mr: 'ग्रामसेवक कागदपत्र तपासणी',
        },
        detail: {
          en: 'Verified Ration Card & Aadhaar match on 16 Oct 2026',
          hi: '16 अक्टूबर 2026 को राशन कार्ड और आधार सत्यापित',
          mr: '१६ ऑक्टोबर २०२६ रोजी रेशन कार्ड व आधार पडताळणी पूर्ण',
        },
        completed: true,
      },
      {
        label: {
          en: 'Taluka Committee Approval',
          hi: 'तालुका समिति स्वीकृति',
          mr: 'तालुका समिती अंतिम मंजुरी',
        },
        detail: {
          en: 'Approved under priority household tier',
          hi: 'प्राथमिकता श्रेणी में स्वीकृत',
          mr: 'प्राधान्य कुटुंब श्रेणीत अर्ज मंजूर',
        },
        completed: true,
      },
      {
        label: {
          en: 'Direct Bank Transfer Active',
          hi: 'सीधा बैंक भुगतान सक्रिय',
          mr: 'थेट बँक खाते (DBT) सक्रिय',
        },
        detail: {
          en: '₹1,500 scheduled for monthly credit to SBI ****4812',
          hi: 'SBI ****4812 खाते में मासिक ₹1,500 का भुगतान सक्रिय',
          mr: 'SBI ****4812 खात्यात दरमहा ₹1,500 जमा होणे सुरू',
        },
        completed: true,
        current: true,
      },
    ],
    audioSummary: {
      en: 'Application MH-2026-8419 for Sunita Ramesh Deshmukh is approved. Monthly support of one thousand five hundred rupees is active for your Aadhaar-linked bank account.',
      hi: 'आवेदन संख्या एमएच-2026-8419 स्वीकृत हो चुका है। सुनीता रमेश देशमुख के बैंक खाते में हर महीने पंद्रह सौ रुपये की राशि सक्रिय है।',
      mr: 'अर्ज क्रमांक एमएच-२०२६-८४१९ मंजूर झाला आहे. सुनीता रमेश देशमुख यांच्या आधार-लिंक्ड बँक खात्यात दरमहा पंधराशे रुपये जमा होणे सुरू आहे.',
    },
  },
  {
    refId: 'PMK-2026-1042',
    applicantName: 'Tukaram Pandurang Patil',
    schemeTitle: {
      en: 'PM-KISAN Farmer Income Support',
      hi: 'प्रधानमंत्री किसान सम्मान निधि',
      mr: 'पीएम-किसान सन्मान निधी योजना',
    },
    submittedDate: '02 Nov 2026',
    status: 'review',
    stages: [
      {
        label: {
          en: '7/12 Land Record Upload',
          hi: 'भूमि अभिलेख अपलोड',
          mr: '७/१२ उतारा नोंदणी',
        },
        detail: {
          en: '1.4 Hectares verified by Talathi office',
          hi: 'पटवारी कार्यालय द्वारा 1.4 हेक्टेयर भूमि सत्यापित',
          mr: 'तलाठी कार्यालयाद्वारे १.४ हेक्टर जमीन प्रमाणित',
        },
        completed: true,
      },
      {
        label: {
          en: 'NPCI Bank Mapper Review',
          hi: 'बैंक आधार मैपिंग जांच',
          mr: 'बँक आधार डीबीटी तपासणी',
        },
        detail: {
          en: 'Under review · Expected completion within 5 working days',
          hi: 'समीक्षाधीन · 5 कार्य दिवसों में पूर्ण होने की संभावना',
          mr: 'तपासणी सुरू · ५ कार्यालयीन दिवसांत पूर्ण होईल',
        },
        completed: false,
        current: true,
      },
      {
        label: {
          en: 'First ₹2,000 Installment',
          hi: 'प्रथम ₹2,000 किस्त',
          mr: 'पहिला ₹2,000 हप्ता',
        },
        detail: {
          en: 'Awaiting NPCI confirmation',
          hi: 'बैंक पुष्टि की प्रतीक्षा',
          mr: 'बँक खात्याच्या पुष्टीची प्रतीक्षा',
        },
        completed: false,
      },
    ],
    audioSummary: {
      en: 'Application PMK-2026-1042 for Tukaram Patil is currently under bank mapper review. Your land record is verified, and the check will finish within five working days.',
      hi: 'आवेदन संख्या पीएमके-2026-1042 अभी बैंक आधार मैपिंग जांच में है। आपका भूमि अभिलेख सत्यापित हो चुका है और 5 कार्य दिवसों में जांच पूरी हो जाएगी।',
      mr: 'तुकाराम पाटील यांचा अर्ज क्रमांक पीएमके-२०२६-१०४२ सध्या बँक आधार तपासणी टप्प्यावर आहे. तुमचा ७/१२ उतारा मंजूर झाला असून ५ दिवसांत प्रक्रिया पूर्ण होईल.',
    },
  },
  {
    refId: 'GHR-2026-5520',
    applicantName: 'Kanta Bai Pawar',
    schemeTitle: {
      en: 'Senior Citizen Dignity Pension',
      hi: 'वृद्धावस्था सामाजिक सुरक्षा पेंशन',
      mr: 'श्रावणबाळ सेवा राज्य निवृत्तीवेतन',
    },
    submittedDate: '19 Oct 2026',
    status: 'action',
    stages: [
      {
        label: {
          en: 'Application Received at Setu',
          hi: 'सेतु केंद्र पर आवेदन प्राप्त',
          mr: 'सेतू केंद्रावर अर्ज प्राप्त',
        },
        detail: {
          en: 'Logged at Wardha Helpdesk on 19 Oct 2026',
          hi: '19 अक्टूबर 2026 को वर्धा सहायता केंद्र पर दर्ज',
          mr: '१९ ऑक्टोबर २०२६ रोजी वर्धा केंद्रावर नोंद झाली',
        },
        completed: true,
      },
      {
        label: {
          en: 'Age Certificate Missing',
          hi: 'आयु प्रमाण पत्र लंबित',
          mr: 'वयाचा दाखला अपूर्ण',
        },
        detail: {
          en: 'Action needed: Submit PHC age slip or Aadhaar copy at nearest Seva Kendra',
          hi: 'कार्रवाई आवश्यक: नजदीकी सेवा केंद्र पर स्वास्थ्य केंद्र का आयु प्रमाण पत्र जमा करें',
          mr: 'कृती आवश्यक: जवळच्या सेवा केंद्रात आरोग्य केंद्राचा वयाचा दाखला जमा करा',
        },
        completed: false,
        current: true,
      },
      {
        label: {
          en: 'Monthly ₹1,500 Credit',
          hi: 'मासिक ₹1,500 भुगतान',
          mr: 'दरमहा ₹1,500 पेन्शन सुरू',
        },
        detail: {
          en: 'Starts automatically once age document is verified',
          hi: 'आयु प्रमाण सत्यापित होते ही स्वतः शुरू होगा',
          mr: 'वयाचा दाखला सादर करताच पेन्शन सुरू होईल',
        },
        completed: false,
      },
    ],
    audioSummary: {
      en: 'Application GHR-2026-5520 needs one document. Please submit an age certificate from your Primary Health Centre or Aadhaar card at your nearest Gram Seva Kendra.',
      hi: 'आवेदन संख्या जीएचआर-2026-5520 में एक दस्तावेज़ की आवश्यकता है। कृपया नजदीकी सेवा केंद्र पर अपना आयु प्रमाण पत्र या आधार कार्ड जमा करें।',
      mr: 'अर्ज क्रमांक जीएचआर-२०२६-५५२० साठी एक कागदपत्र बाकी आहे. कृपया जवळच्या ग्रामसेवा केंद्रात वयाचा दाखला किंवा आधार कार्ड जमा करा.',
    },
  },
];

// Shared eligibility engine: runs on the server (API + AI explanations) AND in the browser
// (instant results / offline). One implementation, so the two can never drift apart.
//
// Rules last checked against official / government-linked sources on 2026-11-21.
// Re-verify before every release: schemes change (e.g. Ladki Bahin ran a large e-KYC purge in 2026).

import type { BenefitKind, LanguageCode } from './schemes.ts';

export type Gender = 'woman' | 'man' | 'other';
export type AgeGroup = 'under21' | '21to64' | '65plus';
export type Occupation = 'farmer' | 'wage' | 'other';
export type YesNo = 'yes' | 'no';

export interface EligibilityAnswers {
  gender: Gender;
  ageGroup: AgeGroup;
  occupation: Occupation;
  landSize: 'none' | 'small' | 'large';
  incomeBracket: 'low' | 'mid' | 'high';
  housingType: 'kutcha' | 'pucca';
  hasAadhaarBank: YesNo;
  /** Anyone in the family pays income tax, or holds a regular government job / pension. */
  taxOrGovtJob: YesNo;
}

export const DEFAULT_ANSWERS: EligibilityAnswers = {
  gender: 'woman',
  ageGroup: '21to64',
  occupation: 'farmer',
  landSize: 'small',
  incomeBracket: 'low',
  housingType: 'kutcha',
  hasAadhaarBank: 'yes',
  taxOrGovtJob: 'no',
};

type Text = Record<LanguageCode, string>;

/** Minimal scheme shape the engine needs (both server records and client schemes satisfy it). */
export interface EngineScheme {
  id: string;
  titleEnglish: string;
  benefitAmount: number;
  benefitKind: BenefitKind;
}

export interface EligibilityResultItem {
  schemeId: string;
  titleEnglish: string;
  benefitAmount: number;
  benefitKind: BenefitKind;
  matched: boolean;
  reason: Text;
  /** Extra action the citizen should take even when matched (e.g. e-KYC). */
  note?: Text;
}

type RuleOutcome = Pick<EligibilityResultItem, 'matched' | 'reason' | 'note'>;
type Rule = (a: EligibilityAnswers) => RuleOutcome;

const yes = (matched: boolean, reason: Text, note?: Text): RuleOutcome => ({ matched, reason, note });

const RULES: Record<string, Rule> = {
  // PM-KISAN: the 2-hectare cap was removed from 1 June 2019. All landholding farmer families are
  // eligible except institutional landholders and higher-income / government-employee categories.
  'pm-kisan': (a) => {
    if (a.landSize === 'none') {
      return yes(false, {
        en: 'Needs cultivable land recorded in the family\'s name (7/12 extract)',
        hi: 'परिवार के नाम दर्ज कृषि भूमि (खसरा/7-12 उतारा) आवश्यक',
        mr: 'कुटुंबाच्या नावे नोंदलेली शेतजमीन (७/१२ उतारा) आवश्यक',
      });
    }
    if (a.taxOrGovtJob === 'yes') {
      return yes(false, {
        en: 'Income-tax payers and most government employees\' families are excluded',
        hi: 'आयकर दाता और अधिकांश सरकारी कर्मचारियों के परिवार पात्र नहीं',
        mr: 'आयकर भरणारे व बहुतांश सरकारी कर्मचारी कुटुंबे अपात्र',
      });
    }
    return yes(
      true,
      {
        en: 'Qualifies: landholding farmer family (no land-size limit)',
        hi: 'पात्र: भूमिधारक किसान परिवार (भूमि सीमा नहीं)',
        mr: 'पात्र: भूधारक शेतकरी कुटुंब (जमिनीची मर्यादा नाही)',
      },
      {
        en: 'Complete e-KYC and keep your Aadhaar linked to your bank account.',
        hi: 'ई-केवाईसी पूरा करें और आधार को बैंक खाते से जोड़कर रखें।',
        mr: 'ई-केवायसी पूर्ण करा आणि आधार बँक खात्याशी जोडलेले ठेवा.',
      }
    );
  },

  'pik-vima': (a) => {
    const hasLand = a.landSize !== 'none' || a.occupation === 'farmer';
    return yes(hasLand, hasLand
      ? {
          en: 'Qualifies: cultivating farm household (₹1 farmer share)',
          hi: 'पात्र: खेती करने वाला परिवार (किसान हिस्सा ₹1)',
          mr: 'पात्र: शेती करणारे कुटुंब (शेतकरी हिस्सा ₹१)',
        }
      : {
          en: 'Applies only to cultivating farm households',
          hi: 'केवल खेती करने वाले परिवारों के लिए',
          mr: 'केवळ शेती करणाऱ्या कुटुंबांसाठी लागू',
        });
  },

  // Ladki Bahin (Maharashtra): woman, resident, 21-65, family income up to ₹2.5 lakh,
  // no income-tax payer / government employee in the family, Aadhaar-linked bank account, e-KYC.
  'ladki-bahin': (a) => {
    if (a.gender !== 'woman') {
      return yes(false, {
        en: 'This scheme is for women applicants only',
        hi: 'यह योजना केवल महिला आवेदकों के लिए है',
        mr: 'ही योजना फक्त महिला अर्जदारांसाठी आहे',
      });
    }
    if (a.ageGroup === 'under21') {
      return yes(false, {
        en: 'Minimum age is 21 years',
        hi: 'न्यूनतम आयु 21 वर्ष है',
        mr: 'किमान वय २१ वर्षे आहे',
      });
    }
    if (a.ageGroup === '65plus') {
      return yes(false, {
        en: 'Upper age limit is 65 years (exactly 65 is eligible, so confirm your age at the center)',
        hi: 'अधिकतम आयु 65 वर्ष है (ठीक 65 पात्र है, केंद्र पर आयु जांच लें)',
        mr: 'कमाल वय ६५ वर्षे आहे (अचूक ६५ पात्र आहे, केंद्रावर वय तपासा)',
      });
    }
    if (a.incomeBracket === 'high') {
      return yes(false, {
        en: 'Family income is above the ₹2,50,000 limit',
        hi: 'पारिवारिक आय ₹2,50,000 की सीमा से अधिक',
        mr: 'कौटुंबिक उत्पन्न ₹२,५०,००० मर्यादेपेक्षा जास्त',
      });
    }
    if (a.taxOrGovtJob === 'yes') {
      return yes(false, {
        en: 'Families with an income-tax payer or government employee are excluded',
        hi: 'आयकर दाता या सरकारी कर्मचारी वाले परिवार पात्र नहीं',
        mr: 'आयकर भरणारे किंवा सरकारी कर्मचारी असलेली कुटुंबे अपात्र',
      });
    }
    return yes(
      true,
      {
        en: 'Qualifies: woman aged 21–65, family income up to ₹2,50,000',
        hi: 'पात्र: 21–65 वर्ष की महिला, पारिवारिक आय ₹2,50,000 तक',
        mr: 'पात्र: २१–६५ वर्षांची महिला, कौटुंबिक उत्पन्न ₹२,५०,००० पर्यंत',
      },
      {
        en: 'e-KYC is mandatory: lakhs of beneficiaries were removed in 2026 for not completing it. Do it on the official portal.',
        hi: 'ई-केवाईसी अनिवार्य है: 2026 में इसे पूरा न करने पर लाखों लाभार्थी हटाए गए। आधिकारिक पोर्टल पर पूरा करें।',
        mr: 'ई-केवायसी अनिवार्य आहे: २०२६ मध्ये ती न केल्याने लाखो लाभार्थी वगळले गेले. अधिकृत पोर्टलवर पूर्ण करा.',
      }
    );
  },

  'pmay-gharkul': (a) => {
    const matched = a.housingType === 'kutcha' && a.incomeBracket !== 'high';
    return yes(matched, matched
      ? {
          en: 'Qualifies: kutcha dwelling + priority income tier',
          hi: 'पात्र: कच्चा मकान एवं प्राथमिकता आय वर्ग',
          mr: 'पात्र: कच्चे घर आणि प्राधान्य उत्पन्न गट',
        }
      : {
          en: 'Reserved for kutcha / zero-room households',
          hi: 'केवल कच्चे मकान वाले परिवारों के लिए',
          mr: 'फक्त कच्च्या घरातील कुटुंबांसाठी लागू',
        });
  },

  'shravan-bal': (a) => {
    const matched = a.ageGroup === '65plus' && a.incomeBracket === 'low';
    return yes(matched, matched
      ? {
          en: 'Qualifies: age 65+ and low-income / BPL tier',
          hi: 'पात्र: 65+ आयु एवं बीपीएल/निम्न आय श्रेणी',
          mr: 'पात्र: वय ६५+ व BPL/कमी उत्पन्न श्रेणी',
        }
      : {
          en: 'Requires applicant age 65+ and low-income / BPL proof',
          hi: '65+ आयु एवं बीपीएल प्रमाण आवश्यक',
          mr: 'वय ६५+ आणि BPL उत्पन्नाचा दाखला आवश्यक',
        });
  },

  // Jal Jeevan Mission targets rural households. We do not ask rural/urban, so this is a soft match.
  'jal-jeevan': () =>
    yes(true, {
      en: 'Rural households without a working tap connection can apply (confirm with your Gram Panchayat)',
      hi: 'बिना नल कनेक्शन वाले ग्रामीण परिवार आवेदन कर सकते हैं (ग्राम पंचायत से पुष्टि करें)',
      mr: 'नळ जोडणी नसलेली ग्रामीण कुटुंबे अर्ज करू शकतात (ग्रामपंचायतीकडे खात्री करा)',
    }),
};

const UNKNOWN_RULE: Text = {
  en: 'Eligibility rules for this scheme are not set up yet. Please ask at a help center',
  hi: 'इस योजना के पात्रता नियम अभी उपलब्ध नहीं हैं। कृपया सहायता केंद्र से पूछें',
  mr: 'या योजनेचे पात्रता नियम अद्याप उपलब्ध नाहीत. कृपया मदत केंद्रात विचारा',
};

export function normalizeAnswers(raw: Partial<EligibilityAnswers>): EligibilityAnswers {
  return { ...DEFAULT_ANSWERS, ...raw };
}

export function evaluateHouseholdEligibility(
  rawAnswers: Partial<EligibilityAnswers>,
  schemes: EngineScheme[]
) {
  const answers = normalizeAnswers(rawAnswers);
  const results: EligibilityResultItem[] = schemes.map((scheme) => {
    const rule = RULES[scheme.id];
    const outcome: RuleOutcome = rule
      ? rule(answers)
      : { matched: false, reason: UNKNOWN_RULE }; // unknown scheme never silently matches
    return {
      schemeId: scheme.id,
      titleEnglish: scheme.titleEnglish,
      benefitAmount: scheme.benefitAmount,
      benefitKind: scheme.benefitKind,
      ...outcome,
    };
  });

  const sumKind = (kind: BenefitKind) =>
    results.filter((r) => r.matched && r.benefitKind === kind).reduce((s, r) => s + r.benefitAmount, 0);

  return {
    results,
    matchedCount: results.filter((r) => r.matched).length,
    totalYearlyBenefit: sumKind('yearly'),
    totalOneTimeBenefit: sumKind('one-time'),
    totalCoverage: sumKind('coverage'),
    aadhaarBankAlert: answers.hasAadhaarBank === 'no',
  };
}

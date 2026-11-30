// Server-side view of the shared catalogue. All scheme data and eligibility rules live in ../shared.
import {
  SAMPLE_APPLICATIONS,
  SCHEME_CATALOG,
  SEVA_CENTERS,
} from '../shared/schemes.ts';
import {
  evaluateHouseholdEligibility as evaluateShared,
  type EligibilityAnswers,
} from '../shared/eligibility.ts';

export type {
  EligibilityStatus,
  LanguageCode,
  SchemeCategory,
  SchemeRecord,
} from '../shared/schemes.ts';
export type { EligibilityAnswers } from '../shared/eligibility.ts';

export const SCHEME_RECORDS = SCHEME_CATALOG;
export const SEVA_CENTER_RECORDS = SEVA_CENTERS;
export const APPLICATION_RECORDS = SAMPLE_APPLICATIONS;

export function evaluateHouseholdEligibility(answers: Partial<EligibilityAnswers>) {
  return evaluateShared(answers, SCHEME_RECORDS);
}

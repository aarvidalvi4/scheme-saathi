import heroLandscapeImg from '../assets/images/civic_hero_landscape_1794604464624.jpg';
import farmerFieldsImg from '../assets/images/scheme_farmer_fields_1794604464697.jpg';
import ruralHomeImg from '../assets/images/scheme_rural_home_1794604465445.jpg';
import { SCHEME_CATALOG, type SchemeRecord } from '../../shared/schemes';

// All scheme data lives in /shared/schemes.ts (also used by the server). This file only adds
// browser-only extras: the image files.
export type {
  BenefitKind,
  DocumentRequirement,
  EligibilityStatus,
  LanguageCode,
  SchemeCategory,
  SchemeCriterion,
  SevaCenter,
  TrackedApplication,
} from '../../shared/schemes';
export { SAMPLE_APPLICATIONS, SEVA_CENTERS } from '../../shared/schemes';

export interface WelfareScheme extends SchemeRecord {
  imageUrl?: string;
}

export const HERO_IMAGE = heroLandscapeImg;

const SCHEME_IMAGES: Record<string, string> = {
  'pm-kisan': farmerFieldsImg,
  'pmay-gharkul': ruralHomeImg,
  'pik-vima': farmerFieldsImg,
};

export const WELFARE_SCHEMES: WelfareScheme[] = SCHEME_CATALOG.map((s) => ({
  ...s,
  imageUrl: SCHEME_IMAGES[s.id],
}));

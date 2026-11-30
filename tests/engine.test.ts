// Run: npx tsx tests/engine.test.ts
import { evaluateHouseholdEligibility, DEFAULT_ANSWERS } from '../shared/eligibility.ts';
import { SCHEME_CATALOG } from '../shared/schemes.ts';

let failed = 0;
const run = (o: object) => evaluateHouseholdEligibility({ ...DEFAULT_ANSWERS, ...o } as never, SCHEME_CATALOG);
const ids = (r: ReturnType<typeof run>) => r.results.filter((x) => x.matched).map((x) => x.schemeId).sort().join(',');
const check = (name: string, got: unknown, want: unknown) => {
  const ok = got === want;
  if (!ok) failed++;
  console.log(ok ? 'PASS' : 'FAIL', name, ok ? '' : `got=${got} want=${want}`);
};

let r = run({});
check('default: woman, 21-64, low income, farmer', ids(r), 'jal-jeevan,ladki-bahin,pik-vima,pm-kisan,pmay-gharkul');
check('benefit totals are split by kind', `${r.totalYearlyBenefit}/${r.totalOneTimeBenefit}/${r.totalCoverage}`, '24000/135000/45000');
check('man never matches ladki-bahin', ids(run({ gender: 'man' })).includes('ladki-bahin'), false);
r = run({ ageGroup: '65plus' });
check('65+ woman: no ladki-bahin, yes shravan-bal', `${ids(r).includes('ladki-bahin')}/${ids(r).includes('shravan-bal')}`, 'false/true');
check('under 21 never matches ladki-bahin', ids(run({ ageGroup: 'under21' })).includes('ladki-bahin'), false);
check('large landholder still gets PM-KISAN (no land cap)', ids(run({ landSize: 'large' })).includes('pm-kisan'), true);
r = run({ taxOrGovtJob: 'yes' });
check('tax/govt family excluded from kisan + ladki', `${ids(r).includes('pm-kisan')}/${ids(r).includes('ladki-bahin')}`, 'false/false');
r = run({ landSize: 'none', occupation: 'other' });
check('landless non-farmer: no kisan, no crop insurance', `${ids(r).includes('pm-kisan')}/${ids(r).includes('pik-vima')}`, 'false/false');
r = run({ incomeBracket: 'high' });
check('high income: no ladki-bahin, no pmay', `${ids(r).includes('ladki-bahin')}/${ids(r).includes('pmay-gharkul')}`, 'false/false');
const extra = evaluateHouseholdEligibility(DEFAULT_ANSWERS, [...SCHEME_CATALOG, { id: 'brand-new', titleEnglish: 'X', benefitAmount: 999, benefitKind: 'yearly' }]);
check('a scheme with no rule never silently matches', extra.results.find((x) => x.schemeId === 'brand-new')!.matched, false);
process.exit(failed ? 1 : 0);

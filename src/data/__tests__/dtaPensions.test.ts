import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  CLASSIFIED_PENSION_TYPES,
  DTA_COUNTRIES,
  PENSION_TREATIES,
  getPensionDTAExemption,
  getPensionTreatyResult,
} from '../dtaCountries';
import { RULES_TAX_YEAR } from '../../config/taxRules';

type RegistryRule = { id: string; value: Record<string, string> };
const registry: { rules: RegistryRule[] } = JSON.parse(
  readFileSync(resolve(__dirname, `../../../tax-data/${RULES_TAX_YEAR}/dta-pensions.json`), 'utf-8')
);

describe('PENSION_TREATIES agrees with tax-data/dta-pensions.json', () => {
  it('has exactly one code entry per registry rule', () => {
    expect(PENSION_TREATIES.map((t) => t.registryId).sort()).toEqual(registry.rules.map((r) => r.id).sort());
  });

  for (const treaty of PENSION_TREATIES) {
    it(`${treaty.country}: every pension type's treatment equals the registry value`, () => {
      const rule = registry.rules.find((r) => r.id === treaty.registryId)!;
      for (const type of CLASSIFIED_PENSION_TYPES) {
        expect(treaty.rules[type].treatment, `${treaty.country} ${type}`).toBe(rule.value[type]);
      }
    });

    it(`${treaty.country} is a DTA country name the lookups can match`, () => {
      expect(DTA_COUNTRIES.some((c) => c.name === treaty.country && c.hasDTA)).toBe(true);
    });
  }
});

describe('getPensionTreatyResult — exemptions the treaties grant', () => {
  it.each([
    ['United Kingdom', 'government_service', 'Article 19(2)'],
    ['Australia', 'government_service', 'Article 19(2)'],
    ['United States', 'social_security', 'Article 20(2)'],
    ['United States', 'government_service', 'Article 21(2)'],
    ['Canada', 'government_service', 'Article XVIII'],
    ['Canada', 'private_occupational', 'Article XVIII'],
    ['Germany', 'government_service', 'Article 18(2)'],
    ['Sweden', 'government_service', 'Article 18(2)'],
    ['Austria', 'government_service', 'Article 19(3)'],
  ])('%s %s is exempt in Thailand under %s', (country, type, article) => {
    const r = getPensionTreatyResult(country, type);
    expect(r.status).toBe('exempt');
    expect(r.article).toBe(article);
    expect(getPensionDTAExemption(country, type)?.dtaArticle).toBe(article);
  });
});

describe('getPensionTreatyResult — Thai-national exception', () => {
  it.each(['United Kingdom', 'Australia', 'United States', 'Sweden', 'Austria'])(
    '%s government pension is taxable in Thailand for a Thai national',
    (country) => {
      const r = getPensionTreatyResult(country, 'government_service', { isThaiNational: true });
      expect(r.status).toBe('taxable');
      expect(r.lostToThaiNationality).toBe(true);
      expect(getPensionDTAExemption(country, 'government_service', { isThaiNational: true })).toBeNull();
    }
  );

  it('Germany has no nationality exception: still exempt for a Thai national', () => {
    expect(getPensionTreatyResult('Germany', 'government_service', { isThaiNational: true }).status).toBe('exempt');
  });

  it('Canada employment pensions stay exempt for a Thai national', () => {
    expect(getPensionTreatyResult('Canada', 'private_occupational', { isThaiNational: true }).status).toBe('exempt');
  });

  it('US Social Security has no nationality exception', () => {
    expect(getPensionTreatyResult('United States', 'social_security', { isThaiNational: true }).status).toBe('exempt');
  });
});

describe('getPensionTreatyResult — pensions that stay taxable in Thailand', () => {
  it.each([
    ['Norway', 'government_service'],
    ['Norway', 'social_security'],
    ['Poland', 'government_service'],
    ['United Kingdom', 'aged_state_pension'],
    ['United Kingdom', 'private_occupational'],
    ['Australia', 'aged_state_pension'],
    ['United States', 'private_occupational'],
    ['Sweden', 'private_occupational'],
  ])('%s %s is taxable', (country, type) => {
    const r = getPensionTreatyResult(country, type);
    expect(r.status).toBe('taxable');
    expect(getPensionDTAExemption(country, type)).toBeNull();
  });

  it.each([
    ['Canada', 'social_security'],
    ['Canada', 'aged_state_pension'],
    ['Germany', 'social_security'],
    ['Austria', 'aged_state_pension'],
  ])('%s %s is unclear and counted as taxable, never exempt', (country, type) => {
    const r = getPensionTreatyResult(country, type);
    expect(r.status).toBe('unclear');
    expect(r.note).toMatch(/counted as taxable/);
    expect(getPensionDTAExemption(country, type)).toBeNull();
  });

  it('other_pension never matches a rule', () => {
    expect(getPensionTreatyResult('Canada', 'other_pension').status).toBe('unclear');
  });

  it('a DTA country not yet reviewed is flagged, not exempted', () => {
    const r = getPensionTreatyResult('France', 'government_service');
    expect(r.status).toBe('not_reviewed');
    expect(r.note).toMatch(/not yet checked/);
  });

  it('a non-DTA country says there is no treaty', () => {
    const r = getPensionTreatyResult('Brazil', 'government_service');
    expect(r.status).toBe('taxable');
    expect(r.note).toMatch(/no tax treaty/);
  });

  it('matches country names case-insensitively, but not aliases', () => {
    expect(getPensionTreatyResult('canada', 'private_occupational').status).toBe('exempt');
    expect(getPensionTreatyResult('USA', 'social_security').status).not.toBe('exempt');
  });
});

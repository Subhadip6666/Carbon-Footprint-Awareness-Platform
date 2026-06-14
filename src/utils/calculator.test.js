import { describe, test, expect } from 'vitest';
import { calculate, calculateActivityEmission, calculateFootprint, getEmissionFactor } from './calculator';

describe('calculate() — simplified API', () => {
  test('petrol car 50km India', () => {
    expect(calculate('transport', 'petrol_car', 50, 'IN')).toBeCloseTo(9.30, 2);
  });

  test('grid electricity 200kWh India', () => {
    expect(calculate('energy', 'electricity', 200, 'IN')).toBeCloseTo(141.60, 2);
  });

  test('beef 2kg', () => {
    expect(calculate('food', 'beef', 2)).toBeCloseTo(54.00, 2);
  });

  test('total of above', () => {
    expect(9.30 + 141.60 + 54.00).toBeCloseTo(204.90, 2);
  });

  test('zero quantity returns 0', () => {
    expect(calculate('transport', 'petrol_car', 0, 'IN')).toBe(0);
  });

  test('negative quantity returns 0', () => {
    expect(calculate('transport', 'petrol_car', -10, 'IN')).toBe(0);
  });

  test('unknown activity type returns 0', () => {
    expect(calculate('unknown', 'unknown', 10)).toBe(0);
  });

  test('missing region falls back to global average', () => {
    const result = calculate('energy', 'electricity', 100, 'XX');
    expect(result).toBeGreaterThan(0);
  });
});

describe('calculateActivityEmission()', () => {
  test('returns correct value for known activity with region', () => {
    const activity = { category: 'transport', subtype: 'car_petrol', quantity: 100 };
    const profile = { region: 'UK' };
    // UK petrol car factor is 0.171, 100 * 0.171 = 17.10
    expect(calculateActivityEmission(activity, profile)).toBeCloseTo(17.10, 2);
  });

  test('applies green tariff multiplier to electricity', () => {
    const activity = { category: 'energy', subtype: 'electricity', quantity: 100 };
    const standardProfile = { region: 'IN', energyTariff: 'standard' };
    const greenProfile = { region: 'IN', energyTariff: 'green' };

    const standardResult = calculateActivityEmission(activity, standardProfile);
    const greenResult = calculateActivityEmission(activity, greenProfile);

    expect(greenResult).toBeLessThan(standardResult);
    // Green = standard * 0.15
    expect(greenResult).toBeCloseTo(standardResult * 0.15, 2);
  });

  test('returns 0 for unknown activity', () => {
    const activity = { category: 'fictional', subtype: 'teleportation', quantity: 50 };
    expect(calculateActivityEmission(activity, { region: 'IN' })).toBe(0);
  });

  test('falls back to GLOBAL when profile has no region', () => {
    const activity = { category: 'transport', subtype: 'car_petrol', quantity: 100 };
    const result = calculateActivityEmission(activity, null);
    // GLOBAL petrol car factor is 0.190, 100 * 0.190 = 19.0
    expect(result).toBeCloseTo(19.0, 2);
  });
});

describe('calculateFootprint()', () => {
  test('aggregates multiple activities correctly', () => {
    const activities = [
      { category: 'transport', subtype: 'car_petrol', quantity: 50 },
      { category: 'energy', subtype: 'electricity', quantity: 200 },
      { category: 'food', subtype: 'beef', quantity: 2 },
    ];
    const profile = { region: 'IN' };
    const result = calculateFootprint(activities, profile);

    expect(result.total).toBeCloseTo(204.90, 2);
    expect(result.breakdown.transport).toBeCloseTo(9.30, 2);
    expect(result.breakdown.energy).toBeCloseTo(141.60, 2);
    expect(result.breakdown.food).toBeCloseTo(54.00, 2);
  });

  test('returns zero totals for empty activity list', () => {
    const result = calculateFootprint([], { region: 'IN' });
    expect(result.total).toBe(0);
    expect(result.breakdown.transport).toBe(0);
    expect(result.breakdown.energy).toBe(0);
    expect(result.breakdown.food).toBe(0);
  });

  test('calculates per-capita correctly with household size', () => {
    const activities = [
      { category: 'food', subtype: 'beef', quantity: 4 },
    ];
    const profile = { region: 'IN', householdSize: 2 };
    const result = calculateFootprint(activities, profile);

    // 4kg beef * 27.0 = 108.0 total, 108.0 / 2 = 54.0 per capita
    expect(result.total).toBeCloseTo(108.0, 2);
    expect(result.perCapita).toBeCloseTo(54.0, 2);
  });
});

describe('getEmissionFactor()', () => {
  test('returns factor with estimated:false for known region', () => {
    const factor = getEmissionFactor('transport', 'car_petrol', 'IN');
    expect(factor).not.toBeNull();
    expect(factor.estimated).toBe(false);
    expect(factor.value).toBe(0.186);
  });

  test('returns factor with estimated:true for unknown region', () => {
    const factor = getEmissionFactor('transport', 'car_petrol', 'XX');
    expect(factor).not.toBeNull();
    expect(factor.estimated).toBe(true);
    expect(factor.value).toBe(0.190); // GLOBAL fallback
  });

  test('returns null for unknown category/subtype', () => {
    expect(getEmissionFactor('unknown', 'unknown', 'IN')).toBeNull();
  });
});

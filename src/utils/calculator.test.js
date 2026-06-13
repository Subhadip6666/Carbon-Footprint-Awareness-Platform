import { describe, it, expect } from 'vitest';
import { calculateActivityEmission, calculateFootprint } from './calculator';

describe('calculator.js', () => {
  it('petrol car, 50km, India -> expect 9.30 kg CO2e', () => {
    const activity = { category: 'transport', subtype: 'car_petrol', quantity: 50 };
    const profile = { region: 'IN' };
    expect(calculateActivityEmission(activity, profile)).toBeCloseTo(9.30);
  });

  it('grid electricity, 200kWh, India -> expect 141.60 kg CO2e', () => {
    const activity = { category: 'energy', subtype: 'electricity', quantity: 200 };
    const profile = { region: 'IN' };
    expect(calculateActivityEmission(activity, profile)).toBeCloseTo(141.60);
  });

  it('beef, 2kg -> expect 54.00 kg CO2e', () => {
    const activity = { category: 'food', subtype: 'beef', quantity: 2 };
    // Profile region doesn't matter for beef since all are 27.0
    expect(calculateActivityEmission(activity, { region: 'GLOBAL' })).toBeCloseTo(54.00);
  });

  it('total of above three -> expect 204.90 kg CO2e', () => {
    const activities = [
      { category: 'transport', subtype: 'car_petrol', quantity: 50 },
      { category: 'energy', subtype: 'electricity', quantity: 200 },
      { category: 'food', subtype: 'beef', quantity: 2 }
    ];
    const profile = { region: 'IN' };
    const result = calculateFootprint(activities, profile);
    expect(result.total).toBeCloseTo(204.90);
  });

  it('zero quantity -> expect 0.00 kg CO2e', () => {
    const activity = { category: 'transport', subtype: 'car_petrol', quantity: 0 };
    expect(calculateActivityEmission(activity, { region: 'IN' })).toBe(0);
  });

  it('unknown activity type -> expect 0.00 kg CO2e', () => {
    const activity = { category: 'unknown', subtype: 'type', quantity: 100 };
    expect(calculateActivityEmission(activity, { region: 'IN' })).toBe(0);
  });

  it('missing region -> fallback to global average, result tagged estimated: true', () => {
    // Petrol car global is 0.190, 100km * 0.190 = 19.0
    const activity = { category: 'transport', subtype: 'car_petrol', quantity: 100 };
    // Provide no region
    expect(calculateActivityEmission(activity, null)).toBeCloseTo(19.0);
    
    // Check estimated tag using getEmissionFactor
    const { getEmissionFactor } = require('./calculator');
    const factor = getEmissionFactor('transport', 'car_petrol', null);
    expect(factor.estimated).toBe(true);
  });
});

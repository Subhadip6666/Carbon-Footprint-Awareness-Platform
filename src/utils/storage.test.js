import { describe, test, expect, beforeEach, vi } from 'vitest';
import { saveActivity, getActivities, getProfile, saveProfile, clearAll } from './storage';

describe('storage.js', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('saves and retrieves activities correctly', () => {
    const activity = { id: 1, type: 'transport', quantity: 50 };
    saveActivity(activity);
    const stored = getActivities();
    expect(stored.length).toBe(1);
    expect(stored[0].type).toBe('transport');
    expect(stored[0].quantity).toBe(50);
  });

  test('returns empty array when localStorage is empty', () => {
    localStorage.clear();
    expect(getActivities()).toEqual([]);
  });

  test('handles corrupted localStorage without crashing', () => {
    localStorage.setItem('carboniq_activities', 'CORRUPTED{{{');
    expect(() => getActivities()).not.toThrow();
    expect(getActivities()).toEqual([]);
  });

  test('handles extremely large activity list', () => {
    const big = Array.from({ length: 10000 }, (_, index) => ({ id: index, quantity: index }));
    // Save them one at a time would be slow, so test the underlying storage directly
    localStorage.setItem('carboniq_activities', JSON.stringify(big));
    const loaded = getActivities();
    expect(loaded.length).toBe(10000);
    expect(loaded[9999].id).toBe(9999);
  });

  test('saves and retrieves profile correctly', () => {
    const profile = { region: 'IN', householdSize: 3, energyTariff: 'green' };
    saveProfile(profile);
    const stored = getProfile();
    expect(stored).toEqual(profile);
  });

  test('clearAll removes all stored data', () => {
    saveActivity({ type: 'food', quantity: 5 });
    saveProfile({ region: 'US' });
    clearAll();
    expect(getActivities()).toEqual([]);
    expect(getProfile()).toBeNull();
  });

  test('handles QuotaExceededError gracefully', () => {
    const setItemMock = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });

    expect(() => saveActivity({ type: 'transport', quantity: 100 })).not.toThrow();

    setItemMock.mockRestore();
  });
});

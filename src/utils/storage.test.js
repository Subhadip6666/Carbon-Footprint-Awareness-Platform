import { describe, it, expect, beforeEach, vi } from 'vitest';
import { saveActivity, getActivities, safeGet } from './storage';

describe('storage.js', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('save activities -> retrieve same activities after simulated refresh', () => {
    const activity = { category: 'food', subtype: 'beef', quantity: 2 };
    saveActivity(activity);
    
    // Simulate refresh by grabbing directly
    const stored = getActivities();
    expect(stored.length).toBe(1);
    expect(stored[0].category).toBe('food');
    expect(stored[0].subtype).toBe('beef');
  });

  it('corrupted localStorage value -> returns empty array default, no crash', () => {
    localStorage.setItem('carboniq_activities', '{corrupted_json: "true"');
    const result = getActivities();
    expect(result).toEqual([]);
  });

  it('oversized input -> handled without crashing', () => {
    // Stringify a large payload
    const largeObj = { data: new Array(10000).fill('big string') };
    const key = 'test_large_key';
    
    // Mock local storage to throw quota exceeded
    const setItemMock = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    
    // Attempting to save
    // safeSet is internal, but we can call saveActivity
    const activity = { category: 'transport', ...largeObj };
    
    // Should not crash
    expect(() => saveActivity(activity)).not.toThrow();
    
    setItemMock.mockRestore();
  });
});

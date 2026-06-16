/**
 * @module storage
 * @description LocalStorage persistence layer for CarbonIQ.
 * All data is stored as JSON strings under namespaced keys.
 * Provides safe read/write with type validation and error recovery.
 */

/**
 * Storage key constants used to namespace CarbonIQ data in localStorage.
 * @type {Object.<string, string>}
 */
const STORAGE_KEYS = {
  PROFILE: 'carboniq_profile',
  ACTIVITIES: 'carboniq_activities',
  RECOMMENDATIONS: 'carboniq_recommendations',
  ONBOARDING: 'carboniq_onboarded',
};

/**
 * Safely retrieve and parse a value from localStorage.
 * Returns the fallback if the key doesn't exist, the value is corrupted JSON,
 * or the parsed type doesn't match the fallback type.
 *
 * @param {string} key - The localStorage key to read
 * @param {*} fallback - Default value to return on any failure
 * @returns {*} The parsed value from storage, or the fallback
 */
function safeGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    
    // Attempt to parse JSON. If it's malformed, the catch block will handle it.
    const parsed = JSON.parse(raw);
    
    // Ensure the structure matches the fallback (e.g., both are arrays or both are objects)
    // if a fallback was provided.
    if (fallback !== null && fallback !== undefined) {
      if (Array.isArray(fallback) && !Array.isArray(parsed)) return fallback;
      if (typeof fallback === 'object' && !Array.isArray(fallback) && typeof parsed !== 'object') return fallback;
    }
    
    return parsed;
  } catch (error) {
    return fallback;
  }
}

/**
 * Safely write a JSON-serialised value to localStorage.
 * Silently catches quota exceeded and other write errors.
 *
 * @param {string} key - The localStorage key to write
 * @param {*} value - The value to serialise and store
 */
function safeSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn('localStorage write failed:', error);
  }
}

// === Profile ===

/**
 * Retrieve the stored user profile.
 *
 * @returns {Object|null} The user profile object, or null if not set
 */
export function getProfile() {
  return safeGet(STORAGE_KEYS.PROFILE, null);
}

/**
 * Save the user profile to localStorage.
 *
 * @param {Object} profile - The profile object to persist
 */
export function saveProfile(profile) {
  safeSet(STORAGE_KEYS.PROFILE, profile);
}

// === Activities ===

/**
 * Retrieve all stored activities.
 *
 * @returns {Array<Object>} Array of activity objects, or empty array if none stored
 */
export function getActivities() {
  return safeGet(STORAGE_KEYS.ACTIVITIES, []);
}

/**
 * Append a new activity to the stored list.
 * Automatically assigns a unique ID and creation timestamp.
 *
 * @param {Object} activity - The activity data to save
 * @returns {Array<Object>} The updated activities array
 */
export function saveActivity(activity) {
  const activities = getActivities();
  activities.push({
    ...activity,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  });
  safeSet(STORAGE_KEYS.ACTIVITIES, activities);
  return activities;
}

/**
 * Delete an activity by its unique ID.
 *
 * @param {string} id - The UUID of the activity to remove
 * @returns {Array<Object>} The updated activities array
 */
export function deleteActivity(id) {
  const activities = getActivities().filter(activity => activity.id !== id);
  safeSet(STORAGE_KEYS.ACTIVITIES, activities);
  return activities;
}

// === Recommendations ===

/**
 * Retrieve recommendation statuses (adopted, dismissed, pending).
 *
 * @returns {Object.<string, {status: string, timestamp: string}>} Map of recommendation ID to status
 */
export function getRecommendationStatuses() {
  return safeGet(STORAGE_KEYS.RECOMMENDATIONS, {});
}

/**
 * Update the status of a specific recommendation.
 *
 * @param {string} id - The recommendation ID
 * @param {string} status - The new status ('adopted', 'dismissed', or 'pending')
 * @returns {Object.<string, {status: string, timestamp: string}>} The updated statuses map
 */
export function setRecommendationStatus(id, status) {
  const statuses = getRecommendationStatuses();
  statuses[id] = { status, timestamp: new Date().toISOString() };
  safeSet(STORAGE_KEYS.RECOMMENDATIONS, statuses);
  return statuses;
}

// === Onboarding ===

/**
 * Check whether the user has completed onboarding.
 *
 * @returns {boolean} True if onboarding is complete
 */
export function isOnboarded() {
  return safeGet(STORAGE_KEYS.ONBOARDING, false);
}

/**
 * Mark onboarding as complete.
 */
export function markOnboarded() {
  safeSet(STORAGE_KEYS.ONBOARDING, true);
}

// === Clear ===

/**
 * Remove all CarbonIQ data from localStorage.
 * Useful for testing or user-initiated data reset.
 */
export function clearAll() {
  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
}

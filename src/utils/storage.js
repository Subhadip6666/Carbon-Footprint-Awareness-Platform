const STORAGE_KEYS = {
  PROFILE: 'carboniq_profile',
  ACTIVITIES: 'carboniq_activities',
  RECOMMENDATIONS: 'carboniq_recommendations',
  ONBOARDING: 'carboniq_onboarded',
};

function safeGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null || raw === undefined) return fallback;
    
    const parsed = JSON.parse(raw);
    
    // Type validation
    if (fallback !== null && fallback !== undefined) {
      const fallbackType = Array.isArray(fallback) ? 'array' : typeof fallback;
      const parsedType = Array.isArray(parsed) ? 'array' : typeof parsed;
      if (parsedType !== fallbackType) {
        return fallback;
      }
    }
    return parsed;
  } catch (error) {
    console.warn(`Error parsing localStorage key "${key}":`, error);
    return fallback;
  }
}

function safeSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('localStorage write failed:', e);
  }
}

// === Profile ===

export function getProfile() {
  return safeGet(STORAGE_KEYS.PROFILE, null);
}

export function saveProfile(profile) {
  safeSet(STORAGE_KEYS.PROFILE, profile);
}

// === Activities ===

export function getActivities() {
  return safeGet(STORAGE_KEYS.ACTIVITIES, []);
}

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

export function deleteActivity(id) {
  const activities = getActivities().filter(a => a.id !== id);
  safeSet(STORAGE_KEYS.ACTIVITIES, activities);
  return activities;
}

// === Recommendations ===

export function getRecommendationStatuses() {
  return safeGet(STORAGE_KEYS.RECOMMENDATIONS, {});
}

export function setRecommendationStatus(id, status) {
  const statuses = getRecommendationStatuses();
  statuses[id] = { status, timestamp: new Date().toISOString() };
  safeSet(STORAGE_KEYS.RECOMMENDATIONS, statuses);
  return statuses;
}

// === Onboarding ===

export function isOnboarded() {
  return safeGet(STORAGE_KEYS.ONBOARDING, false);
}

export function markOnboarded() {
  safeSet(STORAGE_KEYS.ONBOARDING, true);
}

// === Clear ===

export function clearAll() {
  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
}

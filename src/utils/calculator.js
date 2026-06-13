export const EMISSION_FACTORS = {
  transport_car_petrol: { category: "transport", subtype: "car_petrol", unit: "km", scope: 1, regions: { UK: 0.171, US: 0.213, EU: 0.190, IN: 0.186, GLOBAL: 0.190 }, label: "Petrol Car" },
  transport_car_diesel: { category: "transport", subtype: "car_diesel", unit: "km", scope: 1, regions: { UK: 0.168, US: 0.195, EU: 0.175, IN: 0.172, GLOBAL: 0.178 }, label: "Diesel Car" },
  transport_car_electric: { category: "transport", subtype: "car_electric", unit: "km", scope: 2, regions: { UK: 0.046, US: 0.060, EU: 0.038, IN: 0.112, GLOBAL: 0.055 }, label: "Electric Car" },
  transport_car_hybrid: { category: "transport", subtype: "car_hybrid", unit: "km", scope: 1, regions: { UK: 0.110, US: 0.135, EU: 0.120, IN: 0.125, GLOBAL: 0.122 }, label: "Hybrid Car" },
  transport_motorcycle: { category: "transport", subtype: "motorcycle", unit: "km", scope: 1, regions: { UK: 0.103, US: 0.115, EU: 0.098, IN: 0.055, GLOBAL: 0.092 }, label: "Motorcycle" },
  transport_bus: { category: "transport", subtype: "bus", unit: "km", scope: 3, regions: { UK: 0.089, US: 0.097, EU: 0.068, IN: 0.052, GLOBAL: 0.077 }, label: "Bus" },
  transport_train: { category: "transport", subtype: "train", unit: "km", scope: 3, regions: { UK: 0.035, US: 0.041, EU: 0.028, IN: 0.010, GLOBAL: 0.029 }, label: "Train" },
  transport_metro: { category: "transport", subtype: "metro", unit: "km", scope: 3, regions: { UK: 0.028, US: 0.033, EU: 0.022, IN: 0.008, GLOBAL: 0.023 }, label: "Metro / Subway" },
  transport_flight_short: { category: "transport", subtype: "flight_short", unit: "km", scope: 3, regions: { UK: 0.255, US: 0.255, EU: 0.255, IN: 0.255, GLOBAL: 0.255 }, label: "Short-haul Flight (<1500 km)" },
  transport_flight_long: { category: "transport", subtype: "flight_long", unit: "km", scope: 3, regions: { UK: 0.195, US: 0.195, EU: 0.195, IN: 0.195, GLOBAL: 0.195 }, label: "Long-haul Flight (>1500 km)" },
  transport_bicycle: { category: "transport", subtype: "bicycle", unit: "km", scope: 1, regions: { UK: 0, US: 0, EU: 0, IN: 0, GLOBAL: 0 }, label: "Bicycle" },
  transport_walk: { category: "transport", subtype: "walk", unit: "km", scope: 1, regions: { UK: 0, US: 0, EU: 0, IN: 0, GLOBAL: 0 }, label: "Walking" },
  energy_electricity: { category: "energy", subtype: "electricity", unit: "kWh", scope: 2, regions: { UK: 0.207, US: 0.390, EU: 0.230, IN: 0.708, GLOBAL: 0.380 }, label: "Grid Electricity" },
  energy_natural_gas: { category: "energy", subtype: "natural_gas", unit: "m³", scope: 1, regions: { UK: 2.02, US: 1.89, EU: 2.02, IN: 1.95, GLOBAL: 1.97 }, label: "Natural Gas" },
  energy_heating_oil: { category: "energy", subtype: "heating_oil", unit: "litres", scope: 1, regions: { UK: 2.54, US: 2.68, EU: 2.54, IN: 2.60, GLOBAL: 2.59 }, label: "Heating Oil" },
  energy_lpg: { category: "energy", subtype: "lpg", unit: "litres", scope: 1, regions: { UK: 1.51, US: 1.51, EU: 1.51, IN: 1.51, GLOBAL: 1.51 }, label: "LPG (Cooking Gas)" },
  energy_wood: { category: "energy", subtype: "wood", unit: "kg", scope: 1, regions: { UK: 0.07, US: 0.07, EU: 0.07, IN: 0.07, GLOBAL: 0.07 }, label: "Wood / Biomass" },
  energy_solar: { category: "energy", subtype: "solar", unit: "kWh", scope: 2, regions: { UK: 0.020, US: 0.020, EU: 0.020, IN: 0.020, GLOBAL: 0.020 }, label: "Solar Panel (lifecycle)" },
  food_beef: { category: "food", subtype: "beef", unit: "kg", scope: 3, regions: { UK: 27.0, US: 27.0, EU: 27.0, IN: 27.0, GLOBAL: 27.0 }, label: "Beef" },
  food_lamb: { category: "food", subtype: "lamb", unit: "kg", scope: 3, regions: { UK: 24.0, US: 24.0, EU: 24.0, IN: 24.0, GLOBAL: 24.0 }, label: "Lamb / Mutton" },
  food_pork: { category: "food", subtype: "pork", unit: "kg", scope: 3, regions: { UK: 7.6, US: 7.6, EU: 7.6, IN: 7.6, GLOBAL: 7.6 }, label: "Pork" },
  food_chicken: { category: "food", subtype: "chicken", unit: "kg", scope: 3, regions: { UK: 6.9, US: 6.9, EU: 6.9, IN: 6.9, GLOBAL: 6.9 }, label: "Chicken" },
  food_fish: { category: "food", subtype: "fish", unit: "kg", scope: 3, regions: { UK: 5.4, US: 5.4, EU: 5.4, IN: 5.4, GLOBAL: 5.4 }, label: "Fish" },
  food_eggs: { category: "food", subtype: "eggs", unit: "kg", scope: 3, regions: { UK: 4.8, US: 4.8, EU: 4.8, IN: 4.8, GLOBAL: 4.8 }, label: "Eggs" },
  food_cheese: { category: "food", subtype: "cheese", unit: "kg", scope: 3, regions: { UK: 13.5, US: 13.5, EU: 13.5, IN: 13.5, GLOBAL: 13.5 }, label: "Cheese" },
  food_dairy_milk: { category: "food", subtype: "dairy_milk", unit: "litres", scope: 3, regions: { UK: 3.2, US: 3.2, EU: 3.2, IN: 3.2, GLOBAL: 3.2 }, label: "Dairy Milk" },
  food_rice: { category: "food", subtype: "rice", unit: "kg", scope: 3, regions: { UK: 2.7, US: 2.7, EU: 2.7, IN: 2.7, GLOBAL: 2.7 }, label: "Rice" },
  food_pasta: { category: "food", subtype: "pasta", unit: "kg", scope: 3, regions: { UK: 1.3, US: 1.3, EU: 1.3, IN: 1.3, GLOBAL: 1.3 }, label: "Pasta / Noodles" },
  food_bread: { category: "food", subtype: "bread", unit: "kg", scope: 3, regions: { UK: 0.8, US: 0.8, EU: 0.8, IN: 0.8, GLOBAL: 0.8 }, label: "Bread" },
  food_vegetables: { category: "food", subtype: "vegetables", unit: "kg", scope: 3, regions: { UK: 2.0, US: 2.0, EU: 2.0, IN: 2.0, GLOBAL: 2.0 }, label: "Vegetables (avg)" },
  food_fruits: { category: "food", subtype: "fruits", unit: "kg", scope: 3, regions: { UK: 1.1, US: 1.1, EU: 1.1, IN: 1.1, GLOBAL: 1.1 }, label: "Fruits (avg)" },
  food_tofu: { category: "food", subtype: "tofu", unit: "kg", scope: 3, regions: { UK: 3.0, US: 3.0, EU: 3.0, IN: 3.0, GLOBAL: 3.0 }, label: "Tofu / Soy" },
  food_lentils: { category: "food", subtype: "lentils", unit: "kg", scope: 3, regions: { UK: 0.9, US: 0.9, EU: 0.9, IN: 0.9, GLOBAL: 0.9 }, label: "Lentils / Pulses" },
  food_nuts: { category: "food", subtype: "nuts", unit: "kg", scope: 3, regions: { UK: 2.3, US: 2.3, EU: 2.3, IN: 2.3, GLOBAL: 2.3 }, label: "Nuts" },
  food_coffee: { category: "food", subtype: "coffee", unit: "kg", scope: 3, regions: { UK: 16.5, US: 16.5, EU: 16.5, IN: 16.5, GLOBAL: 16.5 }, label: "Coffee (beans)" },
  food_chocolate: { category: "food", subtype: "chocolate", unit: "kg", scope: 3, regions: { UK: 19.0, US: 19.0, EU: 19.0, IN: 19.0, GLOBAL: 19.0 }, label: "Chocolate" }
};

export const CATEGORY_SUBTYPES = {};
Object.values(EMISSION_FACTORS).forEach(f => {
  if (!CATEGORY_SUBTYPES[f.category]) {
    CATEGORY_SUBTYPES[f.category] = [];
  }
  CATEGORY_SUBTYPES[f.category].push({
    value: f.subtype,
    label: f.label,
    unit: f.unit,
  });
});

export const UNIQUE_CATEGORIES = Object.keys(CATEGORY_SUBTYPES);

export const TARIFF_MULTIPLIERS = {
  green: 0.15,
  mixed: 0.60,
  standard: 1.0,
};

/**
 * Resolve the emission factor for a given category, subtype, and region.
 * Falls back to GLOBAL if no region-specific factor is found.
 */
export function getEmissionFactor(category, subtype, region) {
  const factor = EMISSION_FACTORS[`${category}_${subtype}`];
  if (!factor) return null;

  const hasRegion = region && factor.regions[region] !== undefined;
  const regionValue = hasRegion ? factor.regions[region] : (factor.regions['GLOBAL'] ?? 0);
  
  return {
    value: regionValue,
    unit: factor.unit,
    label: factor.label,
    scope: factor.scope,
    estimated: !hasRegion,
  };
}

/**
 * Calculate CO2e for a single activity.
 * Returns kg CO₂e.
 */
export function calculateActivityEmission(activity, userProfile) {
  const { category, subtype, quantity } = activity;
  const region = userProfile?.region || 'GLOBAL';

  const factor = getEmissionFactor(category, subtype, region);
  if (!factor) return 0;

  let co2e = quantity * factor.value;

  // Green tariff adjustment for electricity
  if (category === 'energy' && subtype === 'electricity') {
    const tariff = userProfile?.energyTariff || 'standard';
    co2e *= (TARIFF_MULTIPLIERS[tariff] || TARIFF_MULTIPLIERS.standard);
  }

  return Math.round(co2e * 100) / 100;
}

/**
 * Calculate total footprint from a list of activities.
 * Returns { total, breakdown, perCapita, byScope }
 */
export function calculateFootprint(activities, userProfile) {
  const breakdown = {
    transport: 0,
    energy: 0,
    food: 0,
    shopping: 0,
  };

  const byScope = { 1: 0, 2: 0, 3: 0 };

  activities.forEach(activity => {
    const co2e = calculateActivityEmission(activity, userProfile);
    const category = activity.category;
    if (breakdown[category] !== undefined) {
      breakdown[category] += co2e;
    }

    const factor = getEmissionFactor(activity.category, activity.subtype, userProfile?.region || 'GLOBAL');
    if (factor) {
      byScope[factor.scope] = (byScope[factor.scope] || 0) + co2e;
    }
  });

  // Round all values
  Object.keys(breakdown).forEach(k => {
    breakdown[k] = Math.round(breakdown[k] * 100) / 100;
  });
  Object.keys(byScope).forEach(k => {
    byScope[k] = Math.round(byScope[k] * 100) / 100;
  });

  const total = Object.values(breakdown).reduce((sum, v) => sum + v, 0);
  const householdSize = userProfile?.householdSize || 1;
  const perCapita = Math.round((total / householdSize) * 100) / 100;

  return {
    total: Math.round(total * 100) / 100,
    breakdown,
    perCapita,
    byScope,
  };
}

/**
 * Get all available subtypes for a category.
 */
export function getSubtypesForCategory(category) {
  return CATEGORY_SUBTYPES[category] || [];
}

/**
 * Get all unique categories.
 */
export function getCategories() {
  return UNIQUE_CATEGORIES;
}

/**
 * Get a human-readable label for a unit.
 */
export function getUnitLabel(unit) {
  const labels = {
    km: 'km',
    kWh: 'kWh',
    kg: 'kg',
    litres: 'litres',
    'm³': 'm³',
  };
  return labels[unit] || unit;
}

/**
 * Get weekly data from activities (last 7 days).
 */
export function getWeeklyTrend(activities, userProfile) {
  const now = new Date();
  const days = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    const dayActivities = activities.filter(a => a.activityDate === dateStr);

    const dayTotal = dayActivities.reduce((sum, a) => {
      return sum + calculateActivityEmission(a, userProfile);
    }, 0);

    days.push({
      date: dateStr,
      label: date.toLocaleDateString('en', { weekday: 'short' }),
      total: Math.round(dayTotal * 100) / 100,
    });
  }

  return days;
}

/**
 * Category metadata for display.
 */
export const CATEGORY_META = {
  transport: { icon: '🚗', color: '#3b82f6', label: 'Transport' },
  energy: { icon: '⚡', color: '#f59e0b', label: 'Energy' },
  food: { icon: '🍽️', color: '#ef4444', label: 'Food' },
  shopping: { icon: '🛍️', color: '#8b5cf6', label: 'Shopping' },
};

/**
 * Region metadata for display.
 */
export const REGION_META = {
  UK: { label: 'United Kingdom', flag: '🇬🇧' },
  US: { label: 'United States', flag: '🇺🇸' },
  EU: { label: 'European Union', flag: '🇪🇺' },
  IN: { label: 'India', flag: '🇮🇳' },
};

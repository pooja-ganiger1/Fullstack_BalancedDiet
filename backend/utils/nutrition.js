import { foods } from '../data/foods.js';

const activityMultipliers = { Low: 1.2, Medium: 1.55, High: 1.725 };

export function calculateNutrition(profile) {
  const { age, height, weight, gender, activityLevel, goal } = profile;
  const heightMeters = height / 100;
  const bmi = Number((weight / (heightMeters * heightMeters)).toFixed(1));
  const genderAdjustment = gender === 'Male' ? 5 : gender === 'Female' ? -161 : -78;
  const bmr = (10 * weight) + (6.25 * height) - (5 * age) + genderAdjustment;
  const goalAdjustment = { 'Weight Loss': -400, 'Weight Gain': 300, Maintain: 0, 'Muscle Gain': 250 }[goal];
  const dailyCalories = Math.max(1200, Math.round(bmr * activityMultipliers[activityLevel] + goalAdjustment));
  return { bmi, bmr: Math.round(bmr), dailyCalories };
}

export function buildWeeklyPlan(profile, dailyCalories) {
  const preference = profile.dietType;
  const excluded = (profile.allergies || []).map((item) => item.trim().toLowerCase()).filter(Boolean);
  const allowedFoods = foods.filter((food) =>
    (preference === 'Non-Veg' || food.type !== 'Non-Veg') &&
    (preference !== 'Vegan' || food.type === 'Vegan') &&
    !food.allergies.some((allergen) => excluded.includes(allergen))
  );
  const mealCategories = [
    { key: 'breakfast', share: 0.25 },
    { key: 'lunch', share: 0.35 },
    { key: 'snacks', share: 0.15 },
    { key: 'dinner', share: 0.25 }
  ];
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  return days.map((day, dayIndex) => {
    const meals = {};
    for (const { key, share } of mealCategories) {
      const options = allowedFoods.filter((food) => food.category === key);
      if (!options.length) throw new Error(`No ${key} options available for this diet and allergy combination`);
      const target = dailyCalories * share;
      const goalProteinBoost = profile.goal === 'Muscle Gain' ? 0.8 : 0.35;
      options.sort((a, b) => {
        const scoreA = Math.abs(a.calories - target) - a.protein * goalProteinBoost;
        const scoreB = Math.abs(b.calories - target) - b.protein * goalProteinBoost;
        return scoreA - scoreB;
      });
      const food = options[(dayIndex + (profile.goal === 'Weight Loss' ? 1 : 0)) % Math.min(options.length, 4)];
      const servings = Math.max(0.1, Number((target / food.calories).toFixed(2)));
      meals[key] = {
        name: food.name,
        calories: Math.round(food.calories * servings),
        protein: Math.round(food.protein * servings),
        servings,
        type: food.type
      };
    }
    return { day, ...meals };
  });
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateNutrition, buildWeeklyPlan } from './nutrition.js';

const profile = {
  age: 30, height: 170, weight: 70, gender: 'Female',
  activityLevel: 'Medium', goal: 'Maintain', dietType: 'Veg', allergies: []
};

test('calculates BMI and daily calories using profile inputs', () => {
  const result = calculateNutrition(profile);
  assert.equal(result.bmi, 24.2);
  assert.ok(result.dailyCalories > 1500);
});

test('balances each day around the personalized calorie target', () => {
  const target = 2000;
  const plan = buildWeeklyPlan(profile, target);
  for (const day of plan) {
    const total = [day.breakfast, day.lunch, day.snacks, day.dinner].reduce((sum, meal) => sum + meal.calories, 0);
    assert.ok(Math.abs(total - target) <= 10);
    assert.ok([day.breakfast, day.lunch, day.snacks, day.dinner].every((meal) => meal.servings > 0));
  }
});

test('creates seven days of meals respecting vegan and allergy preferences', () => {
  const plan = buildWeeklyPlan({ ...profile, dietType: 'Vegan', allergies: ['soy'] }, 2000);
  assert.equal(plan.length, 7);
  for (const day of plan) {
    for (const meal of [day.breakfast, day.lunch, day.snacks, day.dinner]) {
      assert.notEqual(meal.type, 'Non-Veg');
      assert.doesNotMatch(meal.name, /tofu/i);
    }
  }
});

test('includes non-vegetarian meals for non-vegetarian plans', () => {
  const plan = buildWeeklyPlan({ ...profile, dietType: 'Non-Veg' }, 2100);
  assert.equal(plan.length, 7);
  assert.ok(plan.some((day) => [day.breakfast, day.lunch, day.snacks, day.dinner].some((meal) => meal.type === 'Non-Veg')));
});

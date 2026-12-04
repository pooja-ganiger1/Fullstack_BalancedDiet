import { Router } from 'express';
import requireAuth from '../middleware/auth.js';
import User from '../models/User.js';
import DietPlan from '../models/DietPlan.js';
import { calculateNutrition, buildWeeklyPlan } from '../utils/nutrition.js';
import { foods } from '../data/foods.js';

const router = Router();
router.use(requireAuth);

router.get('/foods', (_req, res) => res.json({ foods }));

router.post('/generate', async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const required = ['age', 'height', 'weight', 'gender', 'goal', 'dietType', 'activityLevel'];
    const missing = required.filter((field) => user[field] === undefined || user[field] === null);
    if (missing.length) return res.status(400).json({ message: 'Complete your profile before generating a plan', missing });
    const nutrition = calculateNutrition(user);
    const weeklyPlan = buildWeeklyPlan(user, nutrition.dailyCalories);
    const plan = await DietPlan.findOneAndUpdate(
      { userId: req.userId },
      { userId: req.userId, bmi: nutrition.bmi, dailyCalories: nutrition.dailyCalories, weeklyPlan, createdAt: new Date() },
      { new: true, upsert: true, runValidators: true }
    );
    return res.json({ plan });
  } catch (error) {
    if (error.message.startsWith('No ')) return res.status(422).json({ message: error.message });
    return next(error);
  }
});

router.get('/my-plan', async (req, res, next) => {
  try {
    const plan = await DietPlan.findOne({ userId: req.userId });
    if (!plan) return res.status(404).json({ message: 'No diet plan found. Complete your profile and generate one.' });
    return res.json({ plan });
  } catch (error) {
    return next(error);
  }
});

export default router;

import { Router } from 'express';
import requireAuth from '../middleware/auth.js';
import FoodLog from '../models/FoodLog.js';
import WaterLog from '../models/WaterLog.js';
import WeightLog from '../models/WeightLog.js';
import User from '../models/User.js';
import { foods } from '../data/foods.js';

const router = Router();
router.use(requireAuth);

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

router.post('/food', async (req, res, next) => {
  try {
    const { foodName, calories, protein } = req.body;
    if (typeof foodName !== 'string' || !foodName.trim() || foodName.trim().length > 100 ||
        !Number.isFinite(calories) || calories < 0 || calories > 5000 ||
        !Number.isFinite(protein) || protein < 0 || protein > 300) {
      return res.status(400).json({ message: 'Provide a food name, valid calories and protein values' });
    }
    const log = await FoodLog.create({
      userId: req.userId, date: todayKey(), foodName: foodName.trim(), calories, protein
    });
    return res.status(201).json({ log });
  } catch (error) {
    return next(error);
  }
});

router.post('/water', async (req, res, next) => {
  try {
    const log = await WaterLog.findOneAndUpdate(
      { userId: req.userId, date: todayKey() },
      { $inc: { glasses: 1 }, $setOnInsert: { userId: req.userId, date: todayKey() } },
      { new: true, upsert: true, runValidators: true }
    );
    return res.status(201).json({ water: log });
  } catch (error) {
    return next(error);
  }
});

router.post('/weight', async (req, res, next) => {
  try {
    const { weight } = req.body;
    if (!Number.isFinite(weight) || weight < 30 || weight > 350) {
      return res.status(400).json({ message: 'Weight must be between 30 and 350 kg' });
    }
    const date = todayKey();
    const [log] = await Promise.all([
      WeightLog.findOneAndUpdate(
        { userId: req.userId, date },
        { userId: req.userId, date, weight },
        { new: true, upsert: true, runValidators: true }
      ),
      User.findByIdAndUpdate(req.userId, { weight })
    ]);
    return res.json({ log });
  } catch (error) {
    return next(error);
  }
});

router.get('/weights', async (req, res, next) => {
  try {
    const from = new Date();
    from.setUTCDate(from.getUTCDate() - 6);
    const firstDate = from.toISOString().slice(0, 10);
    const logs = await WeightLog.find({ userId: req.userId, date: { $gte: firstDate, $lte: todayKey() } }).sort({ date: 1 });
    return res.json({ weights: logs });
  } catch (error) {
    return next(error);
  }
});

router.get('/today', async (req, res, next) => {
  try {
    const date = todayKey();
    const [foodLogs, water] = await Promise.all([
      FoodLog.find({ userId: req.userId, date }).sort({ createdAt: 1 }),
      WaterLog.findOne({ userId: req.userId, date })
    ]);
    return res.json({
      date,
      foods: foodLogs,
      totals: {
        calories: foodLogs.reduce((sum, item) => sum + item.calories, 0),
        protein: foodLogs.reduce((sum, item) => sum + item.protein, 0)
      },
      water: water?.glasses || 0,
      foodCatalog: foods
    });
  } catch (error) {
    return next(error);
  }
});

export default router;

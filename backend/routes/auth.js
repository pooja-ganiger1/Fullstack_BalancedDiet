import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import requireAuth from '../middleware/auth.js';

const router = Router();

function createToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function publicUser(user) {
  const data = user.toObject ? user.toObject() : { ...user };
  delete data.password;
  return data;
}

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) {
      return res.status(400).json({ message: 'Name must be between 2 and 80 characters' });
    }
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Enter a valid email address' });
    }
    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.exists({ email: normalizedEmail })) return res.status(409).json({ message: 'An account with this email already exists' });
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: await bcrypt.hash(password, 12)
    });
    return res.status(201).json({ token: createToken(user.id), user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'An account with this email already exists' });
    return next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== 'string' || typeof password !== 'string') return res.status(400).json({ message: 'Email and password are required' });
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: 'Email or password is incorrect' });
    return res.json({ token: createToken(user.id), user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json({ user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

router.patch('/profile', requireAuth, async (req, res, next) => {
  try {
    const { age, height, weight, gender, goal, dietType, activityLevel, allergies } = req.body;
    const allowed = {
      age: [13, 110], height: [100, 250], weight: [30, 350]
    };
    for (const [field, [min, max]] of Object.entries(allowed)) {
      const value = req.body[field];
      if (!Number.isFinite(value) || value < min || value > max) {
        return res.status(400).json({ message: `${field} must be between ${min} and ${max}` });
      }
    }
    if (!['Male', 'Female', 'Other'].includes(gender) ||
        !['Weight Loss', 'Weight Gain', 'Maintain', 'Muscle Gain'].includes(goal) ||
        !['Veg', 'Non-Veg', 'Vegan'].includes(dietType) ||
        !['Low', 'Medium', 'High'].includes(activityLevel) ||
        !Array.isArray(allergies) || allergies.some((item) => typeof item !== 'string' || item.length > 40)) {
      return res.status(400).json({ message: 'Please provide valid profile and diet preferences' });
    }
    const user = await User.findByIdAndUpdate(req.userId, {
      age, height, weight, gender, goal, dietType, activityLevel,
      allergies: allergies.map((item) => item.trim()).filter(Boolean)
    }, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json({ user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

export default router;

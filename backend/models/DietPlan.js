import mongoose from 'mongoose';

const mealSchema = new mongoose.Schema({
  name: { type: String, required: true },
  calories: { type: Number, required: true },
  protein: { type: Number, required: true },
  servings: { type: Number, required: true, min: 0.1 },
  type: { type: String, enum: ['Veg', 'Non-Veg', 'Vegan'], required: true }
}, { _id: false });

const daySchema = new mongoose.Schema({
  day: { type: String, required: true },
  breakfast: { type: mealSchema, required: true },
  lunch: { type: mealSchema, required: true },
  snacks: { type: mealSchema, required: true },
  dinner: { type: mealSchema, required: true }
}, { _id: false });

const dietPlanSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
  bmi: { type: Number, required: true },
  dailyCalories: { type: Number, required: true },
  weeklyPlan: { type: [daySchema], required: true },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model('DietPlan', dietPlanSchema);

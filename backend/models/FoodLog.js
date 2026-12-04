import mongoose from 'mongoose';

const foodLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  date: { type: String, required: true, index: true },
  foodName: { type: String, required: true, trim: true, maxlength: 100 },
  calories: { type: Number, required: true, min: 0 },
  protein: { type: Number, required: true, min: 0 }
}, { timestamps: true });

foodLogSchema.index({ userId: 1, date: 1 });
export default mongoose.model('FoodLog', foodLogSchema);

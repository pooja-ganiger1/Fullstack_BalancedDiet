import mongoose from 'mongoose';

const weightLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true },
  weight: { type: Number, required: true, min: 30, max: 350 }
}, { timestamps: true });

weightLogSchema.index({ userId: 1, date: 1 }, { unique: true });
export default mongoose.model('WeightLog', weightLogSchema);

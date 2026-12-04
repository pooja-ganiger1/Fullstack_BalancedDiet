import mongoose from 'mongoose';

const waterLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true },
  glasses: { type: Number, default: 0, min: 0, max: 100 }
}, { timestamps: true });

waterLogSchema.index({ userId: 1, date: 1 }, { unique: true });
export default mongoose.model('WaterLog', waterLogSchema);

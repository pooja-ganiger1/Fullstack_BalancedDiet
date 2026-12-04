import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6, select: false },
  age: { type: Number, min: 13, max: 110 },
  height: { type: Number, min: 100, max: 250 },
  weight: { type: Number, min: 30, max: 350 },
  gender: { type: String, enum: ['Male', 'Female', 'Other'] },
  goal: { type: String, enum: ['Weight Loss', 'Weight Gain', 'Maintain', 'Muscle Gain'] },
  dietType: { type: String, enum: ['Veg', 'Non-Veg', 'Vegan'] },
  activityLevel: { type: String, enum: ['Low', 'Medium', 'High'] },
  allergies: { type: [String], default: [] }
}, { timestamps: true });

export default mongoose.model('User', userSchema);

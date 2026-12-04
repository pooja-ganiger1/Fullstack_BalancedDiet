import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import authRoutes from './routes/auth.js';
import dietRoutes from './routes/diet.js';
import trackerRoutes from './routes/tracker.js';
import User from './models/User.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/diet', dietRoutes);
app.use('/api/tracker', trackerRoutes);
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
});

const port = Number(process.env.PORT) || 5000;

async function seedDemoUser() {
  const email = 'demo@gmail.com';
  const existing = await User.findOne({ email });
  if (!existing) {
    const password = await bcrypt.hash('123456', 12);
    await User.create({ name: 'Demo User', email, password });
    console.log('Demo account created: demo@gmail.com / 123456');
  }
}

if (process.env.NODE_ENV !== 'test') {
  if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
    console.error('MONGODB_URI and JWT_SECRET must be set in backend/.env');
    process.exit(1);
  }
  mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
      console.log('Connected to MongoDB');
      await seedDemoUser();
      app.listen(port, () => console.log(`NutriBalance API listening on http://localhost:${port}`));
    })
    .catch((error) => {
      console.error('MongoDB connection failed:', error.message);
      process.exit(1);
    });
}

export default app;

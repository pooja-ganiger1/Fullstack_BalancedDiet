import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import User from '../models/User.js';
import DietPlan from '../models/DietPlan.js';
import FoodLog from '../models/FoodLog.js';
import WaterLog from '../models/WaterLog.js';
import WeightLog from '../models/WeightLog.js';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-with-sufficient-length';
const { default: app } = await import('../server.js');
let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

test('health endpoint confirms API availability', async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok' });
});

test('authentication endpoints reject malformed input', async () => {
  const registration = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'A', email: 'not-an-email', password: '123' })
  });
  assert.equal(registration.status, 400);
  const login = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'demo@gmail.com' })
  });
  assert.equal(login.status, 400);

});

test('private endpoints reject requests without a JWT', async () => {
  const response = await fetch(`${baseUrl}/api/diet/my-plan`);
  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { message: 'Authentication required' });
});

test('authenticated API workflow covers profile, plan, foods, water and weight', async (t) => {
  const methods = {
    userExists: User.exists, userCreate: User.create, userFindOne: User.findOne,
    userFindById: User.findById, userUpdate: User.findByIdAndUpdate,
    planFindAndUpdate: DietPlan.findOneAndUpdate, planFindOne: DietPlan.findOne,
    foodCreate: FoodLog.create, foodFind: FoodLog.find,
    waterFindAndUpdate: WaterLog.findOneAndUpdate, waterFindOne: WaterLog.findOne,
    weightFindAndUpdate: WeightLog.findOneAndUpdate, weightFind: WeightLog.find
  };
  const state = { user: null, plan: null, foods: [], water: null, weights: [] };
  const userId = '507f1f77bcf86cd799439011';
  t.after(() => {
    User.exists = methods.userExists;
    User.create = methods.userCreate;
    User.findOne = methods.userFindOne;
    User.findById = methods.userFindById;
    User.findByIdAndUpdate = methods.userUpdate;
    DietPlan.findOneAndUpdate = methods.planFindAndUpdate;
    DietPlan.findOne = methods.planFindOne;
    FoodLog.create = methods.foodCreate;
    FoodLog.find = methods.foodFind;
    WaterLog.findOneAndUpdate = methods.waterFindAndUpdate;
    WaterLog.findOne = methods.waterFindOne;
    WeightLog.findOneAndUpdate = methods.weightFindAndUpdate;
    WeightLog.find = methods.weightFind;
  });
  User.exists = async ({ email }) => state.user?.email === email;
  User.create = async (input) => (state.user = { ...input, _id: userId, id: userId });
  User.findOne = () => ({ select: async () => state.user });
  User.findById = async (id) => id === userId ? state.user : null;
  User.findByIdAndUpdate = async (id, update) => {
    if (id !== userId) return null;
    Object.assign(state.user, update);
    return state.user;
  };
  DietPlan.findOneAndUpdate = async ({ userId: owner }, update) => {
    state.plan = owner === userId ? { ...update, _id: 'plan-1' } : null;
    return state.plan;
  };
  DietPlan.findOne = async ({ userId: owner }) => owner === userId ? state.plan : null;
  FoodLog.create = async (input) => {
    const log = { ...input, _id: `food-${state.foods.length + 1}`, createdAt: new Date() };
    state.foods.push(log);
    return log;
  };
  FoodLog.find = ({ userId: owner, date }) => ({
    sort: async () => owner === userId ? state.foods.filter((item) => item.date === date) : []
  });
  WaterLog.findOneAndUpdate = async () => {
    state.water = { userId, date: new Date().toISOString().slice(0, 10), glasses: (state.water?.glasses || 0) + 1 };
    return state.water;
  };
  WaterLog.findOne = async ({ userId: owner }) => owner === userId ? state.water : null;
  WeightLog.findOneAndUpdate = async (_filter, update) => {
    state.weights = [update];
    return update;
  };
  WeightLog.find = ({ userId: owner }) => ({
    sort: async () => owner === userId ? state.weights : []
  });

  async function call(path, method = 'GET', body, token) {
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      ...(body ? { body: JSON.stringify(body) } : {})
    });
    return { status: response.status, data: await response.json() };
  }

  const registration = await call('/api/auth/register', 'POST', {
    name: 'API Tester', email: 'api-tester@example.test', password: 'secure123'
  });
  assert.equal(registration.status, 201);
  const login = await call('/api/auth/login', 'POST', {
    email: 'api-tester@example.test', password: 'secure123'
  });
  assert.equal(login.status, 200);
  const token = login.data.token;

  const profile = await call('/api/auth/profile', 'PATCH', {
    age: 30, height: 170, weight: 70, gender: 'Female', goal: 'Maintain',
    dietType: 'Veg', activityLevel: 'Medium', allergies: []
  }, token);
  assert.equal(profile.status, 200);
  assert.equal((await call('/api/auth/me', 'GET', undefined, token)).data.user.email, 'api-tester@example.test');
  assert.equal((await call('/api/diet/foods', 'GET', undefined, token)).data.foods.length, 30);
  assert.equal((await call('/api/diet/generate', 'POST', {}, token)).status, 200);
  assert.equal((await call('/api/diet/my-plan', 'GET', undefined, token)).data.plan.weeklyPlan.length, 7);

  assert.equal((await call('/api/tracker/food', 'POST', { foodName: 'Idli', calories: 240, protein: 10 }, token)).status, 201);
  assert.equal((await call('/api/tracker/water', 'POST', {}, token)).data.water.glasses, 1);
  assert.equal((await call('/api/tracker/weight', 'POST', { weight: 69.5 }, token)).status, 200);
  const today = await call('/api/tracker/today', 'GET', undefined, token);
  assert.equal(today.data.totals.calories, 240);
  assert.equal(today.data.water, 1);
  assert.equal((await call('/api/tracker/weights', 'GET', undefined, token)).data.weights.length, 1);
});

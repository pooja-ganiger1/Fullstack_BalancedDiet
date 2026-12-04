import { foodCatalog } from '../data/foods.js';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const STORAGE = {
  user: 'nutribalance-user',
  token: 'nutribalance-token',
  profile: 'nutribalance-profile',
  plan: 'nutribalance-plan',
  food: 'nutribalance-food-log',
  water: 'nutribalance-water-log',
  weight: 'nutribalance-weight-log',
  account: 'nutribalance-offline-account'
};
const scopedKeys = [STORAGE.profile, STORAGE.plan, STORAGE.food, STORAGE.water, STORAGE.weight];

function storageKey(key) {
  if (!scopedKeys.includes(key)) return key;
  const identity = read(STORAGE.user, null)?._id || 'anonymous';
  return `${key}:${identity}`;
}

function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(storageKey(key))) ?? fallback; } catch { return fallback; }
}
function write(key, value) { localStorage.setItem(storageKey(key), JSON.stringify(value)); }
function today() { return new Date().toISOString().slice(0, 10); }
async function passwordHash(password) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function calcCalories(profile) {
  const adj = profile.gender === 'Male' ? 5 : profile.gender === 'Female' ? -161 : -78;
  const activity = { Low: 1.2, Medium: 1.55, High: 1.725 }[profile.activityLevel] || 1.2;
  const goal = { 'Weight Loss': -400, 'Weight Gain': 300, Maintain: 0, 'Muscle Gain': 250 }[profile.goal] || 0;
  return Math.max(1200, Math.round((10 * profile.weight + 6.25 * profile.height - 5 * profile.age + adj) * activity + goal));
}

function buildPlan(profile) {
  const target = calcCalories(profile);
  const planDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const mealShares = { breakfast: .25, lunch: .35, snacks: .15, dinner: .25 };
  const allowed = foodCatalog.filter((item) =>
    (profile.dietType === 'Non-Veg' || item.type !== 'Non-Veg') &&
    (profile.dietType !== 'Vegan' || item.type === 'Vegan') &&
    !item.allergies.some((allergen) => (profile.allergies || []).map((value) => value.toLowerCase()).includes(allergen))
  );
  const weeklyPlan = planDays.map((day, index) => {
    const meals = {};
    for (const [category, share] of Object.entries(mealShares)) {
      const options = allowed.filter((food) => food.category === category);
      if (!options.length) throw new Error(`No ${category} options available for this diet and allergy combination`);
      options.sort((a, b) => Math.abs(a.calories - target * share) - Math.abs(b.calories - target * share));
      const food = options[(index + (profile.goal === 'Weight Loss' ? 1 : 0)) % Math.min(options.length, 4)];
      const servings = Math.max(0.1, Number((target * share / food.calories).toFixed(2)));
      meals[category] = {
        ...food,
        calories: Math.round(food.calories * servings),
        protein: Math.round(food.protein * servings),
        servings
      };
    }
    return { day, ...meals };
  });
  return {
    bmi: Number((profile.weight / ((profile.height / 100) ** 2)).toFixed(1)),
    dailyCalories: target,
    weeklyPlan,
    createdAt: new Date().toISOString()
  };
}

async function offlineAuth(path, body) {
  const email = body.email?.trim().toLowerCase();
  let user;
  if (path.endsWith('/login')) {
    const accounts = read(STORAGE.account, []);
    const account = accounts.find((item) => item.email === email);
    const validDemo = email === 'demo@gmail.com' && body.password === '123456';
    const validLocal = account?.email === email && account.passwordHash === await passwordHash(body.password || '');
    if (!validDemo && !validLocal) throw new Error('Email or password is incorrect');
    user = validDemo ? { name: 'Demo User', email, _id: 'demo-user' } : { name: account.name, email, _id: account._id };
  } else {
    if (typeof body.name !== 'string' || body.name.trim().length < 2 || body.name.trim().length > 80 ||
        typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        typeof body.password !== 'string' || body.password.length < 6) {
      throw new Error('Enter a name, valid email and password with at least 6 characters');
    }
    const accounts = read(STORAGE.account, []);
    if (accounts.some((item) => item.email === email)) throw new Error('An account with this email already exists');
    user = { name: body.name.trim(), email, _id: `local-${Date.now()}` };
    write(STORAGE.account, [...accounts, { ...user, passwordHash: await passwordHash(body.password) }]);
  }
  write(STORAGE.user, user);
  user = { ...read(STORAGE.profile, {}), ...user };
  write(STORAGE.token, 'local-session');
  const { offlinePassword, ...publicUser } = user;
  return { token: 'local-session', user: publicUser };
}

function offlineRequest(path, options) {
  const method = options.method || 'GET';
  const body = options.body ? JSON.parse(options.body) : {};
  if (path === '/auth/register' || path === '/auth/login') return offlineAuth(path, body);
  if (path === '/auth/me') return { user: read(STORAGE.profile, read(STORAGE.user, null)) };
  if (path === '/auth/profile' && method === 'PATCH') {
    const user = { ...read(STORAGE.user, {}), ...body };
    write(STORAGE.profile, user);
    return { user };
  }
  if (path === '/diet/foods') return { foods: foodCatalog };
  if (path === '/diet/generate' && method === 'POST') {
    const profile = read(STORAGE.profile, null);
    if (!profile?.age) throw new Error('Complete your profile before generating a plan');
    const plan = buildPlan(profile);
    write(STORAGE.plan, plan);
    return { plan };
  }
  if (path === '/diet/my-plan') {
    const plan = read(STORAGE.plan, null);
    if (!plan) throw new Error('No diet plan found. Complete your profile and generate one.');
    return { plan };
  }
  if (path === '/tracker/today') {
    const savedFood = read(STORAGE.food, { date: today(), items: [] });
    const foodItems = savedFood.date === today() ? savedFood.items : [];
    const savedWater = read(STORAGE.water, { date: today(), glasses: 0 });
    const water = savedWater.date === today() ? savedWater.glasses : 0;
    return {
      date: today(), foods: foodItems,
      totals: { calories: foodItems.reduce((sum, item) => sum + item.calories, 0), protein: foodItems.reduce((sum, item) => sum + item.protein, 0) },
      water, foodCatalog
    };
  }
  if (path === '/tracker/food' && method === 'POST') {
    const saved = read(STORAGE.food, { date: today(), items: [] });
    const items = saved.date === today() ? saved.items : [];
    const log = { ...body, _id: `food-${Date.now()}`, date: today(), createdAt: new Date().toISOString() };
    write(STORAGE.food, { date: today(), items: [...items, log] });
    return { log };
  }
  if (path === '/tracker/water' && method === 'POST') {
    const saved = read(STORAGE.water, { date: today(), glasses: 0 });
    const glasses = (saved.date === today() ? saved.glasses : 0) + 1;
    write(STORAGE.water, { date: today(), glasses });
    return { water: { glasses } };
  }
  if (path === '/tracker/weight' && method === 'POST') {
    const log = { date: today(), weight: body.weight };
    const history = read(STORAGE.weight, []);
    const next = [...history.filter((item) => item.date !== today()), log].sort((a, b) => a.date.localeCompare(b.date));
    write(STORAGE.weight, next);
    const profile = read(STORAGE.profile, {});
    write(STORAGE.profile, { ...profile, weight: body.weight });
    return { log };
  }
  if (path === '/tracker/weights') {
    return { weights: read(STORAGE.weight, []).filter((item) => item.date >= new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10)) };
  }
  throw new Error('This feature is not available offline');
}

async function request(path, options = {}) {
  const token = localStorage.getItem(STORAGE.token);
  try {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers
      }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
    return data;
  } catch (error) {
    if (error instanceof TypeError) return await offlineRequest(path, options);
    throw error;
  }
}

export const api = {
  login: (email, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (name, email, password) => request('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) }),
  saveProfile: (profile) => request('/auth/profile', { method: 'PATCH', body: JSON.stringify(profile) }),
  getProfile: () => request('/auth/me'),
  generatePlan: () => request('/diet/generate', { method: 'POST', body: JSON.stringify({}) }),
  getPlan: () => request('/diet/my-plan'),
  getToday: () => request('/tracker/today'),
  addFood: (food) => request('/tracker/food', { method: 'POST', body: JSON.stringify(food) }),
  addWater: () => request('/tracker/water', { method: 'POST', body: JSON.stringify({}) }),
  addWeight: (weight) => request('/tracker/weight', { method: 'POST', body: JSON.stringify({ weight }) }),
  getWeights: () => request('/tracker/weights')
};

export function setAuth(token, user) {
  localStorage.setItem(STORAGE.token, token);
  write(STORAGE.user, user);
}
export function clearAuth() {
  localStorage.removeItem(STORAGE.token);
  localStorage.removeItem(STORAGE.user);
}

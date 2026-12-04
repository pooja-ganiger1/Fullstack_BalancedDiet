import { useEffect, useMemo, useState } from 'react';
import { Activity, ArrowRight, Droplets, Flame, Scale, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import StatCard from '../components/StatCard.jsx';

function shortDate(date) {
  return new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short' });
}

export default function Dashboard() {
  const { user, signIn } = useAuth();
  const [profile, setProfile] = useState(user || {});
  const [today, setToday] = useState(null);
  const [plan, setPlan] = useState(null);
  const [weights, setWeights] = useState([]);
  const [weightInput, setWeightInput] = useState('');
  const [error, setError] = useState('');
  const [savingWeight, setSavingWeight] = useState(false);
  async function load() {
    try {
      const results = await Promise.all([
        api.getProfile(), api.getToday(), api.getPlan().catch(() => null), api.getWeights()
      ]);
      setProfile(results[0].user || {});
      setToday(results[1]);
      setPlan(results[2]?.plan || null);
      setWeights(results[3].weights || []);
      setWeightInput(String(results[0].user?.weight || ''));
    } catch (requestError) { setError(requestError.message); }
  }
  useEffect(() => { load(); }, []);
  const bmi = profile.weight && profile.height ? (profile.weight / ((profile.height / 100) ** 2)).toFixed(1) : '—';
  const calorieTarget = plan?.dailyCalories || 2000;
  const calories = today?.totals?.calories || 0;
  const water = today?.water || 0;
  const chartData = useMemo(() => weights.map((entry) => ({ day: shortDate(entry.date), weight: entry.weight })), [weights]);
  async function saveWeight(event) {
    event.preventDefault();
    setError('');
    setSavingWeight(true);
    try {
      await api.addWeight(Number(weightInput));
      const [profileResult, historyResult] = await Promise.all([api.getProfile(), api.getWeights()]);
      setProfile(profileResult.user);
      setWeights(historyResult.weights);
      signIn({ token: localStorage.getItem('nutribalance-token'), user: profileResult.user });
    } catch (requestError) { setError(requestError.message); }
    finally { setSavingWeight(false); }
  }
  return (
    <main className="page-shell py-9 sm:py-12">
      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="eyebrow">YOUR WELLNESS AT A GLANCE</p><h1 className="mb-2 mt-2 text-3xl font-extrabold tracking-[-.05em] text-forest">A good day starts here{profile.name ? `, ${profile.name.split(' ')[0]}` : ''}.</h1><p className="m-0 text-sm text-[#7b877e]">Notice the little things you’re doing for yourself.</p></div><Link className="btn-secondary self-start !py-2.5 text-sm no-underline sm:self-auto" to="/profile">Edit profile <ArrowRight size={14} /></Link></div>
      {error && <p role="alert" className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {!profile.age && <div className="mb-5 rounded-2xl border border-[#dce9d9] bg-[#edf5eb] p-5"><p className="m-0 font-bold text-forest">Personalize your dashboard</p><p className="mb-3 mt-1 text-sm text-[#718078]">Complete your profile to get a calorie guide and a meal plan tailored to you.</p><Link className="btn-primary !py-2.5 text-sm no-underline" to="/profile">Set up my profile</Link></div>}
      <section className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Scale} label="BMI estimate" value={bmi} note={profile.weight ? 'A general health measure' : 'Add your profile details'} />
        <StatCard icon={Flame} label="Calories today" value={`${calories.toLocaleString()} kcal`} note={`Daily guide: ${calorieTarget.toLocaleString()} kcal`} tint="bg-[#fff1dc]" color="text-[#bf8633]" />
        <StatCard icon={Droplets} label="Water today" value={`${water} / 8 glasses`} note="Small sips add up" tint="bg-[#e6f3f5]" color="text-[#4d9eaa]" />
        <StatCard icon={Activity} label="Current weight" value={profile.weight ? `${profile.weight} kg` : 'Not set'} note="Log today's weigh-in below" tint="bg-[#edf0fa]" color="text-[#7886b5]" />
      </section>
      <div className="grid gap-5 lg:grid-cols-[1.25fr_.75fr]">
        <section className="card p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3"><div><p className="eyebrow m-0">LAST 7 DAYS</p><h2 className="mb-0 mt-2 text-lg font-extrabold text-forest">Weight progress</h2></div><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#eaf2e9] text-leaf"><TrendingUp size={19} /></span></div>
          {chartData.length ? <div className="h-[260px] w-full"><ResponsiveContainer width="100%" height="100%"><LineChart data={chartData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}><CartesianGrid stroke="#edf0eb" strokeDasharray="4 4" vertical={false} /><XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#8a948d' }} /><YAxis domain={['dataMin - 2', 'dataMax + 2']} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#8a948d' }} tickFormatter={(value) => `${value}kg`} /><Tooltip formatter={(value) => [`${value} kg`, 'Weight']} contentStyle={{ borderRadius: 12, border: '1px solid #e8ece5', fontSize: 12 }} /><Line type="monotone" dataKey="weight" stroke="#528362" strokeWidth={3} dot={{ r: 4, fill: '#528362', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} /></LineChart></ResponsiveContainer></div> : <div className="grid min-h-[220px] place-items-center rounded-2xl bg-[#f7f9f5] px-5 text-center"><div><span className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-full bg-white text-leaf"><TrendingUp size={19} /></span><p className="m-0 text-sm font-bold text-[#4c5f51]">Your weigh-ins will show here</p><p className="mb-0 mt-1 text-xs text-[#879289]">Record a weight to start your personal trend.</p></div></div>}
          <form onSubmit={saveWeight} className="mt-5 flex flex-col gap-2 border-t border-[#edf0eb] pt-4 sm:flex-row"><label htmlFor="weight" className="sr-only">Today's weight in kilograms</label><input id="weight" className="input !py-2.5 sm:max-w-[200px]" type="number" step="0.1" min="30" max="350" required value={weightInput} onChange={(e) => setWeightInput(e.target.value)} placeholder="Today's weight (kg)" /><button className="btn-secondary !py-2.5 text-sm" disabled={savingWeight}>{savingWeight ? 'Saving…' : 'Record today’s weight'}</button></form>
        </section>
        <div className="space-y-5">
          <section className="card p-5 sm:p-6"><div className="mb-4 flex items-center justify-between"><div><p className="eyebrow m-0">TODAY'S MOMENTUM</p><h2 className="mb-0 mt-2 text-lg font-extrabold text-forest">Small wins</h2></div></div>
            <div className="space-y-5">
              <div><div className="mb-2 flex justify-between text-xs"><span className="font-semibold text-[#526458]">Calorie guide</span><span className="text-[#829087]">{calories} / {calorieTarget} kcal</span></div><div className="progress-track"><div className="progress-fill" style={{ width: `${Math.min(100, calories / calorieTarget * 100)}%` }} /></div></div>
              <div><div className="mb-2 flex justify-between text-xs"><span className="font-semibold text-[#526458]">Water goal</span><span className="text-[#829087]">{Math.min(water, 8)} / 8 glasses</span></div><div className="progress-track"><div className="progress-fill !bg-[#65aeb6]" style={{ width: `${Math.min(100, water / 8 * 100)}%` }} /></div></div>
              <div className="rounded-xl bg-[#f5f8f2] p-3"><p className="m-0 text-xs font-bold text-forest">{weights.length ? `${weights.length} weigh-in${weights.length === 1 ? '' : 's'} this week` : 'Your week, your pace'}</p><p className="mb-0 mt-1 text-xs leading-5 text-[#849087]">{weights.length ? 'Keep logging when it feels useful. Trends matter more than any one day.' : 'Build consistency gently: nourish, hydrate, and celebrate showing up.'}</p></div>
            </div>
          </section>
          <section className="rounded-2xl bg-forest p-5 text-white"><p className="eyebrow !text-[#b3cfae]">YOUR NEXT STEP</p><h2 className="mb-2 mt-2 text-lg font-extrabold">Keep your meals in balance</h2><p className="mb-4 mt-0 text-sm leading-5 text-[#d0ddd1]">Take a look at the ideas made for your goals and preferences.</p><Link to="/diet-plan" className="inline-flex items-center gap-2 text-sm font-bold text-white no-underline">View my meal plan <ArrowRight size={15} /></Link></section>
        </div>
      </div>
      <p className="mb-0 mt-5 text-xs leading-5 text-[#8a948d]">Wellness estimates are for general information only. BMI and calorie needs do not capture every aspect of health.</p>
    </main>
  );
}

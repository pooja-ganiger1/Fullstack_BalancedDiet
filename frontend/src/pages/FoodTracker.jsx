import { useEffect, useMemo, useState } from 'react';
import { Check, Flame, Plus, Search, Utensils } from 'lucide-react';
import { api } from '../services/api.js';

export default function FoodTracker() {
  const [todayData, setTodayData] = useState(null);
  const [target, setTarget] = useState(2000);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [adding, setAdding] = useState('');
  async function load() {
    try {
      const [today, plan] = await Promise.all([api.getToday(), api.getPlan().catch(() => null)]);
      setTodayData(today);
      if (plan?.plan?.dailyCalories) setTarget(plan.plan.dailyCalories);
    } catch (requestError) { setError(requestError.message); }
  }
  useEffect(() => { load(); }, []);
  const catalog = todayData?.foodCatalog || [];
  const results = useMemo(() => catalog.filter((food) => food.name.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 7), [catalog, query]);
  const total = todayData?.totals?.calories || 0;
  const percent = Math.min(100, Math.round(total / target * 100));
  async function add(food) {
    setAdding(food.name);
    setError('');
    try {
      await api.addFood({ foodName: food.name, calories: food.calories, protein: food.protein });
      setQuery('');
      await load();
    } catch (requestError) { setError(requestError.message); }
    finally { setAdding(''); }
  }
  return (
    <main className="page-shell py-9 sm:py-12">
      <div className="mb-7"><p className="eyebrow">NOURISH & NOTICE</p><h1 className="mb-2 mt-2 text-3xl font-extrabold tracking-[-.05em] text-forest">Food tracker</h1><p className="m-0 text-sm text-[#7b877e]">Log what you eat and get a friendly look at your day.</p></div>
      {error && <p role="alert" className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <div className="grid items-start gap-5 lg:grid-cols-[1.2fr_.8fr]">
        <section className="card p-5 sm:p-7">
          <div className="mb-5 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#eaf2e9] text-leaf"><Search size={19} /></span><div><h2 className="m-0 text-lg font-extrabold text-forest">Find something you ate</h2><p className="m-0 mt-1 text-xs text-[#849087]">Search our Indian food list and add a serving.</p></div></div>
          <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa39c]" size={17} /><input className="input !pl-10" aria-label="Search food" placeholder="Try idli, dal, paneer…" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
          <div className="mt-4 divide-y divide-[#edf0eb]">
            {results.map((food) => <div key={food.name} className="flex items-center gap-3 py-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f7f5ec] text-[#9c8756]"><Utensils size={16} /></span><div className="min-w-0 flex-1"><p className="m-0 truncate text-sm font-bold text-[#405247]">{food.name}</p><p className="m-0 mt-1 text-xs text-[#89938b]">{food.calories} kcal · {food.protein}g protein · {food.type}</p></div><button className="btn-secondary !gap-1.5 !px-3 !py-2 !text-xs" disabled={adding === food.name} onClick={() => add(food)}>{adding === food.name ? 'Adding…' : <><Plus size={14} /> Add</>}</button></div>)}
            {catalog.length > 0 && results.length === 0 && <p className="py-5 text-center text-sm text-[#89938b]">No foods match that search. Try another name.</p>}
            {!todayData && <p className="py-5 text-sm text-[#89938b]">Loading foods…</p>}
          </div>
        </section>
        <div className="space-y-5">
          <section className="card p-5 sm:p-6">
            <div className="mb-5 flex items-start justify-between"><div><p className="eyebrow m-0">TODAY'S INTAKE</p><h2 className="mb-0 mt-2 text-xl font-extrabold text-forest">Calories</h2></div><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#fff1dc] text-[#c3862d]"><Flame size={19} /></span></div>
            <div className="mb-2 flex items-baseline justify-between"><p className="m-0 text-2xl font-extrabold text-forest">{total.toLocaleString()} <span className="text-sm font-semibold text-[#88938a]">kcal</span></p><span className="text-xs text-[#879289]">of {target.toLocaleString()} kcal</span></div>
            <div className="progress-track"><div className="progress-fill" style={{ width: `${percent}%` }} /></div>
            <p className="mb-0 mt-2 text-xs text-[#89938b]">{percent}% of your daily energy guide</p>
            <div className="mt-5 grid grid-cols-2 gap-3"><div className="rounded-xl bg-[#f6f8f3] p-3"><p className="m-0 text-xs text-[#88938a]">Protein logged</p><p className="mb-0 mt-1 text-lg font-bold text-forest">{todayData?.totals?.protein || 0}g</p></div><div className="rounded-xl bg-[#f6f8f3] p-3"><p className="m-0 text-xs text-[#88938a]">Foods today</p><p className="mb-0 mt-1 text-lg font-bold text-forest">{todayData?.foods?.length || 0}</p></div></div>
          </section>
          <section className="card p-5 sm:p-6"><div className="mb-4 flex items-center justify-between"><h2 className="m-0 text-lg font-extrabold text-forest">Today's food</h2><span className="text-xs text-[#88938a]">{todayData?.date || 'Today'}</span></div>{todayData?.foods?.length ? <div className="space-y-3">{todayData.foods.map((food) => <div key={food._id || food.createdAt} className="flex items-center justify-between gap-3"><div className="flex min-w-0 items-center gap-2"><Check size={15} className="shrink-0 text-leaf" /><span className="truncate text-sm font-semibold text-[#405247]">{food.foodName}</span></div><span className="shrink-0 text-xs text-[#879289]">{food.calories} kcal</span></div>)}</div> : <div className="rounded-xl bg-[#f6f8f3] p-4 text-center"><p className="m-0 text-sm font-semibold text-[#57695d]">Nothing logged just yet</p><p className="mb-0 mt-1 text-xs text-[#89938b]">Choose a food above to get started.</p></div>}</section>
        </div>
      </div>
      <p className="mb-0 mt-5 text-xs text-[#8a948d]">A calorie estimate is a helpful guide, not a measure of your worth. Food values are approximate.</p>
    </main>
  );
}

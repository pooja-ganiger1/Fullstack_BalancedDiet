import { useEffect, useMemo, useState } from 'react';
import { Activity, CalendarDays, Flame, RefreshCw, Scale } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.js';

const mealNames = [['breakfast', 'Breakfast'], ['lunch', 'Lunch'], ['snacks', 'Snacks'], ['dinner', 'Dinner']];
function bmiLabel(bmi) {
  if (bmi < 18.5) return 'Below the reference range';
  if (bmi < 25) return 'Within the reference range';
  if (bmi < 30) return 'Above the reference range';
  return 'Well above the reference range';
}

export default function DietPlan() {
  const [plan, setPlan] = useState(null);
  const [filter, setFilter] = useState('All meals');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  async function loadPlan() {
    setLoading(true);
    setError('');
    try { const result = await api.getPlan(); setPlan(result.plan); }
    catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { loadPlan(); }, []);
  const visibleMeals = useMemo(() => (meal) => {
    if (filter === 'All meals') return true;
    return filter === 'Vegetarian' ? meal.type !== 'Non-Veg' : meal.type === 'Non-Veg';
  }, [filter]);

  return (
    <main className="page-shell py-9 sm:py-12">
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="eyebrow">YOUR PERSONAL GUIDE</p><h1 className="mb-2 mt-2 text-3xl font-extrabold tracking-[-.05em] text-forest">My 7-day meal plan</h1><p className="m-0 text-sm text-[#7b877e]">Good food, thoughtful portions, and room to make it your own.</p></div>
        <div className="flex items-center gap-2"><select aria-label="Filter meals" className="input !w-auto !py-2.5 text-sm" value={filter} onChange={(e) => setFilter(e.target.value)}><option>All meals</option><option>Vegetarian</option><option>Non-Vegetarian</option></select><button className="btn-secondary !p-2.5" onClick={loadPlan} aria-label="Refresh plan"><RefreshCw size={17} /></button></div>
      </div>
      {loading && <div className="card p-8 text-center text-sm text-[#77847b]">Loading your plan…</div>}
      {!loading && error && <div className="card p-8 text-center"><h2 className="mt-0 text-xl font-bold text-forest">Your plan is almost ready</h2><p className="mx-auto max-w-md text-sm leading-6 text-[#78847c]">{error}</p><Link className="btn-primary mt-2 no-underline" to="/profile">Complete my profile</Link></div>}
      {!loading && plan && <>
        <section className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="card flex items-center gap-4 p-5"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#eaf2e9] text-leaf"><Scale size={20} /></span><div><p className="m-0 text-xs font-semibold text-[#829087]">YOUR BMI</p><p className="mb-0 mt-1 text-xl font-extrabold text-forest">{plan.bmi}</p><p className="m-0 text-xs text-[#8a948d]">{bmiLabel(plan.bmi)}</p></div></div>
          <div className="card flex items-center gap-4 p-5"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#fff1dc] text-[#c3862d]"><Flame size={20} /></span><div><p className="m-0 text-xs font-semibold text-[#829087]">DAILY ENERGY GUIDE</p><p className="mb-0 mt-1 text-xl font-extrabold text-forest">{plan.dailyCalories.toLocaleString()} <span className="text-sm font-semibold">kcal</span></p><p className="m-0 text-xs text-[#8a948d]">Estimated daily target</p></div></div>
          <div className="card flex items-center gap-4 p-5"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#edf0fa] text-[#7886b5]"><Activity size={20} /></span><div><p className="m-0 text-xs font-semibold text-[#829087]">MEAL RHYTHM</p><p className="mb-0 mt-1 text-xl font-extrabold text-forest">4 meals</p><p className="m-0 text-xs text-[#8a948d]">Across each day</p></div></div>
        </section>
        <div className="mb-4 flex items-center gap-2 text-sm text-[#7a867d]"><CalendarDays size={16} className="text-leaf" /> Your plan, Monday through Sunday</div>
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse text-left">
              <thead><tr className="bg-[#f5f8f3] text-[11px] uppercase tracking-[.08em] text-[#77847b]"><th className="px-5 py-4">Day</th>{mealNames.map(([, label]) => <th className="px-5 py-4" key={label}>{label}</th>)}</tr></thead>
              <tbody>{plan.weeklyPlan.map((day) => <tr key={day.day} className="border-t border-[#edf0eb] align-top"><th className="whitespace-nowrap px-5 py-5 text-sm font-bold text-forest">{day.day}</th>{mealNames.map(([key]) => <td className="min-w-[170px] px-5 py-5" key={key}>{visibleMeals(day[key]) ? <><p className="mb-1 mt-0 text-sm font-bold text-[#3d5144]">{day[key].name}</p><p className="m-0 text-xs text-[#879289]">{day[key].calories} kcal · {day[key].protein}g protein</p><p className="m-0 mt-1 text-[11px] text-[#9aa39c]">{day[key].servings || 1} servings</p><span className="mt-2 inline-flex rounded-full bg-[#edf4eb] px-2 py-1 text-[10px] font-bold text-[#588363]">{day[key].type}</span></> : <span className="text-xs text-[#b3bbb4]">Filtered out</span>}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </div>
        <p className="mb-0 mt-4 text-xs leading-5 text-[#8a948d]">Nutrition values are approximate and vary by recipe and portion. This plan is for general wellness, not medical treatment.</p>
      </>}
    </main>
  );
}

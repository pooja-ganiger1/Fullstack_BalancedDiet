import { useEffect, useState } from 'react';
import { Droplets, GlassWater, Plus, RotateCcw } from 'lucide-react';
import { api } from '../services/api.js';

const GOAL = 8;

export default function WaterTracker() {
  const [glasses, setGlasses] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    api.getToday().then((data) => setGlasses(data.water || 0)).catch((requestError) => setError(requestError.message));
  }, []);
  async function addGlass() {
    setLoading(true);
    setError('');
    try {
      const result = await api.addWater();
      setGlasses(result.water.glasses);
    } catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }
  const completed = Math.min(glasses, GOAL);
  return (
    <main className="page-shell py-9 sm:py-12">
      <div className="mb-7"><p className="eyebrow">A MOMENT TO HYDRATE</p><h1 className="mb-2 mt-2 text-3xl font-extrabold tracking-[-.05em] text-forest">Water tracker</h1><p className="m-0 text-sm text-[#7b877e]">A little reminder to pause and take a sip.</p></div>
      {error && <p role="alert" className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <section className="card mx-auto max-w-[740px] overflow-hidden">
        <div className="bg-gradient-to-br from-[#e7f2eb] to-[#f7fbf6] px-6 py-10 text-center sm:px-12 sm:py-14">
          <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-white text-[#58a6b0] shadow-sm"><Droplets size={26} /></span>
          <p className="eyebrow">YOUR DAILY HYDRATION</p>
          <h2 className="mb-1 mt-3 text-3xl font-extrabold tracking-[-.05em] text-forest">{glasses} <span className="text-[#829087]">/ {GOAL}</span></h2>
          <p className="m-0 text-sm text-[#78847c]">{glasses >= GOAL ? 'Lovely work — you reached your daily goal!' : `${GOAL - glasses} more ${GOAL - glasses === 1 ? 'glass' : 'glasses'} to reach today's goal`}</p>
          <div className="mx-auto mt-8 grid max-w-[390px] grid-cols-4 gap-3 sm:grid-cols-8">
            {Array.from({ length: GOAL }, (_, index) => <div key={index} className={`grid aspect-square place-items-center rounded-2xl border transition ${index < completed ? 'border-[#a8d7dc] bg-[#dff2f3] text-[#4d9eaa]' : 'border-[#e8eeea] bg-white/70 text-[#c7d0ca]'}`}><GlassWater size={21} fill={index < completed ? 'currentColor' : 'none'} strokeWidth={1.7} /></div>)}
          </div>
          <button onClick={addGlass} disabled={loading} className="btn-primary mx-auto mt-8 !px-6 !py-3"><Plus size={17} /> {loading ? 'Adding…' : 'Add a glass'}</button>
          <p className="mb-0 mt-4 text-xs text-[#87938a]">One glass at a time is a good start.</p>
        </div>
        <div className="grid gap-4 border-t border-[#edf0eb] bg-white p-5 text-center sm:grid-cols-2 sm:p-6"><div><p className="m-0 text-xs font-semibold uppercase tracking-wide text-[#8a948d]">Today's progress</p><p className="mb-0 mt-1 text-sm font-bold text-forest">{Math.round(completed / GOAL * 100)}% of your 8-glass goal</p></div><div className="flex items-center justify-center gap-2 text-xs text-[#839087]"><RotateCcw size={14} /> Your count starts fresh each day</div></div>
      </section>
    </main>
  );
}

import { useEffect, useState } from 'react';
import { ArrowRight, CircleHelp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const initialForm = { age: '', height: '', weight: '', gender: 'Female', activityLevel: 'Medium', goal: 'Maintain', dietType: 'Veg', allergies: '' };
const fieldClass = 'input mt-2';

export default function ProfileSetup() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    let active = true;
    api.getProfile().then(({ user: saved }) => {
      if (!active || !saved) return;
      setForm((current) => ({
        ...current, ...saved,
        age: saved.age || '', height: saved.height || '', weight: saved.weight || '',
        allergies: Array.isArray(saved.allergies) ? saved.allergies.join(', ') : ''
      }));
    }).catch((requestError) => {
      if (active) setError(requestError.message);
    });
    return () => { active = false; };
  }, []);

  function update(field, value) { setForm((current) => ({ ...current, [field]: value })); }
  async function submit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    const profile = {
      age: Number(form.age), height: Number(form.height), weight: Number(form.weight),
      gender: form.gender, activityLevel: form.activityLevel, goal: form.goal, dietType: form.dietType,
      allergies: form.allergies.split(',').map((item) => item.trim()).filter(Boolean)
    };
    try {
      const result = await api.saveProfile(profile);
      signIn({ token: localStorage.getItem('nutribalance-token'), user: result.user });
      await api.generatePlan();
      navigate('/diet-plan');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }
  return (
    <main className="page-shell py-10 sm:py-14">
      <div className="mx-auto max-w-[760px]">
        <div className="mb-7"><p className="eyebrow">YOUR STARTING POINT</p><h1 className="mb-2 mt-2 text-3xl font-extrabold tracking-[-.05em] text-forest">Let’s make it personal{user?.name ? `, ${user.name.split(' ')[0]}` : ''}.</h1><p className="m-0 leading-6 text-[#7b877e]">A few details help us shape a balanced plan around your needs.</p></div>
        <form className="card p-5 sm:p-8" onSubmit={submit}>
          <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
            <label className="text-sm font-semibold text-[#405247]">Age <span className="text-[#9aa39c]">(years)</span><input className={fieldClass} type="number" min="13" max="110" required value={form.age} onChange={(e) => update('age', e.target.value)} placeholder="e.g. 28" /></label>
            <label className="text-sm font-semibold text-[#405247]">Height <span className="text-[#9aa39c]">(cm)</span><input className={fieldClass} type="number" min="100" max="250" required value={form.height} onChange={(e) => update('height', e.target.value)} placeholder="e.g. 168" /></label>
            <label className="text-sm font-semibold text-[#405247]">Weight <span className="text-[#9aa39c]">(kg)</span><input className={fieldClass} type="number" min="30" max="350" step="0.1" required value={form.weight} onChange={(e) => update('weight', e.target.value)} placeholder="e.g. 65" /></label>
            <label className="text-sm font-semibold text-[#405247]">Gender<select className={fieldClass} value={form.gender} onChange={(e) => update('gender', e.target.value)}><option>Female</option><option>Male</option><option>Other</option></select></label>
            <label className="text-sm font-semibold text-[#405247]">Activity level<select className={fieldClass} value={form.activityLevel} onChange={(e) => update('activityLevel', e.target.value)}><option>Low</option><option>Medium</option><option>High</option></select></label>
            <label className="text-sm font-semibold text-[#405247]">Your goal<select className={fieldClass} value={form.goal} onChange={(e) => update('goal', e.target.value)}><option>Weight Loss</option><option>Weight Gain</option><option>Maintain</option><option>Muscle Gain</option></select></label>
            <label className="text-sm font-semibold text-[#405247] sm:col-span-2">Food preference<select className={fieldClass} value={form.dietType} onChange={(e) => update('dietType', e.target.value)}><option value="Veg">Vegetarian</option><option value="Non-Veg">Non-vegetarian</option><option value="Vegan">Vegan</option></select></label>
            <label className="text-sm font-semibold text-[#405247] sm:col-span-2">Allergies or ingredients to avoid <span className="font-normal text-[#9aa39c]">(comma-separated)</span><input className={fieldClass} value={form.allergies} onChange={(e) => update('allergies', e.target.value)} placeholder="e.g. dairy, peanuts, soy" /><span className="mt-2 flex items-center gap-1.5 text-xs font-normal text-[#88938a]"><CircleHelp size={13} /> We’ll avoid matching ingredients in your suggested meals.</span></label>
          </div>
          {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <div className="mt-7 flex flex-col-reverse justify-between gap-3 border-t border-[#edf0eb] pt-5 sm:flex-row sm:items-center"><p className="m-0 max-w-sm text-xs leading-5 text-[#8a948d]">Your calorie estimate is a starting point, not medical advice. For specific health needs, talk with a qualified professional.</p><button disabled={loading} className="btn-primary shrink-0">{loading ? 'Creating your plan…' : 'Save & create my plan'} <ArrowRight size={16} /></button></div>
        </form>
      </div>
    </main>
  );
}

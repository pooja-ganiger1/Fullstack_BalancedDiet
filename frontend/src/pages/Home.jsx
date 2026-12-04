import { ArrowRight, Check, ClipboardList, Droplets, HeartPulse, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const features = [
  { icon: ClipboardList, title: 'A plan that fits you', text: 'Personalized 7-day Indian meal ideas shaped around your goal and food preferences.' },
  { icon: HeartPulse, title: 'Simple daily tracking', text: 'Keep an eye on your meals, calories, protein and small wins throughout the day.' },
  { icon: Droplets, title: 'Build healthy habits', text: 'Gentle water reminders and progress you can actually stick with.' }
];

export default function Home() {
  const { user } = useAuth();
  return (
    <main>
      <section className="relative overflow-hidden pb-14 pt-12 sm:pb-20 sm:pt-20">
        <div className="page-shell grid items-center gap-12 lg:grid-cols-[1.05fr_.95fr]">
          <div className="fade-in max-w-[590px]">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#e8f0e5] px-3 py-2 text-xs font-bold text-leaf"><Sparkles size={14} /> YOUR EVERYDAY WELLNESS COMPANION</div>
            <h1 className="mb-5 mt-0 font-[Manrope] text-[42px] font-extrabold leading-[1.08] tracking-[-.055em] text-forest sm:text-[62px]">Eat well.<br /><span className="text-[#65916c]">Feel balanced.</span></h1>
            <p className="mb-8 max-w-[480px] text-[17px] leading-7 text-[#718078]">A thoughtful food plan, made for your goals and the way you eat. Find your rhythm, one nourishing meal at a time.</p>
            <div className="flex flex-wrap items-center gap-3">
              <Link to={user ? '/profile' : '/register'} className="btn-primary !px-5 !py-3 no-underline">{user ? 'Set up my profile' : 'Get my diet plan'} <ArrowRight size={17} /></Link>
              <a href="#features" className="btn-secondary !px-5 !py-3 no-underline">Explore features</a>
            </div>
            <div className="mt-8 flex items-center gap-2 text-sm text-[#7b877e]"><span className="flex -space-x-2">{['A', 'S', 'R'].map((letter, i) => <span key={letter} className={`grid h-8 w-8 place-items-center rounded-full border-2 border-cream text-xs font-bold text-forest ${['bg-[#dcebd8]', 'bg-[#f0dfc7]', 'bg-[#e4dff2]'][i]}`}>{letter}</span>)}</span><span>Made for real-life routines</span></div>
          </div>
          <div className="relative mx-auto flex min-h-[370px] w-full max-w-[470px] items-center justify-center sm:min-h-[470px]">
            <div className="absolute h-[320px] w-[320px] rounded-full bg-[#e9f1e5] sm:h-[410px] sm:w-[410px]" />
            <div className="absolute right-2 top-10 h-24 w-24 rounded-full bg-[#dcead8]/70 blur-sm" />
            <div className="relative w-[290px] rounded-[30px] border border-white bg-white p-5 shadow-[0_24px_70px_rgba(27,65,41,.14)] sm:w-[340px] sm:p-6">
              <div className="mb-5 flex items-center justify-between"><div><p className="eyebrow m-0">TODAY'S BALANCE</p><p className="mb-0 mt-1 text-sm font-bold text-forest">A little better every day</p></div><span className="grid h-10 w-10 place-items-center rounded-full bg-[#e8f2e7] text-leaf"><HeartPulse size={19} /></span></div>
              <div className="mb-4 rounded-2xl bg-[#f7f9f5] p-4">
                <div className="mb-3 flex items-center justify-between"><span className="text-sm font-bold text-forest">Daily nourishment</span><span className="text-xs font-semibold text-leaf">72%</span></div>
                <div className="progress-track"><div className="progress-fill" style={{ width: '72%' }} /></div>
                <div className="mt-2 flex justify-between text-xs text-[#88938a]"><span>1,440 kcal</span><span>2,000 kcal goal</span></div>
              </div>
              <div className="space-y-3">
                {[['Breakfast', 'Oats & banana', '08:30'], ['Lunch', 'Dal, roti & greens', '13:00'], ['Snack', 'Roasted chana', '16:15']].map(([meal, item, time], i) => <div key={meal} className="flex items-center gap-3"><span className={`grid h-9 w-9 place-items-center rounded-xl text-sm ${['bg-[#f4ead7]', 'bg-[#e3f0e1]', 'bg-[#f1e8ed]'][i]}`}>{['🍌', '🥗', '🥜'][i]}</span><div className="min-w-0 flex-1"><p className="m-0 text-xs font-bold text-[#3d5144]">{meal}</p><p className="m-0 truncate text-xs text-[#89938b]">{item}</p></div><span className="text-[11px] text-[#9aa39c]">{time}</span></div>)}
              </div>
              <div className="mt-5 flex items-center gap-2 rounded-xl bg-[#edf4eb] px-3 py-2.5 text-xs font-semibold text-[#547c5c]"><Check size={15} /> You're building a lovely routine</div>
            </div>
            <div className="absolute bottom-8 left-0 rounded-2xl border border-white bg-white px-4 py-3 shadow-lg sm:-left-5"><p className="m-0 text-[11px] text-[#839087]">Water goal</p><p className="m-0 mt-1 text-sm font-extrabold text-forest">5 of 8 glasses 💧</p></div>
          </div>
        </div>
      </section>
      <section id="features" className="bg-white py-16 sm:py-20">
        <div className="page-shell">
          <div className="mx-auto mb-10 max-w-xl text-center"><p className="eyebrow">A GENTLER WAY TO GET HEALTHY</p><h2 className="mb-3 mt-3 text-3xl font-extrabold tracking-[-.04em] text-forest sm:text-4xl">Your health, in good balance</h2><p className="m-0 leading-7 text-[#78847c]">No complicated rules. Just a few helpful tools to make nourishing choices feel easier.</p></div>
          <div className="grid gap-5 md:grid-cols-3">{features.map(({ icon: Icon, title, text }) => <article className="card p-6 sm:p-7" key={title}><span className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-[#eaf2e9] text-leaf"><Icon size={22} /></span><h3 className="mb-2 mt-0 text-lg font-extrabold text-forest">{title}</h3><p className="m-0 text-sm leading-6 text-[#78847c]">{text}</p></article>)}</div>
        </div>
      </section>
      <section className="page-shell py-14 sm:py-20">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[28px] bg-forest px-7 py-9 text-white sm:flex-row sm:items-center sm:px-12 sm:py-12">
          <div><p className="mb-2 text-xs font-bold tracking-[.14em] text-[#a6c4a4]">START WITH ONE SMALL STEP</p><h2 className="m-0 text-2xl font-extrabold tracking-[-.04em] sm:text-3xl">A balanced day begins with a plan.</h2></div>
          <Link to={user ? '/profile' : '/register'} className="btn-primary shrink-0 !bg-white !text-forest no-underline hover:!bg-[#eff5eb]">Make my plan <ArrowRight size={16} /></Link>
        </div>
      </section>
    </main>
  );
}

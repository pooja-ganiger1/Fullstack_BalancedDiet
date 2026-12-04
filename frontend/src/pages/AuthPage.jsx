import { useState } from 'react';
import { ArrowLeft, Leaf, LockKeyhole } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthPage({ mode = 'login' }) {
  const isRegister = mode === 'register';
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [search] = useSearchParams();
  async function submit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = isRegister
        ? await api.register(values.name, values.email, values.password)
        : await api.login(values.email, values.password);
      signIn(result);
      const requestedPath = search.get('next') || '/dashboard';
      const safePath = requestedPath.startsWith('/') && !requestedPath.startsWith('//') && !requestedPath.includes('\\')
        ? requestedPath
        : '/dashboard';
      navigate(result.user.age ? safePath : '/profile', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }
  return (
    <main className="page-shell flex min-h-[calc(100vh-160px)] items-center justify-center py-12">
      <div className="grid w-full max-w-[900px] overflow-hidden rounded-[26px] border border-[#e7ece4] bg-white shadow-[0_20px_70px_rgba(27,55,39,.08)] md:grid-cols-[.9fr_1.1fr]">
        <div className="relative hidden flex-col justify-between overflow-hidden bg-forest p-9 text-white md:flex">
          <Link to="/" className="flex items-center gap-2 text-white no-underline"><Leaf size={19} /><strong className="font-[Manrope]">NutriBalance</strong></Link>
          <div className="relative z-10"><p className="mb-3 text-xs font-bold tracking-[.15em] text-[#b3cfae]">WELLNESS, YOUR WAY</p><h2 className="mb-3 mt-0 text-3xl font-extrabold leading-tight">A healthier rhythm starts here.</h2><p className="m-0 max-w-[290px] text-sm leading-6 text-[#d0ddd1]">Personal guidance and little daily habits to help you feel your best.</p></div>
          <div className="absolute -bottom-16 -right-14 h-64 w-64 rounded-full border-[34px] border-white/5" /><div className="absolute -right-12 top-16 h-36 w-36 rounded-full bg-[#83ae78]/10" />
          <p className="relative z-10 m-0 text-xs text-[#b3c4b5]">A little progress adds up.</p>
        </div>
        <div className="p-7 sm:p-10 md:p-12">
          <Link to="/" className="mb-7 inline-flex items-center gap-1 text-sm font-semibold text-[#78847c] no-underline"><ArrowLeft size={15} /> Back home</Link>
          <span className="mb-4 grid h-11 w-11 place-items-center rounded-2xl bg-[#eaf2e9] text-leaf"><LockKeyhole size={20} /></span>
          <h1 className="mb-2 mt-0 text-2xl font-extrabold tracking-[-.04em] text-forest">{isRegister ? 'Create your account' : 'Welcome back'}</h1>
          <p className="mb-7 mt-0 text-sm leading-6 text-[#7b877e]">{isRegister ? 'Let’s get to know you and make a plan that feels right.' : 'Log in to pick up where you left off.'}</p>
          <form onSubmit={submit} className="space-y-4">
            {isRegister && <label className="block text-sm font-semibold text-[#405247]">Full name<input className="input mt-2" required minLength="2" maxLength="80" autoComplete="name" value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} placeholder="Your name" /></label>}
            <label className="block text-sm font-semibold text-[#405247]">Email address<input className="input mt-2" type="email" required autoComplete="email" value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} placeholder="you@example.com" /></label>
            <label className="block text-sm font-semibold text-[#405247]">Password<input className="input mt-2" type="password" required minLength="6" autoComplete={isRegister ? 'new-password' : 'current-password'} value={values.password} onChange={(e) => setValues({ ...values, password: e.target.value })} placeholder="At least 6 characters" /></label>
            {error && <p role="alert" className="m-0 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            <button type="submit" className="btn-primary mt-2 w-full !py-3" disabled={loading}>{loading ? 'Please wait…' : isRegister ? 'Create my account' : 'Log in'}</button>
          </form>
          {!isRegister && <div className="mt-5 rounded-xl bg-[#f5f8f2] p-3 text-xs leading-5 text-[#748178]"><strong className="text-forest">Demo access</strong><br />demo@gmail.com &nbsp;·&nbsp; 123456</div>}
          <p className="mb-0 mt-6 text-center text-sm text-[#7b877e]">{isRegister ? 'Already have an account?' : 'New to NutriBalance?'} <Link className="font-bold text-leaf no-underline" to={isRegister ? '/login' : '/register'}>{isRegister ? 'Log in' : 'Create an account'}</Link></p>
        </div>
      </div>
    </main>
  );
}

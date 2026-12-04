import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Leaf, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const links = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/diet-plan', label: 'My plan' },
  { to: '/food-tracker', label: 'Food tracker' },
  { to: '/water-tracker', label: 'Water' }
];

export default function Navbar() {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const logout = () => {
    signOut();
    setOpen(false);
    navigate('/');
  };
  return (
    <header className="sticky top-0 z-30 border-b border-[#e9ede6] bg-[#f6f8f3]/95 backdrop-blur">
      <div className="page-shell flex h-[72px] items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-forest no-underline">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#e5efe4] text-leaf"><Leaf size={19} /></span>
          <span className="font-[Manrope] text-[18px] font-extrabold tracking-[-.04em]">NutriBalance</span>
        </Link>
        <button className="rounded-lg p-2 text-forest md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle navigation">
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav className={`${open ? 'absolute left-0 right-0 top-[71px] flex border-b border-[#e9ede6] bg-cream px-5 pb-5 pt-3 shadow-sm' : 'hidden'} flex-col gap-4 md:static md:flex md:flex-row md:items-center md:border-0 md:bg-transparent md:p-0 md:shadow-none`}>
          {user ? (
            <>
              {links.map((link) => <NavLink key={link.to} onClick={() => setOpen(false)} className={({ isActive }) => `text-sm font-semibold no-underline ${isActive ? 'text-leaf' : 'text-[#758179] hover:text-forest'}`} to={link.to}>{link.label}</NavLink>)}
              <span className="flex items-center gap-2 text-sm font-semibold text-forest">
                <span className="max-w-[120px] truncate">{user.name}</span>
              </span>
              <button onClick={logout} className="btn-secondary !py-2 !text-sm">Log out</button>
            </>
          ) : (
            <>
              <a href="/#features" onClick={() => setOpen(false)} className="text-sm font-semibold text-[#758179] no-underline hover:text-forest">How it works</a>
              <Link to="/login" onClick={() => setOpen(false)} className="text-sm font-semibold text-forest no-underline">Log in</Link>
              <Link to="/register" onClick={() => setOpen(false)} className="btn-primary !py-2 !text-sm no-underline">Get started</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

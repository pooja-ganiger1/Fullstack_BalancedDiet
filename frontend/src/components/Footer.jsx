import { Leaf } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-[#e8ece5] bg-white/70">
      <div className="page-shell flex flex-col gap-3 py-7 text-sm text-[#7b877e] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 font-bold text-forest"><Leaf size={16} className="text-leaf" /> NutriBalance</div>
        <p className="m-0">Small, balanced choices. A healthier you.</p>
        <span>Nutrition guidance, made personal.</span>
      </div>
    </footer>
  );
}

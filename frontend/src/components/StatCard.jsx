export default function StatCard({ icon: Icon, label, value, note, tint = 'bg-[#eaf2e9]', color = 'text-leaf' }) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="m-0 text-sm font-medium text-[#758179]">{label}</p>
          <p className="mb-1 mt-2 font-[Manrope] text-2xl font-extrabold text-forest">{value}</p>
        </div>
        {Icon && <span className={`grid h-10 w-10 place-items-center rounded-xl ${tint} ${color}`}><Icon size={19} /></span>}
      </div>
      {note && <p className="m-0 mt-2 text-xs text-[#8a948d]">{note}</p>}
    </div>
  );
}

import { type LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  sub?: string;
  trend?: string;
  trendUp?: boolean;
  accent?: 'cyan' | 'emerald' | 'amber' | 'red' | 'purple';
}

const accentMap = {
  cyan:    { title: 'text-cyan-400',    icon: 'text-cyan-400/40',    border: 'border-cyan-500/20',    glow: 'from-cyan-500/5' },
  emerald: { title: 'text-emerald-400', icon: 'text-emerald-400/40', border: 'border-emerald-500/20', glow: 'from-emerald-500/5' },
  amber:   { title: 'text-amber-400',   icon: 'text-amber-400/40',   border: 'border-amber-500/20',   glow: 'from-amber-500/5' },
  red:     { title: 'text-red-400',     icon: 'text-red-400/40',     border: 'border-red-500/20',     glow: 'from-red-500/5' },
  purple:  { title: 'text-purple-400',  icon: 'text-purple-400/40',  border: 'border-purple-500/20',  glow: 'from-purple-500/5' },
};

export function StatCard({ title, value, icon: Icon, sub, trend, trendUp, accent = 'cyan' }: StatCardProps) {
  const a = accentMap[accent];
  return (
    <div className={`relative bg-[#0a1628] border ${a.border} rounded-xl p-5 overflow-hidden hover:border-opacity-60 transition-all group`}>
      <div className={`absolute inset-0 bg-gradient-to-br ${a.glow} to-transparent pointer-events-none`} />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={`text-xs font-semibold tracking-widest uppercase ${a.title} mb-2`}>{title}</p>
          <p className="text-white text-3xl font-bold leading-none">{value}</p>
          {sub && <p className="text-slate-500 text-xs mt-2">{sub}</p>}
          {trend && (
            <p className={`text-xs mt-2 font-medium ${trendUp ? 'text-emerald-400' : 'text-red-400'}`}>
              {trendUp ? '↑' : '↓'} {trend}
            </p>
          )}
        </div>
        <div className={`shrink-0 ${a.icon} group-hover:scale-110 transition-transform`}>
          <Icon className="w-12 h-12 stroke-[1]" />
        </div>
      </div>
    </div>
  );
}

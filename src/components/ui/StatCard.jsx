import clsx from 'clsx'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

export default function StatCard({ icon: Icon, label, value, sub, trend, color = 'emerald', className }) {
  const colors = {
    emerald: 'text-emerald-600 bg-emerald-50',
    blue:    'text-blue-600 bg-blue-50',
    amber:   'text-amber-600 bg-amber-50',
    red:     'text-red-600 bg-red-50',
    slate:   'text-slate-600 bg-slate-100',
  }
  const trendConfig = {
    up:   { icon: TrendingUp,   cls: 'text-emerald-600' },
    down: { icon: TrendingDown, cls: 'text-red-500'     },
    flat: { icon: Minus,        cls: 'text-slate-400'   },
  }
  const TrendIcon = trend ? trendConfig[trend]?.icon : null

  return (
    <div className={clsx('stat-card card-hover', className)}>
      <div className="flex items-start justify-between">
        {Icon && (
          <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0', colors[color])}>
            <Icon className="w-5 h-5" />
          </div>
        )}
        {TrendIcon && (
          <TrendIcon className={clsx('w-4 h-4 mt-0.5', trendConfig[trend].cls)} />
        )}
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-800 leading-none">{value}</p>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mt-1">{label}</p>
      </div>
      {sub && <p className="text-xs text-slate-500 font-medium">{sub}</p>}
    </div>
  )
}

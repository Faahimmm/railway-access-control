import { Thermometer, Droplets, Wind, RefreshCw } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { MOCK_WEATHER } from '../../lib/mockData'
import clsx from 'clsx'

export default function WeatherWidget() {
  const w = MOCK_WEATHER
  const ago = formatDistanceToNow(new Date(w.last_updated), { addSuffix: true })
  const isHvacOn = w.hvac_status === 'active'

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Workshop Weather</p>
          <p className="text-slate-500 text-xxs mt-0.5">Updated {ago}</p>
        </div>
        <button className="btn-icon">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {/* Temperature */}
        <div className="bg-orange-50 border border-orange-100 rounded-xl p-3 flex flex-col items-center gap-1">
          <Thermometer className="w-5 h-5 text-orange-500" />
          <p className="text-xl font-bold text-slate-800">{w.temperature}°</p>
          <p className="text-xxs font-bold text-slate-400 uppercase">Temp</p>
        </div>

        {/* Humidity */}
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 flex flex-col items-center gap-1">
          <Droplets className="w-5 h-5 text-blue-500" />
          <p className="text-xl font-bold text-slate-800">{w.humidity}%</p>
          <p className="text-xxs font-bold text-slate-400 uppercase">Humidity</p>
        </div>

        {/* HVAC */}
        <div className={clsx(
          'rounded-xl p-3 flex flex-col items-center gap-1 border',
          isHvacOn ? 'bg-emerald-50 border-emerald-100' : 'bg-slate-50 border-slate-100'
        )}>
          <Wind className={clsx('w-5 h-5', isHvacOn ? 'text-emerald-500' : 'text-slate-400')} />
          <p className={clsx('text-xs font-bold', isHvacOn ? 'text-emerald-600' : 'text-slate-500')}>
            {isHvacOn ? 'Active' : 'Off'}
          </p>
          <p className="text-xxs font-bold text-slate-400 uppercase">HVAC</p>
        </div>
      </div>

      {/* Condition */}
      <div className="mt-3 bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-2 flex items-center justify-between">
        <p className="text-xs font-semibold text-emerald-700">Condition: {w.condition}</p>
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
      </div>
    </div>
  )
}

import { formatDistanceToNow } from 'date-fns'
import { CheckCircle, XCircle, Info, AlertTriangle, LogIn } from 'lucide-react'
import clsx from 'clsx'

const getEventConfig = (log) => {
  if (log.result === 'failed') return {
    icon: XCircle,
    dot: 'bg-red-500',
    iconCls: 'text-red-500',
    bg: 'bg-red-50',
    border: 'border-red-100',
  }
  if (log.action?.includes('Login')) return {
    icon: LogIn,
    dot: 'bg-blue-500',
    iconCls: 'text-blue-500',
    bg: 'bg-blue-50',
    border: 'border-blue-100',
  }
  if (log.action?.includes('Approved') || log.action?.includes('System')) return {
    icon: Info,
    dot: 'bg-slate-400',
    iconCls: 'text-slate-400',
    bg: 'bg-slate-50',
    border: 'border-slate-100',
  }
  return {
    icon: CheckCircle,
    dot: 'bg-emerald-500',
    iconCls: 'text-emerald-500',
    bg: 'bg-emerald-50',
    border: 'border-emerald-100',
  }
}

export default function ActivityFeed({ logs = [] }) {
  return (
    <div className="space-y-2">
      {logs.length === 0 && (
        <p className="text-slate-400 text-sm text-center py-8">No recent activity</p>
      )}
      {logs.slice(0, 10).map((log) => {
        const cfg = getEventConfig(log)
        const Icon = cfg.icon
        const ago = formatDistanceToNow(new Date(log.timestamp), { addSuffix: true })
        return (
          <div
            key={log.id}
            className={clsx(
              'flex items-start gap-3 p-3 rounded-xl border transition-all duration-200 hover:shadow-sm',
              cfg.bg, cfg.border
            )}
          >
            <Icon className={clsx('w-4 h-4 flex-shrink-0 mt-0.5', cfg.iconCls)} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold text-slate-700">{log.user_name}</span>
                {log.employee_id && log.employee_id !== 'N/A' && (
                  <span className="text-xxs font-bold text-slate-400 uppercase">{log.employee_id}</span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">{log.action}</p>
            </div>
            <span className="text-xxs text-slate-400 font-medium flex-shrink-0 whitespace-nowrap">{ago}</span>
          </div>
        )
      })}
    </div>
  )
}

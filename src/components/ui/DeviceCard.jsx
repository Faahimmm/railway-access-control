import { useState } from 'react'
import { Lightbulb, Cog, DoorOpen, Lock, Power, Clock } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import Badge from './Badge'
import { useAuth } from '../../context/AuthContext'
import { MOCK_LOGS } from '../../lib/mockData'
import clsx from 'clsx'

const DEVICE_CONFIG = {
  'Room Light': {
    icon: Lightbulb,
    onState: 'on', offState: 'off',
    onLabel: 'TURN OFF', offLabel: 'TURN ON',
    color: 'amber',
  },
  'Room Motor': {
    icon: Cog,
    onState: 'running', offState: 'stopped',
    onLabel: 'STOP MOTOR', offLabel: 'START MOTOR',
    color: 'blue',
  },
  'Room Door': {
    icon: DoorOpen,
    onState: 'unlocked', offState: 'locked',
    onLabel: 'LOCK DOOR', offLabel: 'UNLOCK DOOR',
    color: 'emerald',
  },
}

const iconColors = {
  amber:   'bg-amber-50 text-amber-600',
  blue:    'bg-blue-50 text-blue-600',
  emerald: 'bg-emerald-50 text-emerald-600',
}

export default function DeviceCard({ device, onToggle }) {
  const { currentUser } = useAuth()
  const [loading, setLoading] = useState(false)
  const config = DEVICE_CONFIG[device.name] ?? {
    icon: Power, onState: 'on', offState: 'off', onLabel: 'TURN OFF', offLabel: 'TURN ON', color: 'slate'
  }
  const Icon = config.icon
  const isOn = device.status === config.onState
  const isLocked = device.name === 'Room Door' && device.status === 'locked'

  const handleToggle = async () => {
    if (loading) return
    setLoading(true)
    const newStatus = isOn ? config.offState : config.onState

    // Log action
    const actionLabel = isOn
      ? (device.name === 'Room Light' ? 'Light Turned Off'
          : device.name === 'Room Motor' ? 'Motor Stopped' : 'Door Locked')
      : (device.name === 'Room Light' ? 'Light Turned On'
          : device.name === 'Room Motor' ? 'Motor Started' : 'Door Unlocked')

    await new Promise(r => setTimeout(r, 400))
    MOCK_LOGS.unshift({
      id: `log-dev-${Date.now()}`,
      user_id: currentUser?.id,
      user_name: currentUser?.full_name,
      employee_id: currentUser?.employee_id,
      avatar: currentUser?.avatar,
      action: actionLabel,
      device_id: device.id,
      device_name: `${device.name} — ${device.room}`,
      result: 'success',
      details: `Device toggled via dashboard by ${currentUser?.full_name ?? 'Unknown'}.`,
      timestamp: new Date().toISOString(),
    })

    onToggle(device.id, newStatus, currentUser?.full_name)
    setLoading(false)
  }

  const ago = device.last_changed_at
    ? formatDistanceToNow(new Date(device.last_changed_at), { addSuffix: true })
    : '—'

  return (
    <div className="card p-5 flex flex-col gap-4 card-hover">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center', iconColors[config.color])}>
            {device.name === 'Room Door' && isLocked
              ? <Lock className="w-5 h-5" />
              : <Icon className="w-5 h-5" />
            }
          </div>
          <div>
            <p className="font-bold text-slate-800 text-sm">{device.name}</p>
            <p className="text-slate-400 text-xxs font-semibold uppercase tracking-wide">{device.id}</p>
          </div>
        </div>
        <Badge variant={device.status} />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-slate-50 rounded-xl p-3">
          <p className="text-xxs font-bold uppercase tracking-wider text-slate-400 mb-1">Total Usage</p>
          <p className="text-lg font-bold text-slate-800">{device.usage_hours}h</p>
        </div>
        <div className="bg-slate-50 rounded-xl p-3">
          <p className="text-xxs font-bold uppercase tracking-wider text-slate-400 mb-1">Status</p>
          <p className={clsx('text-lg font-bold capitalize', isOn ? 'text-emerald-600' : 'text-slate-500')}>
            {device.status}
          </p>
        </div>
      </div>

      {/* Last changed */}
      <div className="flex items-center gap-1.5 text-slate-400">
        <Clock className="w-3 h-3 flex-shrink-0" />
        <p className="text-xxs font-medium">
          Last changed by <span className="text-slate-600 font-semibold">{device.last_changed_by}</span> · {ago}
        </p>
      </div>

      {/* Control button */}
      <button
        onClick={handleToggle}
        disabled={loading}
        className={clsx(
          'btn-dark transition-all duration-200',
          loading && 'opacity-60 cursor-wait',
          isOn
            ? 'bg-slate-800 hover:bg-slate-700'
            : 'bg-slate-900 hover:bg-emerald-700'
        )}
      >
        {loading ? (
          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : isOn ? (
          <>⏻ <span>{config.onLabel}</span></>
        ) : (
          <>
            {device.name === 'Room Door' ? '🔓' : '⏼'} <span>{config.offLabel}</span>
          </>
        )}
      </button>
    </div>
  )
}
